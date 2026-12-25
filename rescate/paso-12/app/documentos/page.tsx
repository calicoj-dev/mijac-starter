import { redirect } from "next/navigation";
import { BotonEnviar } from "@/components/boton-enviar";
import { AvisoConectarSupabase, AvisoCrearTabla } from "@/components/pasos";
import { supabaseConectado } from "@/lib/config";
import { faltaLaTabla } from "@/lib/errores";
import { hoyEnJunta, verFecha } from "@/lib/fechas";
import { perfilActual } from "@/lib/perfil";
import { crearCliente } from "@/lib/supabase/server";
import { borrarDocumento, subirDocumento } from "./acciones";

export default async function Documentos({ searchParams }: { searchParams: Promise<{ error?: string; publicado?: string; borrado?: string }> }) {
  if (!supabaseConectado()) return <AvisoConectarSupabase />;
  const perfil = await perfilActual();
  if (!perfil) redirect("/entrar");
  const supabase = await crearCliente();
  const { data: filas, error: errorLista } = await supabase
    .from("documentos")
    .select("id, titulo, fecha, archivo")
    .order("fecha", { ascending: false })
    .order("creado_en", { ascending: false });
  if (faltaLaTabla(errorLista)) return <AvisoCrearTabla tabla="documentos" archivo="05_documentos.sql" />;
  const { error, publicado, borrado } = await searchParams;
  const esDirectiva = perfil.rol === "directiva";
  // Enlace que dura 10 minutos para abrir cada PDF.
  const documentos = await Promise.all(
    (filas ?? []).map(async (d) => {
      const { data } = await supabase.storage.from("documentos").createSignedUrl(d.archivo, 600);
      return { ...d, enlace: data?.signedUrl ?? null };
    }),
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Documentos</h1>
      {error && <p className="error">{error}</p>}
      {errorLista && <p className="error">{errorLista.message}</p>}
      {publicado && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Documento subido.</p>}
      {borrado && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Documento borrado.</p>}

      {esDirectiva && (
        <form action={subirDocumento} className="tarjeta space-y-4">
          <h2 className="text-lg font-semibold">Subir un acta</h2>
          <div>
            <label className="etiqueta" htmlFor="titulo">Título</label>
            <input className="campo" id="titulo" name="titulo" required />
          </div>
          <div>
            <label className="etiqueta" htmlFor="fecha">Fecha</label>
            <input className="campo" id="fecha" name="fecha" type="date" defaultValue={hoyEnJunta()} required />
          </div>
          <div>
            <label className="etiqueta" htmlFor="archivo">Archivo PDF</label>
            <input className="campo" id="archivo" name="archivo" type="file" accept="application/pdf" required />
            <p className="mt-1 text-base text-stone-600">Solo PDF, de máximo 4 MB.</p>
          </div>
          <BotonEnviar enviando="Subiendo…">Subir</BotonEnviar>
        </form>
      )}

      {filas && filas.length === 0 && <p className="tarjeta text-stone-700">Todavía no hay documentos. Cuando la directiva suba un acta, la verás aquí.</p>}
      {documentos.map((d) => (
        <article key={d.id} className="tarjeta space-y-2">
          <p className="text-base text-stone-600">{verFecha(d.fecha)}</p>
          <h2 className="text-xl font-semibold">{d.titulo}</h2>
          <div className="flex flex-wrap gap-3">
            {d.enlace ? (
              <a href={d.enlace} target="_blank" rel="noreferrer" className="boton">Abrir PDF</a>
            ) : (
              <p className="error">No se pudo abrir este PDF.</p>
            )}
            {esDirectiva && (
              <form action={borrarDocumento}>
                <input type="hidden" name="id" value={d.id} />
                <input type="hidden" name="archivo" value={d.archivo} />
                <BotonEnviar className="boton-claro" enviando="Borrando…">Borrar</BotonEnviar>
              </form>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
