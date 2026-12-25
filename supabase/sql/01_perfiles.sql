-- Paso 7: crear la tabla de perfiles.
-- Pega todo este texto en Supabase → SQL Editor → Run.
-- Se ejecuta una sola vez. Si dice «already exists», la tabla ya está creada: sigue adelante.

create table public.perfiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nombre     text not null default '',
  rol        text not null default 'vecino' check (rol in ('vecino', 'directiva')),
  creado_en  timestamptz not null default now()
);

-- Permisos: con la sesión iniciada se puede leer, y cambiar SOLO el nombre. Nadie cambia su propio rol.
revoke all on public.perfiles from anon, authenticated;
grant select on public.perfiles to authenticated;
grant update (nombre) on public.perfiles to authenticated;

-- ¿La persona que está usando la app es de la directiva?
create function public.es_directiva() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.perfiles where id = (select auth.uid()) and rol = 'directiva');
$$;

-- Reglas: cada vecino ve y cambia su perfil. La directiva los ve todos.
alter table public.perfiles enable row level security;

create policy "ver perfiles" on public.perfiles
  for select using (id = (select auth.uid()) or (select public.es_directiva()));

create policy "editar mi perfil" on public.perfiles
  for update using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Cada cuenta nueva recibe su perfil automáticamente.
create function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfiles (id, nombre)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'nombre', ''), split_part(coalesce(new.email, ''), '@', 1)));
  return new;
end;
$$;

create trigger al_crear_cuenta after insert on auth.users
  for each row execute function public.crear_perfil();

-- Perfiles para las cuentas que ya existían.
insert into public.perfiles (id, nombre)
select id, coalesce(nullif(raw_user_meta_data ->> 'nombre', ''), split_part(coalesce(email, ''), '@', 1)) from auth.users;
