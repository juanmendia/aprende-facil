import { requireAuth, topicEntitled } from "@/lib/session";
import { assertTopicServable } from "@/lib/approved-topics";
import { gradeTextAnswer } from "@/lib/grading-text";
import { getTopicContent, gradeItemResponse, maybeAiHint } from "@/lib/pedagogy";
import { bad, json, readJson } from "@/lib/http";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  const gate = await requireAuth(request);
  if ("error" in gate && gate.error) return gate.error;
  if (!sameSiteWrite(request)) return bad("No se pudo guardar la práctica desde ese origen.", 403);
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
  if (!assertTopicServable(body.topicId, auth) || !(await topicEntitled(auth.accountId, body.topicId, auth.role === "alumno" ? auth.studentId : null))) {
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

  if (item.selfCheck === true) {
    const words = (body.answer ?? "").trim() ? (body.answer ?? "").trim().split(/\s+/).length : 0;
    return json({
      ok: false,
      selfCheck: true,
      explanation: `Escribiste ${words} palabras. La extensión mínima orientativa es ${item.minWords ?? 1}. Esta producción no se corrige sola: autoevaluála con la rúbrica.`,
      rubric: item.rubric ?? null,
      revealAnswer: false,
    });
  }

  if (body.revealSelfCheck) {
    if (!item.selfCheck || typeof item.selfCheck === "boolean") return bad("Este ejercicio no tiene autoevaluación.");
    return json({ rubric: item.selfCheck.rubric, automatic: false });
  }

  const graded = item.elements?.length || item.fields?.length
    ? gradeTextAnswer(body.answer ?? "", item)
    : { ...gradeItemResponse(item, body.answer ?? "", body.stepAnswers), ratio: 0 };
  if (!item.elements?.length && !item.fields?.length) graded.ratio = graded.ok ? 1 : 0;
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
    explanation: ok
      ? item.explanation
      : graded.ratio > 0
        ? `Todavía no está completa. Puntaje parcial: ${Math.round(graded.ratio * 100)}%. Pedí una pista y volvé a intentar.`
        : "Todavía no. Pedí una pista y volvé a intentar.",
    revealAnswer: ok,
  });
}
