import Link from "next/link";
import { crearCuenta } from "@/app/entrar/acciones";
import { BotonEnviar } from "@/components/boton-enviar";
import { AvisoConectarSupabase } from "@/components/pasos";
import { supabaseConectado } from "@/lib/config";

export default async function CrearCuenta({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!supabaseConectado()) return <AvisoConectarSupabase />;
  const { error } = await searchParams;
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-2xl font-semibold">Crear mi cuenta</h1>
      {error && <p className="error mt-4">{error}</p>}
      <form action={crearCuenta} className="tarjeta mt-6 space-y-4">
        <div>
          <label className="etiqueta" htmlFor="nombre">Nombre</label>
          <input className="campo" id="nombre" name="nombre" required autoComplete="name" />
        </div>
        <div>
          <label className="etiqueta" htmlFor="correo">Correo</label>
          <input className="campo" id="correo" name="correo" type="email" required autoComplete="email" />
        </div>
        <div>
          <label className="etiqueta" htmlFor="clave">Contraseña</label>
          <input className="campo" id="clave" name="clave" type="password" required minLength={6} autoComplete="new-password" />
          <p className="mt-1 text-xs text-stone-500">Al menos 6 caracteres. No uses la de otra cuenta.</p>
        </div>
        <BotonEnviar enviando="Creando…">Crear cuenta</BotonEnviar>
      </form>
      <p className="mt-4 text-center text-sm">¿Ya tienes cuenta? <Link href="/entrar" className="text-principal underline">Entra</Link></p>
    </div>
  );
}
