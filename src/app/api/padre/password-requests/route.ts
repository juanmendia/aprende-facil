import { requireAuth } from "@/lib/session";
import { bad, json, readJson } from "@/lib/http";
import { pendingPasswordRequests, resendPasswordReset } from "@/lib/password-reset";
import { sameSiteWrite } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  if (!gate.auth?.owner) return bad("Solo el dueño puede ver los pedidos de contraseña.", 403);
  const requests = await pendingPasswordRequests();
  return json({
    requests: requests.map((item) => ({
      id: item.id,
      email: item.email,
      url: item.is_owner ? null : item.pending_url,
      owner: item.is_owner,
      kind: item.kind,
      expiresAt: item.expires_at,
    })),
  });
}

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo reenviar desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  if (!gate.auth?.owner) return bad("Solo el dueño puede reenviar un pedido de contraseña.", 403);
  const body = await readJson<{ id?: string }>(request);
  const result = await resendPasswordReset(body?.id ?? "", request);
  if (!result.ok) return bad(result.error, result.status);
  return json({ ok: true, message: "El correo se reenvió." });
}
