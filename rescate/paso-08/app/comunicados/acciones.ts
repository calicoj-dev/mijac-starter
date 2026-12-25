"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearCliente } from "@/lib/supabase/server";

export async function publicarComunicado(formulario: FormData) {
  const titulo = String(formulario.get("titulo") ?? "").trim();
  const texto = String(formulario.get("texto") ?? "").trim();
  const fecha = String(formulario.get("fecha") ?? "");
  const falla = (m: string) => redirect(`/comunicados?error=${encodeURIComponent(m)}`);
  if (!titulo || !texto) falla("Escribe el título y el texto.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) falla("Elige la fecha.");
  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");
  const { error } = await supabase.from("comunicados").insert({ titulo, texto, fecha });
  if (error) falla(error.message);
  revalidatePath("/comunicados");
  redirect("/comunicados?publicado=1");
}

export async function borrarComunicado(formulario: FormData) {
  const id = String(formulario.get("id") ?? "");
  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");
  const { data: borrados, error } = await supabase.from("comunicados").delete().eq("id", id).select("id");
  if (error) redirect(`/comunicados?error=${encodeURIComponent(error.message)}`);
  if (borrados.length === 0) redirect(`/comunicados?error=${encodeURIComponent("No tienes permiso para borrar este comunicado.")}`);
  revalidatePath("/comunicados");
  redirect("/comunicados?borrado=1");
}
