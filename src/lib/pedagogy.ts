import { getHandwrittenTopic } from "@/content";
import { getTopic } from "@/lib/catalog";
import { answersMatch, gradeItemResponse, normalizeAnswer } from "@/lib/answers";
import { shuffleChoicesForItem } from "@/lib/choice-order";
import { gradeTextAnswer, schoolGrade as lenguaSchoolGrade } from "@/lib/grading-text";
import { gradeFromPoints, gradingScale } from "@/lib/grading-scale";
import { getLenguaContent, getLenguaExam } from "@/lib/lengua";
import type { MockExam, MockItem, PracticeItem, TopicContent } from "@/lib/pedagogy-types";

export { answersMatch, gradeItemResponse, normalizeAnswer };

function reviewStub(topicId: string, title: string): TopicContent {
  return {
    topicId,
    diagnostic: [],
    summary60s: `${title} está en revisión pedagógica. El material de estudio se publica cuando el tema queda revisado y aprobado.`,
    microSteps: [
      {
        title: "Tema en revisión",
        body: "Este tema todavía no tiene explicación, práctica ni simulacros aprobados. No se puede comprar hasta que figure en la lista de temas revisados.",
      },
    ],
    workedExamples: [],
    typicalErrors: [],
    practice: [],
    cheatSheet: "Tema en revisión pedagógica.",
    miniCheck: [],
    studyTogether: "Cuando el tema esté aprobado, acá va a aparecer una consigna para estudiar juntos.",
    preview: `Vista previa: ${title} figura como Próximamente hasta la revisión pedagógica.`,
  };
}

function withShuffledChoices<T extends PracticeItem>(item: T): T {
  if (!item.choices?.length) return item;
  return { ...item, choices: shuffleChoicesForItem(item.choices, item.id) };
}

function lenguaExam(topicId: string, variant: "A" | "B"): MockExam | null {
  const exam = getLenguaExam(topicId, variant);
  if (!exam) return null;
  const items = exam.items.map((item) => ({ ...item, points: item.points ?? 1 }));
  return {
    ...exam,
    maxPoints: items.reduce((sum, item) => sum + (item.selfCheck === true ? 0 : item.points), 0),
    items,
  };
}

export function getTopicContent(topicId: string): TopicContent | null {
  const topic = getTopic(topicId);
  if (!topic) return null;
  if (topic.subject === "LEN") {
    const content = getLenguaContent(topicId);
    if (!content) return reviewStub(topicId, topic.title);
    return {
      ...content,
      diagnostic: content.diagnostic.map(withShuffledChoices),
      practice: content.practice.map(withShuffledChoices),
      miniCheck: content.miniCheck.map(withShuffledChoices),
    };
  }
  const handwritten = getHandwrittenTopic(topicId);
  if (!handwritten) return reviewStub(topicId, topic.title);
  return {
    ...handwritten.content,
    diagnostic: handwritten.content.diagnostic.map(withShuffledChoices),
    practice: handwritten.content.practice.map(withShuffledChoices),
    miniCheck: handwritten.content.miniCheck.map(withShuffledChoices),
  };
}

export function getPublicPreview(topicId: string) {
  const content = getTopicContent(topicId);
  if (!content) return null;
  return {
    topicId,
    preview: content.preview,
    summaryHint: content.summary60s.slice(0, 180) + "…",
  };
}

export function getTopicExam(topicId: string, variant: "A" | "B"): MockExam | null {
  const topic = getTopic(topicId);
  if (!topic) return null;
  if (topic.subject === "LEN") return lenguaExam(topicId, variant);
  const handwritten = getHandwrittenTopic(topicId);
  if (!handwritten) return null;
  const exam = handwritten.exams[variant];
  return {
    ...exam,
    items: exam.items.map(withShuffledChoices),
  };
}

export function getIntegratedExam(topicIds: string[]): MockExam | null {
  const ready = topicIds.filter((id) => getHandwrittenTopic(id) || getLenguaExam(id, "A"));
  if (ready.length < 3) return null;
  const items: MockItem[] = [];
  for (const id of ready.slice(0, 6)) {
    const exam = getTopicExam(id, "A");
    if (exam) items.push(...exam.items.filter((item) => item.selfCheck !== true).slice(0, 2));
  }
  const maxPoints = items.reduce((sum, item) => sum + item.points, 0);
  return {
    id: `INT-${ready.slice().sort().join("_")}`,
    topicIds: ready,
    variant: "I",
    title: "Simulacro integrador",
    suggestedMinutes: 40,
    maxPoints,
    items,
  };
}

