import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { bad, json, readJson } from "@/lib/http";
import { sameSiteWrite } from "@/lib/rate-limit";
import { creditOrder, mercadoPagoApproved } from "@/lib/orders";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo confirmar el pago desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const body = await readJson<{ orderId?: string }>(request);
  if (!body?.orderId) return bad("Falta la orden.");

  const order = (
    await sql<{ id: string; status: string; amount_ars: number }>(
      "select id, status, amount_ars from orders where id = $1 and account_id = $2",
      [body.orderId, auth.accountId],
    )
  )[0];
  if (!order) return bad("Orden no encontrada.", 404);
  if (order.status === "paid") return json({ ok: true, alreadyPaid: true });

  const approved = await mercadoPagoApproved(order.id, order.amount_ars);
  if (!approved) return bad("El pago todavía no está confirmado.", 402);

  const credited = await creditOrder(order.id, auth.accountId);
  if (!credited) return bad("Orden no encontrada.", 404);
  if (!credited.credited.length) return bad("Ningún tema de esa orden sigue aprobado. No se acreditó el acceso.", 409);
  return json({ ok: true, validUntil: credited.validUntil, credited: credited.credited });
}
