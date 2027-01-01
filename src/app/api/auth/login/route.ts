import { sql } from "@/lib/db";
import { bad, json, readJson } from "@/lib/http";
import { openFamilySession } from "@/lib/family-auth";
import { authenticateOwnerLogin, normalizeEmail, openOwnerSession, ownerEmailRegistered } from "@/lib/owner";
import { verifyPassword } from "@/lib/password";
import { verifyAccessCode } from "@/lib/access-code";
import { applyRuntimeSecrets } from "@/lib/runtime-secrets";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo ingresar desde ese origen.", 403);
  await applyRuntimeSecrets();
  const body = await readJson<{ email?: string; password?: string; deviceId?: string; displayName?: string }>(request);
  const email = normalizeEmail(body?.email ?? "");
  const password = body?.password ?? "";
  const deviceId = body?.deviceId?.trim() ?? "";
  if (!email || !password || !deviceId) return bad("Faltan el correo, la contraseña o el dispositivo.");

  if (await ownerEmailRegistered(email)) {
    const checked = await authenticateOwnerLogin(email, password);
    if (!checked.ok) return bad(checked.error, checked.status);
    await openOwnerSession(checked.email, deviceId, "", request.headers.get("user-agent") ?? "");
    return json({ ok: true, role: "padre", owner: true });
  }

  const overall = await rateLimit("family-login:all", 40, 60_000);
  if (!overall.ok) return bad("Demasiados intentos. Esperá unos minutos.", 429);

  const rows = await sql<{ password_hash: string }>("select password_hash from family_credentials where email = $1", [
    email,
  ]);
  const passwordOk = rows[0] ? await verifyPassword(password, rows[0].password_hash) : false;
  const codeCheck = passwordOk ? { ok: false, expired: false } : await verifyAccessCode(email, password);
  if ((!passwordOk && !codeCheck.ok) || password.length > 128) {
    const failures = await rateLimit(`family-login-fail:${email}`, 8, 10 * 60_000);
    if (!failures.ok) return bad("Demasiados intentos. Esperá unos minutos.", 429);
    if (codeCheck.expired) return bad("Tu código de acceso venció. El contenido ya no está disponible.", 401);
    return bad("Correo o código incorrectos.", 401);
  }

  const opened = await openFamilySession(email, body?.displayName ?? "", deviceId, request.headers.get("user-agent") ?? "");
  if ("error" in opened) return json({ error: opened.error, code: "code" in opened ? opened.code : undefined }, opened.status);
  return json({ ok: true, role: "padre", displayName: opened.account.display_name });
}
