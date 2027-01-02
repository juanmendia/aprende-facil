import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { briefHintsNearlyEqual, contentWordCount, hintFinalClauseLacksItemData, hintLeaksShortOrEquivalentAnswer, hintLeaksSpokenAnswer, hintSentences, hintSimilarity, hintSimilarityWithFormulas, hintTokenCount, repeatedExplanationSentences, repeatedHintSequences } from "../src/lib/anti-relleno.ts";
import { keyCheckOf } from "../src/content/key-checks.ts";
import { handwrittenTopics, MODEL_TOPIC_IDS, OLA1_TOPIC_IDS, PILOTO_MAT07_IDS } from "../src/content/index.ts";
import { answersMatch, gradeItemResponse, matchItem, matchStep } from "../src/lib/answers.ts";
import { catalog } from "../src/lib/catalog.ts";
import { answerFormProblems, equivalentAnswerExamples, finalHintLacksMath, repeatedExerciseExamples } from "../src/lib/content-quality.ts";
import { usesContentQualityChecks } from "../src/lib/content-quality-scope.ts";
import { correctChoiceIndex, shuffleChoicesForItem } from "../src/lib/choice-order.ts";
import { getLenguaContent, getLenguaExam } from "../src/lib/lengua/index.ts";
import type { AnswerStep, MockExam, PracticeItem, TopicContent } from "../src/lib/pedagogy-types.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const approvedPath = process.env.APPROVED_TOPICS_PATH?.trim() || path.join(root, "src/data/approved-topics.json");
const approved = JSON.parse(readFileSync(approvedPath, "utf8")) as {
  revisado_aprobado: Array<string | { id?: string; revisor?: string; fecha?: string; commit?: string }>;
};

function approvedIds() {
  return approved.revisado_aprobado.map((entry) => (typeof entry === "string" ? entry : String(entry.id ?? "").trim())).filter(Boolean);
}

function isStrictWaveTopic(topicId: string) {
  return (OLA1_TOPIC_IDS as readonly string[]).includes(topicId) || (PILOTO_MAT07_IDS as readonly string[]).includes(topicId);
}
function isShortKeyStrictTopic(topicId: string) {
  return (PILOTO_MAT07_IDS as readonly string[]).includes(topicId);
}

const SHARE_THRESHOLD = 0.08;
const SIMILARITY_THRESHOLD = 0.18;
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

function ngrams(value: string, n = 4) {
  const tokens = normalizeText(value).split(" ").filter(Boolean);
  const grams = new Set<string>();
  for (let i = 0; i <= tokens.length - n; i++) grams.add(tokens.slice(i, i + n).join(" "));
  return grams;
}

