// Cálculos do relatório. Sem React: recebe as respostas da API e devolve números.
//
// Fontes (ambas já existentes na API):
//   - GET /api/v1/saneamento?escala=distrito  -> indicadores oficiais por distrito
//   - GET /api/v1/correlacao                  -> percepção popular e status de divergência
//
// Os parâmetros abaixo definem o critério de "região mais afetada". São uma proposta
// e podem ser ajustados pela equipe sem mexer na interface.
import {
  CODIGOS_COBERTURA,
  FAIXAS_COBERTURA,
  calcularCobertura,
  classificarCobertura,
} from '../../utils/cobertura';

// Mesmo mínimo usado pelo backend (app/correlacao.py): abaixo disso a percepção
// de um indicador não entra no índice.
export const MINIMO_RESPOSTAS_VALIDAS = 30;
// Peso da percepção popular no índice combinado (o restante é o dado oficial).
export const PESO_PERCEPCAO = 0.5;
// Índice abaixo deste valor = "em atenção" (faixas Crítico e Insatisfatório do mapa).
export const LIMITE_ATENCAO = 90;
// Quantos distritos a lista de prioridades mostra por vez.
export const PASSO_LISTA = 10;

export const SERVICOS = [
  { codigo: 'ABASTECIMENTO_AGUA_REDE_GERAL', titulo: 'Abastecimento de água', curto: 'Água' },
  { codigo: 'ESGOTAMENTO_SANITARIO_REDE_GERAL', titulo: 'Esgotamento sanitário', curto: 'Esgoto' },
  { codigo: 'DESTINO_LIXO_COLETA_DIRETA', titulo: 'Coleta de lixo', curto: 'Lixo' },
  { codigo: 'EXISTENCIA_BANHEIRO_EXCLUSIVO', titulo: 'Banheiro exclusivo', curto: 'Banheiro' },
];

export const STATUS_DIVERGENCIA = {
  sem_dados: 'Sem dados',
  amostra_insuficiente: 'Amostra insuficiente',
  nao_comparavel: 'Não comparável',
  sem_alerta: 'Sem alerta',
  possivel_divergencia: 'Possível divergência',
  divergencia_elevada: 'Divergência identificada',
};
const DIVERGENTES = ['possivel_divergencia', 'divergencia_elevada'];

const ehNumero = (valor) => typeof valor === 'number' && Number.isFinite(valor);
const percentualValido = (valor) => ehNumero(valor) && valor >= 0 && valor <= 100;
const media = (valores) => (valores.length ? valores.reduce((soma, v) => soma + v, 0) / valores.length : null);

// ---------------------------------------------------------------- oficial

export function extrairOficial(indicadores = []) {
  // Mesmo cálculo da camada "Cobertura de saneamento" do mapa.
  const cobertura = calcularCobertura(indicadores);
  if (!cobertura) return null;
  const porServico = {};
  for (const indicador of indicadores) {
    if (indicador.periodo === cobertura.periodo && CODIGOS_COBERTURA.includes(indicador.codigo)) {
      porServico[indicador.codigo] = indicador.valor;
    }
  }
  return { media: cobertura.media, periodo: cobertura.periodo, simulado: cobertura.simulado, porServico };
}

// ------------------------------------------------------------- percepção

export function extrairPopular(distritoCorrelacao) {
  const porServico = {};
  for (const indicador of distritoCorrelacao?.indicadores ?? []) {
    if (!CODIGOS_COBERTURA.includes(indicador.codigo)) continue;
    const respostas = Number.isSafeInteger(indicador.respostas_validas) ? indicador.respostas_validas : 0;
    if (!percentualValido(indicador.valor_participativo) || respostas <= 0) continue;
    porServico[indicador.codigo] = {
      valor: indicador.valor_participativo,
      respostas,
      suficiente: respostas >= MINIMO_RESPOSTAS_VALIDAS,
    };
  }
  const suficientes = Object.values(porServico).filter((item) => item.suficiente);
  return {
    porServico,
    media: media(suficientes.map((item) => item.valor)),
    indicadoresSuficientes: suficientes.length,
  };
}

// ----------------------------------------------------------- divergência

