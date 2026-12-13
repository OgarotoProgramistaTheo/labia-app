-- Funções do painel de admin local (admin/servidor.mjs).
-- Só a chave secreta (service_role) chama. Ninguém logado no app e nenhum anônimo consegue executar.

create or replace function public.admin_gabarito(p_exercicio uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('resposta', g.resposta, 'explicacao', g.explicacao)
  from privado.gabaritos g where g.exercicio_id = p_exercicio;
$$;

create or replace function public.admin_salvar_gabarito(p_exercicio uuid, p_resposta jsonb, p_explicacao text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into privado.gabaritos (exercicio_id, resposta, explicacao)
  values (p_exercicio, p_resposta, coalesce(p_explicacao, ''))
  on conflict (exercicio_id) do update set resposta = excluded.resposta, explicacao = excluded.explicacao;
$$;

-- Ajuste de comissão pelo admin: mexe no saldo e deixa registrado no extrato, como o resto do app faz.
create or replace function public.admin_ajustar_comissao(p_usuario uuid, p_valor int, p_motivo text)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  saldo int;
begin
  update public.progresso set comissao = greatest(0, comissao + p_valor), atualizado_em = now()
  where usuario_id = p_usuario returning comissao into saldo;
  if saldo is null then
    raise exception 'usuário sem progresso';
  end if;
  insert into public.movimentacoes (usuario_id, valor, motivo) values (p_usuario, p_valor, left(coalesce(p_motivo, 'ajuste do admin'), 120));
  return saldo;
end;
$$;

create or replace function public.admin_resumo()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'usuarios', (select count(*) from public.perfis),
    'novos_7_dias', (select count(*) from public.perfis where criado_em > now() - interval '7 days'),
    'estudaram_hoje', (select count(*) from public.progresso where ultimo_estudo_em = current_date),
    'licoes_feitas', (select count(*) from public.licoes_concluidas),
    'planos', (select coalesce(jsonb_object_agg(plano, n), '{}') from (
      select privado.plano_de(p.id) plano, count(*) n from public.perfis p group by 1) x),
    'origens', (select coalesce(jsonb_object_agg(origem, n), '{}') from (
      select coalesce(origem, 'direto') origem, count(*) n from public.perfis group by 1) y)
  );
$$;

revoke all on function public.admin_gabarito(uuid) from public, anon, authenticated;
revoke all on function public.admin_salvar_gabarito(uuid, jsonb, text) from public, anon, authenticated;
revoke all on function public.admin_ajustar_comissao(uuid, int, text) from public, anon, authenticated;
revoke all on function public.admin_resumo() from public, anon, authenticated;
grant execute on function public.admin_gabarito(uuid) to service_role;
grant execute on function public.admin_salvar_gabarito(uuid, jsonb, text) to service_role;
grant execute on function public.admin_ajustar_comissao(uuid, int, text) to service_role;
grant execute on function public.admin_resumo() to service_role;
