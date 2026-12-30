import { requireAuth, topicEntitled } from "@/lib/session";
import { answersMatchItem, getTopicContent, maybeAiHint, wordCount } from "@/lib/pedagogy";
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
    hintLevel?: number;
    variant?: number;
  }>(request);
  if (!body?.topicId || !body.itemId) return bad("Faltan el tema o el ejercicio.");
  if (!(await topicEntitled(auth.accountId, body.topicId))) return bad("Tema no habilitado.", 403);

  const practiceLimit = await rateLimit(`practica:${auth.accountId}`, 80, 60_000);
  if (!practiceLimit.ok) return bad("Estás practicando demasiado rápido. Esperá un momento.", 429);

  const content = getTopicContent(body.topicId, body.variant ?? 1);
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

  if (item.selfCheck) {
    const words = wordCount(body.answer ?? "");
    const ready = words >= (item.minWords ?? 1);
    return json({
      ok: ready,
      selfCheck: true,
      explanation: ready
        ? "Tu texto alcanza la extensión. Autoevaluálo con la rúbrica y comparalo con la respuesta modelo."
        : `Todavía no alcanza la extensión mínima de ${item.minWords ?? 1} palabras.`,
      rubric: item.rubric ?? null,
      revealAnswer: false,
    });
  }

  const ok = answersMatchItem(body.answer ?? "", item);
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