// Reproduz a regra da camada "Percepção popular" do mapa: um alerta só é real quando
// o backend autoriza (exibir_alerta); divergências calculadas sobre referência
// simulada são mostradas como simuladas.
export function divergenciaDoDistrito(distritoCorrelacao) {
  const resumo = distritoCorrelacao?.resumo;
  const simulado = distritoCorrelacao?.resumo_simulado;
  const vazio = { status: 'nao_comparavel', simulada: false, divergente: false, maiorPP: null, codigo: null };
  if (!resumo || !Object.hasOwn(STATUS_DIVERGENCIA, resumo.status)) return vazio;

  if (resumo.indicadores_comparados === 0 && simulado?.indicadores_comparados > 0 &&
      simulado.exibir_alerta === false && Object.hasOwn(STATUS_DIVERGENCIA, simulado.status)) {
    return {
      status: simulado.status,
      simulada: true,
      divergente: DIVERGENTES.includes(simulado.status),
      maiorPP: ehNumero(simulado.maior_divergencia_absoluta_pp) ? simulado.maior_divergencia_absoluta_pp : null,
      codigo: simulado.indicador_critico ?? null,
    };
  }

  const divergenteBruto = DIVERGENTES.includes(resumo.status);
  const autorizado = resumo.exibir_alerta === true;
  return {
    status: divergenteBruto && !autorizado ? 'nao_comparavel' : resumo.status,
    simulada: false,
    divergente: divergenteBruto && autorizado,
    maiorPP: ehNumero(resumo.maior_divergencia_absoluta_pp) ? resumo.maior_divergencia_absoluta_pp : null,
    codigo: resumo.indicador_critico ?? null,
  };
}

// ------------------------------------------------------------- distritos

export function construirDistritos(saneamento, correlacao) {
  const correlacaoPorId = new Map((correlacao?.distritos ?? []).map((item) => [item.id_territorial, item]));
  return saneamento.territorios.map((territorio) => {
    const dadosCorrelacao = correlacaoPorId.get(territorio.id_territorial);
    const total = dadosCorrelacao?.total_questionarios;
    return {
      id: territorio.id_territorial,
      nome: territorio.nome,
      oficial: extrairOficial(territorio.indicadores),
      popular: extrairPopular(dadosCorrelacao),
      totalQuestionarios: Number.isSafeInteger(total) && total > 0 ? total : 0,
      divergencia: dadosCorrelacao ? divergenciaDoDistrito(dadosCorrelacao) : null,
      correlacao: dadosCorrelacao ?? null,
    };
  });
}

// Índice combinado (0 a 100; quanto menor, mais afetado). `codigo` restringe a um serviço.
export function indiceDoDistrito(distrito, codigo = null) {
  const valorOficial = codigo ? distrito.oficial?.porServico[codigo] : distrito.oficial?.media;
  const itemPopular = codigo ? distrito.popular.porServico[codigo] : null;
  const valorPopular = codigo ? (itemPopular?.suficiente ? itemPopular.valor : null) : distrito.popular.media;
  const oficial = percentualValido(valorOficial) ? valorOficial : null;
  const popular = percentualValido(valorPopular) ? valorPopular : null;

  let valor = null;
  let base = 'nenhuma';
  if (oficial !== null && popular !== null) {
    valor = (1 - PESO_PERCEPCAO) * oficial + PESO_PERCEPCAO * popular;
    base = 'ambos';
  } else if (oficial !== null) {
    valor = oficial;
    base = 'oficial';
  } else if (popular !== null) {
    valor = popular;
    base = 'percepcao';
  }
  return { valor, oficial, popular, base, faixa: classificarCobertura(valor ?? Number.NaN) };
}

export function rankear(distritos, codigo = null) {
  const comIndice = distritos.map((distrito) => ({ ...distrito, indice: indiceDoDistrito(distrito, codigo) }));
  const chave = (item) => (item.indice.valor === null ? Number.POSITIVE_INFINITY : item.indice.valor);
  comIndice.sort((a, b) => chave(a) - chave(b) || a.nome.localeCompare(b.nome, 'pt-BR'));
  return comIndice.map((item, indice) => ({ ...item, posicao: item.indice.valor === null ? null : indice + 1 }));
}

// ---------------------------------------------------------------- painéis

