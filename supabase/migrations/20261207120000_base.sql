-- Lábia: base do banco (perfis, catálogo, progresso, assinatura, convites).
-- Regra de ouro: o app só LÊ o que é dele. XP, comissão, vidas, plano e prêmio
-- de convite só mudam pelo servidor (funções e webhook com a chave secreta).

create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;

create type public.papel as enum ('aluno', 'moderador', 'admin');
create type public.plano as enum ('gratis', 'corre', 'labia', 'fechador');
create type public.periodo_plano as enum ('mensal', 'anual');
create type public.status_assinatura as enum ('ativa', 'em_atraso', 'cancelada', 'expirada');
create type public.tipo_licao as enum ('normal', 'treino_ia', 'chefao');
create type public.tipo_exercicio as enum ('multipla_escolha', 'ordenar', 'completar', 'conversa_ia');
create type public.status_indicacao as enum ('aguardando_pagamento', 'aguardando_prazo', 'liberado', 'cancelado');

-- ---------------------------------------------------------------- perfis
create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  apelido text unique check (apelido ~ '^[a-z0-9_]{3,20}$'),
  nome text check (char_length(nome) <= 60),
  papel public.papel not null default 'aluno',
  codigo_convite text not null unique check (codigo_convite ~ '^[a-z0-9-]{3,24}$'),
  convidado_por uuid references public.perfis (id) on delete set null,
  criado_em timestamptz not null default now()
);
create index perfis_convidado_por_idx on public.perfis (convidado_por);

-- ---------------------------------------------------------------- catálogo
create table public.trilhas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),
  nome text not null,
  resumo text not null default '',
  categoria text not null,
  ordem int not null default 0,
  publicada boolean not null default false,
  criado_em timestamptz not null default now()
);

create table public.secoes (
  id uuid primary key default gen_random_uuid(),
  trilha_id uuid not null references public.trilhas (id) on delete cascade,
  nome text not null,
  ordem int not null default 0
);
create index secoes_trilha_idx on public.secoes (trilha_id);

create table public.unidades (
  id uuid primary key default gen_random_uuid(),
  secao_id uuid not null references public.secoes (id) on delete cascade,
  nome text not null,
  ordem int not null default 0
);
create index unidades_secao_idx on public.unidades (secao_id);

create table public.licoes (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references public.unidades (id) on delete cascade,
  nome text not null,
  tipo public.tipo_licao not null default 'normal',
  minutos smallint not null default 5 check (minutos between 1 and 60),
  ordem int not null default 0
);
create index licoes_unidade_idx on public.licoes (unidade_id);

-- Enunciado e opções. O gabarito NUNCA fica aqui (vai em privado.gabaritos).
create table public.exercicios (
  id uuid primary key default gen_random_uuid(),
  licao_id uuid not null references public.licoes (id) on delete cascade,
  tipo public.tipo_exercicio not null,
  enunciado text not null,
  conteudo jsonb not null default '{}'::jsonb,
  ordem int not null default 0
);
create index exercicios_licao_idx on public.exercicios (licao_id);

create table privado.gabaritos (
  exercicio_id uuid primary key references public.exercicios (id) on delete cascade,
  resposta jsonb not null,
  explicacao text not null default ''
);

-- ---------------------------------------------------------------- progresso
create table public.progresso (
  usuario_id uuid primary key references public.perfis (id) on delete cascade,
  xp_total int not null default 0 check (xp_total >= 0),
  comissao int not null default 0 check (comissao >= 0),
  sequencia_dias int not null default 0 check (sequencia_dias >= 0),
  ultimo_estudo_em date,
  vidas int not null default 5 check (vidas >= 0),
  vidas_contadas_em timestamptz not null default now(),
  treinos_ia_hoje int not null default 0 check (treinos_ia_hoje >= 0),
  treinos_ia_dia date,
  atualizado_em timestamptz not null default now()
);

create table public.licoes_concluidas (
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  licao_id uuid not null references public.licoes (id) on delete cascade,
  concluida_em timestamptz not null default now(),
  primary key (usuario_id, licao_id)
);
create index licoes_concluidas_licao_idx on public.licoes_concluidas (licao_id);

create table public.respostas (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  exercicio_id uuid not null references public.exercicios (id) on delete cascade,
  idempotencia uuid not null,
  acertou boolean not null,
  xp_ganho int not null default 0 check (xp_ganho >= 0),
  criado_em timestamptz not null default now(),
  unique (usuario_id, idempotencia)
);
create index respostas_exercicio_idx on public.respostas (exercicio_id);

-- Extrato da comissão (moeda): toda entrada e saída fica registrada.
create table public.movimentacoes (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.perfis (id) on delete cascade,
  valor int not null,
  motivo text not null,
  criado_em timestamptz not null default now()
);
create index movimentacoes_usuario_idx on public.movimentacoes (usuario_id, criado_em desc);

-- ---------------------------------------------------------------- assinatura
create table public.assinaturas (
  usuario_id uuid primary key references public.perfis (id) on delete cascade,
  plano public.plano not null default 'gratis',
  periodo public.periodo_plano,
  status public.status_assinatura not null default 'ativa',
  renova_em timestamptz,
  atualizado_em timestamptz not null default now()
);

