-- Paso 9: solo la directiva publica, edita y borra comunicados. Los vecinos leen.
-- Pega todo este texto en Supabase → SQL Editor → Run.
-- Cambia las reglas que ya existen. No borra ningún comunicado.

alter policy "crear comunicados" on public.comunicados with check ((select public.es_directiva()));
alter policy "editar comunicados" on public.comunicados using ((select public.es_directiva())) with check ((select public.es_directiva()));
alter policy "borrar comunicados" on public.comunicados using ((select public.es_directiva()));
