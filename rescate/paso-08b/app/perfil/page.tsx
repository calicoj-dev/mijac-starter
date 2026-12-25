import { redirect } from "next/navigation";
import { BotonEnviar } from "@/components/boton-enviar";
import { AvisoConectarSupabase, AvisoCrearTabla } from "@/components/pasos";
import { supabaseConectado } from "@/lib/config";
import { perfilActual } from "@/lib/perfil";
import { guardarPerfil } from "./acciones";

export default async function MiPerfil({ searchParams }: { searchParams: Promise<{ error?: string; guardado?: string }> }) {
  if (!supabaseConectado()) return <AvisoConectarSupabase />;
  const perfil = await perfilActual();
  if (!perfil) redirect("/entrar");
  if (perfil.faltaTabla) return <AvisoCrearTabla tabla="perfiles" archivo="01_perfiles.sql" />;
  const { error, guardado } = await searchParams;

  return (
    <div className="mx-auto max-w-sm space-y-6">
      <h1 className="text-2xl font-semibold">Mi perfil</h1>
      {error && <p className="error">{error}</p>}
      {guardado && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">Guardado.</p>}
      <form action={guardarPerfil} className="tarjeta space-y-4">
        <div>
          <label className="etiqueta" htmlFor="nombre">Nombre</label>
          <input className="campo" id="nombre" name="nombre" defaultValue={perfil.nombre} required />
        </div>
        <p className="text-base text-stone-700">Correo: {perfil.correo}</p>
        <p className="text-base text-stone-700">Rol: <strong>{perfil.rol === "directiva" ? "Directiva" : "Vecino"}</strong></p>
        <BotonEnviar enviando="Guardando…">Guardar</BotonEnviar>
      </form>
    </div>
  );
}
