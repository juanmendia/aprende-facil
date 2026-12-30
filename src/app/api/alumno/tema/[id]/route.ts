import { requireAuth, topicEntitled } from "@/lib/session";
import { getTopic } from "@/lib/catalog";
import { getTopicContent, getTopicExam } from "@/lib/pedagogy";
import { bad, json } from "@/lib/http";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { sql } from "@/lib/db";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!sameSiteWrite(request)) return bad("No se pudo abrir el tema desde ese origen.", 403);
  const gate = await requireAuth(request);
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const rl = await rateLimit(`tema:${auth.accountId}`, 60, 60_000);
  if (!rl.ok) return bad("Estás pidiendo contenido demasiado rápido.", 429);
  const { id } = await context.params;
  const topic = getTopic(id);
  if (!topic) return bad("Tema no encontrado.", 404);
  if (!(await topicEntitled(auth.accountId, id))) {
    return bad("Este tema no está habilitado o la vigencia de 15 días ya venció.", 403);
  }

  const url = new URL(request.url);
  const variant = Number(url.searchParams.get("variant") || "1");
  const content = getTopicContent(id, Number.isFinite(variant) ? variant : 1);
  if (!content) return bad("No hay contenido para este tema.", 404);

  const attempts = await sql<{ exam_id: string; submitted_at: string | null; score: number | null }>(
    "select exam_id, submitted_at, score from mock_attempts where account_id = $1 and exam_id like $2",
    [auth.accountId, `${id}-SIM-%`],
  );

  const strip = (items: typeof content.practice) =>
    items.map((item) => ({
      id: item.id,
      level: item.level,
      statement: item.statement,
      answerType: item.answerType,
      choices: item.choices,
      fields: item.fields?.map((field) => ({ rol: field.rol, label: field.rol })),
      errorTags: item.errorTags,
      selfCheck: item.selfCheck ?? false,
      minWords: item.minWords ?? null,
    }));

  return json({
    topic: {
      id: topic.id,
      title: topic.title,
      subtopics: topic.subtopics,
      subject: topic.subject,
    },
    content: {
      ...content,
      diagnostic: strip(content.diagnostic),
      practice: strip(content.practice),
      miniCheck: strip(content.miniCheck),
    },
    exams: {
      A: { id: `${id}-SIM-A`, done: attempts.some((a) => a.exam_id === `${id}-SIM-A` && a.submitted_at) },
      B: { id: `${id}-SIM-B`, done: attempts.some((a) => a.exam_id === `${id}-SIM-B` && a.submitted_at) },
    },
    watermark: auth.holderCode,
    sampleExamMeta: getTopicExam(id, "A")?.suggestedMinutes ?? 25,
  });
}
