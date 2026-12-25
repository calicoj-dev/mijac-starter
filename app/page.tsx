import Link from "next/link";
import { AvisoConectarSupabase } from "@/components/pasos";
import { JUNTA, supabaseConectado } from "@/lib/config";
import { perfilActual } from "@/lib/perfil";

// Página de inicio. La ve todo el mundo, con o sin cuenta.
export default async function Inicio() {
  const perfil = await perfilActual();
  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-principal px-6 py-10 text-white">
        <p className="text-sm opacity-90">Junta de Acción Comunal · {JUNTA.ciudad}</p>
        <h1 className="mt-1 text-3xl font-bold">{JUNTA.barrio}</h1>
        <p className="mt-3 max-w-xl">{JUNTA.bienvenida}</p>
        {supabaseConectado() && !perfil && (
          <Link href="/crear-cuenta" className="mt-6 inline-flex rounded-lg bg-white px-4 py-2 text-sm font-medium text-stone-900">Crear mi cuenta</Link>
        )}
      </section>

      <section className="tarjeta border-l-4 border-l-acento">
        <h2 className="text-lg font-semibold">Próxima reunión</h2>
        <p className="mt-1 text-stone-600">Pronto publicaremos la fecha.</p>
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
      <p className="text-center text-xs text-stone-500">App de práctica. No reemplaza los registros oficiales de la junta.</p>
    </div>
  );
}
