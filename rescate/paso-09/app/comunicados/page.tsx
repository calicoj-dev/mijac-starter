import { redirect } from "next/navigation";
import { BotonEnviar } from "@/components/boton-enviar";
import { AvisoConectarSupabase, AvisoCrearTabla } from "@/components/pasos";
import { supabaseConectado, ZONA_HORARIA } from "@/lib/config";
import { faltaLaTabla } from "@/lib/errores";
import { perfilActual } from "@/lib/perfil";
import { crearCliente } from "@/lib/supabase/server";
import { borrarComunicado, publicarComunicado } from "./acciones";

// Una fecha sin hora se muestra tal cual, sin convertirla de zona.
function verFecha(f: string) {
  const [a, m, d] = f.split("-").map(Number);
  return new Date(Date.UTC(a ?? 1970, (m ?? 1) - 1, d ?? 1)).toLocaleDateString("es-CO", { dateStyle: "long", timeZone: "UTC" });
}

export default async function Comunicados({ searchParams }: { searchParams: Promise<{ error?: string; publicado?: string; borrado?: string }> }) {
  if (!supabaseConectado()) return <AvisoConectarSupabase />;
  const perfil = await perfilActual();
  if (!perfil) redirect("/entrar");
  const supabase = await crearCliente();
  const { data: filas, error: errorLista } = await supabase
    .from("comunicados")
    .select("id, titulo, texto, fecha")
    .order("fecha", { ascending: false })
    .order("creado_en", { ascending: false });
  if (faltaLaTabla(errorLista)) return <AvisoCrearTabla tabla="comunicados" archivo="02_comunicados.sql" />;
  const { error, publicado, borrado } = await searchParams;
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_HORARIA }).format(new Date());
  const esDirectiva = perfil.rol === "directiva";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Comunicados</h1>
      {error && <p className="error">{error}</p>}
      {errorLista && <p className="error">{errorLista.message}</p>}
      {publicado && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Comunicado publicado.</p>}
      {borrado && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Comunicado borrado.</p>}

      {esDirectiva && (
        <form action={publicarComunicado} className="tarjeta space-y-4">
          <h2 className="text-lg font-semibold">Publicar un comunicado</h2>
          <div>
            <label className="etiqueta" htmlFor="titulo">Título</label>
            <input className="campo" id="titulo" name="titulo" required />
          </div>
          <div>
            <label className="etiqueta" htmlFor="texto">Texto</label>
            <textarea className="campo" id="texto" name="texto" rows={5} required />
          </div>
          <div>
            <label className="etiqueta" htmlFor="fecha">Fecha</label>
            <input className="campo" id="fecha" name="fecha" type="date" defaultValue={hoy} required />
          </div>
          <BotonEnviar enviando="Publicando…">Publicar</BotonEnviar>
        </form>
      )}

      {filas && filas.length === 0 && <p className="tarjeta text-stone-700">Todavía no hay comunicados. Cuando la directiva publique uno, lo verás aquí.</p>}
      {filas?.map((c) => (
        <article key={c.id} className="tarjeta space-y-2">
          <p className="text-base text-stone-600">{verFecha(c.fecha)}</p>
          <h2 className="text-xl font-semibold">{c.titulo}</h2>
          <p className="whitespace-pre-line text-stone-800">{c.texto}</p>
          {esDirectiva && (
            <form action={borrarComunicado}>
              <input type="hidden" name="id" value={c.id} />
              <BotonEnviar className="boton-claro" enviando="Borrando…">Borrar</BotonEnviar>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}
