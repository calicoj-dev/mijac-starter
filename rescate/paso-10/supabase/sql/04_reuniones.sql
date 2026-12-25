-- Paso 10: crear la tabla de reuniones.
-- Pega todo este texto en Supabase → SQL Editor → Run.
-- Se ejecuta una sola vez. Si dice «already exists», la tabla ya está creada: sigue adelante.

create table public.reuniones (
  id         uuid primary key default gen_random_uuid(),
  autor_id   uuid default auth.uid() references auth.users (id) on delete set null,
  titulo     text not null,
  fecha      date not null,
  hora       time not null,
  lugar      text not null,
  temas      text not null default '',
  creado_en  timestamptz not null default now()
);

revoke all on public.reuniones from anon, authenticated;
grant select, insert, update, delete on public.reuniones to authenticated;

-- Reglas: todos con cuenta leen; solo la directiva publica, edita y borra.
alter table public.reuniones enable row level security;

create policy "leer reuniones" on public.reuniones for select to authenticated using (true);
create policy "crear reuniones" on public.reuniones for insert to authenticated with check ((select public.es_directiva()));
create policy "editar reuniones" on public.reuniones for update to authenticated using ((select public.es_directiva())) with check ((select public.es_directiva()));
create policy "borrar reuniones" on public.reuniones for delete to authenticated using ((select public.es_directiva()));
