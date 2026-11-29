import { ChevronDown, ListFilter } from 'lucide-react';
import { IconeIndicador } from '../IndicadoresDistrito';
import { PASSO_LISTA, SERVICOS } from './analise';
import { AvisoSimulado, LinhaRegiao, Metodologia } from './componentes';
import { inteiro } from './formatar';

export default function Prioridades({ ranking, servico, onServico, limite, onMais, simulado, todosSimulados, onVer }) {
  const comIndice = ranking.filter((item) => item.posicao !== null);
  const visiveis = comIndice.slice(0, limite);
  const titulo = servico ? SERVICOS.find((item) => item.codigo === servico)?.titulo : 'todos os serviços';
  return (
    <div className="relatorios-prioridades">
      {simulado && <AvisoSimulado todos={todosSimulados} />}
      <div className="relatorios-filtro" role="group" aria-label="Filtrar ranking por serviço">
        <span className="relatorios-filtro-titulo"><ListFilter size={16} aria-hidden="true" />Serviço</span>
        <button type="button" aria-pressed={servico === null} onClick={() => onServico(null)}>Todos</button>
        {SERVICOS.map((item) => (
          <button key={item.codigo} type="button" aria-pressed={servico === item.codigo} onClick={() => onServico(item.codigo)}>
            <IconeIndicador codigo={item.codigo} size={16} />{item.curto}
          </button>
        ))}
      </div>
      <section className="relatorios-painel" aria-labelledby="rel-ranking">
        <h3 id="rel-ranking">Regiões mais afetadas: {titulo}</h3>
        <p className="relatorios-nota">Do menor para o maior índice de cobertura. Quanto menor, mais afetada a região.</p>
        {visiveis.length === 0 ? (
          <p className="relatorios-nota" role="status">Nenhum distrito com dados para este serviço.</p>
        ) : (
          <ol className="relatorios-lista" aria-live="polite">
            {visiveis.map((distrito) => <LinhaRegiao key={distrito.id} distrito={distrito} onVer={onVer} marcarSimulado={simulado && !todosSimulados} />)}
          </ol>
        )}
        <div className="relatorios-rodape-lista">
          <span className="relatorios-nota">Mostrando {inteiro.format(visiveis.length)} de {inteiro.format(comIndice.length)} distritos</span>
          {limite < comIndice.length && (
            <button type="button" className="relatorios-link" onClick={onMais}>
              Mostrar mais {Math.min(PASSO_LISTA, comIndice.length - limite)}<ChevronDown size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </section>
      <Metodologia />
    </div>
  );
}
