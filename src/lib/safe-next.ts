const ALLOWED = new Set(["/checkout", "/padre", "/alumno", "/alumno/mi-tablero", "/pruebas", "/vincular"]);
const TOPIC_PATH = /^\/alumno\/[A-Za-z0-9-]+(?:#[A-Za-z0-9_-]+)?$/;

export function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("..")) {
    return "/padre";
  }
  const withoutQuery = value.split("?")[0];
  if (TOPIC_PATH.test(withoutQuery)) return withoutQuery;
  const path = withoutQuery.split("#")[0];
  return ALLOWED.has(path) ? path : "/padre";
}
