import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { bad, json, readJson } from "@/lib/http";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { verifyPassword } from "@/lib/password";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo reemplazar el equipo desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  if (!auth.owner && auth.replacementsUsed >= 1) return bad("Ya usaste el único reemplazo de equipo permitido.");

  const body = await readJson<{ deviceId?: string; password?: string }>(request);
  if (!body?.deviceId || (!auth.owner && !body.password)) {
    return bad("Faltan el equipo a reemplazar y la contraseña de la cuenta.");
  }
  const attempts = await rateLimit(`replace:${auth.accountId}`, 5, 10 * 60_000);
  if (!attempts.ok) return bad("Demasiados intentos de reemplazo. Esperá unos minutos.", 429);

  const device = (
    await sql<{ id: string; account_id: string; revoked_at: string | null }>(
      "select id, account_id, revoked_at from devices where id = $1",
      [body.deviceId],
    )
  )[0];
  if (device && device.account_id !== auth.accountId) return bad("Ese equipo pertenece a otra familia.", 403);
  if (!device || device.revoked_at) return bad("Ese dispositivo no está activo en tu cuenta.");

  if (!auth.owner) {
    const rows = await sql<{ password_hash: string }>(
      "select password_hash from family_credentials where email = $1",
      [auth.email],
    );
    const ok = rows[0] && body.password ? await verifyPassword(body.password, rows[0].password_hash) : false;
    if (!ok) return bad("La contraseña no es válida.", 401);
  }

  await sql("update devices set revoked_at = now() where id = $1", [device.id]);
  await sql("delete from sessions where device_id = $1", [device.id]);
  if (!auth.owner) {
    await sql("update accounts set replacements_used = replacements_used + 1 where id = $1", [auth.accountId]);
  }
  return json({ ok: true, message: "El equipo anterior quedó revocado. Ya podés vincular uno nuevo." });
}
