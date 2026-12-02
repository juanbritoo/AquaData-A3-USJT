import { useCallback, useEffect, useRef, useState } from 'react';
import { Building2, ClipboardList, FileChartColumn, Layers, LockKeyhole, Map as MapIcon, MapPin, RotateCcw } from 'lucide-react';

import Map from "./components/Map/Map";
import { CardIndicador } from "./components/IndicadoresDistrito";
import PainelComparativo from "./components/PainelComparativo/PainelComparativo";
import SeletorDistrito from "./components/SeletorDistrito/SeletorDistrito";
import Questionario from "./components/Questionario/Questionario";
import AuthModal from "./components/Auth/AuthModal";
import ContaUsuario from "./components/Auth/ContaUsuario";
import { useAuth } from "./auth/useAuth";
import Relatorios from "./components/Relatorios/Relatorios";

import logoImg from './logo_whiteVersion.png';
import { buscarDistritos, buscarSaneamento } from "./services/api";
import "./App.css";

function App() {
  const { autenticado, carregando: carregandoSessao } = useAuth();
  const [mostrarQuestionario, setMostrarQuestionario] = useState(false);
  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [mensagemLogin, setMensagemLogin] = useState("");
  const [destinoAposLogin, setDestinoAposLogin] = useState(null);
  const [camadaPopular, setCamadaPopular] = useState(false);
  const [sessaoAnterior, setSessaoAnterior] = useState(autenticado);
  const [mostrarRelatorios, setMostrarRelatorios] = useState(false);
  const [distritoSelecionado, setDistritoSelecionado] = useState(null);
  const [dadosSaneamento, setDadosSaneamento] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erroAPI, setErroAPI] = useState("");
  const [distritos, setDistritos] = useState([]);
  const [carregandoDistritos, setCarregandoDistritos] = useState(true);
  const [erroDistritos, setErroDistritos] = useState("");
  const painelRef = useRef(null);
  const [abaPainel, setAbaPainel] = useState('oficiais');
  if (sessaoAnterior !== autenticado) {
    setSessaoAnterior(autenticado);
    if (!autenticado) {
      setMostrarQuestionario(false);
      setMostrarRelatorios(false);
      setCamadaPopular(false);
      setAbaPainel('oficiais');
      setDestinoAposLogin(null);
    }
  }
  const selecionarNoMapa = useCallback((distrito, aba) => {
    setDistritoSelecionado(distrito);
    if (aba === 'comparativa' && autenticado) {
      setAbaPainel('comparativa');
      requestAnimationFrame(() => {
        const guia = painelRef.current?.querySelector('[role="tab"][aria-selected="true"]');
        guia?.focus({ preventScroll: true });
        guia?.scrollIntoView({ block: 'nearest' });
      });
    }
  }, [autenticado]);

  useEffect(() => {
    // A identificacao deve aparecer mesmo se os indicadores estavam rolados.
    painelRef.current.scrollTop = 0;
  }, [distritoSelecionado]);

  useEffect(() => {
    const controller = new AbortController();

    buscarDistritos({ signal: controller.signal })
      .then((dados) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(dados) || dados.some((distrito) =>
          !distrito || typeof distrito.id_territorial !== 'string' || typeof distrito.nome !== 'string'
        )) {
          throw new Error('Lista de distritos inválida.');
        }
        setDistritos(dados);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setErroDistritos('Não foi possível carregar os distritos. Selecione pelo mapa.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCarregandoDistritos(false);
      });

    return () => controller.abort();
  }, []);

  // ===================================  // BUSCAR DADOS DE SANEAMENTO NA API
  // ===================================
  useEffect(() => {
    buscarSaneamento("municipio")
      .then((dados) => {
        setDadosSaneamento(dados);
      })
      .catch((erro) => {
        console.error("Erro ao buscar saneamento:", erro);
        setErroAPI("Não foi possível carregar os dados de saneamento.");
      })
      .finally(() => {
        setCarregando(false);
      });
  }, []);

  // ===================================  // LOGIN E PERMISSÕES
  // ===================================
  function abrirLogin() {
    setMensagemLogin("");
    setDestinoAposLogin(null);
    setMostrarLogin(true);
  }

  function abrirDestino(destino) {
    if (destino === 'questionario') setMostrarQuestionario(true);
    else if (destino === 'relatorios') setMostrarRelatorios(true);
    else if (destino === 'camada') setCamadaPopular(true);
    else if (destino === 'popular' || destino === 'comparativa') setAbaPainel(destino);
  }

  function solicitarAcesso(destino) {
    if (carregandoSessao) return;
    if (autenticado) {
      abrirDestino(destino);
      return;
    }
    setMensagemLogin("Entre ou cadastre-se para acessar esta funcionalidade.");
    setDestinoAposLogin(destino);
    setMostrarLogin(true);
  }

  const fecharLogin = useCallback(() => {
    setMostrarLogin(false);
    setDestinoAposLogin(null);
  }, []);

  function aoAutenticar() {
    abrirDestino(destinoAposLogin);
    setDestinoAposLogin(null);
  }

  // ===================================  // RENDERIZAÇÃO
  // ===================================
  return (
    <div
      className="app-shell"
      style={{
        display: 'flex',
        flexDirection: 'column',
        margin: 0
      }}
    >

      <header className="app-header">
        <img className="app-logo" src={logoImg} alt="Logo GeoSaneamento" />
        <nav className="app-navigation" aria-label="Navegação principal">
          <button type="button" className="app-nav-item" aria-current={!mostrarRelatorios && !mostrarQuestionario ? 'page' : undefined}
            onClick={() => { setMostrarRelatorios(false); setMostrarQuestionario(false); }}>
            <MapIcon size={22} aria-hidden="true" />Mapa
          </button>
          <button type="button" className="app-nav-item" aria-current={mostrarRelatorios && autenticado ? 'page' : undefined}
            onClick={() => solicitarAcesso('relatorios')}>
            <FileChartColumn size={22} aria-hidden="true" />Relatórios
            {!autenticado && <LockKeyhole size={14} aria-label="Requer login" />}
          </button>
          <button type="button" className="app-nav-item" aria-current={mostrarQuestionario && autenticado ? 'page' : undefined}
            onClick={() => solicitarAcesso('questionario')}>
            <ClipboardList size={22} aria-hidden="true" />Questionário
            {!autenticado && <LockKeyhole size={14} aria-label="Requer login" />}
          </button>
        </nav>
        <div className="app-header-actions">
          <div className="district-selector">
            <SeletorDistrito distritos={distritos} value={distritoSelecionado} onChange={setDistritoSelecionado} label="Selecione um distrito" loading={carregandoDistritos} error={erroDistritos} allowClear />
          </div>
          <ContaUsuario onEntrar={abrirLogin} />
        </div>
      </header>

      {/* ====================================== */}
      {/* ÁREA INFERIOR */}
      {/* ====================================== */}

      <div className="app-workspace">

        {/* ==================================== */}
        {/* BARRA LATERAL */}
        {/* ==================================== */}

        <aside
          ref={painelRef}
          className="app-sidebar"
        >
          <section className="territorial-panel" aria-live="polite" aria-label="Informações territoriais">
            <h2>Informações de Saneamento</h2>
            {distritoSelecionado && (
              <>
                <h3 className="territorial-name">
                  <MapPin size={24} aria-hidden="true" />
                  {distritoSelecionado.nome}
                </h3>
                <dl className="territorial-details">
                  <div>
                    <dt><MapIcon size={20} aria-hidden="true" />Código territorial</dt>
                    <dd>{distritoSelecionado.id_territorial}</dd>
                  </div>
                  <div>
                    <dt><Building2 size={20} aria-hidden="true" />Município</dt>
                    <dd>São Paulo</dd>
                  </div>
                  <div>
                    <dt><Layers size={20} aria-hidden="true" />UF</dt>
                    <dd>SP</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  className="territorial-clear"
                  onClick={() => setDistritoSelecionado(null)}
                  aria-label="Limpar seleção distrital"
                >
                  <RotateCcw size={18} aria-hidden="true" />
                  Limpar seleção
                </button>
              </>
            )}
          </section>

          {distritoSelecionado ? (
              <PainelComparativo
                key={distritoSelecionado.id_territorial}
                idTerritorial={distritoSelecionado.id_territorial}
                aba={autenticado ? abaPainel : 'oficiais'}
                autenticado={autenticado}
                onMudarAba={(aba) => aba === 'oficiais' ? setAbaPainel(aba) : solicitarAcesso(aba)}
              />
          ) : (
            <section className="indicators-section" aria-label="Indicadores municipais">
              <h3>Indicadores municipais</h3>
              {carregando && (
                <p className="indicator-state" role="status">Carregando indicadores municipais...</p>
              )}
              {erroAPI && (
                <p className="indicator-state" role="alert">{erroAPI}</p>
              )}
              {!carregando && !erroAPI && (
                <>
                  {!dadosSaneamento?.territorios?.length && (
                    <p className="indicator-state">Nenhum indicador disponível para o município de São Paulo. Isso não significa ausência de saneamento.</p>
                  )}
                  {dadosSaneamento?.territorios?.map((territorio) => (
                    <div key={territorio.id_territorial}>
                      <p className="indicator-territory">Município: <strong>{territorio.nome}</strong></p>
                      {territorio.indicadores.length === 0 ? (
                        <p className="indicator-state">
                          Nenhum indicador disponível para este município. Isso não significa ausência de saneamento.
                        </p>
                      ) : (
                        <details className="municipal-series">
                          <summary>Consultar todas as séries ({territorio.indicadores.length})</summary>
                          {territorio.indicadores.map((indicador, index) => (
                            <CardIndicador key={`${indicador.codigo}-${indicador.periodo}-${index}`} indicador={indicador} />
                          ))}
                        </details>
                      )}
                    </div>
                  ))}
                </>
              )}
            </section>
          )}

        </aside>

        {/* ==================================== */}
        {/* MAPA */}
        {/* ==================================== */}

        <main
          className="app-map"
        >

          <div
            className="map-area"
          >
            <Map
              distritoSelecionado={distritoSelecionado}
              onSelecionarDistrito={selecionarNoMapa}
              autenticado={autenticado}
              camadaPopular={camadaPopular && autenticado}
              onAlternarCamada={() => camadaPopular ? setCamadaPopular(false) : solicitarAcesso('camada')}
            />
          </div>

        </main>

      </div>

      {/* ====================================== */}
      {/* QUESTIONÁRIO */}
      {/* ====================================== */}

      <Relatorios
        aberto={mostrarRelatorios && autenticado}
        onFechar={() => setMostrarRelatorios(false)}
        onVerDistrito={(distrito, aba) => {
          selecionarNoMapa(distrito, aba);
          setMostrarRelatorios(false);
        }}
      />

      <Questionario
        aberto={mostrarQuestionario && autenticado}
        onFechar={() => setMostrarQuestionario(false)}
        distritos={distritos}
        distritoSelecionado={distritoSelecionado}
      />

      {/* ====================================== */}
      {/* LOGIN / CADASTRO */}
      {/* ====================================== */}

      {mostrarLogin && (
        <AuthModal
          mensagem={mensagemLogin}
          onSucesso={aoAutenticar}
          onFechar={fecharLogin}
        />
      )}

    </div>
  );
}

export default App;