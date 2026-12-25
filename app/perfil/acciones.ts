"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearCliente } from "@/lib/supabase/server";

export async function guardarPerfil(formulario: FormData) {
  const nombre = String(formulario.get("nombre") ?? "").trim();
  if (!nombre) redirect(`/perfil?error=${encodeURIComponent("Escribe tu nombre.")}`);
  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");
  const { error } = await supabase.from("perfiles").update({ nombre }).eq("id", data.user.id);
  if (error) redirect(`/perfil?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/", "layout");
  redirect("/perfil?guardado=1");
}
