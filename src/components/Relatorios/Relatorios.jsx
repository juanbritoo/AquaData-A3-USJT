import { useEffect, useMemo, useRef, useState } from 'react';
import { FileChartColumn, GitCompareArrows, LayoutDashboard, ListOrdered, LoaderCircle, MessageSquareText, RefreshCw, TriangleAlert, X } from 'lucide-react';
import { buscarCorrelacao, buscarSaneamento } from '../../services/api';
import {
  PASSO_LISTA, construirDistritos, contarSituacao, distribuirPorFaixa, listarDivergencias, rankear,
  resumirGeral, resumirParticipacao, resumirServicos,
} from './analise';
import VisaoGeral from './VisaoGeral';
import Prioridades from './Prioridades';
import Divergencias from './Divergencias';
import Comentarios from './Comentarios';
import './Relatorios.css';

const ABAS = [
  ['visao', 'Visão geral', LayoutDashboard],
  ['prioridades', 'Regiões prioritárias', ListOrdered],
  ['divergencias', 'Divergências', GitCompareArrows],
  ['comentarios', 'Comentários', MessageSquareText],
];

export default function Relatorios({ aberto, ...props }) {
  return aberto ? <PainelRelatorios {...props} /> : null;
}

function PainelRelatorios({ onFechar, onVerDistrito }) {
  const [aba, setAba] = useState('visao');
  const [servico, setServico] = useState(null);
  const [limite, setLimite] = useState(PASSO_LISTA);
  const [consulta, setConsulta] = useState({ estado: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const dependeDaAnalise = aba !== 'comentarios';   // a aba Comentários tem a própria consulta
  const modalRef = useRef(null);
  const tituloRef = useRef(null);
  const conteudoRef = useRef(null);

  // Mesma mecânica do modal do questionário: bloqueia o fundo e devolve o foco ao fechar.
  useEffect(() => {
    const anterior = document.activeElement;
    const overlay = modalRef.current.parentElement;
    const irmaos = [...overlay.parentElement.children].filter((el) => el !== overlay);
    const inertes = irmaos.map((el) => el.inert);
    irmaos.forEach((el) => { el.inert = true; });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    tituloRef.current?.focus();
    return () => {
      irmaos.forEach((el, i) => { el.inert = inertes[i]; });
      document.body.style.overflow = overflow;
      anterior?.focus();
    };
  }, []);

  useEffect(() => {
    conteudoRef.current?.scrollTo({ top: 0 });
  }, [aba, servico]);

  // Em telas estreitas a barra de abas rola na horizontal: mantém a aba ativa à vista.
  useEffect(() => {
    document.getElementById(`relatorios-aba-${aba}`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [aba]);

  useEffect(() => {
    const controlador = new AbortController();
    const { signal } = controlador;
    Promise.allSettled([
      buscarSaneamento('distrito', undefined, undefined, undefined, { signal }),
      buscarCorrelacao({ signal }),
    ]).then(([saneamento, correlacao]) => {
      if (signal.aborted) return;
      const oficialValido = saneamento.status === 'fulfilled' && saneamento.value?.escala === 'distrito'
        && Array.isArray(saneamento.value.territorios);
      if (!oficialValido) {
        setConsulta({ estado: 'erro' });
        return;
      }
      // Sem a percepção popular o relatório continua útil, só com os dados oficiais.
      const percepcaoValida = correlacao.status === 'fulfilled' && Array.isArray(correlacao.value?.distritos);
      setConsulta({
        estado: 'pronto',
        saneamento: saneamento.value,
        correlacao: percepcaoValida ? correlacao.value : null,
      });
    });
    return () => controlador.abort();
  }, [tentativa]);

  const analise = useMemo(() => {
    if (consulta.estado !== 'pronto') return null;
    const distritos = construirDistritos(consulta.saneamento, consulta.correlacao);
    const rankingGeral = rankear(distritos);
    return {
      distritos,
      rankingGeral,
      geral: resumirGeral(rankingGeral),
      faixas: distribuirPorFaixa(rankingGeral),
      servicos: resumirServicos(distritos),
      participacao: resumirParticipacao(distritos),
      divergencias: listarDivergencias(distritos),
      situacao: contarSituacao(distritos),
      percepcaoDisponivel: consulta.correlacao !== null,
    };
  }, [consulta]);

  const rankingDoFiltro = useMemo(() => {
    if (!analise) return [];
    return servico ? rankear(analise.distritos, servico) : analise.rankingGeral;
  }, [analise, servico]);

  function recarregar() {
    setConsulta({ estado: 'carregando' });
    setTentativa((n) => n + 1);
  }

  function escolherServico(codigo) {
    setServico(codigo);
    setLimite(PASSO_LISTA);
  }

  const verNoMapa = (distrito, abaDoPainel) => onVerDistrito({ id_territorial: distrito.id, nome: distrito.nome }, abaDoPainel);

  function teclado(evento) {
    if (evento.key === 'Escape') { evento.preventDefault(); onFechar(); return; }
    if (evento.key !== 'Tab') return;
    const controles = [...modalRef.current.querySelectorAll('button:not(:disabled), summary, [tabindex="0"]')]
      .filter((el) => el.tabIndex >= 0 && el.getClientRects().length);
    if (controles.length === 0) { evento.preventDefault(); tituloRef.current?.focus(); return; }
    const primeiro = controles[0];
    const ultimo = controles.at(-1);
    const noTitulo = document.activeElement === tituloRef.current;
    if (evento.shiftKey && (document.activeElement === primeiro || noTitulo)) {
      evento.preventDefault(); ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault(); primeiro.focus();
    }
  }

  function navegarAbas(evento, indice) {
    let destino;
    if (evento.key === 'ArrowRight') destino = (indice + 1) % ABAS.length;
    if (evento.key === 'ArrowLeft') destino = (indice + ABAS.length - 1) % ABAS.length;
    if (evento.key === 'Home') destino = 0;
    if (evento.key === 'End') destino = ABAS.length - 1;
    if (destino === undefined) return;
    evento.preventDefault();
    setAba(ABAS[destino][0]);
    evento.currentTarget.parentElement.children[destino].focus();
  }

  return (
    <div className="relatorios-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <section ref={modalRef} className="relatorios-modal" role="dialog" aria-modal="true" aria-labelledby="relatorios-titulo" onKeyDown={teclado}>
        <header className="relatorios-header">
          <div className="relatorios-identidade">
            <span className="relatorios-icone"><FileChartColumn size={24} aria-hidden="true" /></span>
            <div>
              <h2 id="relatorios-titulo" ref={tituloRef} tabIndex={-1}>Relatórios</h2>
              <p>Regiões mais afetadas e painel de controle</p>
            </div>
          </div>
          <div className="relatorios-comandos">
            <button type="button" className="relatorios-icone-botao" onClick={recarregar} disabled={consulta.estado === 'carregando'} aria-label="Atualizar relatórios">
              <RefreshCw size={20} aria-hidden="true" />
            </button>
            <button type="button" className="relatorios-icone-botao" onClick={onFechar} aria-label="Fechar relatórios">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="relatorios-abas" role="tablist" aria-label="Seções do relatório">
          {ABAS.map(([id, titulo, Icone], indice) => (
            <button key={id} type="button" role="tab" id={`relatorios-aba-${id}`} aria-controls="relatorios-painel"
              aria-selected={aba === id} tabIndex={aba === id ? 0 : -1}
              onKeyDown={(e) => navegarAbas(e, indice)} onClick={() => setAba(id)}>
              <Icone size={18} aria-hidden="true" /><span>{titulo}</span>
            </button>
          ))}
        </div>

        <div className="relatorios-conteudo" ref={conteudoRef} role="tabpanel" id="relatorios-painel" aria-labelledby={`relatorios-aba-${aba}`}>
          {dependeDaAnalise && consulta.estado === 'carregando' && (
            <p className="relatorios-estado" role="status"><LoaderCircle size={20} aria-hidden="true" />Carregando relatórios...</p>
          )}
          {dependeDaAnalise && consulta.estado === 'erro' && (
            <div className="relatorios-estado erro" role="alert">
              <p><TriangleAlert size={20} aria-hidden="true" />Não foi possível carregar os dados dos distritos. Verifique a conexão com a API e tente novamente.</p>
              <button type="button" className="relatorios-link" onClick={recarregar}>Tentar novamente</button>
            </div>
          )}
          {analise && aba === 'visao' && (
            <VisaoGeral ranking={analise.rankingGeral} geral={analise.geral} faixas={analise.faixas} servicos={analise.servicos}
              participacao={analise.participacao} percepcaoDisponivel={analise.percepcaoDisponivel}
              onVer={(d) => verNoMapa(d)} onAbrirPrioridades={() => setAba('prioridades')} />
          )}
          {analise && aba === 'prioridades' && (
            <Prioridades ranking={rankingDoFiltro} servico={servico} onServico={escolherServico} limite={limite}
              onMais={() => setLimite((n) => n + PASSO_LISTA)} simulado={analise.geral.simulado}
              todosSimulados={analise.geral.todosSimulados} onVer={(d) => verNoMapa(d)} />
          )}
          {aba === 'comentarios' && <Comentarios tentativa={tentativa} />}
          {analise && aba === 'divergencias' && (
            <Divergencias divergencias={analise.divergencias} situacao={analise.situacao} total={analise.geral.totalDistritos}
              percepcaoDisponivel={analise.percepcaoDisponivel} simulado={analise.geral.simulado}
              onAnalisar={(d) => verNoMapa(d, 'comparativa')} />
          )}
        </div>
      </section>
    </div>
  );
}
