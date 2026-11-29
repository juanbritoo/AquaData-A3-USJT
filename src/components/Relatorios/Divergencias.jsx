import { GitCompareArrows, Info, TriangleAlert } from 'lucide-react';
import { percentual } from '../../utils/cobertura';
import { IconeIndicador } from '../IndicadoresDistrito';
import { MINIMO_RESPOSTAS_VALIDAS, SERVICOS, STATUS_DIVERGENCIA } from './analise';
import { Aviso, Barra, SeloSimulado } from './componentes';
import { inteiro, numero, plural } from './formatar';

const SITUACOES = [
  { chave: 'divergente', rotulo: 'Com divergência', cor: 'var(--color-alert)' },
  { chave: 'sem_alerta', rotulo: 'Sem alerta', cor: 'var(--color-success)' },
  { chave: 'amostra_insuficiente', rotulo: 'Amostra insuficiente', cor: 'var(--color-warning)' },
  { chave: 'nao_comparavel', rotulo: 'Não comparável', cor: 'var(--color-neutral)' },
  { chave: 'sem_dados', rotulo: 'Sem respostas da população', cor: '#cbd5e1' },
];

function Situacao({ situacao, total }) {
  return (
    <section className="relatorios-painel" aria-labelledby="rel-situacao">
      <h3 id="rel-situacao">Situação da análise comparativa</h3>
      <div className="relatorios-empilhada" aria-hidden="true">
        {SITUACOES.filter(({ chave }) => situacao[chave] > 0).map(({ chave, cor }) => (
          <span key={chave} style={{ flexGrow: situacao[chave], background: cor }} />
        ))}
      </div>
      <ul className="relatorios-legenda horizontal">
        {SITUACOES.map(({ chave, rotulo, cor }) => (
          <li key={chave}>
            <span className="relatorios-cor" style={{ background: cor }} aria-hidden="true" />
            <span>{rotulo}</span>
            <b>{inteiro.format(situacao[chave])}</b>
          </li>
        ))}
      </ul>
      <p className="relatorios-nota">{plural(total, 'distrito analisado', 'distritos analisados')}. Um distrito entra na comparação com pelo menos {MINIMO_RESPOSTAS_VALIDAS} respostas válidas por indicador.</p>
    </section>
  );
}

function ItemDivergencia({ distrito, onAnalisar, marcarSimulado }) {
  const { divergencia, critico } = distrito;
  const servico = SERVICOS.find((item) => item.codigo === divergencia.codigo);
  return (
    <li className="relatorios-divergencia">
      <div className="relatorios-linha-titulo">
        <strong>{distrito.nome}</strong>
        <span className={`relatorios-status ${divergencia.status}`}>
          <TriangleAlert size={14} aria-hidden="true" />{STATUS_DIVERGENCIA[divergencia.status]}
        </span>
        {marcarSimulado && divergencia.simulada && <SeloSimulado />}
      </div>
      <p className="relatorios-diferenca">
        Maior diferença: <strong>{divergencia.maiorPP === null ? 'não disponível' : `${numero.format(divergencia.maiorPP)} p.p.`}</strong>
        {servico && <> em <span className="relatorios-servico-inline"><IconeIndicador codigo={servico.codigo} size={14} />{servico.titulo}</span></>}
      </p>
      {critico && (
        <div className="relatorios-comparacao">
          <div className="relatorios-servico-barra"><span>Oficial</span><Barra valor={critico.oficial} /><b>{percentual(critico.oficial ?? Number.NaN)}</b></div>
          <div className="relatorios-servico-barra"><span>Percepção</span><Barra valor={critico.popular} cor="var(--relatorios-percepcao)" /><b>{percentual(critico.popular ?? Number.NaN)}</b></div>
        </div>
      )}
      <p className="relatorios-nota">{plural(distrito.totalQuestionarios, 'questionário', 'questionários')}{critico ? ` · ${plural(critico.respostas, 'resposta válida', 'respostas válidas')} no indicador` : ''}</p>
      <button type="button" className="relatorios-acao" onClick={() => onAnalisar(distrito)} aria-label={`Analisar ${distrito.nome} no painel comparativo`}>
        <GitCompareArrows size={18} aria-hidden="true" /><span>Analisar</span>
      </button>
    </li>
  );
}

export default function Divergencias({ divergencias, situacao, total, percepcaoDisponivel, simulado, onAnalisar }) {
  const todasSimuladas = divergencias.length > 0 && divergencias.every((item) => item.divergencia.simulada);
  return (
    <div className="relatorios-divergencias">
      {!percepcaoDisponivel && <Aviso tipo="alerta">A percepção popular não pôde ser carregada, então a comparação está indisponível.</Aviso>}
      {simulado && (
        <Aviso>
          {todasSimuladas || divergencias.length === 0
            ? 'As divergências deste relatório são calculadas sobre dados de referência simulados e não representam alertas reais.'
            : 'Divergências marcadas como “Dado simulado” foram calculadas sobre dados de referência simulados e não representam alertas reais.'}
        </Aviso>
      )}
      <Situacao situacao={situacao} total={total} />
      <section className="relatorios-painel" aria-labelledby="rel-divergencias">
        <h3 id="rel-divergencias">Distritos com divergência ({inteiro.format(divergencias.length)})</h3>
        {divergencias.length === 0 ? (
          <p className="relatorios-nota" role="status">Nenhuma divergência sinalizada. Distritos com poucas respostas ficam de fora da comparação.</p>
        ) : (
          <ul className="relatorios-lista-divergencias">
            {divergencias.map((distrito) => <ItemDivergencia key={distrito.id} distrito={distrito} onAnalisar={onAnalisar} marcarSimulado={!todasSimuladas} />)}
          </ul>
        )}
        <p className="relatorios-aviso info"><Info size={18} aria-hidden="true" /><span>Divergência não significa erro na fonte oficial: indica onde vale investigar. Respostas voluntárias não comprovam irregularidades.</span></p>
      </section>
    </div>
  );
}
