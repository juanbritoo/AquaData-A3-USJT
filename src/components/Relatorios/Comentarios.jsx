import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LoaderCircle, MessageSquareText, TriangleAlert } from 'lucide-react';
import { buscarComentarios } from '../../services/api';
import { Aviso } from './componentes';
import { inteiro, plural } from './formatar';

const POR_PAGINA = 20;
const VINCULOS = {
  morador_mais_1_ano: 'Mora há mais de 1 ano',
  morador_menos_1_ano: 'Mora há menos de 1 ano',
  trabalha_estuda: 'Trabalha ou estuda na região',
  sem_vinculo_frequente: 'Sem vínculo frequente',
};
const dataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });

function formatarData(valor) {
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? '' : dataHora.format(data);
}

function itensValidos(lista) {
  return lista.filter((item) => Number.isSafeInteger(item?.id) && typeof item.nome_territorio === 'string'
    && typeof item.comentario === 'string' && item.comentario.trim() !== '');
}

function respostaValida(resposta) {
  return Array.isArray(resposta?.itens) && Number.isSafeInteger(resposta.total);
}

// Os textos são livres: sempre renderizados como texto (o React escapa), nunca como HTML.
export default function Comentarios({ tentativa }) {
  const [tentativaLocal, setTentativaLocal] = useState(0);
  const [resultado, setResultado] = useState(null);
  const [mais, setMais] = useState('ocioso');
  const controladorMais = useRef(null);
  const chave = `${tentativa}:${tentativaLocal}`;

  useEffect(() => {
    const controlador = new AbortController();
    buscarComentarios({ limite: POR_PAGINA, deslocamento: 0, signal: controlador.signal })
      .then((resposta) => {
        if (!respostaValida(resposta)) throw new Error('Resposta inesperada da API.');
        setResultado({ chave, itens: itensValidos(resposta.itens), total: resposta.total, recebidos: resposta.itens.length });
        setMais('ocioso');
      })
      .catch((erro) => {
        if (erro.name !== 'AbortError') setResultado({ chave, erro: true });
      });
    return () => {
      controlador.abort();
      controladorMais.current?.abort();
    };
  }, [chave]);

  function carregarMais() {
    controladorMais.current?.abort();
    const controlador = new AbortController();
    controladorMais.current = controlador;
    setMais('carregando');
    buscarComentarios({ limite: POR_PAGINA, deslocamento: resultado.recebidos, signal: controlador.signal })
      .then((resposta) => {
        if (!respostaValida(resposta)) throw new Error('Resposta inesperada da API.');
        setResultado((atual) => {
          if (atual?.chave !== chave) return atual;
          const existentes = new Set(atual.itens.map((item) => item.id));
          return {
            ...atual,
            // página vazia com o total ainda maior: encerra a lista em vez de oferecer "mostrar mais" para sempre
            total: resposta.itens.length === 0 ? atual.recebidos : resposta.total,
            recebidos: atual.recebidos + resposta.itens.length,
            itens: [...atual.itens, ...itensValidos(resposta.itens).filter((item) => !existentes.has(item.id))],
          };
        });
        setMais('ocioso');
      })
      .catch((erro) => {
        if (erro.name !== 'AbortError') setMais('erro');
      });
  }

  const carregando = resultado?.chave !== chave;
  const pronto = !carregando && !resultado.erro;
  const restantes = pronto ? Math.max(0, resultado.total - resultado.recebidos) : 0;

  return (
    <div className="relatorios-comentarios">
      <Aviso>
        Os comentários são opcionais e escritos livremente por quem respondeu o questionário. Não são moderados e não
        comprovam os fatos relatados.
      </Aviso>
      <section className="relatorios-painel" aria-labelledby="rel-comentarios">
        <h3 id="rel-comentarios">Comentários da população{pronto ? ` (${inteiro.format(resultado.total)})` : ''}</h3>

        {carregando && (
          <p className="relatorios-estado compacto" role="status"><LoaderCircle size={20} aria-hidden="true" />Carregando comentários...</p>
        )}
        {!carregando && resultado.erro && (
          <div className="relatorios-estado erro compacto" role="alert">
            <p><TriangleAlert size={20} aria-hidden="true" />Não foi possível carregar os comentários.</p>
            <button type="button" className="relatorios-link" onClick={() => setTentativaLocal((n) => n + 1)}>Tentar novamente</button>
          </div>
        )}
        {pronto && resultado.itens.length === 0 && (
          <p className="relatorios-vazio" role="status">
            <MessageSquareText size={20} aria-hidden="true" />
            Nenhum comentário ainda. Quando alguém escrever um relato ao final do questionário, ele aparece aqui.
          </p>
        )}
        {pronto && resultado.itens.length > 0 && (
          <>
            <ul className="relatorios-lista-comentarios">
              {resultado.itens.map((item) => (
                <li key={item.id} className="relatorios-comentario">
                  <div className="relatorios-comentario-autor">
                    <span className="relatorios-avatar" aria-hidden="true">{item.autor_iniciais || '?'}</span>
                    <strong>{item.autor_nome || 'Autor não identificado'}</strong>
                  </div>
                  <div className="relatorios-comentario-topo">
                    <strong>{item.nome_territorio}</strong>
                    {Object.hasOwn(VINCULOS, item.vinculo_territorial) && (
                      <span className="relatorios-vinculo">{VINCULOS[item.vinculo_territorial]}</span>
                    )}
                    <time dateTime={item.criado_em}>{formatarData(item.criado_em)}</time>
                  </div>
                  <p className="relatorios-comentario-texto">{item.comentario}</p>
                </li>
              ))}
            </ul>
            <div className="relatorios-rodape-lista">
              <span className="relatorios-nota">
                Mostrando {plural(resultado.itens.length, 'comentário', 'comentários')} de {inteiro.format(resultado.total)}
              </span>
              {mais === 'erro' && <span className="relatorios-nota erro-inline" role="alert">Não foi possível carregar mais.</span>}
              {restantes > 0 && (
                <button type="button" className="relatorios-link" onClick={carregarMais} disabled={mais === 'carregando'}>
                  {mais === 'carregando' ? 'Carregando...' : `Mostrar mais ${Math.min(POR_PAGINA, restantes)}`}
                  <ChevronDown size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
