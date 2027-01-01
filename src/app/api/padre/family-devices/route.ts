import { requireAuth } from "@/lib/session";
import { bad, json, readJson } from "@/lib/http";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { lookupFamilyDevices, resetFamilyDevices } from "@/lib/family-devices";

export async function GET(request: Request) {
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  if (!gate.auth?.owner) return bad("Solo el dueño puede ver los dispositivos de una familia.", 403);

  const limited = await rateLimit(`family-devices-lookup:${gate.auth.accountId}`, 40, 10 * 60_000);
  if (!limited.ok) return bad("Demasiadas búsquedas. Esperá unos minutos.", 429);

  const email = new URL(request.url).searchParams.get("email") ?? "";
  const result = await lookupFamilyDevices(email);
  if (!result.ok) return bad(result.error, result.status);
  return json(result.data);
}

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudieron liberar los dispositivos desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  if (!gate.auth?.owner) return bad("Solo el dueño puede liberar los dispositivos de una familia.", 403);

  const limited = await rateLimit(`family-devices-reset:${gate.auth.accountId}`, 10, 10 * 60_000);
  if (!limited.ok) return bad("Demasiados intentos. Esperá unos minutos.", 429);

  const body = await readJson<{ email?: string; confirm?: boolean }>(request);
  if (body?.confirm !== true) return bad("Confirmá que querés liberar todos los dispositivos de esa familia.");

  const result = await resetFamilyDevices(body.email ?? "");
  if (!result.ok) return bad(result.error, result.status);
  return json({
    ok: true,
    message: "Se liberaron todos los dispositivos de esa familia. La cuenta, la contraseña, las compras y los accesos siguen igual.",
    email: result.email,
    devices: result.devices,
    sessions: result.sessions,
    replacementsUsed: result.replacementsUsed,
  });
}
