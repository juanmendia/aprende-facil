import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const src = process.argv[2] || "/home/ubuntu/.cursor/projects/agent/uploads/etapa0-piloto-matematica-ingles_5824.md";
const md = await readFile(src, "utf8");

const jurisdictions = [
  { id: "CABA", name: "Ciudad Autónoma de Buenos Aires", scheme: "7+5" },
  { id: "BA", name: "Buenos Aires", scheme: "6+6" },
  { id: "CAT", name: "Catamarca", scheme: "6+6" },
  { id: "CHA", name: "Chaco", scheme: "7+5" },
  { id: "CHU", name: "Chubut", scheme: "6+6" },
  { id: "CBA", name: "Córdoba", scheme: "6+6" },
  { id: "COR", name: "Corrientes", scheme: "6+6" },
  { id: "ER", name: "Entre Ríos", scheme: "6+6" },
  { id: "FOR", name: "Formosa", scheme: "6+6" },
  { id: "JUJ", name: "Jujuy", scheme: "7+5" },
  { id: "LPA", name: "La Pampa", scheme: "6+6" },
  { id: "LRI", name: "La Rioja", scheme: "7+5" },
  { id: "MZA", name: "Mendoza", scheme: "7+5" },
  { id: "MIS", name: "Misiones", scheme: "7+5" },
  { id: "NEU", name: "Neuquén", scheme: "7+5" },
  { id: "RNE", name: "Río Negro", scheme: "7+5" },
  { id: "SAL", name: "Salta", scheme: "7+5" },
  { id: "SJU", name: "San Juan", scheme: "6+6" },
  { id: "SLU", name: "San Luis", scheme: "6+6" },
  { id: "SCR", name: "Santa Cruz", scheme: "7+5" },
  { id: "SFE", name: "Santa Fe", scheme: "7+5" },
  { id: "SDE", name: "Santiago del Estero", scheme: "7+5" },
  { id: "TDF", name: "Tierra del Fuego", scheme: "6+6" },
  { id: "TUC", name: "Tucumán", scheme: "6+6" },
];

function localYear(scheme, canonical) {
  if (scheme === "6+6") {
    return {
      canonical,
      localLevel: "secundaria",
      localYear: canonical - 6,
      label: `${canonical - 6}.º año de Secundaria`,
    };
  }
  if (canonical === 7) {
    return {
      canonical,
      localLevel: "primaria",
      localYear: 7,
      label: "7.º grado de Primaria",
    };
  }
  return {
    canonical,
    localLevel: "secundaria",
    localYear: canonical - 7,
    label: `${canonical - 7}.º año de Secundaria`,
  };
}

