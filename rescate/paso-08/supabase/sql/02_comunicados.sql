-- Paso 8: crear la tabla de comunicados.
-- Pega todo este texto en Supabase → SQL Editor → Run.
-- Se ejecuta una sola vez. Si dice «already exists», la tabla ya está creada: sigue adelante.

create table public.comunicados (
  id         uuid primary key default gen_random_uuid(),
  autor_id   uuid default auth.uid() references auth.users (id) on delete set null,
  titulo     text not null,
  texto      text not null,
  fecha      date not null,
  creado_en  timestamptz not null default now()
);

revoke all on public.comunicados from anon, authenticated;
grant select, insert, update, delete on public.comunicados to authenticated;

-- Reglas: todos con cuenta leen y publican. Cada quien edita y borra lo suyo.
alter table public.comunicados enable row level security;

create policy "leer comunicados" on public.comunicados for select to authenticated using (true);
create policy "crear comunicados" on public.comunicados for insert to authenticated with check (true);
create policy "editar comunicados" on public.comunicados for update to authenticated using (autor_id = (select auth.uid()) or (select public.es_directiva())) with check (autor_id = (select auth.uid()) or (select public.es_directiva()));
create policy "borrar comunicados" on public.comunicados for delete to authenticated using (autor_id = (select auth.uid()) or (select public.es_directiva()));
