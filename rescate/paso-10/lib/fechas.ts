import { ZONA_HORARIA } from "@/lib/config";

// Una fecha sin hora (date) se muestra tal cual, sin convertirla de zona.
export function verFecha(f: string): string {
  const [a, m, d] = f.split("-").map(Number);
  return new Date(Date.UTC(a ?? 1970, (m ?? 1) - 1, d ?? 1)).toLocaleDateString("es-CO", { dateStyle: "full", timeZone: "UTC" });
}

// "18:30:00" -> "6:30 p. m."
export function verHora(h: string): string {
  const [hh, mm] = h.split(":").map(Number);
  const H = hh ?? 0;
  return `${H % 12 === 0 ? 12 : H % 12}:${String(mm ?? 0).padStart(2, "0")} ${H < 12 ? "a. m." : "p. m."}`;
}

// La fecha de hoy en la zona de la junta, como AAAA-MM-DD.
export function hoyEnJunta(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_HORARIA }).format(new Date());
}
