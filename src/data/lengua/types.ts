import type { PracticeLevel, Rubric } from "../../lib/pedagogy-types";

export type ModeloItem = {
  level?: PracticeLevel;
  statement: string;
  answer: string;
  accepted?: string[];
  keywords?: string[];
  elements?: { rol: string; valor: string[] }[];
  fields?: { rol: string; valor: string[] }[];
  forbidden?: string[];
  copies?: string[];
  valid?: string[];
  invalid?: { text: string; ratio: number }[];
  partial?: { text: string; ratio: number }[];
  singleAnswer?: boolean;
  explanation: string;
  hints: [string, string, string, string];
  choices?: string[];
  errorTags?: string[];
  errorType?: "conceptual" | "procedimiento" | "justificacion" | "normativa";
  selfCheck?: boolean;
  minWords?: number;
  points?: number;
  kind?: "comprension" | "desarrollo" | "analisis" | "produccion";
  rubric?: Rubric;
};

export type ModeloPack = {
  id: string;
  readings: { id: string; title: string; source: string; kind: "prosa" | "poema"; body: string }[];
  taught: {
    summary: string;
    steps: { title: string; body: string }[];
    examples: { title: string; body: string }[];
  };
  errors: string[];
  practice: ModeloItem[];
  examA: { title: string; reading: ModeloPack["readings"][number]; items: ModeloItem[] };
  examB: { title: string; reading: ModeloPack["readings"][number]; items: ModeloItem[] };
};
