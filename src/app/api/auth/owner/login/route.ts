import { sql } from "@/lib/db";
import { bad, json, readJson } from "@/lib/http";
import { normalizeEmail, openOwnerSession, ownerEmailRegistered } from "@/lib/owner";
import { verifyPassword } from "@/lib/password";
import { applyRuntimeSecrets } from "@/lib/runtime-secrets";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo ingresar desde ese origen.", 403);
  await applyRuntimeSecrets();

  const body = await readJson<{ email?: string; password?: string; deviceId?: string; deviceLabel?: string }>(request);
  const email = normalizeEmail(body?.email ?? "");
  const password = body?.password ?? "";
  const deviceId = body?.deviceId?.trim() ?? "";
  if (!email || !password || !deviceId) return bad("Faltan el correo, la contraseña o el dispositivo.");

  const overall = await rateLimit("owner-login:all", 30, 60_000);
  if (!overall.ok) return bad("Demasiados intentos. Esperá unos minutos.", 429);

  const owner = await ownerEmailRegistered(email);
  const rows = owner
    ? await sql<{ password_hash: string }>("select password_hash from owner_credentials where email = $1", [email])
    : [];
  const ok = rows[0] && password.length <= 128 ? await verifyPassword(password, rows[0].password_hash) : false;
  if (!ok) {
    const failures = await rateLimit(`owner-login-fail:${email}`, 8, 10 * 60_000);
    if (!failures.ok) return bad("Demasiados intentos. Esperá unos minutos.", 429);
    return bad("Correo o contraseña incorrectos.", 401);
  }

  await openOwnerSession(email, deviceId, body?.deviceLabel?.trim() || "", request.headers.get("user-agent") ?? "");
  return json({ ok: true, role: "padre", owner: true });
}
