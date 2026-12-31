import { requireAuth } from "@/lib/session";
import { topicsFor } from "@/lib/catalog";
import { isTopicPurchasable, yearFullyApproved } from "@/lib/topic-review";
import { quoteCart } from "@/lib/pricing";
import { sql } from "@/lib/db";
import { randomId } from "@/lib/crypto";
import { bad, json, readJson } from "@/lib/http";
import { sameSiteWrite } from "@/lib/rate-limit";
import { transferReady } from "@/lib/transfer";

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
  if (!transferReady()) return bad("Pronto vas a poder pagar por transferencia.", 503);

  const orderId = randomId("ord");
  await sql(
    "insert into orders (id, account_id, status, amount_ars, quote_json) values ($1,$2,$3,$4,$5)",
    [orderId, auth.accountId, "pending", quote.price, JSON.stringify({ ...quote, topicIds: body.topicIds })],
  );

  return json({
    orderId,
    amount: quote.price,
    method: "transfer",
    checkoutUrl: `/checkout/orden?orden=${orderId}`,
    message: "La orden quedó pendiente. Los temas se habilitan cuando el dueño confirma la transferencia.",
  });
}
