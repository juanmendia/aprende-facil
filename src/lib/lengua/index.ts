import { modelo07U4T1 } from "@/data/lengua/modelo-07-u4-t1";
import { modelo09U3T3 } from "@/data/lengua/modelo-09-u3-t3";
import { modelo11U1T2 } from "@/data/lengua/modelo-11-u1-t2";
import type { ModeloItem, ModeloPack } from "@/data/lengua/types";
import { orderChoices } from "@/lib/choice-order";
import type { MockExam, MockItem, PracticeItem, TopicContent } from "@/lib/pedagogy-types";

const packs: Record<string, ModeloPack> = {
  [modelo07U4T1.id]: modelo07U4T1,
  [modelo09U3T3.id]: modelo09U3T3,
  [modelo11U1T2.id]: modelo11U1T2,
};

function defaultElements(item: ModeloItem) {
  if (item.choices || item.selfCheck) return undefined;
  const answerTokens = item.answer.split(/\s+/).filter(Boolean).length;
  const paraphrases = (item.accepted ?? []).filter((phrase) => phrase.split(/\s+/).filter(Boolean).length >= Math.max(1, Math.ceil(answerTokens * 0.6)));
  return [{ rol: "respuesta", valor: [item.answer, ...paraphrases] }];
}

function toPractice(topicId: string, prefix: string, items: ModeloItem[]): PracticeItem[] {
  return items.map((item, index) => ({
    id: `${topicId}-${prefix}${index}`,
    level: item.level ?? "estandar",
    statement: item.statement,
    answerType: item.choices ? "mc" : "text",
    choices: item.choices ? orderChoices(`${topicId}-${prefix}${index}`, item.choices) : undefined,
    answer: item.answer,
    accepted: item.accepted,
    keywords: item.keywords,
    elements: item.fields ? undefined : (item.elements ?? defaultElements(item)),
    fields: item.fields,
    forbidden: item.forbidden,
    copies: item.copies,
    valid: item.valid,
    invalid: item.invalid,
    explanation: item.explanation,
    hints: item.hints,
    errorTags: item.errorTags ?? ["conceptual"],
    selfCheck: item.selfCheck,
    rubric: item.rubric,
    minWords: item.minWords,
    flexible: true,
  }));
}

export function getLenguaContent(topicId: string, variant = 1): TopicContent | null {
  const pack = packs[topicId];
  if (!pack) return null;
  const practice = toPractice(topicId, `p-v${variant}-`, pack.practice);
  const diagnostic = toPractice(topicId, "d", pack.practice.slice(0, 4)).map((item) => ({ ...item, level: "base" as const }));
  const miniCheck = toPractice(topicId, "m", pack.practice.slice(4, 10));
  return {
    topicId,
    diagnostic,
    summary60s: pack.taught.summary,
    microSteps: pack.taught.steps,
    workedExamples: pack.taught.examples,
    typicalErrors: pack.errors,
    practice,
    cheatSheet: pack.taught.steps.map((step) => step.title).join(" · "),
    miniCheck,
    studyTogether: "Pedile que explique el tema con una cita o un ejemplo del texto y que justifique por qué esa pista alcanza.",
    preview: `Vista previa: ${pack.taught.summary.slice(0, 140)}…`,
    readings: pack.readings,
  };
}

export function getLenguaExam(topicId: string, variant: "A" | "B"): MockExam | null {
  const pack = packs[topicId];
  if (!pack) return null;
  const exam = variant === "A" ? pack.examA : pack.examB;
  const items: MockItem[] = exam.items.map((item, index) => ({
    ...toPractice(topicId, `${variant}-`, [item])[0],
    id: `${topicId}-SIM-${variant}-${index}`,
    statement: `${exam.reading.title}\n${exam.reading.source}\n\n${exam.reading.body}\n\n${item.statement}`,
    errorType: item.errorType ?? "conceptual",
    points: item.points,
    kind: item.kind,
  }));
  return {
    id: `${topicId}-SIM-${variant}`,
    topicIds: [topicId],
    variant,
    title: `Simulacro ${variant} · ${topicId}`,
    suggestedMinutes: 40,
    items,
  };
}

export function lenguaDeepIds() {
  return Object.keys(packs);
}
