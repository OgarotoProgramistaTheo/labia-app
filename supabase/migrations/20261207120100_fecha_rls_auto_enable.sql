-- Função criada pelo Supabase (liga RLS sozinho em tabela nova). Não precisa ser chamável pelo app.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
