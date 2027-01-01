import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { randomId, sha256 } from "@/lib/crypto";
import { bad, json, readJson } from "@/lib/http";
import { cookieOptions, createSession, DEVICE_COOKIE, SESSION_COOKIE } from "@/lib/session";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { deviceLabelFromUserAgent } from "@/lib/device-label";
import { accountIsOwner } from "@/lib/owner";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo vincular desde ese origen.", 403);

  const body = await readJson<{ code?: string; deviceId?: string; deviceLabel?: string }>(request);
  const code = body?.code?.trim().toUpperCase() ?? "";
  const deviceId = body?.deviceId?.trim() ?? "";
  if (!code || !deviceId) return bad("Faltan el código o el dispositivo.");
  const byDevice = await rateLimit(`link-device:${deviceId}`, 5, 10 * 60_000);
  const overall = await rateLimit("link:all", 30, 60_000);
  if (!byDevice.ok || !overall.ok) return bad("Demasiados intentos de vinculación.", 429);

  const rows = await sql<{ id: string; account_id: string; expires_at: string; consumed_at: string | null; student_id: string | null }>(
    "select id, account_id, expires_at, consumed_at, student_id from link_codes where code_hash = $1",
    [sha256(code)],
  );
  const link = rows[0];
  if (!link || link.consumed_at) return bad("Ese código ya se usó o no existe.");
  if (new Date(link.expires_at).getTime() < Date.now()) return bad("El código venció. Pedí uno nuevo a quien administra la cuenta.");

  const devices = await sql<{ id: string; fingerprint: string; revoked_at: string | null }>(
    "select id, fingerprint, revoked_at from devices where account_id = $1",
    [link.account_id],
  );
  const active = devices.filter((d) => !d.revoked_at);
  let deviceRowId = devices.find((d) => d.fingerprint === deviceId && !d.revoked_at)?.id;
  if (!deviceRowId) {
    if (active.length >= 2 && !(await accountIsOwner(link.account_id))) {
      return json(
        {
          error: "La cuenta ya tiene 2 dispositivos. No se puede vincular un tercero.",
          code: "DEVICE_LIMIT",
        },
        403,
      );
    }
    deviceRowId = randomId("dev");
    await sql(
      "insert into devices (id, account_id, label, role, fingerprint, student_id) values ($1,$2,$3,$4,$5,$6)",
      [deviceRowId, link.account_id, body?.deviceLabel?.trim() || deviceLabelFromUserAgent(request.headers.get("user-agent") ?? "", "alumno"), "alumno", deviceId, link.student_id],
    );
  } else if (link.student_id) {
    await sql("update devices set student_id = $2, role = $3 where id = $1", [deviceRowId, link.student_id, "alumno"]);
  }

  await sql("update link_codes set consumed_at = now() where id = $1", [link.id]);
  const session = await createSession(link.account_id, deviceRowId, "alumno");
  const jar = await cookies();
  jar.set(SESSION_COOKIE, session.token, cookieOptions(session.expires));
  jar.set(DEVICE_COOKIE, deviceId, cookieOptions(session.expires));
  return json({ ok: true, role: "alumno" });
}
