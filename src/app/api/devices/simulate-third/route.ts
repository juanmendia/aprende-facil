import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { bad, json } from "@/lib/http";
import { sameSiteWrite } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo probar el dispositivo desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const active = await sql<{ id: string }>(
    "select id from devices where account_id = $1 and revoked_at is null",
    [auth.accountId],
  );
  if (active.length >= 2) {
    return json({
      blocked: true,
      message: "El tercer dispositivo fue bloqueado. La cuenta ya tiene 2 equipos registrados.",
    });
  }
  return json({
    blocked: false,
    message: "Todavía hay un lugar libre. Vinculá el dispositivo del alumno y volvé a probar: el tercero queda bloqueado.",
  });
}
