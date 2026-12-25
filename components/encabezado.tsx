import Link from "next/link";
import { cerrarSesion } from "@/app/entrar/acciones";
import { NOMBRE_APP } from "@/lib/config";

// Agrega aquí cada sección nueva para que aparezca en el menú.
const SECCIONES: { nombre: string; href: string }[] = [];

export function Encabezado({ nombre }: { nombre?: string }) {
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="font-semibold text-principal">{NOMBRE_APP}</Link>
        {nombre !== undefined && (
          <nav className="flex flex-wrap gap-4 text-sm">
            {SECCIONES.map((s) => (
              <Link key={s.href} href={s.href} className="text-stone-600 hover:text-stone-900">{s.nombre}</Link>
            ))}
          </nav>
        )}
        <div className="ml-auto flex items-center gap-4 text-sm">
          {nombre !== undefined ? (
            <>
              <Link href="/perfil" className="text-stone-600 hover:text-stone-900">{nombre || "Mi perfil"}</Link>
              <form action={cerrarSesion}><button className="text-stone-600 underline hover:text-stone-900">Salir</button></form>
            </>
          ) : (
            <Link href="/entrar" className="text-stone-600 underline hover:text-stone-900">Entrar</Link>
          )}
        </div>
      </div>
    </header>
  );
}
