import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { orderChoices } from "../src/lib/choice-order.ts";
import { gradeTextAnswer } from "../src/lib/grading-text.ts";
import { getLenguaContent, getLenguaExam } from "../src/lib/lengua/index.ts";
import { prepareModeloItem, serializeFields } from "../src/lib/lengua/prepare-item.ts";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const words = (text) => (String(text).trim() ? String(text).trim().split(/\s+/).length : 0);
const fold = (text) =>
  String(text)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

function minText(year) {
  if (year <= 8) return 250;
  if (year <= 10) return 350;
  return 450;
}
function minProd(year) {
  if (year <= 8) return 120;
  if (year <= 10) return 180;
  return 250;
}

const STOP = new Set(["un", "una", "el", "la", "los", "las", "de", "del", "al", "en", "y", "o", "que", "a"]);
const WEAK = new Set([...STOP, "por", "no", "se", "su", "sus", "hacia", "porque", "alli"]);

function trivialPartial(text, answer) {
  const partial = fold(text);
  const key = fold(answer);
  const tokens = partial.split(" ").filter(Boolean);
  if (!tokens.length || partial === "respuesta incompleta" || partial === "sujeto" || partial === "predicado") return true;
  if (tokens.every((token) => WEAK.has(token))) return true;
  if (tokens.length === 1 && (WEAK.has(tokens[0]) || tokens[0].length <= 2)) return true;
  if (key.startsWith(`${partial} `) && tokens.length === 1 && tokens[0].length <= 3) return true;
  return false;
}

function repeatsStatement(text, statement, answers) {
  const content = fold(text).split(" ").filter((token) => token.length > 3 && !STOP.has(token));
  if (!content.length) return false;
  const prompt = ` ${fold(statement)} `;
  const key = ` ${answers.map(fold).join(" ")} `;
  return content.every((token) => prompt.includes(` ${token} `)) && content.every((token) => !key.includes(` ${token} `));
}
const PUBLISHED = ["LEN-07-U4-T1", "LEN-09-U3-T3", "LEN-11-U1-T2"];

const tree = await readFile(path.join(process.cwd(), "src/data/lengua-tree.ts"), "utf8");
const topicIds = [...tree.matchAll(/id: "(LEN-\d{2}-U\d+-T\d+)"/g)].map((match) => match[1]);
if (topicIds.length !== 63) fail(`Se esperaban 63 temas y hay ${topicIds.length}`);
if (!tree.includes('"draft"') || !tree.includes("publicado_completo")) fail("El árbol no distingue temas con contenido completo y borradores");

const packs = {};
for (const id of PUBLISHED) {
  const file = path.join(process.cwd(), "src/data/lengua", `${id.toLowerCase().replaceAll("-", "-")}.ts`);
  void file;
}
const modules = [
  ["LEN-07-U4-T1", "src/data/lengua/modelo-07-u4-t1.ts", "modelo07U4T1"],
  ["LEN-09-U3-T3", "src/data/lengua/modelo-09-u3-t3.ts", "modelo09U3T3"],
  ["LEN-11-U1-T2", "src/data/lengua/modelo-11-u1-t2.ts", "modelo11U1T2"],
];
for (const [id, rel, exportName] of modules) {
  const mod = await import(pathToFileURL(path.join(process.cwd(), rel)).href);
  packs[id] = mod[exportName];
  if (!packs[id]) fail(`No se pudo leer el tema modelo ${id}`);
}

function sentences(text) {
  return String(text)
    .split(/(?<=[.!?])\s+/)
    .map((part) => fold(part))
    .filter((part) => part.split(" ").length >= 8);
}

function blob(pack) {
  return [
    pack.taught.summary,
    ...pack.taught.steps.map((step) => step.body),
    ...pack.taught.examples.map((example) => example.body),
    ...pack.errors,
    ...pack.readings.map((reading) => reading.body),
    ...pack.practice.flatMap((item) => [item.statement, item.explanation, ...item.hints]),
    pack.examA.reading.body,
    pack.examB.reading.body,
    ...pack.examA.items.flatMap((item) => [item.statement, item.explanation, ...item.hints]),
    ...pack.examB.items.flatMap((item) => [item.statement, item.explanation, ...item.hints]),
  ].join("\n");
}

