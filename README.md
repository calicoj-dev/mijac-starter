# MiJAC

La página de tu Junta de Acción Comunal, creada por ti con ayuda de Claude.

App de práctica del taller de Certidemy. No reemplaza los libros ni los registros oficiales de una junta.
Usa solo nombres, datos y documentos inventados.

## Cómo empezar

Para no perder esta página, abre cada enlace en otra pestaña: **Ctrl + clic** (en Mac, **Cmd + clic**).

1. **Crea tu copia:** [pulsa aquí para crear tu repositorio](https://github.com/new?template_owner=calicoj-dev&template_name=mijac-starter) y llámalo `mijac-tu-barrio`.
2. **Publícala:** en [Vercel](https://vercel.com/new), importa tu copia y pulsa **Deploy**.
3. **Abre tu enlace.** La app te dice qué paso sigue.
4. **Más adelante, conecta la base de datos:** crea un proyecto en [Supabase](https://supabase.com/dashboard) y pega sus dos valores en Vercel. La app te muestra dónde.

## Dónde está cada cosa

| Quiero cambiar | Está en |
| --- | --- |
| El nombre del barrio y el contacto | `lib/config.ts` |
| Los colores | `app/globals.css` |
| La página de inicio | `app/page.tsx` |
| Las tablas de la base de datos | `supabase/sql/` |

No tienes que editar estos archivos: pídele el cambio a Claude. Las reglas que él sigue están en [`AGENTS.md`](AGENTS.md).

¿Cómo va tu app? Abre `/api/estado` al final de tu enlace.