-- Ids do Stripe ficam fora do alcance do app.
create table privado.clientes_stripe (
  usuario_id uuid primary key references public.perfis (id) on delete cascade,
  customer_id text not null unique,
  subscription_id text unique
);

-- Cada aviso do Stripe é processado uma vez só.
create table privado.eventos_stripe (
  id text primary key,
  tipo text not null,
  recebido_em timestamptz not null default now()
);

-- ---------------------------------------------------------------- convites
create table public.indicacoes (
  id uuid primary key default gen_random_uuid(),
  convidante_id uuid not null references public.perfis (id) on delete cascade,
  convidado_id uuid not null unique references public.perfis (id) on delete cascade,
  status public.status_indicacao not null default 'aguardando_pagamento',
  libera_em timestamptz,
  criado_em timestamptz not null default now(),
  check (convidante_id <> convidado_id)
);
create index indicacoes_convidante_idx on public.indicacoes (convidante_id);

-- ---------------------------------------------------------------- regras do plano
-- Máximo de vidas por plano (00-ideia-base.md, seção 7). null = infinitas.
create function privado.vidas_maximas(p public.plano)
returns int
language sql
immutable
set search_path = ''
as $$
  select case p
    when 'gratis' then 5
    when 'corre' then 15
    when 'labia' then 30
    else null
  end;
$$;

-- ---------------------------------------------------------------- novo usuário
create function privado.criar_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  codigo text;
begin
  loop
    codigo := encode(extensions.gen_random_bytes(4), 'hex');
    exit when not exists (select 1 from public.perfis where codigo_convite = codigo);
  end loop;

  insert into public.perfis (id, codigo_convite) values (new.id, codigo);
  insert into public.progresso (usuario_id) values (new.id);
  insert into public.assinaturas (usuario_id) values (new.id);
  return new;
end;
$$;
revoke execute on function privado.criar_perfil() from public, anon, authenticated;

create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function privado.criar_perfil();

-- ---------------------------------------------------------------- RLS
alter table public.perfis enable row level security;
alter table public.trilhas enable row level security;
alter table public.secoes enable row level security;
alter table public.unidades enable row level security;
alter table public.licoes enable row level security;
alter table public.exercicios enable row level security;
alter table public.progresso enable row level security;
alter table public.licoes_concluidas enable row level security;
alter table public.respostas enable row level security;
alter table public.movimentacoes enable row level security;
alter table public.assinaturas enable row level security;
alter table public.indicacoes enable row level security;
alter table privado.gabaritos enable row level security;
alter table privado.clientes_stripe enable row level security;
alter table privado.eventos_stripe enable row level security;

-- Catálogo: qualquer um lê o que está publicado. Ninguém escreve pelo app.
create policy "le trilhas publicadas" on public.trilhas
  for select to anon, authenticated using (publicada);

create policy "le secoes publicadas" on public.secoes
  for select to anon, authenticated
  using (exists (select 1 from public.trilhas t where t.id = trilha_id and t.publicada));

create policy "le unidades publicadas" on public.unidades
  for select to anon, authenticated
  using (exists (
    select 1 from public.secoes s join public.trilhas t on t.id = s.trilha_id
    where s.id = secao_id and t.publicada));

create policy "le licoes publicadas" on public.licoes
  for select to anon, authenticated
  using (exists (
    select 1 from public.unidades u
    join public.secoes s on s.id = u.secao_id
    join public.trilhas t on t.id = s.trilha_id
    where u.id = unidade_id and t.publicada));

create policy "le exercicios publicados" on public.exercicios
  for select to anon, authenticated
  using (exists (
    select 1 from public.licoes l
    join public.unidades u on u.id = l.unidade_id
    join public.secoes s on s.id = u.secao_id
    join public.trilhas t on t.id = s.trilha_id
    where l.id = licao_id and t.publicada));

-- Dados do usuário: cada um lê só o seu.
create policy "le o proprio perfil" on public.perfis
  for select to authenticated using ((select auth.uid()) = id);

-- No perfil, a pessoa só muda apelido e nome (papel e convite, nunca).
create policy "edita o proprio perfil" on public.perfis
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);
revoke update on public.perfis from anon, authenticated;
grant update (apelido, nome) on public.perfis to authenticated;

create policy "le o proprio progresso" on public.progresso
  for select to authenticated using ((select auth.uid()) = usuario_id);

create policy "le as proprias licoes concluidas" on public.licoes_concluidas
  for select to authenticated using ((select auth.uid()) = usuario_id);

create policy "le as proprias respostas" on public.respostas
  for select to authenticated using ((select auth.uid()) = usuario_id);

create policy "le o proprio extrato" on public.movimentacoes
  for select to authenticated using ((select auth.uid()) = usuario_id);

create policy "le a propria assinatura" on public.assinaturas
  for select to authenticated using ((select auth.uid()) = usuario_id);

create policy "le os proprios convites" on public.indicacoes
  for select to authenticated using ((select auth.uid()) = convidante_id);