function isLenguaItem(item: MockItem) {
  return Boolean(item.elements?.length || item.fields?.length || item.selfCheck === true || item.kind);
}

function gradeLenguaExam(exam: MockExam, answers: Record<string, string>) {
  let correct = 0;
  let earned = 0;
  let possible = 0;
  const diagnosis = { conceptual: 0, procedimiento: 0, calculo: 0, justificacion: 0, normativa: 0 };
  const detail = exam.items.map((it) => {
    const given = answers[it.id] ?? "";
    const points = it.points ?? 1;
    if (it.selfCheck === true) {
      const words = given.trim() ? given.trim().split(/\s+/).length : 0;
      return {
        id: it.id,
        ok: false,
        selfCheck: true,
        expected: it.rubric?.modelAnswer ?? it.answer,
        explanation: `Producción para autoevaluación guiada. Escribiste ${words} palabras. La extensión mínima orientativa es ${it.minWords ?? 1}. La nota automática no suma puntos por cantidad de palabras: compará tu texto con la rúbrica y la respuesta modelo.`,
        errorType: it.errorType,
        rubric: it.rubric ?? null,
        words,
        points,
        earned: 0,
      };
    }
    possible += points;
    const graded = it.elements?.length || it.fields?.length
      ? gradeTextAnswer(given, it)
      : { ok: answersMatch(given, it.answer, it.answerType, { accepted: it.accepted }), ratio: 0 };
    const ratio = it.elements?.length || it.fields?.length ? graded.ratio : graded.ok ? 1 : 0;
    earned += points * ratio;
    if (graded.ok) correct += 1;
    else if (it.errorType in diagnosis) diagnosis[it.errorType] += 1;
    return {
      id: it.id,
      ok: graded.ok,
      ratio,
      expected: it.answer,
      explanation: graded.ok
        ? it.explanation
        : ratio > 0
          ? `${it.explanation} Puntaje parcial: ${Math.round(ratio * 100)}%.`
          : it.explanation,
      errorType: it.errorType,
      selfCheck: false,
      points,
      earned: points * ratio,
    };
  });
  const score = possible <= 0 ? 0 : Math.round((earned / possible) * 10);
  return {
    score,
    schoolGrade: score,
    schoolGradeDetail: lenguaSchoolGrade(score),
    pointsEarned: earned,
    pointsTotal: possible,
    gradeScale: gradingScale,
    correct,
    total: exam.items.length,
    diagnosis,
    detail,
  };
}

function gradeMathExam(exam: MockExam, answers: Record<string, string>) {
  let correct = 0;
  let pointsEarned = 0;
  const diagnosis = { conceptual: 0, procedimiento: 0, calculo: 0, justificacion: 0, normativa: 0 };
  const detail = exam.items.map((it) => {
    const stepAnswers = Object.fromEntries(
      (it.steps ?? []).map((step) => [step.id, answers[`${it.id}::${step.id}`] ?? ""]),
    );
    const graded = gradeItemResponse(it, answers[it.id] ?? "", stepAnswers);
    const earned = it.steps?.length ? graded.earned : graded.ok ? it.points : 0;
    const ok = graded.ok;
    if (ok) correct += 1;
    else diagnosis[it.errorType] += 1;
    pointsEarned += earned;
    return {
      id: it.id,
      ok,
      expected: it.answer,
      explanation: it.explanation,
      errorType: it.errorType,
      points: it.points,
      earned,
    };
  });
  const pointsTotal = exam.maxPoints || exam.items.reduce((sum, item) => sum + item.points, 0);
  const schoolGrade = gradeFromPoints(pointsEarned, pointsTotal);
  return {
    score: schoolGrade,
    schoolGrade,
    pointsEarned,
    pointsTotal,
    gradeScale: gradingScale,
    correct,
    total: exam.items.length,
    diagnosis,
    detail,
  };
}

export function gradeExam(exam: MockExam, answers: Record<string, string>) {
  if (exam.items.some(isLenguaItem)) return gradeLenguaExam(exam, answers);
  return gradeMathExam(exam, answers);
}

export async function maybeAiHint(prompt: string) {
  const key = process.env.AI_API_KEY?.trim();
  const url = process.env.AI_API_URL?.trim();
  if (!key || !url) return null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ prompt, max_tokens: 180 }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { text?: string; hint?: string };
    return data.hint || data.text || null;
  } catch {
    return null;
  }
}
