import { sql } from "@/lib/db";
import type { AuthContext } from "@/lib/session";

// Solo define a qué pantalla va la cuenta. No cambia permisos de compra ni de acceso.
export async function isStudentOnlyAccount(auth: AuthContext) {
  if (auth.owner || auth.role !== "padre") return false;
  const row = (await sql<{ account_kind: string }>("select account_kind from accounts where id = $1", [auth.accountId]))[0];
  return row?.account_kind === "alumno";
}
