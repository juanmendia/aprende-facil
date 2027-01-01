import { sql } from "@/lib/db";
import { bad, json } from "@/lib/http";
import { fetchMpPayment, mpReady, mpWebhookSecret, verifyMpSignature } from "@/lib/mercadopago";
import { approveAndDeliverOrder } from "@/lib/orders";

type MpNotification = {
  type?: unknown;
  topic?: unknown;
  action?: unknown;
  resource?: unknown;
  data?: { id?: unknown };
};

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : typeof value === "number" && Number.isFinite(value) ? String(value) : "";
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  let body: MpNotification = {};
  try {
    const raw = await request.text();
    const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
    if (contentType.includes("application/x-www-form-urlencoded")) {
      const form = new URLSearchParams(raw);
      body = { type: form.get("type"), topic: form.get("topic"), resource: form.get("resource") };
    } else if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) body = parsed as MpNotification;
    }
  } catch {
    // Las notificaciones IPN pueden traer todos los datos en la URL.
    body = {};
  }

  const eventType = (
    url.searchParams.get("type") ||
    url.searchParams.get("topic") ||
    text(body.type) ||
    text(body.topic)
  ).trim().toLowerCase();

  // MP solo define el id del pago en data.id o en el recurso IPN; body.id identifica la notificación.
  const resource = eventType === "payment" ? text(body.resource) : "";
  const dataId =
    url.searchParams.get("data.id")?.trim() ||
    url.searchParams.get("id")?.trim() ||
    text(body.data?.id) ||
    (/^[a-zA-Z0-9_-]+$/.test(resource) ? resource : "");

  const secret = mpWebhookSecret();
  if (secret) {
    const verified = verifyMpSignature({
      signatureHeader: request.headers.get("x-signature"),
      requestId: request.headers.get("x-request-id"),
      dataId,
      secret,
    });
    if (!verified.ok) {
      return bad("Firma de webhook inválida.", 401);
    }
  }
  // Sin secreto configurado, la notificación solo sirve como aviso:
  // el pago se consulta siempre a la API de Mercado Pago con nuestro token.

  if (eventType && eventType !== "payment") {
    return json({ ok: true, ignored: true });
  }
  if (!dataId || !mpReady() || !/^[a-zA-Z0-9_-]+$/.test(dataId)) {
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
