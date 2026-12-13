-- Fase de testes: só a equipe (papel admin ou moderador) vê o catálogo e usa a correção.
-- Quem se cadastrar por fora fica como 'aluno' e não vê nada.
-- shortcut: troca por regra de plano (grátis vê a primeira seção etc.) quando o lançamento chegar.

create function public.e_equipe()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfis
    where id = (select auth.uid()) and papel in ('admin', 'moderador'));
$$;
revoke execute on function public.e_equipe() from public, anon;
grant execute on function public.e_equipe() to authenticated;

drop policy "le trilhas publicadas" on public.trilhas;
drop policy "le secoes publicadas" on public.secoes;
drop policy "le unidades publicadas" on public.unidades;
drop policy "le licoes publicadas" on public.licoes;
drop policy "le exercicios publicados" on public.exercicios;

create policy "equipe le trilhas publicadas" on public.trilhas
  for select to authenticated using (publicada and (select public.e_equipe()));

create policy "equipe le secoes publicadas" on public.secoes
  for select to authenticated
  using ((select public.e_equipe()) and exists (select 1 from public.trilhas t where t.id = trilha_id and t.publicada));

create policy "equipe le unidades publicadas" on public.unidades
  for select to authenticated
  using ((select public.e_equipe()) and exists (
    select 1 from public.secoes s join public.trilhas t on t.id = s.trilha_id
    where s.id = secao_id and t.publicada));

create policy "equipe le licoes publicadas" on public.licoes
  for select to authenticated
  using ((select public.e_equipe()) and exists (
    select 1 from public.unidades u
    join public.secoes s on s.id = u.secao_id
    join public.trilhas t on t.id = s.trilha_id
    where u.id = unidade_id and t.publicada));

create policy "equipe le exercicios publicados" on public.exercicios
  for select to authenticated
  using ((select public.e_equipe()) and exists (
    select 1 from public.licoes l
    join public.unidades u on u.id = l.unidade_id
    join public.secoes s on s.id = u.secao_id
    join public.trilhas t on t.id = s.trilha_id
    where l.id = licao_id and t.publicada));

-- A correção passa a pedir login de equipe também.
create or replace function public.conferir_resposta(p_exercicio uuid, p_resposta jsonb)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('acertou', g.resposta = p_resposta, 'resposta', g.resposta, 'explicacao', g.explicacao)
  from privado.gabaritos g
  join public.exercicios e on e.id = g.exercicio_id
  join public.licoes l on l.id = e.licao_id
  join public.unidades u on u.id = l.unidade_id
  join public.secoes s on s.id = u.secao_id
  join public.trilhas t on t.id = s.trilha_id
  where g.exercicio_id = p_exercicio and e.tipo <> 'conversa_ia' and t.publicada and public.e_equipe()
$$;
revoke execute on function public.conferir_resposta(uuid, jsonb) from anon;
