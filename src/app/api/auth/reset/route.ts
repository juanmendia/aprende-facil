import { bad, json, readJson } from "@/lib/http";
import { consumePasswordReset } from "@/lib/password-reset";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { clientIp } from "@/lib/password-reset";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo cambiar la contraseña desde ese origen.", 403);
  const limited = await rateLimit(`reset-consume:${clientIp(request)}`, 20, 60 * 60_000);
  if (!limited.ok) return bad("Demasiados intentos. Esperá unos minutos.", 429);
  const body = await readJson<{ token?: string; password?: string; confirm?: string }>(request);
  const result = await consumePasswordReset(body?.token ?? "", body?.password ?? "", body?.confirm ?? "");
  if (!result.ok) return bad(result.error, result.status);
  return json({ ok: true, message: "La contraseña quedó cambiada. Entrá de nuevo con la nueva." });
}
