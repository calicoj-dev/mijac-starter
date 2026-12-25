import { supabaseConectado } from "@/lib/config";
import { faltaLaTabla } from "@/lib/errores";
import { crearCliente } from "@/lib/supabase/server";

export type Perfil = {
  id: string;
  correo: string;
  nombre: string;
  rol: "vecino" | "directiva";
  faltaTabla: boolean;
};

// La persona que está usando la app, o null si no ha iniciado sesión.
export async function perfilActual(): Promise<Perfil | null> {
  if (!supabaseConectado()) return null;
  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: fila, error } = await supabase.from("perfiles").select("nombre, rol").eq("id", data.user.id).maybeSingle();
  return {
    id: data.user.id,
    correo: data.user.email ?? "",
    nombre: fila?.nombre ?? "",
    rol: fila?.rol === "directiva" ? "directiva" : "vecino",
    faltaTabla: faltaLaTabla(error),
  };
}
