import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handwrittenTopics, MODEL_TOPIC_IDS } from "../src/content/index.ts";
import { correctChoiceIndex, shuffleChoicesForItem } from "../src/lib/choice-order.ts";
import type { MockExam, PracticeItem, TopicContent } from "../src/lib/pedagogy-types.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = JSON.parse(readFileSync(path.join(root, "src/data/catalog.json"), "utf8")) as {
  topics: { id: string; title: string; subtopics: string[]; subject: string }[];
};
const approved = JSON.parse(readFileSync(path.join(root, "src/data/approved-topics.json"), "utf8")) as {
  revisado_aprobado: string[];
};

const SHARE_THRESHOLD = 0.08;
const MIN_EXPLANATION_WORDS = 250;
const errors: string[] = [];

function fail(message: string) {
  errors.push(message);
}

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\$[^$]*\$/g, " ")
    .replace(/\d+(?:[.,]\d+)?/g, "#")
    .replace(/[^a-zñ#\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sentencesOf(value: string) {
  return value
    .split(/[\n.!?]+/)
    .map((part) => normalizeText(part))
    .filter((part) => part.split(" ").length >= 6);
}

function explanationText(content: TopicContent) {
  return [
    content.summary60s,
    ...content.microSteps.map((step) => `${step.title} ${step.body}`),
    ...content.workedExamples.map((example) => `${example.title} ${example.body}`),
    ...content.typicalErrors,
  ].join(" ");
}

function wordCount(value: string) {
  return value
    .replace(/\$[^$]*\$/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

function collectPrompts(content: TopicContent, exams: { A: MockExam; B: MockExam }) {
  return [
    ...content.diagnostic.map((item) => item.statement),
    ...content.practice.map((item) => item.statement),
    ...content.miniCheck.map((item) => item.statement),
    ...exams.A.items.map((item) => item.statement),
    ...exams.B.items.map((item) => item.statement),
  ];
}

function shareRatio(a: string[], b: string[]) {
  const setA = new Set(a);
  const setB = new Set(b);
  if (!setA.size || !setB.size) return 0;
  let shared = 0;
  for (const item of setA) if (setB.has(item)) shared += 1;
  return shared / Math.min(setA.size, setB.size);
}

function checkHints(topicId: string, items: PracticeItem[], label: string) {
  const seen = new Map<string, string>();
  for (const item of items) {
    if (item.hints.length !== 4) fail(`${topicId}: ${label} ${item.id} no tiene 4 pistas.`);
    const unique = new Set(item.hints.map((hint) => hint.trim().toLowerCase()));
    if (unique.size !== item.hints.length) fail(`${topicId}: ${label} ${item.id} tiene pistas repetidas.`);
    for (const hint of item.hints) {
      const key = hint.trim().toLowerCase();
      if (seen.has(key)) fail(`${topicId}: pista repetida entre ${seen.get(key)} y ${item.id}.`);
      seen.set(key, item.id);
      const answer = item.answer.trim().toLowerCase();
      if (answer.length > 2 && hint.toLowerCase().includes(answer)) {
        fail(`${topicId}: una pista de ${item.id} contiene la respuesta.`);
      }
    }
  }
}

const SAMPLE_MC_ITEMS: PracticeItem[] = [
  {
    id: "MC-SAMPLE-1",
    level: "base",
    statement: "Choose the correct sentence.",
    answerType: "mc",
    choices: ["She is my sister.", "She are my sister.", "She am my sister.", "She be my sister."],
    answer: "She is my sister.",
    explanation: "",
    hints: ["a", "b", "c", "d"],
    errorTags: ["conceptual"],
  },
  {
    id: "MC-SAMPLE-2",
    level: "base",
    statement: "Complete: I ___ to school yesterday.",
    answerType: "mc",
    choices: ["went", "go", "goes", "going"],
    answer: "went",
    explanation: "",
    hints: ["a", "b", "c", "d"],
    errorTags: ["conceptual"],
  },
  {
    id: "MC-SAMPLE-3",
    level: "estandar",
    statement: "Choose the second conditional.",
    answerType: "mc",
    choices: ["If I had time, I would help.", "If I have time, I will help.", "If I would have time, I help.", "If I has time, I would help."],
    answer: "If I had time, I would help.",
    explanation: "",
    hints: ["a", "b", "c", "d"],
    errorTags: ["conceptual"],
  },
  {
    id: "MC-SAMPLE-4",
    level: "desafio",
    statement: "Complete: I enjoy ___ English.",
    answerType: "mc",
    choices: ["studying", "study", "to study", "studied"],
    answer: "studying",
    explanation: "",
    hints: ["a", "b", "c", "d"],
    errorTags: ["conceptual"],
  },
];

function checkMultipleChoiceOrder(topicId: string, items: PracticeItem[]) {
  const mcItems = items.filter((item) => item.answerType === "mc" || (item.choices && item.choices.length > 0));
  const positions: number[] = [];
  for (const item of mcItems) {
    if (!item.choices?.length) {
      fail(`${topicId}: ${item.id} es de opción múltiple y no tiene choices.`);
      continue;
    }
    if (correctChoiceIndex(item.choices, item.answer) < 0) {
      fail(`${topicId}: la respuesta de ${item.id} no está entre las opciones.`);
      continue;
    }
    const first = shuffleChoicesForItem(item.choices, item.id);
    const second = shuffleChoicesForItem(item.choices, item.id);
    if (first.join("|") !== second.join("|")) {
      fail(`${topicId}: el orden de ${item.id} no es determinista.`);
    }
    const index = correctChoiceIndex(first, item.answer);
    if (index < 0) fail(`${topicId}: al mezclar ${item.id} se perdió la opción correcta.`);
    positions.push(index);
  }
  if (positions.length >= 3 && positions.every((index) => index === 0)) {
    fail(`${topicId}: la opción correcta quedó siempre primera después de mezclar.`);
  }
  if (positions.length >= 3 && new Set(positions).size < 2) {
    fail(`${topicId}: la opción correcta no cambia de posición entre ítems.`);
  }
}

function checkItems(topicId: string, items: PracticeItem[], expected: number, label: string) {
  if (items.length < expected) fail(`${topicId}: ${label} tiene ${items.length} ítems; el mínimo es ${expected}.`);
  const statements = items.map((item) => normalizeText(item.statement));
  if (new Set(statements).size !== statements.length) fail(`${topicId}: ${label} tiene consignas duplicadas.`);
}

function checkTopic(topicId: string, requireSaleReady: boolean) {
  const topic = catalog.topics.find((entry) => entry.id === topicId);
  if (!topic) {
    fail(`El tema ${topicId} no está en el catálogo.`);
    return null;
  }
  const handwritten = handwrittenTopics[topicId];
  if (!handwritten) {
    fail(`${topicId} es comprable o modelo, pero no tiene contenido escrito a mano.`);
    return null;
  }
  const { content, exams } = handwritten;
  if (content.diagnostic.length < 4 || content.diagnostic.length > 5) {
    fail(`${topicId}: el diagnóstico debe tener 4 o 5 ítems.`);
  }
  checkItems(topicId, content.practice, 12, "práctica");
  const levels = { base: 0, estandar: 0, desafio: 0 };
  for (const item of content.practice) levels[item.level] += 1;
  if (levels.base !== 4 || levels.estandar !== 4 || levels.desafio !== 4) {
    fail(`${topicId}: la práctica debe tener 4 Base, 4 Estándar y 4 Desafío.`);
  }
  if (content.miniCheck.length < 4) fail(`${topicId}: el mini-check tiene menos de 4 ítems.`);
  if (!content.cheatSheet.trim()) fail(`${topicId}: falta el machete.`);
  const words = wordCount(explanationText(content));
  if (words < MIN_EXPLANATION_WORDS) fail(`${topicId}: la explicación tiene ${words} palabras; el mínimo es ${MIN_EXPLANATION_WORDS}.`);
  if (content.workedExamples.length < 2) fail(`${topicId}: hacen falta al menos 2 ejemplos resueltos.`);
  if (content.typicalErrors.length < 4) fail(`${topicId}: hacen falta al menos 4 errores típicos.`);
  for (const sub of topic.subtopics) {
    const hay = explanationText(content).toLowerCase();
    const token = sub.toLowerCase().split(/[,\s]/).find((part) => part.length > 4);
    if (token && !hay.includes(token.slice(0, 6))) {
      fail(`${topicId}: la explicación no cubre el subtema «${sub}».`);
    }
  }
  checkHints(topicId, [...content.diagnostic, ...content.practice, ...content.miniCheck], "práctica");
  checkMultipleChoiceOrder(topicId, [
    ...content.diagnostic,
    ...content.practice,
    ...content.miniCheck,
    ...exams.A.items,
    ...exams.B.items,
  ]);
  for (const variant of ["A", "B"] as const) {
    const exam = exams[variant];
    if (exam.items.length < 6 || exam.items.length > 8) {
      fail(`${topicId}: el simulacro ${variant} debe tener entre 6 y 8 consignas.`);
    }
    const points = exam.items.reduce((sum, item) => sum + item.points, 0);
    if (Math.abs(points - 10) > 1e-9) fail(`${topicId}: el simulacro ${variant} suma ${points} puntos; debe sumar 10.`);
    checkHints(topicId, exam.items, `simulacro ${variant}`);
  }
  const statementsA = exams.A.items.map((item) => normalizeText(item.statement));
  const statementsB = exams.B.items.map((item) => normalizeText(item.statement));
  if (statementsA.join("|") === statementsB.join("|")) fail(`${topicId}: los simulacros A y B son iguales.`);
  const practiceSet = new Set(content.practice.map((item) => normalizeText(item.statement)));
  for (const statement of [...statementsA, ...statementsB]) {
    if (practiceSet.has(statement)) fail(`${topicId}: un simulacro repite una consigna de la práctica.`);
  }
  if (requireSaleReady && !approved.revisado_aprobado.includes(topicId)) {
    fail(`${topicId} se validó como comprable, pero no está en approved-topics.json.`);
  }
  return { topicId, content, exams };
}

checkMultipleChoiceOrder("muestra-mc", SAMPLE_MC_ITEMS);

const purchasable = approved.revisado_aprobado;
const unknown = purchasable.filter((id) => !catalog.topics.some((topic) => topic.id === id));
for (const id of unknown) fail(`approved-topics.json incluye un ID inexistente: ${id}`);

const checked = new Map<string, NonNullable<ReturnType<typeof checkTopic>>>();
for (const id of MODEL_TOPIC_IDS) {
  const result = checkTopic(id, false);
  if (result) checked.set(id, result);
}
for (const id of purchasable) {
  const result = checkTopic(id, true);
  if (result) checked.set(id, result);
}

const comparable = [...checked.values()];
for (let i = 0; i < comparable.length; i++) {
  for (let j = i + 1; j < comparable.length; j++) {
    const left = comparable[i];
    const right = comparable[j];
    const leftSentences = sentencesOf(explanationText(left.content));
    const rightSentences = sentencesOf(explanationText(right.content));
    const sentenceShare = shareRatio(leftSentences, rightSentences);
    if (sentenceShare > SHARE_THRESHOLD) {
      fail(`${left.topicId} y ${right.topicId} comparten ${(sentenceShare * 100).toFixed(1)} % de oraciones de explicación.`);
    }
    const promptShare = shareRatio(
      collectPrompts(left.content, left.exams).map(normalizeText),
      collectPrompts(right.content, right.exams).map(normalizeText),
    );
    if (promptShare > SHARE_THRESHOLD) {
      fail(`${left.topicId} y ${right.topicId} comparten ${(promptShare * 100).toFixed(1)} % de consignas.`);
    }
  }
}

if (errors.length) {
  console.error("validate:content falló:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `validate:content ok. Temas modelo: ${MODEL_TOPIC_IDS.join(", ")}. Temas comprables: ${purchasable.length}.`,
);