const metrics = {};
for (const id of PUBLISHED) {
  const pack = packs[id];
  const year = Number(id.slice(4, 6));
  const explanation = [pack.taught.summary, ...pack.taught.steps.map((step) => step.body), ...pack.taught.examples.map((example) => example.body)].join(" ");
  if (words(explanation) < 250) fail(`${id}: explicación de ${words(explanation)} palabras`);
  if (pack.taught.steps.length < 4) fail(`${id}: faltan micropasos`);
  for (const step of pack.taught.steps) {
    if (words(step.body) < 40) fail(`${id}: micropaso corto`);
  }
  if (pack.taught.examples.length < 2) fail(`${id}: faltan ejemplos resueltos`);
  if (pack.errors.length < 4 || pack.errors.length > 5) fail(`${id}: errores típicos fuera de 4-5`);
  for (const error of pack.errors) {
    if (words(error) < 15) fail(`${id}: error típico corto`);
    if (!/Error:/.test(error) || !/Causa:/.test(error) || !/Corrección:/.test(error)) fail(`${id}: error sin causa o corrección`);
  }
  if (id === "LEN-11-U1-T2" && pack.readings.length < 2) fail(`${id}: literatura sin dos textos`);
  if (!pack.readings?.length) fail(`${id}: sin texto de lectura`);
  const longEnough = pack.readings.some((reading) => words(reading.body.replaceAll("[…]", " ")) >= minText(year));
  if (!longEnough) fail(`${id}: ningún texto llega a ${minText(year)} palabras`);
  if (id === "LEN-11-U1-T2") {
    const fierro = pack.readings.find((reading) => reading.title.includes("Martín Fierro"));
    if (!fierro || words(fierro.body) < 450) fail(`${id}: Martín Fierro tiene ${fierro ? words(fierro.body) : 0} palabras`);
  }
  if (id === "LEN-11-U1-T2") {
    const text = pack.readings.map((reading) => `${reading.title} ${reading.body}`).join(" ");
    if (!/Matadero/.test(text) || !/Facundo/.test(text) || !/Fierro/.test(text)) fail(`${id}: faltan obras canónicas`);
    if (!text.includes("[…]")) fail(`${id}: faltan cortes marcados`);
    if (!text.includes("Allí viene un unitario") || !text.includes("El mal que aqueja a la República Argentina es la extensión")) {
      fail(`${id}: las citas canónicas no coinciden con el fragmento esperado`);
    }
    if (!text.includes("Aquí me pongo a cantar") || !text.includes("Pido a Dios que me asista")) {
      fail(`${id}: el fragmento de Martín Fierro no coincide con Gutenberg #14765`);
    }
  }
  if (pack.practice.length !== 12) fail(`${id}: la práctica no tiene 12 ejercicios`);
  const statements = pack.practice.map((item) => item.statement);
  if (new Set(statements).size !== 12) fail(`${id}: hay consignas de práctica repetidas`);
  const levels = pack.practice.map((item) => item.level);
  if (levels.filter((level) => level === "base").length !== 4) fail(`${id}: no hay 4 ejercicios base`);
  if (levels.filter((level) => level === "estandar").length !== 4) fail(`${id}: no hay 4 ejercicios estándar`);
  if (levels.filter((level) => level === "desafio").length !== 4) fail(`${id}: no hay 4 ejercicios desafío`);
  const aboutText = pack.practice.filter((item) => /texto|fragmento|canto|Matadero|Facundo|Fierro|cartelera|oración/i.test(item.statement)).length;
  if (aboutText < 6) fail(`${id}: menos de 6 ejercicios sobre el texto`);

  let longestCorrect = 0;
  let shortestCorrect = 0;
  let mcCount = 0;
  const correctPositions = new Set();
  const hintSet = new Set();
  for (const item of [...pack.practice, ...pack.examA.items, ...pack.examB.items]) {
    if (!item.hints || item.hints.length !== 4) fail(`${id}: pistas incompletas`);
    if (new Set(item.hints).size !== 4) fail(`${id}: pistas repetidas en un mismo ejercicio`);
    for (const hint of item.hints) {
      if (hintSet.has(hint)) fail(`${id}: pista duplicada`);
      hintSet.add(hint);
      if (fold(item.answer).length > 3 && fold(hint).includes(fold(item.answer))) fail(`${id}: una pista contiene la respuesta`);
    }
    for (const keyword of item.keywords ?? []) {
      if (STOP.has(fold(keyword))) fail(`${id}: palabra clave vacía «${keyword}»`);
    }
    if ((item.errorTags ?? []).includes("calculo") || item.errorType === "calculo") fail(`${id}: etiqueta calculo en Lengua`);
  }
  for (const [index, item] of pack.practice.entries()) {
    if (item.choices) {
      mcCount += 1;
      const ordered = orderChoices(`${id}-p-v1-${index}`, item.choices);
      correctPositions.add(ordered.indexOf(item.answer));
      const lengths = item.choices.map((choice) => choice.length);
      const longest = Math.max(...lengths);
      const shortest = Math.min(...lengths);
      if (item.answer.length === longest && item.choices.filter((choice) => choice.length === longest).length === 1) longestCorrect += 1;
      if (item.answer.length === shortest && item.choices.filter((choice) => choice.length === shortest).length === 1) shortestCorrect += 1;
      if (item.choices.some((choice) => /en esta lectura|mail|tilde|ecuaci[oó]n/i.test(choice))) fail(`${id}: distractor con relleno o absurdo`);
      const ratio = longest / Math.max(shortest, 1);
      if (ratio > 1.8) fail(`${id}: opciones de largo desequilibrado`);
    }
  }
  if (mcCount && longestCorrect / mcCount > 0.5) fail(`${id}: la opción correcta es la más larga en demasiados ítems`);
  if (mcCount && shortestCorrect / mcCount > 0.5) fail(`${id}: la opción correcta es la más corta en demasiados ítems`);
  if (mcCount && correctPositions.size < 2) fail(`${id}: la opción correcta queda siempre en la misma posición`);
  if (mcCount && [...correctPositions].every((position) => position === 0)) fail(`${id}: la opción correcta queda siempre primera`);

  const practiceStatements = new Set(pack.practice.map((item) => item.statement));
  for (const variant of ["examA", "examB"]) {
    const exam = pack[variant];
    if (!exam || exam.items.length < 8) fail(`${id}: ${variant} incompleto`);
    if (words(exam.reading.body.replaceAll("[…]", " ")) < minText(year)) fail(`${id}: texto de ${variant} corto (${words(exam.reading.body)})`);
    const kinds = exam.items.map((item) => item.kind);
    if (kinds.filter((kind) => kind === "comprension").length < 3) fail(`${id}: ${variant} sin comprensión`);
    if (kinds.filter((kind) => kind === "desarrollo").length < 2) fail(`${id}: ${variant} sin desarrollo`);
    if (kinds.filter((kind) => kind === "analisis").length < 1) fail(`${id}: ${variant} sin análisis`);
    const production = exam.items.filter((item) => item.kind === "produccion");
    if (production.length < 1) fail(`${id}: ${variant} sin producción`);
    if ((production[0].minWords ?? 0) < minProd(year)) fail(`${id}: producción sin extensión mínima`);
    if (!production[0].selfCheck) fail(`${id}: la producción no está marcada para autoevaluación`);
    if ((production[0].points ?? 0) !== 0) fail(`${id}: la producción no debe sumar puntos automáticos`);
    if (!production[0].rubric?.modelAnswer || production[0].rubric.criteria?.length < 4) fail(`${id}: falta rúbrica de producción`);
    if (words(production[0].rubric.modelAnswer) < minProd(year)) {
      fail(`${id}: la respuesta modelo de ${variant} tiene ${words(production[0].rubric.modelAnswer)} palabras`);
    }
    const points = exam.items.reduce((sum, item) => sum + (item.selfCheck ? 0 : item.points ?? 0), 0);
    if (Math.abs(points - 10) > 0.01) fail(`${id}: ${variant} no suma 10 en las consignas corregibles`);
    for (const item of exam.items) {
      if (practiceStatements.has(item.statement)) fail(`${id}: consigna compartida con la práctica`);
    }
  }
  const examA = new Set(pack.examA.items.map((item) => item.statement));
  for (const item of pack.examB.items) {
    if (examA.has(item.statement)) fail(`${id}: A y B comparten una consigna`);
  }
  if (pack.examA.reading.body === pack.examB.reading.body) fail(`${id}: A y B usan el mismo texto`);
  if (id === "LEN-11-U1-T2") {
    const practiceText = pack.readings.map((reading) => reading.body).join(" ");
    for (const variant of ["examA", "examB"]) {
      const examText = pack[variant].reading.body;
      const grams = (text) => {
        const tokens = fold(text).split(" ").filter(Boolean);
        const set = new Set();
        for (let i = 0; i < tokens.length - 4; i += 1) set.add(tokens.slice(i, i + 5).join(" "));
        return set;
      };
      const examGrams = grams(examText);
      const practiceGrams = grams(practiceText);
      const shared = [...examGrams].filter((gram) => practiceGrams.has(gram)).length;
      const ratio = examGrams.size ? shared / examGrams.size : 0;
      if (ratio > 0.2) fail(`${id}: ${variant} repite ${(ratio * 100).toFixed(1)}% del texto de práctica`);
    }
  }

  const content = getLenguaContent(id);
  const servedA = getLenguaExam(id, "A");
  const servedB = getLenguaExam(id, "B");
  if (!content || !servedA || !servedB) fail(`${id}: no se pudo servir el tema al alumno`);
  const prepared = [...content.practice, ...servedA.items, ...servedB.items];
  const sources = [...pack.practice, ...pack.examA.items, ...pack.examB.items];
  prepared.forEach((item, index) => {
    const expected = prepareModeloItem(id, "x", sources[index], 0);
    for (const field of ["answer", "accepted", "elements", "fields", "forbidden", "copies", "valid", "invalid", "partial"]) {
      if (JSON.stringify(item[field] ?? null) !== JSON.stringify(expected[field] ?? null)) {
        fail(`${id}: el ítem servido cambió ${field} después de la conversión: ${sources[index].statement}`);
      }
    }
  });
  for (const item of prepared) {
    if (item.answerType === "mc" || item.selfCheck) continue;
    if (gradeTextAnswer("banana frita", item).ratio !== 0) fail(`${id}: una respuesta ajena dio puntaje: ${item.statement}`);
    const key = gradeTextAnswer(item.answer, item);
    if (key.ratio !== 1) fail(`${id}: la clave no da 100 %: ${item.statement}`);
    for (const variant of [...(item.accepted ?? []), ...(item.valid ?? [])]) {
      if (gradeTextAnswer(variant, item).ratio !== 1) fail(`${id}: la variante válida no da 100 %: ${variant}`);
    }
    const serialized = serializeFields(item);
    if (serialized && gradeTextAnswer(serialized, item).ratio !== 1) fail(`${id}: los campos serializados no dan 100 %: ${item.statement}`);
    if (!item.invalid?.length) fail(`${id}: falta una respuesta inválida en ${item.statement}`);
    if (!item.invalid.some((entry) => !/^no se\b/.test(fold(entry.text)))) {
      fail(`${id}: falta una inválida distinta de «No sé» en ${item.statement}`);
    }
    if (item.singleAnswer) {
      if (item.partial?.length) fail(`${id}: un ítem de respuesta única no declara parciales: ${item.statement}`);
    } else if (!item.partial?.length) {
      fail(`${id}: falta una respuesta parcial en ${item.statement}`);
    }
    for (const invalid of item.invalid ?? []) {
      const ratio = gradeTextAnswer(invalid.text, item).ratio;
      if (ratio !== invalid.ratio) fail(`${id}: la variante inválida dio ${ratio} y se esperaba ${invalid.ratio}: ${invalid.text}`);
    }
    for (const partial of item.partial ?? []) {
      if (partial.ratio <= 0) fail(`${id}: hay una parcial de 0 %: ${partial.text}`);
      if (trivialPartial(partial.text, item.answer)) fail(`${id}: la parcial es un prefijo trivial de la clave: ${partial.text}`);
      const question = item.statement.split("\n\n").at(-1) ?? item.statement;
      if (repeatsStatement(partial.text, question, [item.answer, ...(item.accepted ?? []), ...(item.valid ?? [])])) {
        fail(`${id}: la parcial solo repite el enunciado: ${partial.text}`);
      }
      const ratio = gradeTextAnswer(partial.text, item).ratio;
      if (ratio !== partial.ratio) fail(`${id}: la respuesta parcial dio ${ratio} y se esperaba ${partial.ratio}: ${partial.text}`);
      if (ratio >= 1) fail(`${id}: una respuesta parcial dio 100 %: ${partial.text}`);
    }
  }

  const visible = blob(pack);
  if (/(?<!\p{L})a el(?!\p{L})/u.test(visible) || /(?<!\p{L})de el(?!\p{L})/u.test(visible)) {
    fail(`${id}: hay «a el» o «de el» sin contraer`);
  }
  if (/en esta lectura/i.test(visible)) fail(`${id}: aparece el relleno «en esta lectura»`);

  metrics[id] = {
    explanation: words(explanation),
    reading: Math.max(...pack.readings.map((reading) => words(reading.body))),
    exams: pack.examA.items.length,
  };
}

