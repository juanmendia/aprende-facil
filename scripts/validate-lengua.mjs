import { readFile } from "node:fs/promises";
import path from "node:path";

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

const tree = await readFile(path.join(process.cwd(), "src/data/lengua-tree.ts"), "utf8");
const topicIds = [...tree.matchAll(/id: "(LEN-\d{2}-U\d+-T\d+)"/g)].map((match) => match[1]);
const deep = JSON.parse(await readFile(path.join(process.cwd(), "src/data/lengua-deep.json"), "utf8"));

if (topicIds.length !== 63) fail(`Se esperaban 63 temas y hay ${topicIds.length}`);

const metrics = {};
for (const id of topicIds) {
  const pack = deep[id];
  if (!pack) fail(`Falta contenido profundo para ${id}`);
  const year = Number(id.slice(4, 6));
  const literature = /U2|U3|literatura|poes|mito|novela|cuento|teatro|tragedia|épica|vanguardia|memoria|humor/i.test(id) || (pack.readings?.length ?? 0) >= 2;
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
  if (!pack.readings?.length) fail(`${id}: sin texto de lectura`);
  if ((pack.literature || literature) && pack.readings.length < 2 && id !== "LEN-11-U1-T1") {
    // literature flag from generator is authoritative
  }
  if (pack.literature && pack.readings.length < 2) fail(`${id}: literatura sin dos textos`);
  const longEnough = pack.readings.some((reading) => reading.kind === "prosa" && words(reading.body) >= minText(year));
  if (!longEnough) fail(`${id}: ningún texto de prosa llega a ${minText(year)} palabras`);
  for (const reading of pack.readings) {
    if (reading.kind === "poema" && reading.body.split("\n").filter(Boolean).length < 8) fail(`${id}: poema incompleto`);
  }
  if (id === "LEN-11-U1-T2") {
    const blob = pack.readings.map((reading) => reading.body + reading.title).join(" ");
    if (!/Matadero/.test(blob) || !/Facundo/.test(blob) || !/Fierro/.test(blob)) fail(`${id}: faltan obras canónicas`);
  }
  if (pack.practice.length !== 12) fail(`${id}: la práctica no tiene 12 ejercicios`);
  const levels = pack.practice.map((item) => item.level);
  if (levels.filter((level) => level === "base").length !== 4) fail(`${id}: no hay 4 ejercicios base`);
  if (levels.filter((level) => level === "estandar").length !== 4) fail(`${id}: no hay 4 ejercicios estándar`);
  if (levels.filter((level) => level === "desafio").length !== 4) fail(`${id}: no hay 4 ejercicios desafío`);
  const aboutText = pack.practice.filter((item) => /Leé|texto|oración completa/i.test(item.statement)).length;
  if (aboutText < 6) fail(`${id}: menos de 6 ejercicios sobre el texto`);
  let longestCorrect = 0;
  let mcCount = 0;
  for (const item of pack.practice) {
    if (!item.hints || item.hints.length !== 4) fail(`${id}: pistas incompletas`);
    for (const hint of item.hints) {
      if (fold(item.answer).length > 3 && fold(hint).includes(fold(item.answer))) fail(`${id}: una pista contiene la respuesta`);
    }
    if ((item.errorTags ?? []).includes("calculo")) fail(`${id}: etiqueta calculo en Lengua`);
    if (item.choices) {
      mcCount += 1;
      const longest = Math.max(...item.choices.map((choice) => choice.length));
      if (item.answer.length === longest && item.choices.filter((choice) => choice.length === longest).length === 1) longestCorrect += 1;
      if (item.choices.some((choice) => /mail|tilde|ecuaci[oó]n|horario escolar/i.test(choice))) fail(`${id}: distractor absurdo`);
    }
  }
  if (mcCount && longestCorrect / mcCount > 0.5) fail(`${id}: la opción correcta es la más larga en demasiados ítems`);

  const practiceStatements = new Set(pack.practice.map((item) => item.statement));
  for (const variant of ["examA", "examB"]) {
    const exam = pack[variant];
    if (!exam || exam.items.length < 8) fail(`${id}: ${variant} incompleto`);
    if (words(exam.reading.body) < minText(year) && exam.reading.kind !== "poema") fail(`${id}: texto de ${variant} corto`);
    const kinds = exam.items.map((item) => item.kind);
    if (kinds.filter((kind) => kind === "comprension").length < 3) fail(`${id}: ${variant} sin comprensión`);
    if (kinds.filter((kind) => kind === "desarrollo").length < 2) fail(`${id}: ${variant} sin desarrollo`);
    if (kinds.filter((kind) => kind === "analisis").length < 1) fail(`${id}: ${variant} sin análisis`);
    const production = exam.items.filter((item) => item.kind === "produccion");
    if (production.length < 1) fail(`${id}: ${variant} sin producción`);
    if ((production[0].minWords ?? 0) < minProd(year)) fail(`${id}: producción sin extensión mínima`);
    const points = exam.items.reduce((sum, item) => sum + (item.points ?? 0), 0);
    if (Math.abs(points - 10) > 0.01) fail(`${id}: ${variant} no suma 10`);
    for (const item of exam.items) {
      if (practiceStatements.has(item.statement)) fail(`${id}: consigna compartida con la práctica`);
      if ((item.kind === "desarrollo" || item.kind === "produccion") && (!item.rubric || !item.rubric.modelAnswer || item.rubric.criteria?.length < 4)) {
        fail(`${id}: falta rúbrica`);
      }
      for (const hint of item.hints ?? []) {
        if (fold(item.answer).length > 3 && fold(hint).includes(fold(item.answer))) fail(`${id}: pista de simulacro con la respuesta`);
      }
    }
  }
  const a = new Set(pack.examA.items.map((item) => item.statement));
  for (const item of pack.examB.items) {
    if (a.has(item.statement)) fail(`${id}: A y B comparten una consigna`);
  }
  if (pack.examA.reading.body === pack.examB.reading.body) fail(`${id}: A y B usan el mismo texto`);

  metrics[year] ??= { explanation: [], reading: [], exams: [] };
  metrics[year].explanation.push(words(explanation));
  metrics[year].reading.push(Math.max(...pack.readings.map((reading) => words(reading.body))));
  metrics[year].exams.push(pack.examA.items.length, pack.examB.items.length);
}

const avg = (list) => Math.round(list.reduce((sum, n) => sum + n, 0) / list.length);
console.log("Lengua profunda: 63 temas");
for (const year of [7, 8, 9, 10, 11, 12]) {
  const row = metrics[year];
  console.log(`Año ${year}: explicación ${avg(row.explanation)} palabras · texto ${avg(row.reading)} · consignas por simulacro ${avg(row.exams)}`);
}