export function resumirGeral(ranking) {
  const comIndice = ranking.filter((item) => item.indice.valor !== null);
  return {
    totalDistritos: ranking.length,
    comIndice: comIndice.length,
    emAtencao: comIndice.filter((item) => item.indice.valor < LIMITE_ATENCAO).length,
    questionarios: ranking.reduce((soma, item) => soma + item.totalQuestionarios, 0),
    distritosComParticipacao: ranking.filter((item) => item.totalQuestionarios > 0).length,
    distritosComPercepcao: ranking.filter((item) => item.popular.indicadoresSuficientes > 0).length,
    divergentes: ranking.filter((item) => item.divergencia?.divergente).length,
    simulado: ranking.some((item) => item.oficial?.simulado === true),
    todosSimulados: ranking.length > 0 && ranking.every((item) => item.oficial?.simulado === true),
  };
}

export function distribuirPorFaixa(ranking) {
  return FAIXAS_COBERTURA.map((faixa) => ({
    faixa,
    total: ranking.filter((item) => item.indice.faixa.nome === faixa.nome).length,
  }));
}

// Por serviço: dado oficial x percepção nos MESMOS distritos (os que têm percepção suficiente
// naquele serviço), para a comparação ser justa. Sem esses distritos, só o oficial geral.
export function resumirServicos(distritos) {
  return SERVICOS.map((servico) => {
    const oficiais = distritos.map((d) => d.oficial?.porServico[servico.codigo]).filter(percentualValido);
    const base = distritos.filter((d) => d.popular.porServico[servico.codigo]?.suficiente);
    const respostas = base.reduce((soma, d) => soma + d.popular.porServico[servico.codigo].respostas, 0);
    const popular = respostas > 0
      ? base.reduce((soma, d) => {
          const item = d.popular.porServico[servico.codigo];
          return soma + item.valor * item.respostas;
        }, 0) / respostas
      : null;
    return {
      ...servico,
      oficialGeral: media(oficiais),
      distritosComOficial: oficiais.length,
      abaixoDoLimite: oficiais.filter((valor) => valor < LIMITE_ATENCAO).length,
      oficialBase: media(base.map((d) => d.oficial?.porServico[servico.codigo]).filter(percentualValido)),
      popular,
      distritosBase: base.length,
      respostasBase: respostas,
    };
  });
}

export function resumirParticipacao(distritos, limite = 5) {
  const comRespostas = distritos
    .filter((d) => d.totalQuestionarios > 0)
    .sort((a, b) => b.totalQuestionarios - a.totalQuestionarios || a.nome.localeCompare(b.nome, 'pt-BR'));
  return {
    principais: comRespostas.slice(0, limite),
    maximo: comRespostas[0]?.totalQuestionarios ?? 0,
    semParticipacao: distritos.length - comRespostas.length,
  };
}

export function listarDivergencias(distritos) {
  return distritos
    .filter((d) => d.divergencia?.divergente)
    .map((d) => {
      const indicador = d.correlacao?.indicadores?.find((item) => item.codigo === d.divergencia.codigo) ?? null;
      return {
        ...d,
        critico: indicador && {
          codigo: indicador.codigo,
          oficial: percentualValido(indicador.valor_oficial) ? indicador.valor_oficial : null,
          popular: percentualValido(indicador.valor_participativo) ? indicador.valor_participativo : null,
          respostas: Number.isSafeInteger(indicador.respostas_validas) ? indicador.respostas_validas : 0,
        },
      };
    })
    .sort((a, b) => (b.divergencia.maiorPP ?? -1) - (a.divergencia.maiorPP ?? -1) || a.nome.localeCompare(b.nome, 'pt-BR'));
}

// Quantos distritos em cada situação da análise comparativa (para a barra de controle).
export function contarSituacao(distritos) {
  const contagem = { divergente: 0, sem_alerta: 0, amostra_insuficiente: 0, nao_comparavel: 0, sem_dados: 0 };
  for (const distrito of distritos) {
    const status = distrito.divergencia?.status ?? 'sem_dados';
    if (distrito.divergencia?.divergente) contagem.divergente += 1;
    else if (status === 'possivel_divergencia' || status === 'divergencia_elevada') contagem.nao_comparavel += 1;
    else contagem[status] += 1;
  }
  return contagem;
}
