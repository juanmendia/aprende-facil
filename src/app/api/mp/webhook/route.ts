import { sql } from "@/lib/db";
import { bad, json } from "@/lib/http";
import { fetchMpPayment, mpReady, mpWebhookSecret, verifyMpSignature } from "@/lib/mercadopago";
import { approveAndDeliverOrder } from "@/lib/orders";

export async function POST(request: Request) {
  const url = new URL(request.url);
  let body: { type?: string; topic?: string; action?: string; data?: { id?: string | number } } | null = null;
  try {
    body = (await request.json()) as { type?: string; topic?: string; action?: string; data?: { id?: string | number } };
  } catch {
    body = null;
  }

  const dataId =
    url.searchParams.get("data.id")?.trim() ||
    url.searchParams.get("id")?.trim() ||
    (body?.data?.id != null ? String(body.data.id).trim() : "");

  const verified = verifyMpSignature({
    signatureHeader: request.headers.get("x-signature"),
    requestId: request.headers.get("x-request-id"),
    dataId,
    secret: mpWebhookSecret(),
  });
  if (!verified.ok) {
    return bad("Firma de webhook inválida.", 401);
  }

  const eventType = (url.searchParams.get("type") || url.searchParams.get("topic") || body?.type || body?.topic || "").toLowerCase();
  if (eventType && eventType !== "payment") {
    return json({ ok: true, ignored: true });
  }
  if (!dataId || !mpReady()) {
    return json({ ok: true, ignored: true });
  }

  let payment;
  try {
    payment = await fetchMpPayment(dataId);
  } catch {
    return bad("No se pudo consultar el pago en Mercado Pago.", 502);
  }
  if (!payment || !payment.externalReference) {
    return json({ ok: true, ignored: true });
  }

  const order = (
    await sql<{ id: string; status: string; amount_ars: number }>(
      "select id, status, amount_ars from orders where id = $1",
      [payment.externalReference],
    )
  )[0];
  if (!order) {
    return json({ ok: true, ignored: true });
  }

  if (payment.status === "approved") {
    const currencyOk = payment.currencyId.toUpperCase() === "ARS";
    const amountOk = Number.isFinite(payment.transactionAmount) && payment.transactionAmount === Number(order.amount_ars);
    const refOk = payment.externalReference === order.id;

    if (!currencyOk || !amountOk || !refOk) {
      await sql(
        "update orders set mp_payment_id = $2, mp_status = 'amount_mismatch', mp_status_detail = $3 where id = $1 and status <> 'paid'",
        [order.id, payment.id, `${payment.currencyId}:${payment.transactionAmount}`],
      );
      return json({ ok: true, credited: false, reason: "mismatch" });
    }

    await sql(
      "update orders set mp_payment_id = $2, mp_status = $3, mp_status_detail = $4 where id = $1",
      [order.id, payment.id, payment.status, payment.statusDetail || null],
    );
    const result = await approveAndDeliverOrder(order.id);
    return json({ ok: true, credited: Boolean(result && !result.alreadyPaid), alreadyPaid: Boolean(result?.alreadyPaid) });
  }

  if (payment.status === "rejected" || payment.status === "cancelled") {
    await sql(
      "update orders set status = case when status = 'paid' then 'paid' else 'rejected' end, mp_payment_id = $2, mp_status = $3, mp_status_detail = $4 where id = $1",
      [order.id, payment.id, payment.status, payment.statusDetail || null],
    );
    return json({ ok: true, credited: false, status: payment.status });
  }

  await sql(
    "update orders set mp_payment_id = $2, mp_status = $3, mp_status_detail = $4 where id = $1 and status <> 'paid'",
    [order.id, payment.id, payment.status || "pending", payment.statusDetail || null],
  );
  return json({ ok: true, credited: false, status: payment.status || "pending" });
}
