import catalogJson from "@/data/catalog.json";
import { lenguaTopics, lenguaUnits } from "@/data/lengua-tree";
import { isTopicPurchasable } from "@/lib/approved-topics";

export type SubjectId = "MAT" | "ING" | "LEN";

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
};

export type Unit = {
  id: string;
  subject: SubjectId;
  canonicalYear: number;
  order: number;
  title: string;
};

export type Catalog = {
  subjects: { id: SubjectId; name: string; aliases: string[] }[];
  jurisdictions: Jurisdiction[];
  mappings: YearMapping[];
  units: Unit[];
  topics: Topic[];
};

const baseCatalog = catalogJson as Omit<Catalog, "subjects" | "units" | "topics"> & {
  subjects: Catalog["subjects"];
  units: Unit[];
  topics: Topic[];
};

export const catalog: Catalog = {
  ...baseCatalog,
  subjects: [
    ...baseCatalog.subjects,
    {
      id: "LEN",
      name: "Lengua y Literatura",
      aliases: ["Lengua y Literatura", "Lengua", "Literatura", "Prácticas del Lenguaje"],
    },
  ],
  units: [...baseCatalog.units, ...lenguaUnits],
  topics: [...baseCatalog.topics, ...lenguaTopics],
};

export function getJurisdiction(id: string) {
  return catalog.jurisdictions.find((j) => j.id === id) ?? null;
}

export function yearLabel(canonicalYear: number) {
  const labels: Record<number, string> = {
    7: "1.º año (7.º grado)",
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
