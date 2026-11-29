import { ArrowRight, GitCompareArrows, MapPinned, Siren, UsersRound } from 'lucide-react';
import { IconeIndicador } from '../IndicadoresDistrito';
import { percentual } from '../../utils/cobertura';
import { LIMITE_ATENCAO, MINIMO_RESPOSTAS_VALIDAS } from './analise';
import { AvisoSimulado, Aviso, Barra, LinhaRegiao, Metodologia } from './componentes';
import { inteiro, plural } from './formatar';

function gradiente(faixas, total) {
  if (!total) return 'conic-gradient(var(--color-border) 0 100%)';
  let acumulado = 0;
  const partes = faixas.filter((item) => item.total > 0).map(({ faixa, total: quantidade }) => {
    const inicio = acumulado;
    acumulado += (quantidade / total) * 100;
    return `${faixa.cor} ${inicio}% ${acumulado}%`;
  });
  return `conic-gradient(${partes.join(', ')})`;
}

function Indicadores({ geral }) {
  const celulas = [
    { Icone: MapPinned, titulo: 'Distritos analisados', valor: geral.comIndice,
      apoio: `de ${inteiro.format(geral.totalDistritos)} no município` },
    { Icone: Siren, titulo: 'Em atenção', valor: geral.emAtencao, alerta: geral.emAtencao > 0,
      apoio: `cobertura abaixo de ${LIMITE_ATENCAO}%` },
    { Icone: UsersRound, titulo: 'Questionários recebidos', valor: geral.questionarios,
      apoio: `em ${plural(geral.distritosComParticipacao, 'distrito', 'distritos')}` },
    { Icone: GitCompareArrows, titulo: 'Divergências sinalizadas', valor: geral.divergentes, alerta: geral.divergentes > 0,
      apoio: 'dados oficiais × percepção' },
  ];
  return (
    <dl className="relatorios-indicadores">
      {celulas.map(({ Icone, titulo, valor, apoio, alerta }) => (
        <div key={titulo} className={alerta ? 'alerta' : ''}>
          <dt><Icone size={18} aria-hidden="true" />{titulo}</dt>
          <dd>{inteiro.format(valor)}</dd>
          <dd className="apoio">{apoio}</dd>
        </div>
      ))}
    </dl>
  );
}

