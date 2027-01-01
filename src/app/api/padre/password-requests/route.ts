import { requireAuth } from "@/lib/session";
import { bad, json } from "@/lib/http";
import { pendingPasswordRequests } from "@/lib/password-reset";

export async function GET(request: Request) {
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  if (!gate.auth?.owner) return bad("Solo el dueño puede ver los pedidos de contraseña.", 403);
  const requests = await pendingPasswordRequests();
  return json({
    requests: requests.map((item) => ({
      id: item.id,
      email: item.email,
      url: item.pending_url,
      expiresAt: item.expires_at,
    })),
  });
}
