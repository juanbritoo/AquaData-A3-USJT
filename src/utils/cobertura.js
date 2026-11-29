// Critério de cobertura de saneamento por distrito.
// Compartilhado entre o mapa (camada "Cobertura de saneamento") e os relatórios,
// para que as faixas e o cálculo sejam sempre os mesmos nas duas telas.

export const FAIXAS_COBERTURA = [
  { limite: 80, nome: 'Crítico', cor: '#DC2626', intervalo: 'Abaixo de 80%' },
  { limite: 90, nome: 'Insatisfatório', cor: '#F97316', intervalo: '80% a < 90%' },
  { limite: 95, nome: 'Regular', cor: '#EAB308', intervalo: '90% a < 95%' },
  { limite: 98, nome: 'Bom', cor: '#84CC16', intervalo: '95% a < 98%' },
  { limite: Infinity, nome: 'Excelente', cor: '#22A06B', intervalo: '98% a 100%' },
  { nome: 'Indisponível', cor: '#94A3B8', intervalo: 'Dados insuficientes' },
];
export const CODIGOS_COBERTURA = [
  'ABASTECIMENTO_AGUA_REDE_GERAL', 'ESGOTAMENTO_SANITARIO_REDE_GERAL',
  'DESTINO_LIXO_COLETA_DIRETA', 'EXISTENCIA_BANHEIRO_EXCLUSIVO',
];
export const percentual = (valor) => valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';

export function classificarCobertura(media) {
  return Number.isFinite(media) && media >= 0 && media <= 100
    ? FAIXAS_COBERTURA.find((faixa) => media < faixa.limite)
    : FAIXAS_COBERTURA[5];
}

export function calcularCobertura(indicadores = []) {
  const grupos = new globalThis.Map();
  for (const indicador of indicadores) {
    if (!CODIGOS_COBERTURA.includes(indicador.codigo) || !indicador.periodo?.trim()) continue;
    const grupo = grupos.get(indicador.periodo) ?? [];
    grupo.push(indicador);
    grupos.set(indicador.periodo, grupo);
  }
  const completos = [...grupos.entries()].filter(([, itens]) =>
    CODIGOS_COBERTURA.every((codigo) => itens.filter((i) => i.codigo === codigo).length === 1) &&
    itens.every((i) => Number.isFinite(i.valor) && i.valor >= 0 && i.valor <= 100 &&
      ['%', 'Percentual', 'percentual'].includes(i.unidade)));
  // Sem ordem anual inequívoca, não escolher arbitrariamente entre períodos.
  const anuais = completos.every(([periodo]) => /^[0-9]{4}$/.test(periodo));
  if (!completos.length || (completos.length > 1 && !anuais)) return null;
  completos.sort(([a], [b]) => b.localeCompare(a));
  const [periodo, itens] = completos[0];
  return { periodo, media: itens.reduce((soma, i) => soma + i.valor, 0) / 4,
    menor: itens.reduce((menor, i) => i.valor < menor.valor ? i : menor),
    simulado: itens.some((i) => i.is_mock === true) };
}
