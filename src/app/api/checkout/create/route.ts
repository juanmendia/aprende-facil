import { readAuth } from "@/lib/session";
import { getTopic, topicsFor } from "@/lib/catalog";
import { isTopicPurchasable } from "@/lib/topic-review";
import { quoteCart } from "@/lib/pricing";
import { sql } from "@/lib/db";
import { randomBytes } from "node:crypto";
import { randomCode, randomId, sha256 } from "@/lib/crypto";
import { bad, json, readJson } from "@/lib/http";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { transferReady } from "@/lib/transfer";
import { mpPaymentLink } from "@/lib/mp-payment-link";
import { appOrigin, createMpPreference, mpVisible } from "@/lib/mercadopago";
import { normalizeEmail, ownerEmailRegistered } from "@/lib/owner";
import { clientIp } from "@/lib/password-reset";
import { createStudent, ensureDefaultStudent, normalizeStudent, studentForAccount } from "@/lib/students";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo crear el pago desde ese origen.", 403);
  const body = await readJson<{
    subject?: string;
    canonicalYear?: number;
    topicIds?: string[];
    email?: string;
    displayName?: string;
    method?: "mp" | "transfer";
    studentId?: string;
    student?: { name?: string; jurisdiction?: string; canonicalYear?: number; orientation?: string; school?: string };
  }>(request);
  if (!body?.subject || !body.canonicalYear || !body.topicIds?.length) return bad("Faltan datos del carrito.");

  const method = body.method === "mp" ? "mp" : "transfer";
  const auth = await readAuth(request);
  const email = normalizeEmail(body.email ?? auth?.email ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return bad("Ingresá el correo de la cuenta.");
  if (await ownerEmailRegistered(email)) return bad("Ese correo no se puede usar para una compra.");

  const byEmail = await rateLimit(`order-email:${email}`, 8, 10 * 60_000);
  const byIp = await rateLimit(`order-ip:${clientIp(request)}`, 20, 10 * 60_000);
  if (!byEmail.ok || !byIp.ok) return bad("Demasiados intentos. Esperá unos minutos.", 429);

  const available = topicsFor(body.subject, body.canonicalYear);
  const allowed = new Set(available.filter((topic) => isTopicPurchasable(topic)).map((topic) => topic.id));
  if (body.topicIds.some((id) => !allowed.has(id))) return bad("Hay temas que no se pueden comprar.");
  if (method === "mp" && !mpVisible(request)) return bad("Mercado Pago no está disponible en este momento.", 503);
  if (method === "transfer" && !transferReady()) return bad("Pronto vas a poder pagar por transferencia.", 503);

  let account = (await sql<{ id: string; is_owner: boolean; email: string }>("select id, is_owner, email from accounts where email = $1", [email]))[0];
  if (account?.is_owner) return bad("Ese correo no se puede usar para una compra.");
  const sameAccount = Boolean(auth && account && auth.accountId === account.id && !auth.owner);

  if (!account) {
    const id = randomId("acc");
    const name = body.displayName?.trim() || "Familia";
    await sql("insert into accounts (id, email, display_name, holder_code) values ($1,$2,$3,$4)", [
      id,
      email,
      name,
      `AF-${randomCode(6)}`,
    ]);
    account = { id, is_owner: false, email };
  } else if (sameAccount && body.displayName?.trim()) {
    await sql("update accounts set display_name = $2 where id = $1", [account.id, body.displayName.trim()]);
  }

  const pendingStudent = normalizeStudent(body.student ?? {}, body.student?.name?.trim() || body.displayName?.trim() || "Alumno");
  let studentId: string | null = null;
  let ownedTopicIds: string[] = [];

  if (sameAccount) {
    let student = body.studentId ? await studentForAccount(account.id, body.studentId) : null;
    if (!student && body.student?.name?.trim()) student = await createStudent(account.id, body.student, body.student.name.trim());
    if (!student) student = await ensureDefaultStudent(account.id, body.displayName?.trim() || body.student?.name || "Alumno");
    studentId = student.id;
    const ownedRows = await sql<{ topic_id: string }>(
      "select topic_id from entitlements where account_id = $1 and student_id = $2 and subject = $3 and canonical_year = $4 and valid_until > now()",
      [account.id, student.id, body.subject, body.canonicalYear],
    );
    ownedTopicIds = ownedRows.map((row) => row.topic_id);
  }

  const quote = quoteCart({
    subject: body.subject,
    canonicalYear: body.canonicalYear,
    topicIds: body.topicIds,
    ownedTopicIds,
    subjectTopicCount: available.length,
  });
  if (sameAccount && quote.ownedCount > 0) {
    return bad(
      quote.ownedCount === quote.selectedCount
        ? "Esos temas ya están habilitados en tu cuenta."
        : "Algunos temas elegidos ya están habilitados en tu cuenta. Quitalos del carrito para continuar.",
    );
  }

  const orderId = randomId("ord");
  const viewToken = randomBytes(24).toString("base64url");
  await sql(
    `insert into orders (id, account_id, status, amount_ars, quote_json, view_token_hash, buyer_email, student_id, payment_provider, mp_status)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [
      orderId,
      account.id,
      "pending",
      quote.price,
      JSON.stringify({
        ...quote,
        topicIds: [...new Set(body.topicIds)],
        jurisdiction: pendingStudent.jurisdiction,
        pendingStudent: sameAccount ? undefined : pendingStudent,
      }),
      sha256(viewToken),
      email,
      studentId,
      method,
      method === "mp" ? "pending" : null,
    ],
  );

  const orderUrl = `/checkout/orden?orden=${orderId}&vista=${viewToken}`;

  if (method === "mp") {
    const purchaseItems = [...new Set(body.topicIds)].map((id) => ({ id, title: getTopic(id)?.title ?? id }));
    try {
      const preference = await createMpPreference({
        orderId,
        viewToken,
        topicTitles: purchaseItems.map((item) => item.title),
        topicIds: purchaseItems.map((item) => item.id),
        amountArs: quote.price,
        payerEmail: email,
        origin: appOrigin(request),
      });
      await sql("update orders set mp_preference_id = $2, mp_init_point = $3 where id = $1", [orderId, preference.id, mpPaymentLink(preference.initPoint) || null]);
      return json({
        orderId,
        amount: quote.price,
        method: "mp",
        preferenceId: preference.id,
        initPoint: preference.initPoint,
        checkoutUrl: preference.initPoint,
        orderUrl,
      });
    } catch {
      await sql("update orders set mp_status = 'preference_error' where id = $1", [orderId]);
      return json({
        orderId,
        amount: quote.price,
        method: "mp",
        preferenceId: null,
        initPoint: "",
        checkoutUrl: "",
        orderUrl,
      });
    }
  }

  return json({
    orderId,
    amount: quote.price,
    method: "transfer",
    checkoutUrl: orderUrl,
    orderUrl,
    message: "Cuando confirmemos el pago te llega por mail tu código de acceso.",
  });
}