function splitSubs(text) {
  return text
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

function layerOf(raw) {
  const t = raw.toLowerCase();
  if (t.includes("profund")) return "PROFUNDIZACION";
  if (t.includes("delta")) return "DELTA";
  return "NAP_BASE";
}

function jurisdictionsOf(raw) {
  const t = raw.toLowerCase();
  const hits = [];
  if (t.includes("córdoba") || t.includes("cordoba")) hits.push("CBA");
  if (t.includes("pba") || t.includes("buenos aires")) hits.push("BA");
  if (t.includes("caba")) hits.push("CABA");
  if (t.includes("santa fe")) hits.push("SFE");
  return hits;
}

const topics = [];
const units = [];
let subject = null;
let year = null;
let unit = null;
let unitOrder = 0;
let topicOrder = 0;

for (const line of md.split("\n")) {
  if (line.startsWith("## 1. Árbol de Matemática")) subject = "MAT";
  if (line.startsWith("## 2. Árbol de Inglés")) subject = "ING";
  if (line.startsWith("## 3.")) subject = null;

  const yearMatch = line.match(/^### Año Canónico (\d+)/);
  if (yearMatch && subject) {
    year = Number(yearMatch[1]);
    unitOrder = 0;
  }

  const unitMatch = line.match(/^\*\*Unidad (\d+)\. (.+)\*\*$/);
  if (unitMatch && subject && year) {
    unitOrder += 1;
    topicOrder = 0;
    unit = {
      id: `${subject}-${String(year).padStart(2, "0")}-U${unitMatch[1]}`,
      subject,
      canonicalYear: year,
      order: unitOrder,
      title: unitMatch[2].trim(),
    };
    units.push(unit);
  }

  if (!line.startsWith("| `")) continue;
  const cells = line
    .split("|")
    .slice(1, -1)
    .map((c) => c.trim());
  if (cells.length < 4) continue;
  const id = cells[0].replace(/`/g, "");
  if (!/^(MAT|ING)-/.test(id)) continue;
  topicOrder += 1;
  const title = cells[1];
  const subtopics = splitSubs(cells[2]);
  const isIng = id.startsWith("ING-");
  const cefr = isIng ? cells[3] : null;
  const layerRaw = isIng ? cells[4] : cells[3];
  const aliases = title
    .split(/[:(),]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3)
    .slice(0, 4);

  topics.push({
    id,
    unitId: unit.id,
    subject: id.startsWith("MAT-") ? "MAT" : "ING",
    canonicalYear: year,
    order: topicOrder,
    title,
    aliases,
    subtopics,
    prerequisites: [],
    crossLinks: [],
    layer: layerOf(layerRaw || "NAP Base"),
    layerLabel: layerRaw || "NAP Base",
    jurisdictions: jurisdictionsOf(layerRaw || ""),
    cefr,
    estMinutesMin: 45,
    estMinutesMax: 90,
    status: "publicado_completo",
    version: 1,
  });
}

// Prerequisites: previous topic in the same unit, plus last topic of previous unit in the same year/subject.
for (const topic of topics) {
  const sameUnit = topics.filter((t) => t.unitId === topic.unitId);
  const idx = sameUnit.findIndex((t) => t.id === topic.id);
  if (idx > 0) topic.prerequisites.push(sameUnit[idx - 1].id);
  else {
    const prev = topics.filter(
      (t) => t.subject === topic.subject && t.canonicalYear === topic.canonicalYear && t.unitId !== topic.unitId && t.order && units.find((u) => u.id === t.unitId)?.order === (units.find((u) => u.id === topic.unitId)?.order ?? 0) - 1,
    );
    if (prev.length) topic.prerequisites.push(prev[prev.length - 1].id);
  }
}

const cross = [
  ["MAT-08-U2-T2", "MAT-09-U2-T2"],
  ["MAT-09-U2-T2", "MAT-08-U2-T2"],
  ["MAT-10-U3-T4", "MAT-12-U1-T2"],
  ["MAT-12-U1-T2", "MAT-10-U3-T4"],
  ["MAT-09-U3-T2", "MAT-10-U4-T1"],
  ["MAT-10-U4-T1", "MAT-11-U3-T1"],
  ["MAT-11-U3-T1", "MAT-12-U2-T2"],
];
for (const [a, b] of cross) {
  const t = topics.find((x) => x.id === a);
  if (t && !t.crossLinks.includes(b)) t.crossLinks.push(b);
}

const mappings = [];
for (const j of jurisdictions) {
  for (let y = 7; y <= 12; y++) {
    mappings.push({
      jurisdiction: j.id,
      scheme: j.scheme,
      canonicalYear: y,
      ...localYear(j.scheme, y),
    });
  }
}

const catalog = {
  generatedFrom: "etapa0-piloto-matematica-ingles.md",
  subjects: [
    { id: "MAT", name: "Matemática", aliases: ["Matemática", "Mate"] },
    { id: "ING", name: "Inglés", aliases: ["Inglés", "English"] },
  ],
  jurisdictions,
  mappings,
  units,
  topics,
};

if (topics.length !== 115) {
  console.error("Expected 115 topics, got", topics.length);
  process.exit(1);
}
const mat = topics.filter((t) => t.subject === "MAT").length;
const ing = topics.filter((t) => t.subject === "ING").length;
if (mat !== 67 || ing !== 48) {
  console.error("Count mismatch", { mat, ing });
  process.exit(1);
}

const outDir = path.join(process.cwd(), "src/data");
await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, "catalog.json"), JSON.stringify(catalog, null, 2));
console.log(`catalog: ${topics.length} topics, ${units.length} units, ${jurisdictions.length} jurisdictions`);
