-- Corrige uma resposta sem mostrar o gabarito antes: o app manda a resposta, o banco diz se acertou.
-- Aberta pra visitante também (aula grátis sem login). XP e vidas entram quando o login existir.
-- Treino com IA fica de fora: o gabarito dele é a ficha do personagem.
create function public.conferir_resposta(p_exercicio uuid, p_resposta jsonb)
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
  where g.exercicio_id = p_exercicio and e.tipo <> 'conversa_ia' and t.publicada
$$;

revoke execute on function public.conferir_resposta(uuid, jsonb) from public;
grant execute on function public.conferir_resposta(uuid, jsonb) to anon, authenticated;
