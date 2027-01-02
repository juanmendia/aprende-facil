import { readAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { getTopic } from "@/lib/catalog";
import { sha256 } from "@/lib/crypto";
import { bad, json, readJson } from "@/lib/http";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { appOrigin, createMpPreference, fetchMpPreference, mpVisible } from "@/lib/mercadopago";
import { mpPaymentLink } from "@/lib/mp-payment-link";

type Order = {
  id: string;
  account_id: string;
  status: string;
  amount_ars: number;
  quote_json: string;
  view_token_hash: string | null;
  buyer_email: string | null;
  payment_provider: string;
  mp_preference_id: string | null;
  mp_init_point: string | null;
};

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo reintentar el pago desde ese origen.", 403);
  const body = await readJson<{ orderId?: string; viewToken?: string }>(request);
  const orderId = typeof body?.orderId === "string" ? body.orderId.trim() : "";
  const viewToken = typeof body?.viewToken === "string" ? body.viewToken.trim() : "";
  if (!orderId) return bad("Falta la orden.");

  const load = async () =>
    (
      await sql<Order>(
        "select id, account_id, status, amount_ars, quote_json, view_token_hash, buyer_email, payment_provider, mp_preference_id, mp_init_point from orders where id = $1",
        [orderId],
      )
    )[0];

  let order = await load();
  const auth = await readAuth(request);
  if (!order) return bad("Orden no encontrada.", 404);
  const owns = Boolean(auth && (auth.owner || auth.accountId === order.account_id));
  const tokenOk = Boolean(viewToken && order.view_token_hash && order.view_token_hash === sha256(viewToken));
  if (!owns && !tokenOk) return bad("Orden no encontrada.", 404);
  if (order.payment_provider !== "mp" || order.status !== "pending") {
    return bad("Esta orden no está pendiente de pago con Mercado Pago.", 409);
  }
  if (mpPaymentLink(order.mp_init_point)) return json({ ok: true });

  const limited = await rateLimit("mp-retry:" + order.id, 10, 10 * 60_000);
  if (!limited.ok) return bad("Demasiados intentos. Esperá unos minutos.", 429);

  const locked = await sql<{ id: string }>(
    "update orders set mp_preference_lock_until = now() + interval '60 seconds' where id = $1 and status = 'pending' and (mp_preference_lock_until is null or mp_preference_lock_until < now()) returning id",
    [order.id],
  );
  if (!locked.length) return bad("Ya estamos preparando el enlace de pago. Probá de nuevo en unos segundos.", 409);

  try {
    order = await load();
    if (!order || order.status !== "pending") return bad("Esta orden ya no está pendiente.", 409);
    if (mpPaymentLink(order.mp_init_point)) return json({ ok: true });

    let preferenceId = order.mp_preference_id ?? "";
    let initPoint = "";
    if (preferenceId) {
      const existing = await fetchMpPreference(preferenceId, order.id);
      initPoint = mpPaymentLink(existing?.initPoint);
    } else {
      if (!mpVisible(request)) return bad("Mercado Pago no está disponible en este momento.", 503);
      if (!tokenOk || !order.buyer_email) {
        return bad("Abrí el enlace original de esta orden para reintentar el pago.", 403);
      }
      const quote = JSON.parse(order.quote_json) as { topicIds?: string[] };
      const created = await createMpPreference({
        orderId: order.id,
        viewToken,
        topicTitles: (quote.topicIds ?? []).map((id) => getTopic(id)?.title ?? id),
        topicIds: quote.topicIds ?? [],
        amountArs: Number(order.amount_ars),
        payerEmail: order.buyer_email,
        origin: appOrigin(request),
      });
      preferenceId = created.id;
      initPoint = mpPaymentLink(created.initPoint);
    }

    if (preferenceId) {
      await sql("update orders set mp_preference_id = $2, mp_init_point = $3 where id = $1", [
        order.id,
        preferenceId,
        initPoint || null,
      ]);
    }
    if (!initPoint) return bad("Mercado Pago no devolvió el enlace de pago. Intentá de nuevo o usá transferencia.", 502);
    return json({ ok: true });
  } catch {
    return bad("No pudimos obtener el enlace de Mercado Pago. Intentá de nuevo o usá transferencia.", 502);
  } finally {
    await sql("update orders set mp_preference_lock_until = null where id = $1", [orderId]);
  }
}
