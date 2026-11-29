import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function PrivacidadeTermos() {
  const { pathname } = useLocation();
  const { usuario, tema, alternarTema } = useAuth();
  const ehTermos = pathname === '/termos';

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="text-lg font-bold text-cafe-700">
            ☕ Cafezinho Infor
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void alternarTema()}
              className="btn-secondary btn-sm"
              title="Alternar tema claro e escuro"
            >
              {tema === 'escuro' ? '☀️' : '🌙'}
            </button>
            <Link to={usuario ? '/painel' : '/'} className="btn-secondary btn-sm">
              ← Voltar
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-cafe-700">
              {ehTermos ? 'Termos de Uso' : 'Política de Privacidade (LGPD)'}
            </h1>
            <p className="text-xs text-stone-500">
              Cafezinho Infor · Studios Melk · Em conformidade com a Lei nº 13.709/2018 (LGPD)
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1 shadow-sm">
            <Link
              to="/privacidade"
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                !ehTermos
                  ? 'bg-cafe-600 text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              🔒 Privacidade
            </Link>
            <Link
              to="/termos"
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                ehTermos
                  ? 'bg-cafe-600 text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              📄 Termos de Uso
            </Link>
          </div>
        </div>

        {!ehTermos ? (
          <article className="card space-y-5 p-6 text-sm leading-relaxed text-stone-700">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-stone-900">1. Quem somos</h2>
              <p>
                O <strong>Cafezinho Infor</strong> é uma plataforma sem fins lucrativos desenvolvida
                pela <strong>Studios Melk</strong> para organizar pedidos coletivos de cápsulas
                Nespresso entre colegas e amigos, dividindo caixas fechadas com transparência.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-stone-900">2. Quais dados coletamos</h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  <strong>Dados de identificação e acesso:</strong> nome de cadastro, nome de
                  exibição (editável), endereço de e-mail e senha armazenada exclusivamente como
                  hash criptográfico <strong>Argon2id</strong> (nunca em texto puro).
                </li>
                <li>
                  <strong>Preferências da conta:</strong> tema visual (claro/escuro) e opção de
                  recebimento de e-mails sobre rodadas de café.
                </li>
                <li>
                  <strong>Dados operacionais das rodadas:</strong> sabores e quantidades pedidas,
                  status de pagamento, contribuições opcionais à caixinha do site e participação em
                  sorteios de brindes.
                </li>
                <li>
                  <strong>Dados de recebimento (somente organizadores):</strong> chave PIX/PIX Copia
                  e Cola e dados bancários informados voluntariamente por quem organiza rodadas.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-stone-900">
                3. Finalidade e base legal (Art. 7º da LGPD)
              </h2>
              <p>
                Seus dados são utilizados exclusivamente para: (i) autenticar sua conta e proteger o
                acesso; (ii) calcular o rateio exato das caixas fechadas em cada rodada; (iii)
                enviar avisos operacionais por e-mail (quando habilitados por você); e (iv)
                compartilhar sua identidade de login de forma segura com outros aplicativos do
                ecossistema <strong>Studios Melk</strong>, quando aplicável.
              </p>
              <p>
                Não vendemos, alugamos nem compartilhamos seus dados com terceiros para fins
                publicitários ou comerciais.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-stone-900">
                4. Operadores e infraestrutura
              </h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  <strong>Railway:</strong> hospedagem da aplicação e bancos de dados MySQL.
                </li>
                <li>
                  <strong>Brevo:</strong> envio de e-mails transacionais (confirmação de cadastro,
                  recuperação de senha e avisos de rodadas).
                </li>
                <li>
                  <strong>Google Identity Services:</strong> utilizado apenas se você optar por
                  entrar ou se cadastrar usando sua conta Google.
                </li>
                <li>
                  <strong>Studios Melk Auth:</strong> banco de contas compartilhado para manter seu
                  login, senha e tema sincronizados entre os aplicativos Studios Melk.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-stone-900">
                5. Seus direitos como titular (Art. 18 da LGPD)
              </h2>
              <p>A qualquer momento, diretamente no seu <strong>Painel</strong>, você pode:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  <strong>Acesso e portabilidade:</strong> baixar uma cópia completa dos seus dados
                  e histórico em formato <strong>JSON</strong>.
                </li>
                <li>
                  <strong>Correção:</strong> editar seu nome de exibição e preferências.
                </li>
                <li>
                  <strong>Revogação de comunicações:</strong> desativar o recebimento de e-mails
                  sobre rodadas de café com um clique.
                </li>
                <li>
                  <strong>Eliminação / Anonimização definitiva:</strong> encerrar sua conta no
                  Cafezinho Infor, anonimizando definitivamente seus dados pessoais (preservando
                  apenas os totais financeiros anônimos de rodadas já encerradas como{' '}
                  <em>&ldquo;Usuário removido&rdquo;</em>, conforme Art. 16 da LGPD).
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-stone-900">6. Contato e Encarregado (DPO)</h2>
              <p>
                Para dúvidas, solicitações ou exercício de direitos previstos na LGPD, entre em
                contato com os administradores do <strong>Cafezinho Infor / Studios Melk</strong>{' '}
                pelo canal interno da equipe ou respondendo aos avisos oficiais da plataforma.
              </p>
            </section>
          </article>
        ) : (
          <article className="card space-y-5 p-6 text-sm leading-relaxed text-stone-700">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-stone-900">1. Objeto</h2>
              <p>
                O <strong>Cafezinho Infor</strong> é uma ferramenta colaborativa para organização de
                compras coletivas de cápsulas Nespresso. A plataforma não realiza vendas diretas,
                não atua como intermediadora financeira nem possui vínculo oficial com a Nestlé /
                Nespresso.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-stone-900">2. Cadastro e aprovação</h2>
              <p>
                O acesso é restrito a participantes convidados ou com e-mail pertencente aos
                domínios de confiança configurados pela administração. Cadastros de outros domínios
                ficam sujeitos à aprovação manual de um administrador.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-stone-900">
                3. Funcionamento das rodadas e pagamentos
              </h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Os pedidos são consolidados por sabor em múltiplos de caixa fechada (ex.: 50
                  cápsulas). Apenas cápsulas que completarem caixa fechada entram na compra e na
                  cobrança.
                </li>
                <li>
                  Após o fechamento da rodada, cada participante realiza o pagamento diretamente ao
                  organizador da rodada pelos dados PIX/bancários informados.
                </li>
                <li>
                  A contribuição à <strong>Caixinha para o Cafezinho Infor</strong> é 100% opcional
                  e só é contabilizada quando o participante possui pelo menos uma caixa fechada na
                  rodada.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-stone-900">4. Sorteio de brindes</h2>
              <p>
                Quando a compra coletiva gera brindes, o sorteio é conduzido de forma transparente e
                auditável (com semente criptográfica pública e hash SHA-256) entre os participantes
                elegíveis da rodada que não desistiram do brinde.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-stone-900">
                5. Encerramento de conta e privacidade
              </h2>
              <p>
                Você pode exportar seus dados ou encerrar sua conta a qualquer momento no seu
                Painel. O tratamento de dados pessoais segue nossa{' '}
                <Link to="/privacidade" className="font-medium text-cafe-600 underline">
                  Política de Privacidade (LGPD)
                </Link>
                .
              </p>
            </section>
          </article>
        )}
      </main>

      <footer className="border-t border-stone-200 bg-white py-3 text-center text-xs text-stone-400">
        Cafezinho Infor · Desenvolvido por{' '}
        <span className="font-semibold text-cafe-700">Studios Melk</span> ·{' '}
        <Link to="/privacidade" className="hover:text-cafe-700 hover:underline">
          Privacidade
        </Link>{' '}
        ·{' '}
        <Link to="/termos" className="hover:text-cafe-700 hover:underline">
          Termos
        </Link>
      </footer>
    </div>
  );
}
