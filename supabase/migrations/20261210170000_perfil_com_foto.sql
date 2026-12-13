-- Foto de perfil guardada no próprio perfil: imagem pequena (o app reduz pra 192px) em data URL.
-- Só imagem comum (webp, jpeg ou png) e no máximo ~70 KB, conferido aqui no banco.
alter table public.perfis
  add column foto text check (
    char_length(foto) <= 100000
    and foto ~ '^data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$'
  );
grant update (foto) on public.perfis to authenticated;

-- O servidor do site só repassa leitura e RPC, então o perfil é salvo por aqui.
-- Roda com a permissão da própria pessoa: o RLS e o grant por coluna continuam valendo.
create function public.salvar_perfil(p_nome text, p_foto text)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  update public.perfis
  set nome = nullif(btrim(p_nome), ''), foto = p_foto
  where id = (select auth.uid())
  returning jsonb_build_object('nome', nome, 'foto', foto);
$$;
revoke execute on function public.salvar_perfil(text, text) from public, anon;
grant execute on function public.salvar_perfil(text, text) to authenticated;
