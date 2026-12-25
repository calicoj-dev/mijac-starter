import Link from "next/link";
import { AvisoConectarSupabase } from "@/components/pasos";
import { JUNTA, supabaseConectado } from "@/lib/config";
import { perfilActual } from "@/lib/perfil";

// Página de inicio. La ve todo el mundo, con o sin cuenta.
export default async function Inicio() {
  const perfil = await perfilActual();
  return (
    <div className="space-y-6">
      <section className="tarjeta border-l-4 border-l-acento">
        <h2 className="text-2xl font-bold">Próxima reunión</h2>
        <p className="mt-1 text-stone-700">Pronto publicaremos la fecha.</p>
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