function jaccard(a: Set<string>, b: Set<string>) {
  if (!a.size || !b.size) return 0;
  let shared = 0;
  for (const item of a) if (b.has(item)) shared += 1;
  return shared / (a.size + b.size - shared);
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

function collectItems(content: TopicContent, exams: { A: MockExam; B: MockExam }) {
  return [...content.diagnostic, ...content.practice, ...content.miniCheck, ...exams.A.items, ...exams.B.items];
}

function collectPrompts(content: TopicContent, exams: { A: MockExam; B: MockExam }) {
  return collectItems(content, exams).map((item) => item.statement);
}

function shareRatio(a: string[], b: string[]) {
  const setA = new Set(a);
  const setB = new Set(b);
  if (!setA.size || !setB.size) return 0;
  let shared = 0;
  for (const item of setA) if (setB.has(item)) shared += 1;
  return shared / Math.min(setA.size, setB.size);
}

function answerNeedles(answer: string) {
  return answer
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .split(/[^a-z0-9√]+/)
    .filter((part) => part.length >= 4);
}

function statementLeaksAnswer(statement: string, answer: string) {
  const text = statement.toLowerCase();
  if (/escrib[ií]\s*:/i.test(statement) || /correcci[oó]n autom[aá]tica,\s*escrib/i.test(statement)) return true;
  const needle = answer.trim().toLowerCase();
  if (needle.length >= 4 && text.includes(needle) && !/\bo\b/.test(text)) return true;
  if (/^-?\d+(?:[.,]\d+)?$/.test(needle)) {
    const numeric = new RegExp(`(?:respuesta\\s+es|resultado\\s+es|vale)\\s+${needle.replace(".", "[.,]")}\\b`, "i");
    if (numeric.test(statement)) return true;
  }
  return false;
}

function hintGivesInitials(hint: string) {
  return /empieza(?:n)? con|empieza y termina|inicial(?:es)? de/i.test(hint);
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
      if (hintLeaksSpokenAnswer(hint, item.answer)) {
        fail(topicId + ": una pista de " + item.id + " dice o anticipa la respuesta.");
      }
      if (isShortKeyStrictTopic(topicId) && hintLeaksShortOrEquivalentAnswer(hint, item.answer)) {
        fail(`${topicId}: una pista de ${item.id} revela la clave corta o una forma equivalente.`);
      }
      for (const step of item.steps ?? []) {
        if (hintLeaksSpokenAnswer(hint, step.answer)) {
          fail(`${topicId}: una pista de ${item.id} dice o anticipa la respuesta del paso ${step.id}.`);
        }
        if (isShortKeyStrictTopic(topicId) && hintLeaksShortOrEquivalentAnswer(hint, step.answer)) {
          fail(`${topicId}: una pista de ${item.id} revela la clave corta o equivalente del paso ${step.id}.`);
        }
      }
      if (hintGivesInitials(hint)) fail(`${topicId}: una pista de ${item.id} da letras iniciales.`);
      if (hintFinalClauseLacksItemData(hint, item.statement)) {
        fail(`${topicId}: la cláusula final de una pista de ${item.id} no usa datos del ítem.`);
      }
      const restTopics = new Set(["MAT-07-U3-T1", "MAT-10-U2-T1", "MAT-10-U2-T2", "MAT-11-U1-T3", "MAT-11-U2-T3", "MAT-12-U4-T1", "MAT-12-U4-T2"]);
      if (restTopics.has(topicId) && hintTokenCount(hint) < 2) {
        fail(`${topicId}: una pista de ${item.id} tiene menos de 2 palabras de contenido.`);
      } else if (isStrictWaveTopic(topicId) && !restTopics.has(topicId) && contentWordCount(hint) < 4) {
        fail(`${topicId}: una pista de ${item.id} tiene menos de 4 palabras de contenido.`);
      }
      if (answer.length > 2 && hint.toLowerCase().includes(answer) === false) {
        const foldedAnswer = answer.normalize("NFD").replace(/\p{M}/gu, "");
        const foldedHint = hint.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
        if (foldedAnswer.length > 3 && foldedHint.includes(foldedAnswer)) {
          fail(`${topicId}: una pista de ${item.id} contiene la respuesta.`);
        }
      }
    }
    if (briefHintsNearlyEqual(item.hints)) {
      fail(`${topicId}: ${item.id} tiene tres pistas breves casi iguales entre sí.`);
    }
    if (statementLeaksAnswer(item.statement, item.answer)) {
      fail(`${topicId}: el enunciado de ${item.id} escribe la respuesta.`);
    }
    for (const step of item.steps ?? []) {
      if (statementLeaksAnswer(step.prompt, step.answer)) {
        fail(`${topicId}: la consigna del paso ${step.id} escribe la respuesta.`);
      }
    }
    for (const needle of answerNeedles(item.answer)) {
      if (item.statement.toLowerCase().includes(`escribí: ${needle}`) || item.statement.toLowerCase().includes(`escribi: ${needle}`)) {
        fail(`${topicId}: el enunciado de ${item.id} dicta la respuesta.`);
      }
    }
  }
}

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
    if (first.join("|") !== second.join("|")) fail(`${topicId}: el orden de ${item.id} no es determinista.`);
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

function checkKeys(topicId: string, items: PracticeItem[]) {
  for (const item of items) {
    if (item.steps?.length) {
      const stepPoints = item.steps.reduce((sum, step) => sum + step.points, 0);
      if ("points" in item && Math.abs(stepPoints - (item as PracticeItem & { points?: number }).points!) > 1e-9 && (item as { points?: number }).points != null) {
        fail(`${topicId}: los pasos de ${item.id} no suman el puntaje del ítem.`);
      }
      for (const step of item.steps) checkOneKey(topicId, `${item.id}::${step.id}`, step);
      const perfect = Object.fromEntries(item.steps.map((step) => [step.id, step.answer]));
      if (!gradeItemResponse(item, "", perfect).ok) fail(`${topicId}: las claves de los pasos de ${item.id} no dan 100 %.`);
      continue;
    }
    checkOneKey(topicId, item.id, item);
    if (mentionsUnit(item.statement) && !item.steps?.length && !item.expectedUnit && (item.answerType === "numeric" || item.answerType === "expression")) {
      fail(`${topicId}: ${item.id} pide una magnitud y no declara la unidad esperada.`);
    }
  }
}

