"use server";

import { redirect } from "next/navigation";
import { crearCliente } from "@/lib/supabase/server";

// Traduce los errores más comunes de Supabase a mensajes claros.
function mensaje(error: { message: string }): string {
  const m = error.message.toLowerCase();
  if (m.includes("invalid login")) return "Correo o contraseña incorrectos.";
  if (m.includes("already registered")) return "Ese correo ya tiene cuenta. Usa «Entrar».";
  if (m.includes("not confirmed")) return "Falta confirmar el correo. En Supabase, desactiva «Confirm email».";
  if (m.includes("password")) return "La contraseña debe tener al menos 6 caracteres.";
  return error.message;
}

const texto = (formulario: FormData, campo: string) => String(formulario.get(campo) ?? "").trim();

export async function entrar(formulario: FormData) {
  const supabase = await crearCliente();
  const { error } = await supabase.auth.signInWithPassword({
    email: texto(formulario, "correo"),
    password: String(formulario.get("clave") ?? ""),
  });
  if (error) redirect(`/entrar?error=${encodeURIComponent(mensaje(error))}`);
  redirect("/perfil");
}

export async function crearCuenta(formulario: FormData) {
  const supabase = await crearCliente();
  const { data, error } = await supabase.auth.signUp({
    email: texto(formulario, "correo"),
    password: String(formulario.get("clave") ?? ""),
    options: { data: { nombre: texto(formulario, "nombre") } },
  });
  if (error) redirect(`/crear-cuenta?error=${encodeURIComponent(mensaje(error))}`);
  if (!data.session) {
    redirect(`/entrar?error=${encodeURIComponent("Tu cuenta quedó creada, pero Supabase pide confirmar el correo. En Supabase, desactiva «Confirm email» y crea otra cuenta.")}`);
  }
  redirect("/perfil");
}

export async function cerrarSesion() {
  const supabase = await crearCliente();
  await supabase.auth.signOut();
  redirect("/");
}
