"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearCliente } from "@/lib/supabase/server";

export async function publicarReunion(formulario: FormData) {
  const campo = (n: string) => String(formulario.get(n) ?? "").trim();
  const titulo = campo("titulo");
  const fecha = campo("fecha");
  const hora = campo("hora");
  const lugar = campo("lugar");
  const temas = campo("temas");
  const falla = (m: string) => redirect(`/reuniones?error=${encodeURIComponent(m)}`);
  if (!titulo || !lugar) falla("Escribe el título y el lugar.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) falla("Elige la fecha.");
  if (!/^\d{2}:\d{2}$/.test(hora)) falla("Elige la hora.");
  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");
  const { error } = await supabase.from("reuniones").insert({ titulo, fecha, hora, lugar, temas });
  if (error) falla(error.message);
  revalidatePath("/reuniones");
  revalidatePath("/");
  redirect("/reuniones?publicado=1");
}

export async function borrarReunion(formulario: FormData) {
  const id = String(formulario.get("id") ?? "");
  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");
  const { error } = await supabase.from("reuniones").delete().eq("id", id);
  if (error) redirect(`/reuniones?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/reuniones");
  revalidatePath("/");
  redirect("/reuniones?borrado=1");
}