function checkOneKey(
  topicId: string,
  itemId: string,
  key: Pick<PracticeItem, "answer" | "answerType" | "accepted" | "invalid" | "expectedUnit" | "requireForm" | "check"> | AnswerStep,
) {
  const variants = [key.answer, ...(key.accepted ?? [])];
  for (const variant of variants) {
    const ok =
      "prompt" in key
        ? matchStep(variant, key)
        : matchItem(variant, key);
    if (!ok) fail(`${topicId}: la clave o variante «${variant}» de ${itemId} no es aceptada.`);
  }
  for (const bad of key.invalid ?? []) {
    if (typeof bad !== "string") continue;
    const ok =
      "prompt" in key
        ? matchStep(bad, key)
        : matchItem(bad, key);
    if (ok) fail(`${topicId}: la respuesta inválida «${bad}» de ${itemId} fue aceptada.`);
  }
  const numeric = key.answerType === "numeric" || key.answerType === "expression" || /^-?\d/.test(key.answer) || /^\(/.test(key.answer);
  if (numeric) {
    if (!key.check) fail(`${topicId}: ${itemId} no tiene verificación independiente de la clave.`);
    else if (!key.check(key.answer)) fail(`${topicId}: la clave de ${itemId} no pasa la verificación independiente.`);
    if (isStrictWaveTopic(topicId) && !keyCheckOf(itemId)) {
      fail(`${topicId}: ${itemId} no tiene verificación independiente en key-checks.ts.`);
    }
  }
  const prompt = "prompt" in key ? key.prompt : "";
  if (mentionsUnit(prompt) && !key.expectedUnit) {
    fail(`${topicId}: ${itemId} pide una magnitud y no declara la unidad esperada.`);
  }
}

function mentionsUnit(text: string) {
  return /\\text\{(?:cm|m|km|mm)\}|en metros|en cm|en km|en segundos|pulgadas|cm²|km²|pesos|\\\$/i.test(text);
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
  const desafioJustifica = content.practice.some(
    (item) => item.level === "desafio" && (item.steps?.length || /justific/i.test(item.statement)),
  );
  if (!desafioJustifica) fail(`${topicId}: ningún desafío pide justificación o demostración.`);
  if (!content.practice.some((item) => item.level === "desafio" && item.selfCheck && typeof item.selfCheck === "object" && item.selfCheck.modelAnswer && item.selfCheck.rubric.length >= 3)) {
    fail(`${topicId}: falta un desafío con justificación escrita, rúbrica y respuesta modelo.`);
  }
  if (content.miniCheck.length < 4) fail(`${topicId}: el mini-check tiene menos de 4 ítems.`);
  if (!content.cheatSheet.trim()) fail(`${topicId}: falta el machete.`);
  const words = wordCount(explanationText(content));
  if (words < MIN_EXPLANATION_WORDS) fail(`${topicId}: la explicación tiene ${words} palabras; el mínimo es ${MIN_EXPLANATION_WORDS}.`);
  const ola1 = isStrictWaveTopic(topicId);
  if (ola1 && words < 800) fail(`${topicId}: la explicación tiene ${words} palabras; la Ola 1 pide al menos 800.`);
  if (content.workedExamples.length < (ola1 ? 3 : 2)) fail(`${topicId}: hacen falta al menos ${ola1 ? 3 : 2} ejemplos resueltos.`);
  if (content.typicalErrors.length < (ola1 ? 5 : 4)) fail(`${topicId}: hacen falta al menos ${ola1 ? 5 : 4} errores típicos.`);
  if (requireSaleReady) {
    const modelWords = MODEL_TOPIC_IDS.map((id) => wordCount(explanationText(handwrittenTopics[id].content)));
    const floor = Math.min(...modelWords) * 0.7;
    if (words < floor) fail(`${topicId}: la explicación tiene ${words} palabras; un tema comprable necesita al menos el 70 % del modelo más corto (${floor.toFixed(0)}).`);
  }
  for (const sub of topic.subtopics) {
    const hay = explanationText(content).toLowerCase();
    const token = sub.toLowerCase().split(/[,\s]/).find((part) => part.length > 4);
    if (token && !hay.includes(token.slice(0, 6))) {
      fail(`${topicId}: la explicación no cubre el subtema «${sub}».`);
    }
  }
  if (topicId === "MAT-10-U3-T1" && !/imagen/.test(explanationText(content).toLowerCase())) {
    fail(`${topicId}: falta el conjunto imagen en la explicación.`);
  }
  if (topicId === "MAT-10-U3-T1" && !content.microSteps.some((step) => step.figure)) {
    fail(`${topicId}: falta un gráfico de la parábola.`);
  }
  if (topicId === "MAT-09-U2-T4" && !content.microSteps.some((step) => step.figure)) {
    fail(`${topicId}: falta un gráfico del método gráfico.`);
  }
  const allItems = collectItems(content, exams);
  checkHints(topicId, allItems, "contenido");
  checkMultipleChoiceOrder(topicId, allItems);
  checkKeys(topicId, allItems);
  for (const variant of ["A", "B"] as const) {
    const exam = exams[variant];
    if (exam.items.length < 6 || exam.items.length > 8) {
      fail(`${topicId}: el simulacro ${variant} debe tener entre 6 y 8 consignas.`);
    }
    const points = exam.items.reduce((sum, item) => sum + item.points, 0);
    if (Math.abs(points - 10) > 1e-9) fail(`${topicId}: el simulacro ${variant} suma ${points} puntos; debe sumar 10.`);
    for (const item of exam.items) {
      if (/desarrollo|justific/i.test(item.statement) && !item.steps?.length) {
        fail(`${topicId}: ${item.id} pide desarrollo o justificación y no tiene pasos.`);
      }
    }
  }
  if (usesContentQualityChecks(topicId)) {
    for (const problem of repeatedExerciseExamples({ content, exams })) fail(problem);
    for (const problem of equivalentAnswerExamples({ content, exams })) fail(problem);
    for (const problem of answerFormProblems({ content, exams })) fail(problem);
    for (const item of allItems) {
      if (item.hints[3] && finalHintLacksMath(item.hints[3])) {
        fail(topicId + ": la P4 de " + item.id + " no agrega un paso matemático.");
      }
    }
  }
  const statementsA = exams.A.items.map((item) => normalizeText(item.statement));
  const statementsB = exams.B.items.map((item) => normalizeText(item.statement));
  if (statementsA.join("|") === statementsB.join("|")) fail(`${topicId}: los simulacros A y B son iguales.`);
  const practiceSet = new Set(content.practice.map((item) => normalizeText(item.statement)));
  for (const statement of [...statementsA, ...statementsB]) {
    if (practiceSet.has(statement)) fail(`${topicId}: un simulacro repite una consigna de la práctica.`);
  }
  if (requireSaleReady && !approvedIds().includes(topicId)) {
    fail(`${topicId} se validó como comprable, pero no está en approved-topics.json.`);
  }
  return { topicId, content, exams };
}

const purchasable = approvedIds();
const unknown = purchasable.filter((id) => !catalog.topics.some((topic) => topic.id === id));
for (const id of unknown) fail(`approved-topics.json incluye un ID inexistente: ${id}`);
for (const id of purchasable) {
  const topic = catalog.topics.find((entry) => entry.id === id);
  if (topic && topic.vendibleSinValidar === false) {
    fail(`${id} tiene vendible_sin_validar en falso y no se puede aprobar.`);
  }
}
if (catalog.topics.length !== 760) fail(`El catálogo tiene ${catalog.topics.length} temas y el temario oficial tiene 760.`);
const sequenceRows: { topicId: string; hint: string }[] = [];
for (const [topicId, topic] of Object.entries(handwrittenTopics)) {
  const items = [...topic.content.diagnostic, ...topic.content.practice, ...topic.content.miniCheck, ...topic.exams.A.items, ...topic.exams.B.items];
  for (const item of items) {
    for (const hint of item.hints) {
      sequenceRows.push({ topicId, hint });
      if (hintFinalClauseLacksItemData(hint, item.statement)) {
        fail(`${topicId}: la cláusula final de una pista de ${item.id} no usa datos del ítem.`);
      }
    }
    if (briefHintsNearlyEqual(item.hints)) fail(`${topicId}: ${item.id} tiene tres pistas breves casi iguales entre sí.`);
  }
}
for (const problem of repeatedHintSequences(sequenceRows)) {
  fail(`La secuencia «${problem.sequence}» aparece en ${problem.count} pistas de ${problem.scope}.`);
}
for (const entry of approved.revisado_aprobado) {
  if (typeof entry === "string" || !entry.id || !entry.revisor || !entry.fecha || !entry.commit) {
    fail("Cada aprobación tiene que registrar id, revisor, fecha y commit.");
    continue;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.fecha)) fail(`La fecha de ${entry.id} no es ISO.`);
  if (!/^[0-9a-f]{7,40}$/i.test(entry.commit)) fail(`El commit de ${entry.id} no tiene forma de hash.`);
}

