import { bad, json, readJson } from "@/lib/http";
import { clientIp, requestPasswordReset } from "@/lib/password-reset";
import { sameSiteWrite } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo pedir el cambio desde ese origen.", 403);
  const body = await readJson<{ email?: string }>(request);
  const result = await requestPasswordReset(body?.email ?? "", clientIp(request), request);
  if (!result.ok) return bad(result.error, result.status);
  return json({ ok: true, message: result.message });
}
