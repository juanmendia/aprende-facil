import { readAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { getTopic } from "@/lib/catalog";
import { sha256 } from "@/lib/crypto";
import { bad, json } from "@/lib/http";
import { transferDetails } from "@/lib/transfer";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orden")?.trim() ?? "";
  const viewToken = url.searchParams.get("vista")?.trim() ?? "";
  if (!orderId) return bad("Falta la orden.");
  const auth = await readAuth(request);
  const order = (
    await sql<{ id: string; account_id: string; status: string; amount_ars: number; quote_json: string; view_token_hash: string | null }>(
      "select id, account_id, status, amount_ars, quote_json, view_token_hash from orders where id = $1",
      [orderId],
    )
  )[0];
  if (!order) return bad("Orden no encontrada.", 404);
  const owns = Boolean(auth && (auth.owner || auth.accountId === order.account_id));
  const tokenOk = Boolean(viewToken && order.view_token_hash && order.view_token_hash === sha256(viewToken));
  if (!owns && !tokenOk) return bad("Orden no encontrada.", 404);
  const quote = JSON.parse(order.quote_json) as { topicIds?: string[] };
  return json({
    orderId: order.id,
    status: order.status,
    amount: order.amount_ars,
    topics: (quote.topicIds ?? []).map((id) => getTopic(id)?.title ?? id),
    transfer: order.status === "pending" ? transferDetails() : null,
  });
}