const checked = new Map<string, NonNullable<ReturnType<typeof checkTopic>>>();
for (const id of new Set([...MODEL_TOPIC_IDS, ...OLA1_TOPIC_IDS, ...PILOTO_MAT07_IDS, ...Object.keys(handwrittenTopics)])) {
  const result = checkTopic(id, false);
  if (result) checked.set(id, result);
}
for (const id of purchasable) {
  const before = errors.length;
  const topic = catalog.topics.find((entry) => entry.id === id);
  if (topic?.subject === "LEN") {
    const content = getLenguaContent(id);
    const examA = getLenguaExam(id, "A");
    const examB = getLenguaExam(id, "B");
    if (!content || !examA || !examB) {
      fail(`${id} está aprobado, pero es un borrador de Lengua sin contenido completo.`);
    } else if (content.practice.length < 12 || examA.items.length < 8 || examB.items.length < 8) {
      fail(`${id} está aprobado, pero no tiene la práctica o los simulacros completos.`);
    }
  } else {
    const result = checkTopic(id, true);
    if (result) checked.set(id, result);
  }
  if (errors.length > before) fail(`${id} está aprobado, pero no pasa el validador completo.`);
}

const hintSentenceCounts = new Map<string, number>();
for (const topic of checked.values()) {
  for (const item of collectItems(topic.content, topic.exams)) {
    for (const hint of item.hints) {
      for (const sentence of hintSentences(hint)) {
        hintSentenceCounts.set(sentence, (hintSentenceCounts.get(sentence) ?? 0) + 1);
      }
    }
  }
}
for (const [sentence, count] of hintSentenceCounts) {
  if (count > 2) fail(`La oración de pista «${sentence}» aparece ${count} veces; el máximo es 2.`);
}

