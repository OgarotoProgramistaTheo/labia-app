-- Lançamento: o cadastro abre. Quem joga deixa de ser "só a equipe" e passa a ser
-- "quem aceitou os Termos (16 anos ou mais)". A equipe continua passando sem aceite.
-- public.e_equipe() é o portão usado pelo catálogo (RLS) e por todas as funções do jogo;
-- trocar o corpo dela abre tudo de uma vez. O nome ficou da fase de testes.

alter table public.perfis
  add column aceite_termos_em timestamptz,
  add column aceite_versao text check (char_length(aceite_versao) <= 20),
  add column origem text check (origem ~ '^[a-z0-9_./-]{1,60}$');

create or replace function public.e_equipe()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfis
    where id = (select auth.uid())
      and (papel in ('admin', 'moderador') or aceite_termos_em is not null));
$$;

-- Aceite dos Termos e da idade, feito na tela de cadastro. Vale uma vez: não sobrescreve.
-- Origem: de onde a pessoa veio (ex.: meta/c1 do link do anúncio). Formato torto vira null.
create function public.registrar_aceite(p_versao text, p_origem text default null)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  update public.perfis
  set aceite_termos_em = now(),
      aceite_versao = left(p_versao, 20),
      origem = case when lower(p_origem) ~ '^[a-z0-9_./-]{1,60}$' then lower(p_origem) end
  where id = auth.uid() and aceite_termos_em is null;
  return true;
end;
$$;
revoke execute on function public.registrar_aceite(text, text) from public, anon;
grant execute on function public.registrar_aceite(text, text) to authenticated;
