import { getHandwrittenTopic } from "@/content";
import { getTopic } from "@/lib/catalog";
import { answersMatch, gradeItemResponse, normalizeAnswer } from "@/lib/answers";
import { shuffleChoicesForItem } from "@/lib/choice-order";
import { gradeFromPoints, gradingScale } from "@/lib/grading-scale";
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

export function getTopicContent(topicId: string): TopicContent | null {
  const topic = getTopic(topicId);
  if (!topic) return null;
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
  const handwritten = getHandwrittenTopic(topicId);
  if (!handwritten) return null;
  const exam = handwritten.exams[variant];
  return {
    ...exam,
    items: exam.items.map(withShuffledChoices),
  };
}

export function getIntegratedExam(topicIds: string[]): MockExam | null {
  const ready = topicIds.filter((id) => getHandwrittenTopic(id));
  if (ready.length < 3) return null;
  const items: MockItem[] = [];
  for (const id of ready.slice(0, 6)) {
    const exam = getTopicExam(id, "A");
    if (exam) items.push(...exam.items.slice(0, 2));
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

export function gradeExam(exam: MockExam, answers: Record<string, string>) {
  let correct = 0;
  let pointsEarned = 0;
  const diagnosis = { conceptual: 0, procedimiento: 0, calculo: 0, justificacion: 0 };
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
