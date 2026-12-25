import { redirect } from "next/navigation";
import { BotonEnviar } from "@/components/boton-enviar";
import { AvisoConectarSupabase, AvisoCrearTabla } from "@/components/pasos";
import { supabaseConectado } from "@/lib/config";
import { faltaLaTabla } from "@/lib/errores";
import { hoyEnJunta, verFecha, verHora } from "@/lib/fechas";
import { perfilActual } from "@/lib/perfil";
import { crearCliente } from "@/lib/supabase/server";
import { borrarReunion, publicarReunion } from "./acciones";

type Reunion = { id: string; titulo: string; fecha: string; hora: string; lugar: string; temas: string };

function Tarjeta({ r, borrable }: { r: Reunion; borrable: boolean }) {
  return (
    <article className="tarjeta space-y-2">
      <h2 className="text-xl font-semibold">{r.titulo}</h2>
      <p className="text-stone-800">{verFecha(r.fecha)}, {verHora(r.hora)}</p>
      <p className="text-stone-800">Lugar: {r.lugar}</p>
      {r.temas && <p className="whitespace-pre-line text-stone-700">{r.temas}</p>}
      {borrable && (
        <form action={borrarReunion}>
          <input type="hidden" name="id" value={r.id} />
          <BotonEnviar className="boton-claro" enviando="Borrando…">Borrar</BotonEnviar>
        </form>
      )}
    </article>
  );
}

export default async function Reuniones({ searchParams }: { searchParams: Promise<{ error?: string; publicado?: string; borrado?: string }> }) {
  if (!supabaseConectado()) return <AvisoConectarSupabase />;
  const perfil = await perfilActual();
  if (!perfil) redirect("/entrar");
  const supabase = await crearCliente();
  const { data, error: errorLista } = await supabase
    .from("reuniones")
    .select("id, titulo, fecha, hora, lugar, temas")
    .order("fecha", { ascending: true })
    .order("hora", { ascending: true });
  if (faltaLaTabla(errorLista)) return <AvisoCrearTabla tabla="reuniones" archivo="04_reuniones.sql" />;
  const { error, publicado, borrado } = await searchParams;
  const hoy = hoyEnJunta();
  const esDirectiva = perfil.rol === "directiva";
  const todas: Reunion[] = data ?? [];
  const proximas = todas.filter((r) => r.fecha >= hoy);
  const pasadas = todas.filter((r) => r.fecha < hoy).reverse();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Reuniones</h1>
      {error && <p className="error">{error}</p>}
      {errorLista && <p className="error">{errorLista.message}</p>}
      {publicado && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Reunión publicada.</p>}
      {borrado && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Reunión borrada.</p>}

      {esDirectiva && (
        <form action={publicarReunion} className="tarjeta space-y-4">
          <h2 className="text-lg font-semibold">Publicar una reunión</h2>
          <div>
            <label className="etiqueta" htmlFor="titulo">Título</label>
            <input className="campo" id="titulo" name="titulo" required />
          </div>
          <div>
            <label className="etiqueta" htmlFor="fecha">Fecha</label>
            <input className="campo" id="fecha" name="fecha" type="date" defaultValue={hoy} required />
          </div>
          <div>
            <label className="etiqueta" htmlFor="hora">Hora</label>
            <input className="campo" id="hora" name="hora" type="time" defaultValue="18:00" required />
          </div>
          <div>
            <label className="etiqueta" htmlFor="lugar">Lugar</label>
            <input className="campo" id="lugar" name="lugar" required />
          </div>
          <div>
            <label className="etiqueta" htmlFor="temas">Temas</label>
            <textarea className="campo" id="temas" name="temas" rows={4} />
          </div>
          <BotonEnviar enviando="Publicando…">Publicar</BotonEnviar>
        </form>
      )}

      <h2 className="text-xl font-semibold">Próximas reuniones</h2>
      {proximas.length === 0 && <p className="tarjeta text-stone-700">No hay reuniones próximas. Cuando la directiva publique una, la verás aquí.</p>}
      {proximas.map((r) => <Tarjeta key={r.id} r={r} borrable={esDirectiva} />)}

      {esDirectiva && pasadas.length > 0 && (
        <>
          <h2 className="text-xl font-semibold">Reuniones pasadas</h2>
          {pasadas.map((r) => <Tarjeta key={r.id} r={r} borrable />)}
        </>
      )}
    </div>
  );
}
