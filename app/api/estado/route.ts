import { createClient } from "@supabase/supabase-js";
import { JUNTA, SUPABASE_KEY, SUPABASE_URL, supabaseConectado } from "@/lib/config";

// Estado público de la app, para la vista del instructor. No devuelve datos de los vecinos.
export const dynamic = "force-dynamic";
const TABLAS = ["perfiles", "comunicados", "reuniones", "documentos"];

export async function GET() {
  const tablas: Record<string, boolean> = {};
  if (supabaseConectado()) {
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    for (const t of TABLAS) {
      // 42501 = la tabla existe, pero pide iniciar sesión.
      const { error } = await supabase.from(t).select("id").limit(1);
      tablas[t] = !error || error.code === "42501";
    }
  }
  return Response.json(
    { app: "mijac", barrio: JUNTA.barrio, version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local", supabase: supabaseConectado(), tablas },
    { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" } },
  );
}
