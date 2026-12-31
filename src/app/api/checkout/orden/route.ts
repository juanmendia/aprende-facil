import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { getTopic } from "@/lib/catalog";
import { bad, json } from "@/lib/http";
import { transferDetails } from "@/lib/transfer";

export async function GET(request: Request) {
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const orderId = new URL(request.url).searchParams.get("orden")?.trim() ?? "";
  if (!orderId) return bad("Falta la orden.");
  const order = (
    await sql<{ id: string; status: string; amount_ars: number; quote_json: string }>(
      "select id, status, amount_ars, quote_json from orders where id = $1 and account_id = $2",
      [orderId, auth.accountId],
    )
  )[0];
  if (!order) return bad("Orden no encontrada.", 404);
  const quote = JSON.parse(order.quote_json) as { topicIds?: string[] };
  return json({
    orderId: order.id,
    status: order.status,
    amount: order.amount_ars,
    topics: (quote.topicIds ?? []).map((id) => getTopic(id)?.title ?? id),
    transfer: order.status === "pending" ? transferDetails() : null,
  });
}