function PainelFaixas({ faixas, geral }) {
  const total = geral.comIndice;
  return (
    <section className="relatorios-painel" aria-labelledby="rel-faixas">
      <h3 id="rel-faixas">Distritos por faixa de cobertura</h3>
      <div className="relatorios-faixas-conteudo">
        <div className="relatorios-rosca" style={{ background: gradiente(faixas, total) }} aria-hidden="true">
          <div><strong>{inteiro.format(total)}</strong><span>distritos</span></div>
        </div>
        <ul className="relatorios-legenda">
          {faixas.filter(({ faixa, total: quantidade }) => faixa.nome !== 'Indisponível' || quantidade > 0).map(({ faixa, total: quantidade }) => (
            <li key={faixa.nome}>
              <span className="relatorios-cor" style={{ background: faixa.cor }} aria-hidden="true" />
              <span><strong>{faixa.nome}</strong><small>{faixa.intervalo}</small></span>
              <b>{inteiro.format(quantidade)}</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PainelServicos({ servicos, percepcaoDisponivel }) {
  return (
    <section className="relatorios-painel" aria-labelledby="rel-servicos">
      <h3 id="rel-servicos">Serviços: dado oficial e percepção</h3>
      <ul className="relatorios-servicos">
        {servicos.map((servico) => {
          const comparavel = percepcaoDisponivel && servico.distritosBase > 0;
          return (
            <li key={servico.codigo}>
              <p className="relatorios-servico-titulo">
                <IconeIndicador codigo={servico.codigo} size={18} />{servico.titulo}
              </p>
              <div className="relatorios-servico-barra">
                <span>Oficial</span>
                <Barra valor={comparavel ? servico.oficialBase : servico.oficialGeral} />
                <b>{percentual(comparavel ? servico.oficialBase : servico.oficialGeral)}</b>
              </div>
              {comparavel && (
                <div className="relatorios-servico-barra">
                  <span>Percepção</span>
                  <Barra valor={servico.popular} cor="var(--relatorios-percepcao)" />
                  <b>{percentual(servico.popular)}</b>
                </div>
              )}
              <p className="relatorios-nota">
                {comparavel
                  ? `Comparação em ${plural(servico.distritosBase, 'distrito', 'distritos')} com ${MINIMO_RESPOSTAS_VALIDAS}+ respostas válidas. `
                  : 'Média dos distritos; ainda sem percepção suficiente para comparar. '}
                {plural(servico.abaixoDoLimite, 'distrito está', 'distritos estão')} abaixo de {LIMITE_ATENCAO}% no dado oficial.
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function PainelParticipacao({ participacao, geral, percepcaoDisponivel }) {
  return (
    <section className="relatorios-painel" aria-labelledby="rel-participacao">
      <h3 id="rel-participacao">Participação da população</h3>
      {!percepcaoDisponivel && <p className="relatorios-nota">Dados de participação indisponíveis no momento.</p>}
      {percepcaoDisponivel && participacao.principais.length === 0 && (
        <p className="relatorios-nota">Nenhum distrito recebeu questionários ainda. Compartilhe o questionário para começar a comparação.</p>
      )}
      {percepcaoDisponivel && participacao.principais.length > 0 && (
        <ul className="relatorios-participacao">
          {participacao.principais.map((distrito) => (
            <li key={distrito.id}>
              <span>{distrito.nome}</span>
              <Barra valor={(distrito.totalQuestionarios / participacao.maximo) * 100} cor="var(--relatorios-percepcao)" />
              <b>{inteiro.format(distrito.totalQuestionarios)}</b>
            </li>
          ))}
        </ul>
      )}
      {percepcaoDisponivel && (
        <p className="relatorios-nota">
          {plural(participacao.semParticipacao, 'distrito ainda sem respostas', 'distritos ainda sem respostas')}.{' '}
          {plural(geral.distritosComPercepcao, 'distrito tem', 'distritos têm')} amostra suficiente para entrar no índice.
          Números indicam questionários, não pessoas.
        </p>
      )}
    </section>
  );
}

export default function VisaoGeral({ ranking, geral, faixas, servicos, participacao, percepcaoDisponivel, onVer, onAbrirPrioridades }) {
  return (
    <div className="relatorios-visao">
      {geral.simulado && <AvisoSimulado todos={geral.todosSimulados} />}
      {!percepcaoDisponivel && (
        <Aviso tipo="alerta">A percepção popular não pôde ser carregada. Os resultados usam apenas os dados oficiais.</Aviso>
      )}
      <Indicadores geral={geral} />
      <div className="relatorios-colunas">
        <div className="relatorios-coluna">
          <section className="relatorios-painel" aria-labelledby="rel-top">
            <h3 id="rel-top">Regiões mais afetadas</h3>
            <ol className="relatorios-lista">
              {ranking.filter((item) => item.posicao !== null).slice(0, 5).map((distrito) => (
                <LinhaRegiao key={distrito.id} distrito={distrito} onVer={onVer} marcarSimulado={geral.simulado && !geral.todosSimulados} />
              ))}
            </ol>
            <button type="button" className="relatorios-link" onClick={onAbrirPrioridades}>
              Ver ranking completo<ArrowRight size={16} aria-hidden="true" />
            </button>
          </section>
          <PainelServicos servicos={servicos} percepcaoDisponivel={percepcaoDisponivel} />
        </div>
        <div className="relatorios-coluna">
          <PainelFaixas faixas={faixas} geral={geral} />
          <PainelParticipacao participacao={participacao} geral={geral} percepcaoDisponivel={percepcaoDisponivel} />
        </div>
      </div>
      <Metodologia />
    </div>
  );
}
