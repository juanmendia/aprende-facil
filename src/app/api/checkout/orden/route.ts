import { readAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { getTopic } from "@/lib/catalog";
import { sha256 } from "@/lib/crypto";
import { bad, json } from "@/lib/http";
import { transferDetails, transferReady } from "@/lib/transfer";
import { mpPaymentLink } from "@/lib/mp-payment-link";
import { mpQrDataUrl } from "@/lib/mp-qr";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("orden")?.trim() ?? "";
  const viewToken = url.searchParams.get("vista")?.trim() ?? "";
  if (!orderId) return bad("Falta la orden.");
  const auth = await readAuth(request);
  const order = (
    await sql<{
      id: string;
      account_id: string;
      status: string;
      amount_ars: number;
      quote_json: string;
      view_token_hash: string | null;
      payment_provider: string | null;
      mp_payment_id: string | null;
      mp_status: string | null;
      mp_status_detail: string | null;
      mp_init_point: string | null;
      mp_preference_id: string | null;
    }>(
      `select id, account_id, status, amount_ars, quote_json, view_token_hash,
              payment_provider, mp_payment_id, mp_status, mp_status_detail, mp_init_point, mp_preference_id
         from orders where id = $1`,
      [orderId],
    )
  )[0];
  if (!order) return bad("Orden no encontrada.", 404);
  const owns = Boolean(auth && (auth.owner || auth.accountId === order.account_id));
  const tokenOk = Boolean(viewToken && order.view_token_hash && order.view_token_hash === sha256(viewToken));
  if (!owns && !tokenOk) return bad("Orden no encontrada.", 404);
  const quote = JSON.parse(order.quote_json) as { topicIds?: string[] };
  const payable = order.payment_provider === "mp" && order.status === "pending";
  const mpInitPoint = payable ? mpPaymentLink(order.mp_init_point) : "";
  let mpQr: string | null = null;
  if (mpInitPoint) {
    try {
      mpQr = await mpQrDataUrl(mpInitPoint);
    } catch {
      mpQr = null;
    }
  }
  const provider = order.payment_provider === "mp" ? "mp" : "transfer";
  return json({
    orderId: order.id,
    status: order.status,
    provider,
    mpPaymentId: order.mp_payment_id,
    mpInitPoint: mpInitPoint || null,
    mpQr,
    mpHasPreference: payable && Boolean(order.mp_preference_id),
    mpStatus: order.mp_status,
    mpStatusDetail: order.mp_status_detail,
    amount: order.amount_ars,
    topics: (quote.topicIds ?? []).map((id) => getTopic(id)?.title ?? id),
    transfer: order.status === "pending" && provider === "transfer" ? transferDetails() : null,
    transferReady: transferReady(),
  });
}
