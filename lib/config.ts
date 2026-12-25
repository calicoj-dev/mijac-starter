// Los datos de tu junta. Son lo primero que vas a cambiar.
export const JUNTA = {
  barrio: "Mi Barrio",
  ciudad: "Cali",
  bienvenida: "Este es el espacio de los vecinos: noticias, reuniones y documentos de la junta.",
  direccion: "Salón comunal",
  telefono: "300 000 0000",
  correo: "junta@ejemplo.com",
};

export const NOMBRE_APP = `JAC ${JUNTA.barrio}`;
export const ZONA_HORARIA = "America/Bogota";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export function supabaseConectado(): boolean {
  return SUPABASE_URL.startsWith("https://") && SUPABASE_KEY.length > 20;
}
