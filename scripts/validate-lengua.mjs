import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

function fail(message) {
  console.error(message);
  process.exit(1);
}

const tree = await readFile(path.join(process.cwd(), "src/data/lengua-tree.ts"), "utf8");
const topicIds = [...tree.matchAll(/id: "(LEN-\d{2}-U\d+-T\d+)"/g)].map((match) => match[1]);
if (topicIds.length === 0) fail("No hay temas de Lengua en el árbol.");

const yearDir = path.join(process.cwd(), "src/lib/lengua");
const files = (await readdir(yearDir)).filter((name) => /^year-\d+\.ts$/.test(name));
const packSource = (await Promise.all(files.map((name) => readFile(path.join(yearDir, name), "utf8")))).join("\n");
const packIds = [...packSource.matchAll(/"(LEN-\d{2}-U\d+-T\d+)":/g)].map((match) => match[1]);

const byYear = new Map();
for (const id of topicIds) {
  const year = Number(id.slice(4, 6));
  byYear.set(year, (byYear.get(year) ?? 0) + 1);
  if (!packIds.includes(id)) fail(`Falta contenido para ${id}`);
  if (!tree.includes(`status: "publicado_completo"`)) fail("El árbol no marca publicado_completo");
}

for (const id of packIds) {
  if (!topicIds.includes(id)) fail(`Hay contenido sin tema en el árbol: ${id}`);
}

for (let year = 7; year <= 12; year++) {
  const count = byYear.get(year) ?? 0;
  if (count < 8 || count > 13) fail(`Año ${year} tiene ${count} temas; se esperaban 8 a 13`);
}

if (packIds.length !== topicIds.length) {
  fail(`Hay ${packIds.length} contenidos y ${topicIds.length} temas`);
}

const itemBlocks = packSource.split(/"LEN-\d{2}-U\d+-T\d+":/).slice(1);
if (itemBlocks.length !== topicIds.length) fail("No se pudieron separar los bloques de contenido.");

for (const [index, block] of itemBlocks.entries()) {
  const id = packIds[index];
  const hasSummary = /summary60s:/.test(block);
  const hasSteps = /microSteps:|steps:/.test(block);
  const hasExamples = /workedExamples:|examples:/.test(block);
  const hasErrors = /typicalErrors:|errors:/.test(block);
  const hasCheat = /cheatSheet:/.test(block);
  const hasItems = /items:|mcq:/.test(block);
  if (!hasSummary || !hasSteps || !hasExamples || !hasErrors || !hasCheat || !hasItems) {
    fail(`Contenido incompleto en ${id}`);
  }
}

console.log("Lengua completa:");
for (let year = 7; year <= 12; year++) {
  console.log(`  Año ${year}: ${byYear.get(year)} temas`);
}
console.log(`  Total: ${topicIds.length} temas`);
