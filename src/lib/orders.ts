import { sql } from "@/lib/db";
import { randomId } from "@/lib/crypto";
import { isStillValid, resolveAccessWindow, toIso } from "@/lib/access-validity";
import { getTopic } from "@/lib/catalog";
import { isTopicPurchasable } from "@/lib/topic-review";

export async function creditOrder(orderId: string, accountId: string) {
  const order = (
    await sql<{ id: string; status: string; quote_json: string; student_id: string | null }>(
      "select id, status, quote_json, student_id from orders where id = $1 and account_id = $2",
      [orderId, accountId],
    )
  )[0];
  if (!order) return null;
  if (order.status === "paid") return { alreadyPaid: true, credited: [] as string[], validUntil: null as string | null };

  const quote = JSON.parse(order.quote_json) as {
    subject: string;
    canonicalYear: number;
    topicIds: string[];
  };
  const existing = (
    await sql<{ valid_until: string }>(
      "select valid_until from subject_access where account_id = $1 and subject = $2 and canonical_year = $3",
      [accountId, quote.subject, quote.canonicalYear],
    )
  )[0];
  const stillValid = existing && isStillValid(existing.valid_until);
  const validUntil = stillValid
    ? toIso(existing.valid_until)
    : resolveAccessWindow().validUntil;

  const credited: string[] = [];
  const servable = quote.topicIds.filter((topicId) => {
    const topic = getTopic(topicId);
    return Boolean(topic && isTopicPurchasable(topic));
  });
  if (!servable.length) return { alreadyPaid: false, credited, validUntil: null };

  await sql(
    `insert into subject_access (account_id, subject, canonical_year, valid_until)
     values ($1,$2,$3,$4)
     on conflict (account_id, subject, canonical_year)
     do update set valid_until = excluded.valid_until`,
    [accountId, quote.subject, quote.canonicalYear, validUntil],
  );

  for (const topicId of quote.topicIds) {
    const topic = getTopic(topicId);
    if (!topic || !isTopicPurchasable(topic)) continue;
    credited.push(topicId);
    await sql(
      `insert into entitlements (id, account_id, topic_id, subject, canonical_year, valid_until, order_id, student_id)
       values ($1,$2,$3,$4,$5,$6,$7,$8)
       on conflict (student_id, topic_id)
       do update set valid_until = excluded.valid_until, order_id = excluded.order_id`,
      [randomId("ent"), accountId, topicId, topic.subject, topic.canonicalYear, validUntil, order.id, order.student_id],
    );
  }

  if (!credited.length) return { alreadyPaid: false, credited, validUntil: null };
  await sql("update orders set status = 'paid', paid_at = now() where id = $1", [order.id]);
  return { alreadyPaid: false, credited, validUntil };
}

export async function mercadoPagoApproved(orderId: string, amount: number) {
  const token = process.env.MP_ACCESS_TOKEN?.trim();
  if (!token) return false;
  const url = new URL("https://api.mercadopago.com/v1/payments/search");
  url.searchParams.set("external_reference", orderId);
  url.searchParams.set("sort", "date_created");
  url.searchParams.set("criteria", "desc");
  const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
  if (!res.ok) return false;
  const data = (await res.json()) as {
    results?: { status?: string; transaction_amount?: number; external_reference?: string }[];
  };
  return Boolean(
    data.results?.some(
      (payment) =>
        payment.status === "approved" &&
        payment.external_reference === orderId &&
        Number(payment.transaction_amount) === amount,
    ),
  );
}
