import type { LessonBlock } from "@/lib/pedagogy-types";
import { mc, tx, type Hint4, type ItemDraft } from "@/lib/lengua/helpers";
import type { LenguaPack } from "@/lib/lengua/year-07";

export type CompactTopic = {
  summary60s: string;
  steps: [string, string, string, string];
  bodies: [string, string, string, string];
  examples: [string, string];
  errors: [string, string, string, string];
  cheatSheet: string;
  studyTogether: string;
  preview: string;
  mcq: Array<{
    level: ItemDraft["level"];
    q: string;
    choices: [string, string, string, string];
    a: string;
    why: string;
  }>;
  open: Array<{
    level: ItemDraft["level"];
    q: string;
    a: string;
    why: string;
  }>;
};

function hintsFor(topic: string, question: string): Hint4 {
  return [
    `¿Qué te pide exactamente esta consigna de ${topic}? Separá el dato de lo que tenés que decidir.`,
    `Buscá en el texto o en la definición una pista concreta para: ${question.slice(0, 90)}. No respondas todavía.`,
    `Probá un caso parecido, distinto de esta consigna, y fijate qué regla se aplica.`,
    `Revisá si tu respuesta se sostiene con esa regla. Si dudás entre dos opciones, volvé a la pista del texto, sin copiar un cierre ya hecho.`,
  ];
}

export function compactPack(topicTitle: string, spec: CompactTopic): LenguaPack {
  const microSteps: LessonBlock[] = spec.steps.map((title, i) => ({ title, body: spec.bodies[i] }));
  const items: ItemDraft[] = [
    ...spec.mcq.map((item) =>
      mc(item.level, item.q, item.choices, item.a, item.why, hintsFor(topicTitle, item.q)),
    ),
    ...spec.open.map((item) => tx(item.level, item.q, item.a, item.why, hintsFor(topicTitle, item.q))),
  ];
  return {
    summary60s: spec.summary60s,
    microSteps,
    workedExamples: [
      { title: "Ejemplo tipo prueba", body: spec.examples[0] },
      { title: "Segundo ejemplo", body: spec.examples[1] },
    ],
    typicalErrors: spec.errors,
    cheatSheet: spec.cheatSheet,
    studyTogether: spec.studyTogether,
    preview: spec.preview,
    items,
  };
}
