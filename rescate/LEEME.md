# Versiones de rescate

Para quien se queda atrás en clase. No hacen parte de la app. La persona escribe:
«Me quedé atrás. Usa la versión de rescate hasta el paso 9.»

| Carpeta | La app queda con |
| --- | --- |
| `paso-05` | Letra grande y próxima reunión arriba |
| `paso-08` | Comunicados: cualquiera con cuenta publica |
| `paso-08b` | Dos clics ya no publican dos veces |
| `paso-09` | Solo la directiva publica |
| `paso-10` | Reuniones, y la próxima en el inicio |
| `paso-12` | Documentos en PDF |

## Instrucciones para Claude

1. Cada carpeta tiene **solo los archivos que cambian** desde la anterior. Aplica en orden las que falten, hasta la que
   pidió la persona.
2. **Conserva lo que ya hizo:** `lib/config.ts`, los dos colores de `app/globals.css`, la bienvenida y cualquier sección
   propia. Une los cambios; no copies encima a ciegas `app/globals.css`, `app/page.tsx` ni `components/encabezado.tsx`.
3. Si ya existe un archivo SQL para una de esas tablas, es posible que ya lo haya ejecutado: no lo reemplaces. Adapta las
   pantallas a las columnas de ese archivo y numera los nuevos desde el siguiente.
4. Al responder, da el SQL que falta en orden, **un bloque por archivo**, y pide ejecutarlos uno por uno. Nunca los juntes:
   si una parte ya existía, Supabase cancela todo el bloque y nada queda creado.
5. Ejecuta `npm run build` antes de terminar.
