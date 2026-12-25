"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearCliente } from "@/lib/supabase/server";

const MAXIMO = 4 * 1024 * 1024;

export async function subirDocumento(formulario: FormData) {
  const titulo = String(formulario.get("titulo") ?? "").trim();
  const fecha = String(formulario.get("fecha") ?? "");
  const pdf = formulario.get("archivo");
  const falla = (m: string) => redirect(`/documentos?error=${encodeURIComponent(m)}`);
  if (!titulo) falla("Escribe el título.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) falla("Elige la fecha.");
  if (!(pdf instanceof File) || pdf.size === 0) falla("Elige un archivo PDF.");
  const archivo = pdf as File;
  if (archivo.type !== "application/pdf") falla("El archivo debe ser un PDF.");
  if (archivo.size > MAXIMO) falla("El PDF pesa más de 4 MB. Elige uno más liviano.");

  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");
  const nombre = crypto.randomUUID() + ".pdf";
  const { error: errorSubida } = await supabase.storage.from("documentos").upload(nombre, archivo, { contentType: "application/pdf" });
  if (errorSubida) falla(errorSubida.message);
  const { error } = await supabase.from("documentos").insert({ titulo, fecha, archivo: nombre });
  if (error) {
    await supabase.storage.from("documentos").remove([nombre]);
    falla(error.message);
  }
  revalidatePath("/documentos");
  redirect("/documentos?publicado=1");
}

export async function borrarDocumento(formulario: FormData) {
  const id = String(formulario.get("id") ?? "");
  const archivo = String(formulario.get("archivo") ?? "");
  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");
  const { error } = await supabase.from("documentos").delete().eq("id", id);
  if (error) redirect(`/documentos?error=${encodeURIComponent(error.message)}`);
  if (archivo) await supabase.storage.from("documentos").remove([archivo]);
  revalidatePath("/documentos");
  redirect("/documentos?borrado=1");
}