const hintOwners = new Map<string, string>();
const hintRows: { topicId: string; itemId: string; hint: string }[] = [];
for (const topic of checked.values()) {
  for (const item of collectItems(topic.content, topic.exams)) {
    for (const hint of item.hints) {
      const key = hint.trim().toLowerCase();
      const owner = `${topic.topicId}:${item.id}`;
      if (hintOwners.has(key) && hintOwners.get(key) !== owner) {
        fail(`La misma pista aparece en ${hintOwners.get(key)} y en ${owner}.`);
      }
      hintOwners.set(key, owner);
      hintRows.push({ topicId: topic.topicId, itemId: item.id, hint });
    }
  }
  if (isStrictWaveTopic(topic.topicId)) {
    const repeated = repeatedExplanationSentences(explanationText(topic.content), 1);
    for (const entry of repeated) {
      fail(`${topic.topicId}: la explicación repite la oración «${entry.sentence}» ${entry.count} veces.`);
    }
  }
}
for (let i = 0; i < hintRows.length; i++) {
  for (let j = i + 1; j < hintRows.length; j++) {
    if (hintRows[i].hint.trim().toLowerCase() === hintRows[j].hint.trim().toLowerCase()) continue;
    const restTopics = new Set(["MAT-07-U3-T1", "MAT-10-U2-T1", "MAT-10-U2-T2", "MAT-11-U1-T3", "MAT-11-U2-T3", "MAT-12-U4-T1", "MAT-12-U4-T2"]);
    const bothRest = restTopics.has(hintRows[i].topicId) && restTopics.has(hintRows[j].topicId);
    const similarity = bothRest
      ? hintSimilarityWithFormulas(hintRows[i].hint, hintRows[j].hint)
      : hintSimilarity(hintRows[i].hint, hintRows[j].hint);
    const ola1Pair = isStrictWaveTopic(hintRows[i].topicId) || isStrictWaveTopic(hintRows[j].topicId);
    if (ola1Pair && similarity >= 0.72) {
      fail(`Pistas demasiado parecidas (${similarity.toFixed(2)}) entre ${hintRows[i].itemId} y ${hintRows[j].itemId}.`);
    }
  }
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
    const similarity = jaccard(ngrams(explanationText(left.content)), ngrams(explanationText(right.content)));
    if (similarity > SIMILARITY_THRESHOLD) {
      fail(`${left.topicId} y ${right.topicId} tienen similitud ${(similarity * 100).toFixed(1)} % de 4-gramas.`);
    }
  }
}

if (errors.length) {
  console.error("validate:content falló:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

const { spawnSync } = await import("node:child_process");
const lengua = spawnSync(
  process.execPath,
  ["--experimental-strip-types", "--import", "./scripts/alias-register.mjs", "scripts/validate-lengua.mjs"],
  { stdio: "inherit" },
);
if (lengua.status !== 0) process.exit(lengua.status ?? 1);

console.log(
  `validate:content ok. Temas modelo: ${MODEL_TOPIC_IDS.join(", ")}. Ola 1: ${OLA1_TOPIC_IDS.join(", ")}. Temas comprables: ${purchasable.length}.`,
);

void answersMatch;
