import { Info, MapPinned, TriangleAlert } from 'lucide-react';
import { percentual } from '../../utils/cobertura';
import { LIMITE_ATENCAO, MINIMO_RESPOSTAS_VALIDAS, PESO_PERCEPCAO } from './analise';
import { plural } from './formatar';

export function ChipFaixa({ faixa }) {
  return <span className="relatorios-faixa" style={{ '--faixa-cor': faixa.cor }}>{faixa.nome}</span>;
}

export function Barra({ valor, cor = 'var(--color-primary)', fina = false }) {
  const largura = Number.isFinite(valor) ? Math.max(0, Math.min(100, valor)) : 0;
  return (
    <div className={`relatorios-trilho ${fina ? 'fina' : ''}`} aria-hidden="true">
      <span style={{ width: `${largura}%`, background: cor }} />
    </div>
  );
}

export function SeloSimulado() {
  return (
    <span className="relatorios-selo">
      <Info size={12} aria-hidden="true" />Dado simulado
    </span>
  );
}

function detalhesDaLinha(distrito) {
  const { indice, totalQuestionarios } = distrito;
  const partes = [indice.oficial !== null ? `Oficial ${percentual(indice.oficial)}` : 'Sem dado oficial'];
  if (indice.popular !== null) partes.push(`Percepção ${percentual(indice.popular)}`);
  else if (totalQuestionarios > 0) {
    partes.push(`Percepção insuficiente (${plural(totalQuestionarios, 'questionário', 'questionários')})`);
  } else partes.push('Sem respostas da população');
  return partes.join(' · ');
}

export function LinhaRegiao({ distrito, onVer, marcarSimulado = false }) {
  const { indice } = distrito;
  return (
    <li className="relatorios-linha">
      <span className="relatorios-posicao" aria-hidden="true">{distrito.posicao ?? '–'}</span>
      <div className="relatorios-linha-corpo">
        <div className="relatorios-linha-titulo">
          <strong>{distrito.nome}</strong>
          <ChipFaixa faixa={indice.faixa} />
          {marcarSimulado && distrito.oficial?.simulado && <SeloSimulado />}
        </div>
        <div className="relatorios-linha-barra">
          <Barra valor={indice.valor} cor={indice.faixa.cor} />
          <span className="relatorios-valor">{indice.valor === null ? 'Indisponível' : percentual(indice.valor)}</span>
        </div>
        <p className="relatorios-linha-detalhe">{detalhesDaLinha(distrito)}</p>
      </div>
      <button type="button" className="relatorios-acao" onClick={() => onVer(distrito)} aria-label={`Ver ${distrito.nome} no mapa`} title="Ver no mapa">
        <MapPinned size={18} aria-hidden="true" /><span>Ver no mapa</span>
      </button>
    </li>
  );
}

export function Aviso({ tipo = 'info', children }) {
  const Icone = tipo === 'alerta' ? TriangleAlert : Info;
  return (
    <p className={`relatorios-aviso ${tipo}`} role={tipo === 'alerta' ? 'status' : undefined}>
      <Icone size={18} aria-hidden="true" /><span>{children}</span>
    </p>
  );
}

export function AvisoSimulado({ todos = true }) {
  return (
    <Aviso>
      {todos
        ? 'Os dados de referência dos distritos são simulados para fins acadêmicos. Os resultados deste relatório são demonstrativos.'
        : 'Parte dos dados de referência é simulada para fins acadêmicos. Os distritos afetados estão marcados como “Dado simulado”.'}
    </Aviso>
  );
}

export function Metodologia() {
  return (
    <details className="relatorios-metodologia">
      <summary>Como o relatório é calculado</summary>
      <ul>
        <li>
          <strong>Cobertura oficial:</strong> média dos quatro indicadores de referência do distrito (água, esgoto, lixo
          e banheiro), no período mais recente. É o mesmo cálculo da camada de cobertura do mapa.
        </li>
        <li>
          <strong>Cobertura percebida:</strong> média dos percentuais de “sim” informados pelos moradores nos mesmos
          quatro indicadores. Só entram indicadores com pelo menos {MINIMO_RESPOSTAS_VALIDAS} respostas válidas.
        </li>
        <li>
          <strong>Índice combinado:</strong> média ponderada entre os dois lados (percepção {Math.round(PESO_PERCEPCAO * 100)}%,
          dado oficial {Math.round((1 - PESO_PERCEPCAO) * 100)}%). Sem percepção suficiente, vale só o dado oficial.
          Quanto menor o índice, mais afetada a região.
        </li>
        <li>
          <strong>Faixas:</strong> as mesmas da legenda do mapa. Regiões abaixo de {LIMITE_ATENCAO}% são contadas como
          “em atenção”.
        </li>
      </ul>
      <p>
        As respostas são voluntárias e contam questionários, não pessoas. Uma diferença entre os dois lados indica
        onde vale investigar e não significa que a fonte oficial esteja errada.
      </p>
    </details>
  );
}
