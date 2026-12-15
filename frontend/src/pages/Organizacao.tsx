import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { BadgeRodada } from '../components/Badges';
import NovaRodadaForm from '../components/NovaRodadaForm';
import PainelOrganizador from '../components/PainelOrganizador';
import SorteioBrindes from '../components/SorteioBrindes';
import { api } from '../lib/api';
import { dataHora, moeda } from '../lib/format';
import type {
  Painel,
  Participantes,
  ResumoCompra,
  Rodada,
  SorteioRodada,
} from '../types';

const POLL_MS = 20_000;

interface DadosOrg {
  rodada: Rodada;
  painel: Painel;
  participantes: Participantes;
  resumoCompra: ResumoCompra;
  sorteio: SorteioRodada | null;
}

export default function Organizacao() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const isAdmin = usuario?.perfil === 'ADMIN';

  const [rodadasPermitidas, setRodadasPermitidas] = useState<Rodada[] | null>(null);
  const [rodadaAtivaAtual, setRodadaAtivaAtual] = useState<Rodada | null>(null);
  const [dados, setDados] = useState<DadosOrg | null>(null);
  const [acessoNegado, setAcessoNegado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const seq = useRef(0);

  const carregar = useCallback(async () => {
    const minha = ++seq.current;
    try {
      const [todas, ativa] = await Promise.all([api.rodadas(), api.rodadaAtiva()]);
      if (minha !== seq.current) return;

      setRodadaAtivaAtual(ativa);
      const minhas = isAdmin
        ? todas
        : todas.filter((r) => r.organizadorId === usuario?.id);
      setRodadasPermitidas(minhas);

      if (minhas.length === 0 && !isAdmin) {
        setAcessoNegado(true);
        setDados(null);
        setErro(null);
        return;
      }

      setAcessoNegado(false);

      // Se a URL especificou :id, carrega aquela rodada (se autorizada).
      // Caso contrario, foca APENAS na rodada ativa (se houver). Se nao houver
      // rodada ativa, mostra a tela limpa para abrir uma nova rodada!
      let alvo: Rodada | undefined;
      if (id) {
        const alvoId = Number(id);
        alvo = minhas.find((r) => r.id === alvoId);
        if (!alvo) {
          setAcessoNegado(true);
          setDados(null);
          return;
        }
      } else if (ativa) {
        alvo = minhas.find((r) => r.id === ativa.id);
      }

      if (!alvo) {
        setDados(null);
        setErro(null);
        return;
      }

      const podeSortear = ['FECHADO', 'COMPRADO', 'ENTREGUE'].includes(alvo.status);
      const [painel, participantes, resumoCompra, sorteio] = await Promise.all([
        api.painel(alvo.id),
        api.participantes(alvo.id),
        api.resumoCompra(alvo.id),
        podeSortear ? api.brindes(alvo.id) : Promise.resolve(null),
      ]);
      if (minha !== seq.current) return;

      setDados({ rodada: alvo, painel, participantes, resumoCompra, sorteio });
      setErro(null);
    } catch (e) {
      if (minha === seq.current) setErro(e instanceof Error ? e.message : String(e));
    }
  }, [id, isAdmin, usuario?.id]);

  useEffect(() => {
    void carregar();
    const t = setInterval(() => {
      if (!document.hidden) void carregar();
    }, POLL_MS);
    return () => clearInterval(t);
  }, [carregar]);

  if (acessoNegado) {
    return (
      <div className="card py-12 text-center space-y-3">
        <div className="text-4xl">🔒</div>
        <h1 className="text-lg font-bold text-stone-800">Acesso restrito ao organizador</h1>
        <p className="text-sm text-stone-500">
          Somente o organizador da rodada ou administradores podem acessar a página de Organização.
        </p>
        <div>
          <Link to="/" className="btn-primary">
            Voltar para a rodada ativa
          </Link>
        </div>
      </div>
    );
  }

  if (erro && !dados) {
    return (
      <div className="card text-center space-y-3">
        <p className="text-red-700">{erro}</p>
        <button className="btn-secondary" onClick={() => void carregar()}>
          Tentar novamente
        </button>
      </div>
    );
  }

  if (rodadasPermitidas === null) {
    return <p className="text-stone-500">Carregando organização…</p>;
  }

  const podeAbrirNova = isAdmin && !rodadaAtivaAtual;
  const anteriores = rodadasPermitidas.filter((r) => r.id !== rodadaAtivaAtual?.id);

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-cafe-700">📋 Organização</h1>
          <p className="text-sm text-stone-500">
            {dados
              ? 'Gerencie a rodada selecionada, pagamentos, compras na Nespresso e sorteios.'
              : 'Abra uma nova rodada de pedidos coletivos ou consulte uma rodada anterior.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {id && (
            <Link to="/organizacao" className="btn-secondary btn-sm">
              ← Voltar para Organização
            </Link>
          )}
          {dados && (
            <Link to={`/rodadas/${dados.rodada.id}`} className="btn-secondary btn-sm">
              Ver visão do participante →
            </Link>
          )}
        </div>
      </div>

      {/* Sem rodada ativa e sem :id selecionado => Foco total em abrir nova rodada */}
      {!dados ? (
        <div className="space-y-6">
          {podeAbrirNova ? (
            <NovaRodadaForm
              onCriada={(nova) => {
                navigate(`/organizacao/${nova.id}`);
              }}
            />
          ) : (
            <div className="card py-10 text-center space-y-2">
              <div className="text-4xl">☕</div>
              <h2 className="text-base font-semibold text-stone-700">
                Nenhuma rodada ativa sob sua organização no momento.
              </h2>
              <p className="text-sm text-stone-500">
                Quando um administrador abrir uma rodada e delegar a organização para você, ela
                aparecerá aqui.
              </p>
            </div>
          )}

          {anteriores.length > 0 && (
            <section className="card space-y-3">
              <h2 className="text-sm font-semibold text-stone-700">
                Consultar rodadas anteriores
              </h2>
              <div className="divide-y divide-stone-100">
                {anteriores.slice(0, 10).map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-stone-400">#{r.id}</span>
                      <span className="font-medium text-stone-800">{r.titulo}</span>
                      <BadgeRodada status={r.status} />
                    </div>
                    <div className="flex items-center gap-3 text-xs text-stone-500">
                      <span>{dataHora(r.dataAbertura)}</span>
                      <Link
                        to={`/organizacao/${r.id}`}
                        className="font-medium text-cafe-600 hover:underline"
                      >
                        Gerenciar / Ver →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <>
          {/* Seletor discreto se o organizador quiser alternar para outra rodada */}
          {rodadasPermitidas.length > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs">
              <span className="text-stone-500">Rodada selecionada:</span>
              <select
                aria-label="Trocar rodada"
                className="input w-auto py-1 text-xs font-medium"
                value={dados.rodada.id}
                onChange={(e) => navigate(`/organizacao/${e.target.value}`)}
              >
                {rodadasPermitidas.map((r) => (
                  <option key={r.id} value={r.id}>
                    #{r.id} · {r.titulo} ({r.status})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Resumo compacto da rodada selecionada */}
          <section className="card space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-stone-900">
                    #{dados.rodada.id} · {dados.rodada.titulo}
                  </h2>
                  <BadgeRodada status={dados.rodada.status} />
                </div>
                <p className="mt-1 text-xs text-stone-500">
                  Aberta em {dataHora(dados.rodada.dataAbertura)}
                  {dados.rodada.dataFechamento &&
                    ` · fechada em ${dataHora(dados.rodada.dataFechamento)}`}
                  {dados.rodada.organizadorNome &&
                    ` · Organizador: ${dados.rodada.organizadorNome}`}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div className="rounded-lg bg-cafe-600 p-3 text-white">
                <dt className="text-xs text-cafe-100">Compra na Nespresso</dt>
                <dd className="text-lg font-bold">
                  {moeda(dados.painel.resumo.valorCompraNespresso)}
                </dd>
              </div>
              <div className="rounded-lg bg-stone-50 p-3">
                <dt className="text-xs text-stone-500">Caixas fechadas</dt>
                <dd className="text-lg font-bold text-stone-800">
                  {dados.painel.resumo.totalCaixasFechadas}
                </dd>
              </div>
              <div className="rounded-lg bg-stone-50 p-3">
                <dt className="text-xs text-stone-500">Participantes</dt>
                <dd className="text-lg font-bold text-stone-800">
                  {dados.participantes.participantes.length}
                </dd>
              </div>
              <div className="rounded-lg bg-stone-50 p-3">
                <dt className="text-xs text-stone-500">Pagamentos confirmados</dt>
                <dd className="text-lg font-bold text-emerald-700">
                  {
                    dados.participantes.participantes.filter((p) => p.statusPagamento === 'PAGO')
                      .length
                  }{' '}
                  / {dados.participantes.participantes.length}
                </dd>
              </div>
            </dl>
          </section>

          <PainelOrganizador
            rodada={dados.rodada}
            participantes={dados.participantes}
            resumoCompra={dados.resumoCompra}
            onChange={() => void carregar()}
          />

          {dados.sorteio && (
            <SorteioBrindes
              rodadaTitulo={dados.rodada.titulo}
              sorteio={dados.sorteio}
              usuarioId={usuario!.id}
              onChange={(s) => setDados((d) => (d ? { ...d, sorteio: s } : d))}
            />
          )}
        </>
      )}
    </div>
  );
}
