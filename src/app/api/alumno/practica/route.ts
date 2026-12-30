import { requireAuth, topicEntitled } from "@/lib/session";
import { assertTopicServable } from "@/lib/approved-topics";
import { getTopicContent, gradeItemResponse, maybeAiHint } from "@/lib/pedagogy";
import { bad, json, readJson } from "@/lib/http";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo guardar la práctica desde ese origen.", 403);
  const gate = await requireAuth(request);
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const body = await readJson<{
    topicId?: string;
    itemId?: string;
    answer?: string;
    stepAnswers?: Record<string, string>;
    hintLevel?: number;
    revealSelfCheck?: boolean;
    variant?: number;
  }>(request);
  if (!body?.topicId || !body.itemId) return bad("Faltan el tema o el ejercicio.");
  if (!assertTopicServable(body.topicId, auth) || !(await topicEntitled(auth.accountId, body.topicId))) {
    return bad("Tema no habilitado.", 403);
  }

  const practiceLimit = await rateLimit(`practica:${auth.accountId}`, 80, 60_000);
  if (!practiceLimit.ok) return bad("Estás practicando demasiado rápido. Esperá un momento.", 429);

  const content = getTopicContent(body.topicId);
  if (!content) return bad("Tema no encontrado.", 404);
  const item = [...content.practice, ...content.diagnostic, ...content.miniCheck].find((p) => p.id === body.itemId);
  if (!item) return bad("Ejercicio no encontrado.", 404);

  if (body.hintLevel && body.hintLevel >= 1 && body.hintLevel <= 4) {
    const hintLimit = await rateLimit(`pista:${auth.accountId}`, 30, 60_000);
    if (!hintLimit.ok) return bad("Pediste demasiadas pistas seguidas. Esperá un momento.", 429);
    const localHint = item.hints[body.hintLevel - 1];
    const ai = await maybeAiHint(`Pista socrática nivel ${body.hintLevel} para: ${item.statement}`);
    return json({ hint: ai || localHint, revealAnswer: false });
  }

  if (body.revealSelfCheck) {
    if (!item.selfCheck) return bad("Este ejercicio no tiene autoevaluación.");
    return json({ rubric: item.selfCheck.rubric, modelAnswer: item.selfCheck.modelAnswer, automatic: false });
  }

  const graded = gradeItemResponse(item, body.answer ?? "", body.stepAnswers);
  const ok = graded.ok;
  await sql(
    `insert into progress (account_id, topic_id, mode, payload_json, updated_at)
     values ($1,$2,$3,$4, now())
     on conflict (account_id, topic_id, mode)
     do update set payload_json = excluded.payload_json, updated_at = now()`,
    [
      auth.accountId,
      body.topicId,
      "practica",
      JSON.stringify({ lastItem: body.itemId, ok, at: new Date().toISOString() }),
    ],
  );

  return json({
    ok,
    explanation: ok ? item.explanation : "Todavía no. Pedí una pista y volvé a intentar.",
    revealAnswer: ok,
  });
}
