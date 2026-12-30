import { requireAuth } from "@/lib/session";
import { topicsFor } from "@/lib/catalog";
import { isTopicPurchasable, yearFullyApproved } from "@/lib/topic-review";
import { quoteCart } from "@/lib/pricing";
import { sql } from "@/lib/db";
import { randomId } from "@/lib/crypto";
import { bad, json, readJson } from "@/lib/http";
import { sameSiteWrite } from "@/lib/rate-limit";

function safeMercadoPagoUrl(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      (url.hostname === "www.mercadopago.com" ||
        url.hostname.endsWith(".mercadopago.com") ||
        url.hostname.endsWith(".mercadopago.com.ar"))
    );
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo crear el pago desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const body = await readJson<{ subject?: string; canonicalYear?: number; topicIds?: string[] }>(request);
  if (!body?.subject || !body.canonicalYear || !body.topicIds?.length) return bad("Faltan datos del carrito.");

  const available = topicsFor(body.subject, body.canonicalYear);
  const allowed = new Set(available.filter((t) => isTopicPurchasable(t)).map((t) => t.id));
  if (body.topicIds.some((id) => !allowed.has(id))) return bad("Hay temas que no se pueden comprar.");
  if (!yearFullyApproved(body.subject, body.canonicalYear) && body.topicIds.length >= available.length) {
    return bad("Materia completa no está disponible hasta que todos los temas del año estén aprobados.");
  }

  const ownedRows = await sql<{ topic_id: string }>(
    "select topic_id from entitlements where account_id = $1 and subject = $2 and canonical_year = $3 and valid_until > now()",
    [auth.accountId, body.subject, body.canonicalYear],
  );
  const quote = quoteCart({
    subject: body.subject,
    canonicalYear: body.canonicalYear,
    topicIds: body.topicIds,
    ownedTopicIds: ownedRows.map((r) => r.topic_id),
    subjectTopicCount: available.length,
  });
  if (quote.billableCount === 0) return bad("Esos temas ya están habilitados en tu cuenta.");

  const orderId = randomId("ord");
  await sql(
    "insert into orders (id, account_id, status, amount_ars, quote_json) values ($1,$2,$3,$4,$5)",
    [orderId, auth.accountId, "pending", quote.price, JSON.stringify({ ...quote, topicIds: body.topicIds })],
  );

  const mpToken = process.env.MP_ACCESS_TOKEN?.trim();
  if (!mpToken) {
    return json({
      orderId,
      amount: quote.price,
      checkoutUrl: `/checkout/mp?orden=${orderId}`,
      message: "La orden quedó pendiente. Los temas se habilitan cuando el pago se confirma.",
    });
  }

  const preference = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: { authorization: `Bearer ${mpToken}`, "content-type": "application/json" },
    body: JSON.stringify({
      items: [
        {
          title: "Aprende Fácil",
          quantity: 1,
          unit_price: quote.price,
          currency_id: "ARS",
        },
      ],
      external_reference: orderId,
    }),
  });
  if (!preference.ok) return bad("No se pudo iniciar el pago.", 502);
  const data = (await preference.json()) as { init_point?: string };
  if (!safeMercadoPagoUrl(data.init_point ?? "")) return bad("No se pudo iniciar el pago.", 502);
  return json({
    orderId,
    amount: quote.price,
    checkoutUrl: data.init_point,
    message: "Te llevamos a Mercado Pago.",
  });
}
