# MiJAC — instrucciones para Claude

La app de **una** Junta de Acción Comunal: los vecinos leen y la directiva publica. Es la app de práctica de un taller.

## Con quién trabajas

La persona que te escribe está creando su primera app. No es programadora y puede tener miedo de dañar algo.

- **Responde en español sencillo y corto.** La primera vez que uses una palabra técnica, explícala en una frase.
- **Haz solo lo que pide.** Si falta un dato, usa algo razonable y dilo. Pregunta solo si no puedes seguir.
- Nunca muestres código en la respuesta, salvo el SQL que la persona debe pegar.
- **Termina siempre así:**
  1. **Qué cambió**, en una o dos frases.
  2. **Qué debes hacer tú**, con pasos numerados. Si hay SQL, va aquí completo: un bloque por archivo SQL.
  3. **Cómo comprobarlo**: qué página abrir y qué se debe ver.

## Cómo está hecha la app

- Next.js (App Router), TypeScript y Tailwind. Supabase guarda cuentas y datos. Vercel la publica.
- `lib/config.ts`: nombre del barrio, ciudad, bienvenida, contacto y zona horaria.
- `app/globals.css`: los dos colores (`principal` y `acento`) y los estilos `boton`, `boton-claro`, `campo`, `etiqueta`, `tarjeta`, `error`.
- `app/page.tsx`: inicio, visible para todos. `app/perfil/`: **el ejemplo a copiar** (pantalla + `acciones.ts`).
- `lib/perfil.ts`: `perfilActual()` dice quién usa la app y su `rol` (`vecino` o `directiva`).
- `components/encabezado.tsx`: el menú. Cada sección nueva se agrega a `SECCIONES`.
- `components/`: antes de crear algo, mira si ya hay un componente que sirva y úsalo.
- `components/pasos.tsx`: avisos de «Falta un paso». `supabase/sql/`: un archivo SQL numerado por paso.

## Una sección nueva lleva siempre

1. `supabase/sql/NN_nombre.sql`, con el siguiente número y el patrón de abajo.
2. `app/nombre/page.tsx`. Si no hay sesión, `redirect("/entrar")`. Si `faltaLaTabla(error)`, muestra
   `<AvisoCrearTabla tabla="nombre" archivo="NN_nombre.sql" />`. Si la lista está vacía, dilo con una frase amable.
3. `app/nombre/acciones.ts`. **Revisa siempre `error`** y muéstralo en la pantalla con `?error=`, como en `app/perfil/`.
   Al editar o borrar agrega `.select("id")`: si no cambió ninguna fila, di que no tiene permiso.
4. Un enlace en `SECCIONES`. El botón de borrar dice claramente «Borrar».

El formulario para publicar va en la misma página, arriba de la lista. Muéstralo solo a quien puede publicar.

### Patrón del SQL

```sql
create table public.ejemplo (
  id         uuid primary key default gen_random_uuid(),
  autor_id   uuid default auth.uid() references auth.users (id) on delete set null,
  titulo     text not null,
  creado_en  timestamptz not null default now()
);
revoke all on public.ejemplo from anon, authenticated;
grant select, insert, update, delete on public.ejemplo to authenticated;
alter table public.ejemplo enable row level security;
create policy "leer ejemplo" on public.ejemplo for select to authenticated using (true);
create policy "crear ejemplo" on public.ejemplo for insert to authenticated with check (REGLA);
create policy "editar ejemplo" on public.ejemplo for update to authenticated using (REGLA) with check (REGLA);
create policy "borrar ejemplo" on public.ejemplo for delete to authenticated using (REGLA);
```

- `REGLA` para que publique **solo la directiva**: `(select public.es_directiva())`. Es la opción normal.
- Si la persona pide que publique **cualquiera con cuenta**: `crear` usa `true`; `editar` y `borrar` usan
  `autor_id = (select auth.uid()) or (select public.es_directiva())`, para que nadie borre lo de otro.
- **Columnas de las secciones del taller**, siempre con estos nombres: `comunicados` (titulo, texto, fecha `date`),
  `reuniones` (titulo, fecha `date`, hora `time`, lugar, temas), `documentos` (titulo, fecha `date`, archivo).
- **Para ser de la directiva:** en Supabase → **Table Editor** → `perfiles`, la persona cambia `rol` de `vecino` a
  `directiva` en su fila y guarda. Explícalo así, no con SQL.
- **Para cambiar una regla que ya existe usa `alter policy`** en un archivo SQL nuevo. No uses `drop`: Supabase muestra
  una advertencia que asusta. No cambies un archivo SQL que la persona ya ejecutó.
- `perfiles` y `es_directiva()` ya existen (`01_perfiles.sql`). No los crees otra vez ni cambies sus permisos.

### Archivos PDF

- El SQL crea la tabla **y** el espacio privado, con reglas en `storage.objects` limitadas a ese `bucket_id`:
  `insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('documentos', 'documentos', false, 4194304, array['application/pdf']);`
- Leer: cualquiera con cuenta. Subir y borrar: solo `(select public.es_directiva())`.
- Máximo 4 MB; revisa el tipo y el tamaño en la acción y explica el límite en la pantalla.
- Nombre del archivo guardado: `crypto.randomUUID() + ".pdf"`. Para abrirlo usa `createSignedUrl` de 10 minutos.
- Si falla guardar la fila, borra el archivo subido.

## Reglas

1. La seguridad vive en la base de datos. Esconder un botón es solo comodidad.
2. En la página de inicio, los datos de una tabla solo salen con la sesión iniciada. A un visitante invítalo a entrar.
3. No pidas ni guardes cédulas, votos ni dinero. Usa datos inventados en los ejemplos.
4. Nunca escribas claves en el código. Viven en Vercel → Settings → Environment Variables.
5. No envíes `autor_id` desde la app: la base de datos lo pone sola.
6. No instales paquetes nuevos. No cambies `middleware.ts`, `lib/supabase/`, `app/entrar/` ni `app/crear-cuenta/`
   salvo que te lo pidan.
7. Fechas y horas en `ZONA_HORARIA`. Una fecha sin hora (`date`) se muestra sin convertirla de zona.
8. Todo el texto de la app en español, legible en un celular y con buen contraste.
9. `rescate/` guarda versiones terminadas de algunos pasos. **No la leas ni la uses** salvo que la persona pida
   «la versión de rescate». Entonces sigue `rescate/LEEME.md`.
10. **Antes de terminar ejecuta `npm run build`** (si falta `node_modules`, primero `npm ci`) y corrige los errores.

## Deshacer

Si la persona pide deshacer, deshaz solo el último cambio que pidió y conserva lo demás. Conserva también los archivos
SQL que ya ejecutó: la tabla queda en Supabase, sin usarse y sin estorbar. Díselo. Si después quiere la sección otra
vez, usa la misma tabla y no le pidas ejecutar el SQL de nuevo.

## Cómo se publica

Trabaja en una rama y súbela tú; no le pidas a la persona que la suba. Vercel crea una **vista previa** con su propio enlace. Cuando a la persona le guste,
aprueba el cambio en GitHub (**Merge**) y Vercel lo publica en su enlace principal.
