import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Los archivos SQL se muestran dentro de la app, así que deben viajar con el despliegue.
  outputFileTracingIncludes: { "/**": ["./supabase/sql/**/*"] },
  // La carpeta de este proyecto, aunque haya otros proyectos cerca.
  outputFileTracingRoot: process.cwd(),
  // Tamaño máximo al subir un archivo desde un formulario. Vercel no acepta más de 4.5 MB.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
};

export default nextConfig;
