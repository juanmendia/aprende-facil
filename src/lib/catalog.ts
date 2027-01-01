import catalogJson from "@/data/catalog.json";
import { DEFAULT_JURISDICTION, JURISDICTIONS } from "@/lib/jurisdictions";
import temario from "@/data/temario-secundaria.json";
import { isTopicPurchasable } from "@/lib/approved-topics";

export type SubjectId = string;

export type Jurisdiction = {
  id: string;
  name: string;
  scheme: "6+6" | "7+5";
  active?: boolean;
};

export type YearMapping = {
  jurisdiction: string;
  scheme: "6+6" | "7+5";
  canonicalYear: number;
  localLevel: string;
  localYear: number;
  label: string;
};

export type Topic = {
  id: string;
  unitId: string;
  subject: SubjectId;
  canonicalYear: number;
  order: number;
  title: string;
  aliases: string[];
  subtopics: string[];
  prerequisites: string[];
  crossLinks: string[];
  layer: "NAP_BASE" | "DELTA" | "PROFUNDIZACION";
  layerLabel: string;
  jurisdictions: string[];
  cefr: string | null;
  estMinutesMin: number;
  estMinutesMax: number;
  status: "publicado_completo" | "draft" | "audit";
  version: number;
  orientation?: string;
  scope?: string;
  schoolNote?: string | null;
  vendibleSinValidar?: boolean;
};

export type Unit = {
  id: string;
  subject: SubjectId;
  canonicalYear: number;
  order: number;
  title: string;
  orientation?: string;
};

type SyllabusTopic = {
  provincia: string;
  anio_catalogo: number;
  orientacion: string;
  materia: string;
  materia_id: string;
  unidad: string;
  id: string;
  titulo: string;
  subtemas: string[];
  alcance: string;
  vendible_sin_validar: boolean;
};

const syllabus = temario.temas as SyllabusTopic[];

function unitIdOf(topicId: string) {
  return topicId.replace(/-T\d+$/, "");
}

function topicOrder(topicId: string) {
  const match = topicId.match(/-T(\d+)$/);
  return match ? Number(match[1]) : 0;
}

function unitOrder(unitId: string) {
  const match = unitId.match(/-U(\d+)$/);
  return match ? Number(match[1]) : 0;
}

function layerOf(scope: string): Topic["layer"] {
  if (scope === "nap") return "NAP_BASE";
  if (scope === "practica_escolar") return "PROFUNDIZACION";
  return "DELTA";
}

const unitsById = new Map<string, Unit>();
const topics: Topic[] = syllabus.map((row) => {
  const unitId = unitIdOf(row.id);
  if (!unitsById.has(unitId)) {
    unitsById.set(unitId, {
      id: unitId,
      subject: row.materia_id,
      canonicalYear: row.anio_catalogo,
      order: unitOrder(unitId),
      title: row.unidad,
      orientation: row.orientacion,
    });
  }
  return {
    id: row.id,
    unitId,
    subject: row.materia_id,
    canonicalYear: row.anio_catalogo,
    order: topicOrder(row.id),
    title: row.titulo,
    aliases: [],
    subtopics: row.subtemas,
    prerequisites: [],
    crossLinks: [],
    layer: layerOf(row.alcance),
    layerLabel: row.alcance === "practica_escolar" ? "Suele darse en algunos colegios" : "",
    jurisdictions: [row.provincia],
    cefr: null,
    estMinutesMin: 20,
    estMinutesMax: 40,
    status: "draft",
    version: 1,
    orientation: row.orientacion,
    scope: row.alcance,
    schoolNote: row.alcance === "practica_escolar" ? "Suele darse en algunos colegios" : null,
    vendibleSinValidar: row.vendible_sin_validar !== false,
  };
});

const subjects = [...new Map(syllabus.map((row) => [row.materia_id, { id: row.materia_id, name: row.materia, aliases: [row.materia] }])).values()]
  .sort((a, b) => a.name.localeCompare(b.name, "es"));

const base = catalogJson as {
  mappings: YearMapping[];
};

export const ACTIVE_PROVINCE = DEFAULT_JURISDICTION;

