import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { bad, json, readJson } from "@/lib/http";
import { sameSiteWrite } from "@/lib/rate-limit";
import { approveAndDeliverOrder } from "@/lib/orders";
import { normalizeEmail } from "@/lib/owner";
import { getTopic } from "@/lib/catalog";
import { isTopicPurchasable } from "@/lib/topic-review";
import { assertTopicServable } from "@/lib/approved-topics";
import { randomId } from "@/lib/crypto";
import { isStillValid, resolveAccessWindow, toIso } from "@/lib/access-validity";

export async function GET(request: Request) {
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  if (!gate.auth?.owner) return bad("Solo el dueño puede ver las órdenes pendientes.", 403);
  const orders = await sql<{ id: string; email: string; amount_ars: number; created_at: string; status: string }>(
    `select o.id, a.email, o.amount_ars, o.created_at, o.status
       from orders o
       join accounts a on a.id = o.account_id
      where o.status = 'pending' and coalesce(o.payment_provider, 'transfer') = 'transfer'
      order by o.created_at desc
      limit 50`,
  );
  return json({
    orders: orders.map((order) => ({
      id: order.id,
      email: order.email,
      amount: order.amount_ars,
      createdAt: order.created_at,
      status: order.status,
    })),
  });
}

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo otorgar el acceso desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  if (!auth.owner) return bad("Solo el dueño puede otorgar un acceso de prueba.", 403);

  const body = await readJson<{ orderId?: string; email?: string; topicIds?: string[] }>(request);
  if (body?.orderId) {
    const result = await approveAndDeliverOrder(body.orderId);
    if (!result) return bad("Orden no encontrada.", 404);
    return json({
      ok: true,
      credited: result.credited,
      validUntil: result.validUntil,
      code: result.code,
      emailed: result.emailed,
      alreadyOwned: result.alreadyOwned,
      warning: result.alreadyOwned.length
        ? "Algunos temas ya estaban vigentes. No se duplicaron los accesos."
        : null,
    });
  }

  const email = normalizeEmail(body?.email ?? "");
  const topicIds = body?.topicIds ?? [];
  if (!email || !topicIds.length) return bad("Faltan la cuenta o los temas.");
  const account = (
    await sql<{ id: string; is_owner: boolean }>("select id, is_owner from accounts where email = $1", [email])
  )[0];
  if (!account || account.is_owner) return bad("Esa cuenta familiar no existe.");

  const credited: string[] = [];
  const validUntilBySubject = new Map<string, string>();
  let lastValidUntil: string | null = null;
  for (const topicId of topicIds) {
    const topic = getTopic(topicId);
    if (!topic || !isTopicPurchasable(topic) || !assertTopicServable(topic.id, { owner: false })) continue;
    const subjectKey = `${topic.subject}:${topic.canonicalYear}`;
    let validUntil = validUntilBySubject.get(subjectKey);
    if (!validUntil) {
      const existing = (
        await sql<{ valid_until: string }>(
          "select valid_until from subject_access where account_id = $1 and subject = $2 and canonical_year = $3",
          [account.id, topic.subject, topic.canonicalYear],
        )
      )[0];
      validUntil =
        existing && isStillValid(existing.valid_until)
          ? toIso(existing.valid_until)
          : resolveAccessWindow().validUntil;
      validUntilBySubject.set(subjectKey, validUntil);
    }
    await sql(
      `insert into subject_access (account_id, subject, canonical_year, valid_until)
       values ($1,$2,$3,$4)
       on conflict (account_id, subject, canonical_year)
       do update set valid_until = excluded.valid_until`,
      [account.id, topic.subject, topic.canonicalYear, validUntil],
    );
    const { ensureDefaultStudent } = await import("@/lib/students");
    const student = await ensureDefaultStudent(account.id, "Alumno");
    await sql(
      `insert into entitlements (id, account_id, topic_id, subject, canonical_year, valid_until, order_id, student_id)
       values ($1,$2,$3,$4,$5,$6,$7,$8)
       on conflict (student_id, topic_id)
       do update set valid_until = excluded.valid_until, order_id = excluded.order_id`,
      [randomId("ent"), account.id, topicId, topic.subject, topic.canonicalYear, validUntil, "cortesia", student.id],
    );
    credited.push(topicId);
    lastValidUntil = validUntil;
  }
  if (!credited.length) return bad("No hay temas válidos para otorgar.");
  return json({ ok: true, credited, validUntil: lastValidUntil });
}
