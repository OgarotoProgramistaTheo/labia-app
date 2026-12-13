-- Cartões de explicação que abrem cada lição normal (texto curto, em ordem).
alter table public.licoes
  add column cards jsonb not null default '[]'::jsonb
  check (jsonb_typeof(cards) = 'array');
