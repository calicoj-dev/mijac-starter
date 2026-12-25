import Link from "next/link";
import { BotonEnviar } from "@/components/boton-enviar";
import { AvisoConectarSupabase } from "@/components/pasos";
import { supabaseConectado } from "@/lib/config";
import { entrar } from "./acciones";

export default async function Entrar({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!supabaseConectado()) return <AvisoConectarSupabase />;
  const { error } = await searchParams;
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-2xl font-semibold">Entrar</h1>
      {error && <p className="error mt-4">{error}</p>}
      <form action={entrar} className="tarjeta mt-6 space-y-4">
        <div>
          <label className="etiqueta" htmlFor="correo">Correo</label>
          <input className="campo" id="correo" name="correo" type="email" required autoComplete="email" />
        </div>
        <div>
          <label className="etiqueta" htmlFor="clave">Contraseña</label>
          <input className="campo" id="clave" name="clave" type="password" required autoComplete="current-password" />
        </div>
        <BotonEnviar enviando="Entrando…">Entrar</BotonEnviar>
      </form>
      <p className="mt-4 text-center text-sm">¿Primera vez? <Link href="/crear-cuenta" className="text-principal underline">Crea tu cuenta</Link></p>
    </div>
  );
}
