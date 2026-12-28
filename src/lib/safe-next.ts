const ALLOWED = new Set(["/checkout", "/padre", "/alumno", "/pruebas", "/vincular"]);

export function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/padre";
  const path = value.split("?")[0];
  return ALLOWED.has(path) ? path : "/padre";
}
