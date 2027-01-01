import { bad, json, readJson } from "@/lib/http";
import { authenticateOwnerLogin, normalizeEmail, openOwnerSession } from "@/lib/owner";
import { applyRuntimeSecrets } from "@/lib/runtime-secrets";
import { sameSiteWrite } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo ingresar desde ese origen.", 403);
  await applyRuntimeSecrets();

  const body = await readJson<{ email?: string; password?: string; deviceId?: string; deviceLabel?: string }>(request);
  const email = normalizeEmail(body?.email ?? "");
  const password = body?.password ?? "";
  const deviceId = body?.deviceId?.trim() ?? "";
  if (!email || !password || !deviceId) return bad("Faltan el correo, la contraseña o el dispositivo.");

  const checked = await authenticateOwnerLogin(email, password);
  if (!checked.ok) return bad(checked.error, checked.status);

  await openOwnerSession(checked.email, deviceId, body?.deviceLabel?.trim() || "", request.headers.get("user-agent") ?? "");
  return json({ ok: true, role: "padre", owner: true });
}