for (let i = 0; i < PUBLISHED.length; i += 1) {
  for (let j = i + 1; j < PUBLISHED.length; j += 1) {
    const left = packs[PUBLISHED[i]];
    const right = packs[PUBLISHED[j]];
    const leftSentences = new Set(sentences(blob(left)));
    const rightSentences = sentences(blob(right));
    const shared = rightSentences.filter((sentence) => leftSentences.has(sentence));
    const ratio = rightSentences.length ? shared.length / rightSentences.length : 0;
    if (ratio > 0.08) fail(`${PUBLISHED[i]} y ${PUBLISHED[j]} comparten ${(ratio * 100).toFixed(1)}% de oraciones`);
    const leftStatements = new Set([...left.practice, ...left.examA.items, ...left.examB.items].map((item) => item.statement));
    for (const item of [...right.practice, ...right.examA.items, ...right.examB.items]) {
      if (leftStatements.has(item.statement)) fail(`Consigna duplicada entre ${PUBLISHED[i]} y ${PUBLISHED[j]}`);
    }
    const leftHints = new Set([...left.practice, ...left.examA.items, ...left.examB.items].flatMap((item) => item.hints));
    for (const hint of [...right.practice, ...right.examA.items, ...right.examB.items].flatMap((item) => item.hints)) {
      if (leftHints.has(hint)) fail(`Pista duplicada entre ${PUBLISHED[i]} y ${PUBLISHED[j]}`);
    }
  }
}

const draftCount = 63 - PUBLISHED.length;
console.log(`Lengua: ${PUBLISHED.length} temas modelo con contenido completo y ${draftCount} en borrador`);
for (const id of PUBLISHED) {
  const row = metrics[id];
  console.log(`${id}: explicación ${row.explanation} palabras · texto ${row.reading} · consignas por simulacro ${row.exams}`);
}
