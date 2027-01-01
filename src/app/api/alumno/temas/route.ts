import { requireAuth, topicEntitled } from "@/lib/session";
import { sql } from "@/lib/db";
import { catalog, getTopic } from "@/lib/catalog";
import { json } from "@/lib/http";
import { resolveAccessWindow } from "@/lib/access-validity";
import { assertTopicServable } from "@/lib/approved-topics";

export async function GET(request: Request) {
  const gate = await requireAuth(request);
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  if (auth.owner) {
    const validUntil = resolveAccessWindow().validUntil;
    const topics = catalog.topics.filter((topic) => assertTopicServable(topic.id, { owner: true })).map((topic) => ({
      id: topic.id,
      title: topic.title,
      subject: topic.subject,
      canonicalYear: topic.canonicalYear,
      validUntil,
      entitled: true,
    }));
    return json({
      role: auth.role,
      owner: true,
      holderCode: auth.holderCode,
      topics,
      integratedAvailable: topics.length >= 3,
    });
  }
  const rows = await sql<{ topic_id: string; valid_until: string; subject: string; canonical_year: number }>(
    auth.role === "alumno" && auth.studentId
      ? "select topic_id, valid_until, subject, canonical_year from entitlements where account_id = $1 and student_id = $2 and valid_until > now() order by topic_id"
      : "select topic_id, valid_until, subject, canonical_year from entitlements where account_id = $1 and valid_until > now() order by topic_id",
    auth.role === "alumno" && auth.studentId ? [auth.accountId, auth.studentId] : [auth.accountId],
  );
  const topics = [];
  for (const row of rows) {
    const topic = getTopic(row.topic_id);
    if (!topic || !assertTopicServable(topic.id, auth)) continue;
    topics.push({
      id: topic.id,
      title: topic.title,
      subject: topic.subject,
      canonicalYear: topic.canonicalYear,
      validUntil: row.valid_until,
      entitled: await topicEntitled(auth.accountId, topic.id, auth.role === "alumno" ? auth.studentId : null),
    });
  }
  return json({
    role: auth.role,
    holderCode: auth.holderCode,
    topics,
    integratedAvailable: topics.length >= 3,
  });
}
