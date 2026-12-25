import Link from "next/link";
import { AvisoConectarSupabase } from "@/components/pasos";
import { JUNTA, supabaseConectado } from "@/lib/config";
import { hoyEnJunta, verFecha, verHora } from "@/lib/fechas";
import { perfilActual } from "@/lib/perfil";
import { crearCliente } from "@/lib/supabase/server";

// Página de inicio. La ve todo el mundo, con o sin cuenta.
export default async function Inicio() {
  const perfil = await perfilActual();
  // Solo quien tiene cuenta puede leer reuniones. Si falta la tabla, queda el aviso amable.
  let proxima: { titulo: string; fecha: string; hora: string; lugar: string } | null = null;
  if (perfil) {
    const supabase = await crearCliente();
    const { data } = await supabase.from("reuniones").select("titulo, fecha, hora, lugar").gte("fecha", hoyEnJunta()).order("fecha").order("hora").limit(1);
    proxima = data?.[0] ?? null;
  }
  return (
    <div className="space-y-6">
      <section className="tarjeta border-l-4 border-l-acento">
        <h2 className="text-2xl font-bold">Próxima reunión</h2>
        {proxima ? (
          <div className="mt-2 space-y-1 text-stone-800">
            <p className="text-xl font-semibold">{proxima.titulo}</p>
            <p>{verFecha(proxima.fecha)}, {verHora(proxima.hora)}</p>
            <p>Lugar: {proxima.lugar}</p>
            <Link href="/reuniones" className="inline-block py-2 text-principal underline">Ver los temas y más reuniones</Link>
          </div>
        ) : (
          <p className="mt-1 text-stone-700">{supabaseConectado() && !perfil ? "Crea tu cuenta o entra para ver la fecha." : "Pronto publicaremos la fecha."}</p>
        )}
      </section>

      <section className="rounded-2xl bg-principal px-6 py-10 text-white">
        <p className="text-base opacity-90">Junta de Acción Comunal · {JUNTA.ciudad}</p>
        <h1 className="mt-1 text-3xl font-bold">{JUNTA.barrio}</h1>
        <p className="mt-3 max-w-xl">{JUNTA.bienvenida}</p>
        {supabaseConectado() && !perfil && (
          <Link href="/crear-cuenta" className="mt-6 inline-flex min-h-12 rounded-lg bg-white px-5 py-3 text-base font-medium text-stone-900">Crear mi cuenta</Link>
        )}
      </section>

      <section className="tarjeta">
        <h2 className="text-lg font-semibold">Contacto</h2>
        <ul className="mt-2 space-y-1 text-stone-700">
          <li>{JUNTA.direccion}</li>
          <li>{JUNTA.telefono}</li>
          <li>{JUNTA.correo}</li>
        </ul>
      </section>

      {!supabaseConectado() && <AvisoConectarSupabase />}
      <p className="text-center text-sm text-stone-600">App de práctica. No reemplaza los registros oficiales de la junta.</p>
    </div>
  );
}
