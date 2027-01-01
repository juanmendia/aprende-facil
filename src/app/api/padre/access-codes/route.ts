import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { bad, json, readJson } from "@/lib/http";
import { sameSiteWrite } from "@/lib/rate-limit";
import { deliverAccessCode, issueAccessCode, whatsappHref, accessMailText, purgeExpiredAccessCodePlain } from "@/lib/access-code";
import { findMatchingStudent, type StudentInput } from "@/lib/students";
import { getTopic } from "@/lib/catalog";

export async function GET(request: Request) {
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  if (!gate.auth?.owner) return bad("Solo el dueño puede ver los códigos de acceso.", 403);
  await purgeExpiredAccessCodePlain();

  const pending = await sql<{ id: string; account_id: string; email: string; amount_ars: number; created_at: string; quote_json: string; student_id: string | null }>(
    `select o.id, o.account_id, a.email, o.amount_ars, o.created_at, o.quote_json, o.student_id
       from orders o join accounts a on a.id = o.account_id
      where o.status = 'pending' and coalesce(o.payment_provider, 'transfer') = 'transfer'
      order by o.created_at desc
      limit 50`,
  );

  const mpRows = await sql<{
    id: string;
    email: string;
    amount_ars: number;
    status: string;
    mp_payment_id: string | null;
    mp_status: string | null;
    created_at: string;
    paid_at: string | null;
    quote_json: string;
  }>(
    `select o.id, a.email, o.amount_ars, o.status, o.mp_payment_id, o.mp_status, o.created_at, o.paid_at, o.quote_json
       from orders o join accounts a on a.id = o.account_id
      where o.payment_provider = 'mp'
      order by o.created_at desc
      limit 50`,
  );

  const accounts = await sql<{
    id: string;
    email: string;
    access_code_plain: string | null;
    access_code_until: string | null;
    access_mail_status: string | null;
  }>(
    `select id, email, access_code_plain, access_code_until, access_mail_status
       from accounts
      where access_code_hash is not null
      order by access_code_until desc
      limit 50`,
  );

  const codes = [];
  for (const account of accounts) {
    const topics = await sql<{ topic_id: string }>(
      "select topic_id from entitlements where account_id = $1 and valid_until > now()",
      [account.id],
    );
    const topicLinks = topics.map((row) => ({ id: row.topic_id, title: getTopic(row.topic_id)?.title ?? row.topic_id }));
    const titles = topicLinks.map((item) => item.title);
    const text = accessMailText({
      email: account.email,
      code: account.access_code_plain ?? "",
      topics: titles,
      topicLinks,
      validUntil: account.access_code_until ?? new Date().toISOString(),
    });
    codes.push({
      accountId: account.id,
      email: account.email,
      code: account.access_code_plain,
      validUntil: account.access_code_until,
      mailStatus: account.access_mail_status,
      topics: titles,
      whatsapp: whatsappHref(text),
      text,
    });
  }

  return json({
    pending: await Promise.all(pending.map(async (order) => {
      const quote = JSON.parse(order.quote_json) as { topicIds?: string[]; pendingStudent?: StudentInput };
      const topicIds = quote.topicIds ?? [];
      let studentId = order.student_id;
      if (!studentId && quote.pendingStudent) {
        studentId = (await findMatchingStudent(order.account_id, quote.pendingStudent))?.id ?? null;
      }
      const owned = studentId
        ? (await sql<{ topic_id: string }>(
            "select topic_id from entitlements where student_id = $1 and valid_until > now()",
            [studentId],
          )).filter((row) => topicIds.includes(row.topic_id))
        : [];
      return {
        id: order.id,
        email: order.email,
        amount: order.amount_ars,
        createdAt: order.created_at,
        topics: topicIds.map((id) => getTopic(id)?.title ?? id),
        warning: owned.length ? "Algunos temas de esta orden ya están vigentes. Al aprobar no se duplican." : null,
      };
    })),
    mpOrders: mpRows.map((order) => {
      const quote = JSON.parse(order.quote_json) as { topicIds?: string[] };
      return {
        id: order.id,
        email: order.email,
        amount: order.amount_ars,
        status: order.status,
        mpPaymentId: order.mp_payment_id,
        mpStatus: order.mp_status,
        createdAt: order.created_at,
        paidAt: order.paid_at,
        topics: (quote.topicIds ?? []).map((id) => getTopic(id)?.title ?? id),
      };
    }),
    codes,
  });
}

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo actualizar el código desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  if (!gate.auth?.owner) return bad("Solo el dueño puede reenviar o regenerar un código.", 403);
  const body = await readJson<{ accountId?: string; action?: "resend" | "regenerate" }>(request);
  if (!body?.accountId || (body.action !== "resend" && body.action !== "regenerate")) return bad("Falta la cuenta o la acción.");
  const account = (
    await sql<{ id: string; email: string; access_code_plain: string | null; access_code_until: string | null }>(
      "select id, email, access_code_plain, access_code_until from accounts where id = $1",
      [body.accountId],
    )
  )[0];
  if (!account?.access_code_until) return bad("Esa cuenta no tiene un código de acceso.");
  const issued = await issueAccessCode(account.id, account.access_code_until, body.action === "regenerate");
  const topics = await sql<{ topic_id: string }>("select topic_id from entitlements where account_id = $1", [account.id]);
  const delivered = await deliverAccessCode({
    accountId: account.id,
    email: account.email,
    code: issued.code,
    topicIds: topics.map((row) => row.topic_id),
    validUntil: issued.validUntil,
  });
  return json({
    ok: true,
    code: issued.code,
    emailed: delivered.emailed,
    message: delivered.emailed ? "El código se mandó por mail." : "El mail no salió. El código sigue visible para reenviarlo.",
  });
}
