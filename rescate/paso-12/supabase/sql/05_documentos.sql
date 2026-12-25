-- Paso 12: crear la tabla de documentos y el espacio privado para los PDF.
-- Pega todo este texto en Supabase → SQL Editor → Run.
-- Se ejecuta una sola vez. Si dice «already exists», ya está creado: sigue adelante.

create table public.documentos (
  id         uuid primary key default gen_random_uuid(),
  autor_id   uuid default auth.uid() references auth.users (id) on delete set null,
  titulo     text not null,
  fecha      date not null,
  archivo    text not null,
  creado_en  timestamptz not null default now()
);

revoke all on public.documentos from anon, authenticated;
grant select, insert, update, delete on public.documentos to authenticated;

-- Reglas: todos con cuenta leen; solo la directiva publica, edita y borra.
alter table public.documentos enable row level security;

create policy "leer documentos" on public.documentos for select to authenticated using (true);
create policy "crear documentos" on public.documentos for insert to authenticated with check ((select public.es_directiva()));
create policy "editar documentos" on public.documentos for update to authenticated using ((select public.es_directiva())) with check ((select public.es_directiva()));
create policy "borrar documentos" on public.documentos for delete to authenticated using ((select public.es_directiva()));

-- Espacio privado para los PDF: máximo 4 MB, solo PDF.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documentos', 'documentos', false, 4194304, array['application/pdf']);

-- Reglas del espacio: leen todos con cuenta; suben y borran solo la directiva.
create policy "leer pdf de documentos" on storage.objects for select to authenticated
  using (bucket_id = 'documentos');
create policy "subir pdf de documentos" on storage.objects for insert to authenticated
  with check (bucket_id = 'documentos' and (select public.es_directiva()));
create policy "borrar pdf de documentos" on storage.objects for delete to authenticated
  using (bucket_id = 'documentos' and (select public.es_directiva()));
