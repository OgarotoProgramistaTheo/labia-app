import { generatePath, Link, useLoaderData } from 'react-router';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { site } from '@/config/site';
import { useTituloDaPagina } from '@/hooks/useTituloDaPagina';
import { rotas } from '@/routes/paths';
import { trilhasDoIndice, type carregarTrilha, type carregarUnidade } from './dados';

/**
 * Páginas públicas do conteúdo (/aprender): o que se aprende em cada trilha, com os cartões das lições.
 * Servem pra quem chega pelo Google ou por uma IA. As respostas ficam no app, que é o jogo.
 */

const linkTrilha = (trilha: string) => generatePath(rotas.aprenderTrilha, { trilha });
const linkUnidade = (trilha: string, unidade: string) =>
  generatePath(rotas.aprenderUnidade, { trilha, unidade });

function Migalhas({ itens }: { itens: { nome: string; para?: string }[] }) {
  const dados = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: itens.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.nome,
      ...(it.para ? { item: `${site.url}${it.para}` } : {}),
    })),
  });
  return (
    <nav className="aprender-migalhas" aria-label="Você está em">
      <ol>
        {itens.map((it) => (
          <li key={it.nome}>
            {it.para ? <Link to={it.para}>{it.nome}</Link> : <span aria-current="page">{it.nome}</span>}
          </li>
        ))}
      </ol>
      <script type="application/ld+json">{dados}</script>
    </nav>
  );
}

function Chamada({ texto }: { texto: string }) {
  return (
    <aside className="aprender-chamada">
      <p>{texto}</p>
      <ButtonLink to={rotas.cadastro}>Começar de graça</ButtonLink>
    </aside>
  );
}

export function AprenderInicio() {
  useTituloDaPagina('O que dá pra aprender');
  const trilhas = trilhasDoIndice();
  return (
    <article className="aprender container">
      <Migalhas itens={[{ nome: 'Início', para: rotas.inicio }, { nome: 'O que dá pra aprender' }]} />
      <h1>O que dá pra aprender na Lábia</h1>
      <p className="aprender-intro">
        São {trilhas.length} trilhas de vendas, criação com IA e segurança, cada uma do básico ao nível
        profissional. Lição de 3 minutinhos, no jeito de jogo, de graça.
      </p>
      <ul className="aprender-trilhas">
        {trilhas.map((t) => (
          <li key={t.slug}>
            <Link to={linkTrilha(t.slug)}>
              <strong>{t.nome}</strong>
              <span>{t.resumo}</span>
              <small>
                {t.secoes} seções, {t.licoes} lições
              </small>
            </Link>
          </li>
        ))}
      </ul>
      <Chamada texto="Escolhe uma trilha e faz a primeira lição agora. Leva 3 minutinhos." />
    </article>
  );
}

export function AprenderTrilha() {
  const trilha = useLoaderData<typeof carregarTrilha>();
  useTituloDaPagina(`Aprenda ${trilha.nome} de graça`);
  const licoes = trilha.secoes.reduce((n, s) => n + s.unidades.reduce((m, u) => m + u.licoes.length, 0), 0);
  const curso = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: `${trilha.nome}: trilha da Lábia`,
    description: trilha.resumo,
    inLanguage: 'pt-BR',
    provider: { '@type': 'Organization', name: site.nome, url: `${site.url}/` },
    isAccessibleForFree: true,
  });
  return (
    <article className="aprender container">
      <Migalhas
        itens={[
          { nome: 'Início', para: rotas.inicio },
          { nome: 'O que dá pra aprender', para: rotas.aprender },
          { nome: trilha.nome },
        ]}
      />
      <h1>Trilha de {trilha.nome}</h1>
      <p className="aprender-intro">
        {trilha.resumo} São {trilha.secoes.length} seções e {licoes} lições curtas, do básico ao profissional.
        Cada seção termina com um chefão: um cliente de IA bem difícil.
      </p>
      {trilha.secoes.map((secao, i) => (
        <section key={secao.nome} className="aprender-secao">
          <h2>
            Seção {i + 1}: {secao.nome}
          </h2>
          <ul>
            {secao.unidades.map((u) => (
              <li key={u.slug}>
                <Link to={linkUnidade(trilha.slug, u.slug)}>{u.nome}</Link>
                <small>
                  {' '}
                  {u.licoes.length} {u.licoes.length === 1 ? 'lição' : 'lições'}
                </small>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Chamada texto={`Começa a trilha de ${trilha.nome} agora. A primeira lição leva 3 minutinhos.`} />
      <script type="application/ld+json">{curso}</script>
    </article>
  );
}

export function AprenderUnidade() {
  const { trilha, secao, unidade, anterior, proxima } = useLoaderData<typeof carregarUnidade>();
  useTituloDaPagina(`${unidade.nome} | ${trilha.nome}`);
  return (
    <article className="aprender container">
      <Migalhas
        itens={[
          { nome: 'Início', para: rotas.inicio },
          { nome: 'O que dá pra aprender', para: rotas.aprender },
          { nome: trilha.nome, para: linkTrilha(trilha.slug) },
          { nome: unidade.nome },
        ]}
      />
      <h1>{unidade.nome}</h1>
      <p className="aprender-intro">
        Parte da seção {secao}, na trilha de {trilha.nome}. {unidade.licoes.length}{' '}
        {unidade.licoes.length === 1 ? 'lição' : 'lições'} de uns 3 minutinhos cada.
      </p>
      {unidade.licoes.map((l) => (
        <section key={l.nome} className="aprender-licao">
          <h2>{l.nome}</h2>
          {l.cards.map((c) => (
            <p key={c}>{c}</p>
          ))}
          {l.perguntas.length > 0 && (
            <>
              <h3>Testa você mesmo</h3>
              <ul>
                {l.perguntas.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      ))}
      <Chamada texto="Responde essas perguntas no app, ganha XP e vê na hora se acertou. É de graça." />
      <nav className="aprender-vizinhas" aria-label="Outras unidades da trilha">
        {anterior && <Link to={linkUnidade(trilha.slug, anterior.slug)}>Anterior: {anterior.nome}</Link>}
        {proxima && <Link to={linkUnidade(trilha.slug, proxima.slug)}>Próxima: {proxima.nome}</Link>}
      </nav>
    </article>
  );
}