export const catalog = {
  subjects,
  jurisdictions: JURISDICTIONS.map((jurisdiction) => ({
    ...jurisdiction,
    active: jurisdiction.id === ACTIVE_PROVINCE,
  })),
  mappings: base.mappings,
  units: [...unitsById.values()],
  topics,
  orientations: temario.metadata.orientaciones_oficiales_la_pampa as string[],
};

export function getJurisdiction(id: string) {
  return catalog.jurisdictions.find((j) => j.id === id) ?? null;
}

export function yearLabel(canonicalYear: number) {
  const labels: Record<number, string> = {
    7: "1.º año",
    8: "2.º año",
    9: "3.º año",
    10: "4.º año",
    11: "5.º año",
    12: "6.º año",
  };
  return labels[canonicalYear] ?? `${canonicalYear}`;
}

export function yearsFor(jurisdictionId: string) {
  return catalog.mappings
    .filter((m) => m.jurisdiction === jurisdictionId)
    .sort((a, b) => a.canonicalYear - b.canonicalYear)
    .map((mapping) => ({ ...mapping, label: yearLabel(mapping.canonicalYear) }));
}

export function topicVisibleFor(topic: Topic, orientation?: string) {
  if (topic.orientation === "comun") return true;
  if (!orientation || orientation === "comun") return false;
  return topic.orientation === orientation;
}

export function topicsFor(subject: string, canonicalYear: number, orientation?: string) {
  return catalog.topics
    .filter((t) => t.subject === subject && t.canonicalYear === canonicalYear && (orientation ? topicVisibleFor(t, orientation) : true))
    .sort((a, b) => a.unitId.localeCompare(b.unitId) || a.order - b.order);
}

export function unitsFor(subject: string, canonicalYear: number, orientation?: string) {
  const visible = new Set(topicsFor(subject, canonicalYear, orientation).map((topic) => topic.unitId));
  return catalog.units
    .filter((u) => u.subject === subject && u.canonicalYear === canonicalYear && visible.has(u.id))
    .sort((a, b) => a.order - b.order);
}

export function subjectsFor(canonicalYear: number, orientation?: string) {
  const chosen = orientation ?? "comun";
  const ids = new Set(
    catalog.topics
      .filter((topic) => topic.canonicalYear === canonicalYear && (chosen === "todas" || topicVisibleFor(topic, chosen)))
      .map((topic) => topic.subject),
  );
  return catalog.subjects
    .filter((subject) => ids.has(subject.id))
    .map((subject) => {
      const available = catalog.topics.some((topic) =>
        topic.subject === subject.id &&
        topic.canonicalYear === canonicalYear &&
        (chosen === "todas" || topicVisibleFor(topic, chosen)) &&
        isTopicPurchasable(topic.id),
      );
      return { ...subject, saleLabel: available ? "Disponible" : "Próximamente" };
    });
}

export function getTopic(id: string) {
  return catalog.topics.find((t) => t.id === id) ?? null;
}

export function publicTopic(topic: Topic, jurisdictionId?: string) {
  const highlighted = Boolean(topic.schoolNote) && (!jurisdictionId || topic.jurisdictions.includes(jurisdictionId));
  return {
    id: topic.id,
    unitId: topic.unitId,
    title: topic.title,
    aliases: topic.aliases,
    subtopics: topic.subtopics,
    prerequisites: topic.prerequisites,
    crossLinks: topic.crossLinks,
    layer: topic.layer,
    layerLabel: topic.layerLabel,
    highlighted,
    schoolNote: topic.schoolNote,
    cefr: topic.cefr,
    estMinutesMin: topic.estMinutesMin,
    estMinutesMax: topic.estMinutesMax,
    reviewStatus: isTopicPurchasable(topic.id) ? "revisado_aprobado" : "proximamente",
    saleLabel: isTopicPurchasable(topic.id) ? "Disponible" : "Próximamente",
    selectable: isTopicPurchasable(topic.id),
    includes: [
      "Diagnóstico",
      "Explicación",
      "Práctica",
      "Tarjeta resumen",
      "Mini-chequeo",
      "2 simulacros del tema",
    ],
  };
}
