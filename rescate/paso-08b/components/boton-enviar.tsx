"use client";

import { useFormStatus } from "react-dom";

// Se apaga mientras el formulario se envía: así dos clics no publican dos veces.
export function BotonEnviar({ children, enviando = "Un momento…", className = "boton w-full" }: { children: React.ReactNode; enviando?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`${className} disabled:opacity-50`} disabled={pending} aria-busy={pending}>
      {pending ? enviando : children}
    </button>
  );
}
