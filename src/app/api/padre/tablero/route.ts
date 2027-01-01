import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { catalog, getTopic } from "@/lib/catalog";
import { getTopicContent } from "@/lib/pedagogy";
import { assertTopicServable } from "@/lib/approved-topics";
import { json } from "@/lib/http";
import { resolveAccessWindow } from "@/lib/access-validity";
import { transferDetails } from "@/lib/transfer";

export async function GET(request: Request) {
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;

  const previewUntil = resolveAccessWindow().validUntil;
  const entitlements = auth.owner
    ? catalog.topics.map((topic) => ({
        topic_id: topic.id,
        valid_until: previewUntil,
        subject: topic.subject,
        canonical_year: topic.canonicalYear,
      }))
    : await sql<{ topic_id: string; valid_until: string; subject: string; canonical_year: number }>(
    "select topic_id, valid_until, subject, canonical_year from entitlements where account_id = $1 order by topic_id",
    [auth.accountId],
  );
  const attempts = await sql<{ exam_id: string; score: number | null; diagnosis_json: string | null; submitted_at: string | null; topic_ids: string }>(
    "select exam_id, score, diagnosis_json, submitted_at, topic_ids from mock_attempts where account_id = $1 order by started_at desc",
    [auth.accountId],
  );
  const progress = await sql<{ topic_id: string; mode: string; payload_json: string; updated_at: string }>(
    "select topic_id, mode, payload_json, updated_at from progress where account_id = $1",
    [auth.accountId],
  );

  const topics = entitlements.filter((row) => assertTopicServable(row.topic_id, auth)).map((row) => {
    const topic = getTopic(row.topic_id);
    const topicAttempts = attempts.filter((a) => a.topic_ids.includes(row.topic_id) && a.score != null);
    const lastScore = topicAttempts[0]?.score ?? null;
    const weak = lastScore != null && lastScore < 6;
    return {
      id: row.topic_id,
      title: topic?.title ?? row.topic_id,
      subject: row.subject,
      canonicalYear: row.canonical_year,
      validUntil: row.valid_until,
      expired: new Date(row.valid_until).getTime() < Date.now(),
      lastScore,
      weak,
      studyTogether: getTopicContent(row.topic_id)?.studyTogether ?? "",
      progress: progress.filter((p) => p.topic_id === row.topic_id),
    };
  });

  const orders = await sql<{
    id: string;
    status: string;
    amount_ars: number;
    quote_json: string;
    payment_provider: string | null;
    mp_payment_id: string | null;
    mp_status: string | null;
  }>(
    "select id, status, amount_ars, quote_json, payment_provider, mp_payment_id, mp_status from orders where account_id = $1 order by created_at desc limit 20",
    [auth.accountId],
  );
  const access = resolveAccessWindow();
  return json({
    orders: orders.map((order) => {
      const quote = JSON.parse(order.quote_json) as { topicIds?: string[] };
      const provider = order.payment_provider === "mp" ? "mp" : "transfer";
      return {
        id: order.id,
        status: order.status,
        provider,
        mpPaymentId: order.mp_payment_id,
        mpStatus: order.mp_status,
        amount: order.amount_ars,
        topics: (quote.topicIds ?? []).map((id) => getTopic(id)?.title ?? id),
        transfer: order.status === "pending" && provider === "transfer" ? transferDetails() : null,
      };
    }),
    holderCode: auth.holderCode,
    displayName: auth.displayName,
    owner: auth.owner,
    access: {
      validUntil: access.validUntil,
      previasSeason: access.previasSeason,
      accessLabel: access.accessLabel,
    },
    topics,
    weakTopics: topics.filter((t) => t.weak),
    attempts: attempts
      .filter((a) => {
        const ids = JSON.parse(a.topic_ids) as string[];
        return ids.every((id) => assertTopicServable(id, auth));
      })
      .map((a) => ({
        examId: a.exam_id,
        score: a.score,
        submittedAt: a.submitted_at,
        diagnosis: a.diagnosis_json ? JSON.parse(a.diagnosis_json) : null,
      })),
  });
}
