import catalogJson from "@/data/catalog.json";
import approvedJson from "@/data/approved-topics.json";

const approvedIds = new Set(
  (approvedJson.revisado_aprobado ?? []).map((id) => String(id).trim()).filter(Boolean),
);

function isTopicApproved(topicId: string) {
  return approvedIds.has(topicId);
}

export type Jurisdiction = {
  id: string;
  name: string;
  scheme: "6+6" | "7+5";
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
  subject: "MAT" | "ING";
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
};

export type Unit = {
  id: string;
  subject: "MAT" | "ING";
  canonicalYear: number;
  order: number;
  title: string;
};

export type Catalog = {
  subjects: { id: "MAT" | "ING"; name: string; aliases: string[] }[];
  jurisdictions: Jurisdiction[];
  mappings: YearMapping[];
  units: Unit[];
  topics: Topic[];
};

export const catalog = catalogJson as Catalog;

export function getJurisdiction(id: string) {
  return catalog.jurisdictions.find((j) => j.id === id) ?? null;
}

export function yearsFor(jurisdictionId: string) {
  return catalog.mappings
    .filter((m) => m.jurisdiction === jurisdictionId)
    .sort((a, b) => a.canonicalYear - b.canonicalYear);
}

export function topicsFor(subject: string, canonicalYear: number) {
  return catalog.topics
    .filter((t) => t.subject === subject && t.canonicalYear === canonicalYear)
    .sort((a, b) => a.unitId.localeCompare(b.unitId) || a.order - b.order);
}

export function unitsFor(subject: string, canonicalYear: number) {
  return catalog.units
    .filter((u) => u.subject === subject && u.canonicalYear === canonicalYear)
    .sort((a, b) => a.order - b.order);
}

export function getTopic(id: string) {
  return catalog.topics.find((t) => t.id === id) ?? null;
}

export function publicTopic(topic: Topic, jurisdictionId?: string) {
  const highlighted =
    topic.layer !== "NAP_BASE" &&
    (!jurisdictionId || topic.jurisdictions.length === 0 || topic.jurisdictions.includes(jurisdictionId));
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
    cefr: topic.cefr,
    estMinutesMin: topic.estMinutesMin,
    estMinutesMax: topic.estMinutesMax,
    status: topic.status,
    reviewStatus: isTopicApproved(topic.id) ? "revisado_aprobado" : "proximamente",
    saleLabel: isTopicApproved(topic.id) ? "Disponible" : "Próximamente",
    selectable: isTopicApproved(topic.id),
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
