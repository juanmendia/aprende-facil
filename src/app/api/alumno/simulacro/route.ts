import { requireAuth, topicEntitled } from "@/lib/session";
import { assertTopicServable } from "@/lib/approved-topics";
import { catalog } from "@/lib/catalog";
import { getIntegratedExam, getTopicExam, gradeExam } from "@/lib/pedagogy";
import { sql } from "@/lib/db";
import { randomId } from "@/lib/crypto";
import { bad, json, readJson } from "@/lib/http";
import { sameSiteWrite } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const gate = await requireAuth(request);
  if ("error" in gate && gate.error) return gate.error;
  if (!sameSiteWrite(request)) return bad("No se pudo abrir el simulacro desde ese origen.", 403);
  const auth = gate.auth!;
  const body = await readJson<{
    action?: "start" | "submit";
    topicId?: string;
    variant?: "A" | "B" | "I";
    examId?: string;
    answers?: Record<string, string>;
  }>(request);

  const owned = auth.owner
    ? catalog.topics.map((topic) => ({ topic_id: topic.id }))
    : await sql<{ topic_id: string }>(
        "select topic_id from entitlements where account_id = $1 and valid_until > now()",
        [auth.accountId],
      );
  const ownedIds = owned.map((r) => r.topic_id).filter((id) => assertTopicServable(id, auth));

  if (body?.action === "start") {
    let exam = null;
    if (body.variant === "I") {
      if (ownedIds.length < 3) return bad("El simulacro integrador se habilita con 3 o más temas.");
      exam = getIntegratedExam(ownedIds);
    } else {
      if (!body.topicId || !(await topicEntitled(auth.accountId, body.topicId, auth.role === "alumno" ? auth.studentId : null))) {
        return bad("Tema no habilitado.", 403);
      }
      exam = getTopicExam(body.topicId, body.variant === "B" ? "B" : "A");
    }
    if (!exam) return bad("Este tema todavía no tiene simulacros aprobados.");

    const existing = (
      await sql<{ id: string; submitted_at: string | null }>(
        "select id, submitted_at from mock_attempts where account_id = $1 and exam_id = $2",
        [auth.accountId, exam.id],
      )
    )[0];
    if (existing?.submitted_at) return bad("Este simulacro ya se rindió y no se puede reiniciar.");
    if (!existing) {
      await sql(
        "insert into mock_attempts (id, account_id, exam_id, topic_ids, variant) values ($1,$2,$3,$4,$5)",
        [randomId("att"), auth.accountId, exam.id, JSON.stringify(exam.topicIds), exam.variant],
      );
    }
    return json({
      exam: {
        id: exam.id,
        title: exam.title,
        suggestedMinutes: exam.suggestedMinutes,
        items: exam.items.map((it) => ({
          id: it.id,
          statement: it.statement,
          answerType: it.answerType,
          choices: it.choices,
          fields: it.fields?.map((field) => ({ rol: field.rol, label: field.rol })),
          points: it.points ?? null,
          kind: it.kind ?? null,
          minWords: it.minWords ?? null,
          selfCheck: it.selfCheck === true ? true : it.selfCheck ? { prompt: it.selfCheck.prompt } : false,
          figure: it.figure,
          steps: it.steps?.map((step) => ({ id: step.id, prompt: step.prompt, points: step.points })),
        })),
      },
    });
  }

  if (body?.action === "submit") {
    if (!body.examId || !body.answers) return bad("Faltan respuestas.");
    const attempt = (
      await sql<{ id: string; submitted_at: string | null; topic_ids: string; variant: string }>(
        "select id, submitted_at, topic_ids, variant from mock_attempts where account_id = $1 and exam_id = $2",
        [auth.accountId, body.examId],
      )
    )[0];
    if (!attempt) return bad("Primero tenés que iniciar el simulacro.");
    if (attempt.submitted_at) return bad("Este simulacro ya fue entregado.");

    const topicIds = JSON.parse(attempt.topic_ids) as string[];
    if (topicIds.some((id) => !assertTopicServable(id, auth))) {
      return bad("Este simulacro incluye un tema que ya no está aprobado.", 403);
    }
    if (!auth.owner) {
      for (const id of topicIds) {
        if (!(await topicEntitled(auth.accountId, id, auth.role === "alumno" ? auth.studentId : null))) return bad("Tema no habilitado.", 403);
      }
    }
    const exam =
      attempt.variant === "I"
        ? getIntegratedExam(topicIds)
        : getTopicExam(topicIds[0], attempt.variant === "B" ? "B" : "A");
    if (!exam) return bad("Simulacro no encontrado.");
    const graded = gradeExam(exam, body.answers);
    const result = {
      ...graded,
      detail: graded.detail.map((row) => {
        const { expected: _expected, ...safe } = row as typeof row & { expected?: string };
        void _expected;
        return safe;
      }),
    };
    await sql(
      "update mock_attempts set submitted_at = now(), score = $1, diagnosis_json = $2, answers_json = $3 where id = $4",
      [result.score, JSON.stringify(result.diagnosis), JSON.stringify(body.answers), attempt.id],
    );
    await sql(
      `insert into progress (account_id, topic_id, mode, payload_json, updated_at)
       values ($1,$2,$3,$4, now())
       on conflict (account_id, topic_id, mode)
       do update set payload_json = excluded.payload_json, updated_at = now()`,
      [auth.accountId, topicIds[0], "simulacro", JSON.stringify({ examId: exam.id, score: result.score })],
    );
    return json(result);
  }

  return bad("Acción no reconocida.");
}
