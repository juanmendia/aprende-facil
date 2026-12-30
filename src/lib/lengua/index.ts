import deep from "@/data/lengua-deep.json";
import type { MockExam, MockItem, PracticeItem, TopicContent } from "@/lib/pedagogy-types";

type DeepItem = {
  level?: PracticeItem["level"];
  statement: string;
  answer: string;
  accepted?: string[];
  keywords?: string[];
  explanation: string;
  hints: [string, string, string, string];
  choices?: string[];
  errorTags?: string[];
  errorType?: MockItem["errorType"];
  flexible?: boolean;
  selfCheck?: boolean;
  minWords?: number;
  points?: number;
  kind?: MockItem["kind"];
  rubric?: PracticeItem["rubric"];
};

type DeepPack = {
  id: string;
  readings: TopicContent["readings"];
  taught: {
    summary: string;
    steps: { title: string; body: string }[];
    examples: { title: string; body: string }[];
  };
  errors: string[];
  practice: DeepItem[];
  examA: { title: string; reading: NonNullable<TopicContent["readings"]>[number]; items: DeepItem[] };
  examB: { title: string; reading: NonNullable<TopicContent["readings"]>[number]; items: DeepItem[] };
};

const packs = deep as unknown as Record<string, DeepPack>;

function toPractice(topicId: string, prefix: string, items: DeepItem[]): PracticeItem[] {
  return items.map((item, index) => ({
    id: `${topicId}-${prefix}${index}`,
    level: item.level ?? "estandar",
    statement: item.statement,
    answerType: item.choices ? "mc" : "text",
    choices: item.choices,
    answer: item.answer,
    accepted: item.accepted,
    keywords: item.keywords,
    explanation: item.explanation,
    hints: item.hints,
    errorTags: item.errorTags ?? ["conceptual"],
    selfCheck: item.selfCheck,
    rubric: item.rubric,
    minWords: item.minWords,
    flexible: item.flexible ?? true,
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
    cheatSheet: pack.taught.steps.map((step) => step.title.replace(/^Paso \d+\. /, "")).join(" · "),
    miniCheck,
    studyTogether: "Pedile que explique el tema con una pista del texto de lectura y que justifique por qué esa pista alcanza.",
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
    suggestedMinutes: variant === "A" ? 40 : 40,
    items,
  };
}

export function lenguaDeepIds() {
  return Object.keys(packs);
}
