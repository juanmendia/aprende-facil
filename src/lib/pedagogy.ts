import { getTopic, type Topic } from "@/lib/catalog";
import { deepContent } from "@/lib/deep-content";
import { getLenguaContent, getLenguaExam } from "@/lib/lengua";
import { explainSubtopic, workedExample } from "@/lib/lesson-notes";
import { gradeTextAnswer, schoolGrade } from "@/lib/grading-text";
import type { MockExam, MockItem, PracticeItem, PracticeLevel, TopicContent } from "@/lib/pedagogy-types";
import { hashSeed, intBetween, mulberry32, pick } from "@/lib/rng";

function item(
  id: string,
  level: PracticeLevel,
  statement: string,
  answer: string,
  explanation: string,
  hints: [string, string, string, string],
  extra?: Partial<PracticeItem>,
): PracticeItem {
  return {
    id,
    level,
    statement,
    answerType: extra?.answerType ?? "text",
    choices: extra?.choices,
    answer,
    explanation,
    hints,
    errorTags: extra?.errorTags ?? ["procedimiento"],
  };
}

function mathPractice(topic: Topic, variant: number): PracticeItem[] {
  const rand = mulberry32(hashSeed(`${topic.id}:${variant}`));
  const items: PracticeItem[] = [];
  const levels: PracticeLevel[] = ["base", "base", "base", "base", "estandar", "estandar", "estandar", "estandar", "desafio", "desafio", "desafio", "desafio"];
  for (let i = 0; i < 12; i++) {
    const a = intBetween(rand, 2, 9);
    const b = intBetween(rand, 2, 9);
    const c = intBetween(rand, 1, 8);
    const level = levels[i];
    const title = topic.title.toLowerCase();
    if (title.includes("fracc") || title.includes("racional")) {
      const den = b + i + variant;
      const n1 = 1 + ((i + variant) % 4);
      const n2 = 1 + ((i + variant * 2) % 3);
      const sum = n1 * 2 + n2;
      if (topic.id === "MAT-07-U2-T1" && i % 3 === 1) {
        const left = 1 + (i % 3);
        const rightDen = 2 + (i % 4);
        const bigger = left / 4 >= 1 / rightDen;
        items.push(
          item(
            `${topic.id}-p${i}-v${variant}`,
            level,
            `Compará $\\dfrac{${left}}{4}$ y $\\dfrac{1}{${rightDen}}$. Escribí mayor, menor o igual para la primera respecto de la segunda.`,
            bigger ? (left / 4 === 1 / rightDen ? "igual" : "mayor") : "menor",
            `Pasá a un denominador común o a decimal y compará.`,
            [
              "¿Podés pasar las dos fracciones a decimal?",
              "También podés usar un denominador común.",
              "Compará los numeradores cuando el denominador ya es el mismo.",
              "La fracción más grande es la que representa más cantidad.",
            ],
            { answerType: "text", errorTags: ["conceptual"] },
          ),
        );
        continue;
      }
      items.push(
        item(
          `${topic.id}-p${i}-v${variant}`,
          level,
          `Calculá $\\dfrac{${n1}}{${den}}+\\dfrac{${n2}}{${den * 2}}$ y simplificá si se puede.`,
          `${sum}/${den * 2}`,
          `Unificá el denominador en ${den * 2}: $\\dfrac{${n1 * 2}}{${den * 2}}+\\dfrac{${n2}}{${den * 2}}=\\dfrac{${sum}}{${den * 2}}$.`,
          [
            "¿Las fracciones tienen el mismo denominador?",
            `El denominador común puede ser ${den * 2}.`,
            `Reescribí la primera fracción con denominador ${den * 2}.`,
            "Sumá solo los numeradores cuando el denominador ya coincide.",
          ],
          { answerType: "expression", errorTags: ["procedimiento", "calculo"] },
        ),
      );
      continue;
    }
    if (title.includes("divisib") || title.includes("primo") || title.includes("mcm")) {
      const n = 12 + i * 3 + variant;
      const yes = n % 3 === 0;
      items.push(
        item(
          `${topic.id}-p${i}-v${variant}`,
          level,
          `¿${n} es divisible por 3? Respondé sí o no y, si podés, escribí la suma de sus cifras.`,
          yes ? "si" : "no",
          `La suma de las cifras de ${n} ${yes ? "es" : "no es"} múltiplo de 3.`,
          [
            "El criterio del 3 mira la suma de las cifras.",
            `Sumá las cifras de ${n}.`,
            "Fijate si esa suma se puede dividir por 3.",
            "Si la suma es múltiplo de 3, el número también lo es.",
          ],
          { answerType: "text", errorTags: ["conceptual"] },
        ),
      );
      continue;
    }
    if (title.includes("natural") || title.includes("operaciones combinadas")) {
      const ans = a + b * c;
      items.push(
        item(
          `${topic.id}-p${i}-v${variant}`,
          level,
          `Resolvé $${a}+${b}\\times ${c}$ respetando la jerarquía.`,
          String(ans),
          `Primero la multiplicación: ${b}×${c}=${b * c}. Después sumá ${a}: ${ans}.`,
          [
            "¿Qué operación va primero?",
            `Calculá ${b}×${c}.`,
            "Después sumá el otro término.",
            "No sumes antes de multiplicar.",
          ],
          { answerType: "numeric", errorTags: ["procedimiento"] },
        ),
      );
      continue;
    }
    if (topic.title.toLowerCase().includes("ecuacion") || topic.title.toLowerCase().includes("ecuación")) {
      const x = intBetween(rand, 2, 9);
      const k = a * x + b;
      items.push(
        item(
          `${topic.id}-p${i}-v${variant}`,
          level,
          `Resolvé $${a}x+${b}=${k}$.`,
          String(x),
          `Restá ${b}: $${a}x=${k - b}$. Dividí por ${a}: $x=${x}$.`,
          [
            "¿Qué operación deshace la suma?",
            `Restá ${b} en ambos miembros.`,
            `Queda $${a}x=${k - b}$.`,
            `Dividí ambos miembros por ${a}.`,
          ],
          { answerType: "numeric", errorTags: ["procedimiento"] },
        ),
      );
      continue;
    }
    if (topic.title.toLowerCase().includes("lineal") || topic.title.toLowerCase().includes("función")) {
      const y = a * c + b;
      items.push(
        item(
          `${topic.id}-p${i}-v${variant}`,
          level,
          `Si $y=${a}x+${b}$, ¿cuánto vale $y$ cuando $x=${c}$?`,
          String(y),
          `Reemplazá: $y=${a}\\cdot${c}+${b}=${y}$.`,
          [
            "¿Qué significa evaluar una función?",
            `Sustituí $x$ por ${c}.`,
            `Calculá primero ${a}·${c}.`,
            "Sumá la ordenada al origen.",
          ],
          { answerType: "numeric", errorTags: ["calculo"] },
        ),
      );
      continue;
    }
    if (topic.title.toLowerCase().includes("porcentaje") || topic.title.toLowerCase().includes("proporcion")) {
      const pct = pick(rand, [10, 20, 25, 50]);
      const base = pick(rand, [80, 120, 200, 240]);
      const ans = (pct / 100) * base;
      items.push(
        item(
          `${topic.id}-p${i}-v${variant}`,
          level,
          `¿Cuánto es el ${pct}% de ${base}?`,
          String(ans),
          `${pct}% = ${pct}/100, entonces ${base}·${pct}/100 = ${ans}.`,
          [
            "El porcentaje es una parte de 100.",
            `Pasá ${pct}% a fracción o decimal.`,
            `Multiplicá ${base} por ese decimal.`,
            "Revisá si el resultado es menor que la cantidad original.",
          ],
          { answerType: "numeric", errorTags: ["calculo"] },
        ),
      );
      continue;
    }
    const ans = a * (b + i) - c;
    items.push(
      item(
        `${topic.id}-p${i}-v${variant}`,
        level,
        `En “${topic.subtopics[i % topic.subtopics.length]}”, resolvé $${a}\\times ${b + i}-${c}$ y verificá el resultado.`,
        String(ans),
        `Primero ${a}×${b + i}=${a * (b + i)}. Después restá ${c}: ${ans}.`,
        [
          "Leé qué pide el tema y qué datos tenés.",
          `Calculá primero ${a}×${b + i}.`,
          "Después restá el último término.",
          "Reemplazá o rehacé la cuenta para verificar.",
        ],
        { answerType: "numeric", errorTags: ["procedimiento", "calculo"] },
      ),
    );
  }
  return items;
}

function englishPractice(topic: Topic, variant: number): PracticeItem[] {
  const focus = topic.subtopics[variant % topic.subtopics.length] ?? topic.title;
  const title = topic.title.toLowerCase();
  type EnItem = { q: string; a: string; choices: string[]; why: string; hints: [string, string, string, string] };
  let src: EnItem;
  if (title.includes("to be") || title.includes("saludos")) {
    src = {
      q: "Choose the correct sentence.",
      a: "She is my sister.",
      choices: ["She are my sister.", "She is my sister.", "She am my sister.", "She be my sister."],
      why: "She takes is.",
      hints: ["Look at the subject.", "She is third person singular.", "Which form of to be matches she?", "The verb must agree with she."],
    };
  } else if (title.includes("pasado") || title.includes("past simple") || title.includes("irregulares")) {
    src = {
      q: "Complete: I ___ to school yesterday.",
      a: "went",
      choices: ["go", "goes", "went", "going"],
      why: "Yesterday needs past simple. Go is irregular: went.",
      hints: ["Is the action finished?", "Yesterday is a past marker.", "Go is irregular.", "The past of go is not goed."],
    };
  } else if (title.includes("perfect")) {
    src = {
      q: "Complete: Have you ___ been to Mendoza?",
      a: "ever",
      choices: ["ever", "yesterday", "ago", "last"],
      why: "Ever is used with present perfect for experience.",
      hints: ["Look at Have you.", "This is present perfect.", "Which word talks about life experience?", "Yesterday does not go with present perfect."],
    };
  } else if (title.includes("condicional") || title.includes("wish")) {
    src = {
      q: "Choose the second conditional.",
      a: "If I had time, I would help.",
      choices: [
        "If I have time, I will help.",
        "If I had time, I would help.",
        "If I would have time, I help.",
        "If I has time, I would help.",
      ],
      why: "Unreal present: if + past, would + base.",
      hints: ["Is the situation real or imaginary?", "Second conditional uses past in the if-clause.", "Would does not go in the if-clause.", "Check the verb after if."],
    };
  } else if (title.includes("reported") || title.includes("estilo")) {
    src = {
      q: "Report: “Are you ready?”",
      a: "She asked if I was ready.",
      choices: [
        "She asked if I was ready.",
        "She asked if was I ready.",
        "She asked are you ready.",
        "She said if I was ready?",
      ],
      why: "Reported yes/no questions use if and statement order.",
      hints: ["Is this a yes/no question?", "Use if or whether.", "Do not keep question word order.", "Change the pronoun and the tense."],
    };
  } else if (title.includes("gerund") || title.includes("infinit")) {
    src = {
      q: "Complete: I enjoy ___ English.",
      a: "studying",
      choices: ["study", "to study", "studying", "studied"],
      why: "Enjoy is followed by -ing.",
      hints: ["Look at the verb enjoy.", "Some verbs take -ing.", "Enjoy is one of them.", "Do not use to after enjoy."],
    };
  } else {
    src = {
      q: `Choose the sentence that correctly uses: ${focus}.`,
      a: `This sentence practises ${focus}.`,
      choices: [
        `This sentence practises ${focus}.`,
        `This sentence ignore ${focus}.`,
        `This sentence practising ${focus} yesterday will.`,
        `This sentence ${focus} not grammar.`,
      ],
      why: `The correct option keeps a complete sentence about ${focus}.`,
      hints: [
        `Read the topic: ${topic.title}.`,
        `Look for the option that uses ${focus} in a full sentence.`,
        "Discard options with broken verb forms.",
        "The correct sentence is complete and grammatical.",
      ],
    };
  }
  const extras: EnItem[] = [
    src,
    {
      q: `Which option best matches “${topic.subtopics[0]}”?`,
      a: topic.subtopics[0],
      choices: [topic.subtopics[0], "A random past form with no subject", "Only a translation into Spanish", "A list of numbers"],
      why: `The topic asks you to recognise ${topic.subtopics[0]}.`,
      hints: ["Read the four options.", "Discard translations and unrelated lists.", "Look for the language point of this topic.", "The correct option names the same idea as the question."],
    },
    {
      q: `Complete a correct sentence about ${topic.subtopics[Math.min(1, topic.subtopics.length - 1)]}.`,
      a: "She studies every day.",
      choices: ["She studies every day.", "She study every day.", "She studying every day.", "She studied every day tomorrow."],
      why: "A complete sentence needs subject-verb agreement and a coherent time marker.",
      hints: ["Find the subject.", "Check the verb form.", "Look at the time expression.", "Discard sentences with two conflicting times."],
    },
  ];
  const items: PracticeItem[] = [];
  const levels: PracticeLevel[] = ["base", "base", "base", "base", "estandar", "estandar", "estandar", "estandar", "desafio", "desafio", "desafio", "desafio"];
  for (let i = 0; i < 12; i++) {
    const current = extras[i % extras.length];
    items.push(
      item(
        `${topic.id}-p${i}-v${variant}`,
        levels[i],
        `${current.q} (${i + 1})`,
        current.a,
        current.why,
        current.hints,
        { answerType: "mc", choices: current.choices, errorTags: ["conceptual"] },
      ),
    );
  }
  return items;
}

function generatedBase(topic: Topic): TopicContent {
  const sub = topic.subtopics;
  const steps = sub.slice(0, 5).map((s, i) => ({
    title: `Paso ${i + 1}. ${s}`,
    body: explainSubtopic(topic, s),
  }));
  while (steps.length < 3) {
    steps.push({
      title: `Paso ${steps.length + 1}`,
      body: `Releé el título del tema y explicá con tus palabras qué se evalúa en una prueba sobre ${topic.title}.`,
    });
  }

  const practice =
    topic.subject === "MAT" ? mathPractice(topic, 1) : topic.subject === "LEN" ? [] : englishPractice(topic, 1);
  const diagnostic = practice.slice(0, 4).map((p, i) => ({ ...p, id: `${topic.id}-d${i}`, level: "base" as const }));
  const miniCheck = practice.slice(4, 10).map((p, i) => ({ ...p, id: `${topic.id}-m${i}` }));

  return {
    topicId: topic.id,
    diagnostic,
    summary60s: `${topic.title} cubre: ${sub.join("; ")}. En una prueba suelen pedir definición, procedimiento y un problema o situación de uso.`,
    microSteps: steps,
    workedExamples: [workedExample(topic, 0), workedExample(topic, 1)],
    typicalErrors: [
      `Saltear el subtema “${sub[0]}” y pasar directo a la cuenta o a la traducción.`,
      "No leer la consigna completa antes de responder.",
      "Confundir este tema con el anterior de la misma unidad.",
      "No verificar el resultado o la concordancia al terminar.",
    ],
    practice,
    cheatSheet: `${topic.title}. Ideas clave: ${sub.join(" · ")}.`,
    miniCheck,
    studyTogether: `En 2 minutos: pedile que explique “${sub[0]}” con un ejemplo propio de ${topic.title}. Si se traba, volvé juntos al primer paso de la explicación.`,
    preview: `Vista previa de ${topic.id}: ${sub[0]}. El resto del tema se habilita al comprar el acceso.`,
  };
}

export function getTopicContent(topicId: string, variant = 1): TopicContent | null {
  const topic = getTopic(topicId);
  if (!topic) return null;
  if (topic.subject === "LEN") return getLenguaContent(topicId, variant);
  const base = generatedBase(topic);
  const deep = deepContent[topicId];
  const merged: TopicContent = { ...base, ...deep, topicId };
  if (variant !== 1) {
    merged.practice = topic.subject === "MAT" ? mathPractice(topic, variant) : englishPractice(topic, variant);
  }
  return merged;
}

export function getPublicPreview(topicId: string) {
  const content = getTopicContent(topicId);
  if (!content) return null;
  return {
    topicId,
    preview: content.preview,
    summaryHint: content.summary60s.slice(0, 180) + "…",
  };
}

function toMockItems(items: PracticeItem[], prefix: string): MockItem[] {
  const types: MockItem["errorType"][] = ["conceptual", "procedimiento", "calculo", "justificacion"];
  return items.slice(0, 8).map((it, i) => ({
    ...it,
    id: `${prefix}-${i}`,
    errorType: types[i % types.length],
  }));
}

export function getTopicExam(topicId: string, variant: "A" | "B"): MockExam | null {
  const topic = getTopic(topicId);
  if (!topic) return null;
  if (topic.subject === "LEN") {
    const exam = getLenguaExam(topicId, variant);
    return exam;
  }
  const content = getTopicContent(topicId, variant === "A" ? 2 : 3);
  if (!content) return null;
  return {
    id: `${topicId}-SIM-${variant}`,
    topicIds: [topicId],
    variant,
    title: `Simulacro ${variant} · ${topic.title}`,
    suggestedMinutes: 25,
    items: toMockItems(content.practice, `${topicId}-${variant}`),
  };
}

export function getIntegratedExam(topicIds: string[]): MockExam | null {
  if (topicIds.length < 3) return null;
  const items: PracticeItem[] = [];
  for (const id of topicIds.slice(0, 6)) {
    const topic = getTopic(id);
    if (topic?.subject === "LEN") {
      const exam = getLenguaExam(id, "A");
      if (exam) items.push(...exam.items.filter((item) => !item.selfCheck).slice(0, 2));
      continue;
    }
    const content = getTopicContent(id, 4);
    if (content) items.push(...content.practice.slice(0, 2));
  }
  return {
    id: `INT-${topicIds.slice().sort().join("_")}`,
    topicIds,
    variant: "I",
    title: "Simulacro integrador",
    suggestedMinutes: 40,
    items: toMockItems(items, "INT"),
  };
}

export function gradeExam(exam: MockExam, answers: Record<string, string>) {
  let correct = 0;
  let earned = 0;
  let possible = 0;
  const diagnosis = { conceptual: 0, procedimiento: 0, calculo: 0, justificacion: 0, normativa: 0 };
  const detail = exam.items.map((it) => {
    const given = answers[it.id] ?? "";
    const points = it.points ?? 1;
    possible += points;
    if (it.selfCheck) {
      possible -= points;
      const words = wordCount(given);
      return {
        id: it.id,
        ok: false,
        selfCheck: true,
        expected: it.rubric?.modelAnswer ?? it.answer,
        explanation: `Producción para autoevaluación guiada. Escribiste ${words} palabras. La extensión mínima orientativa es ${it.minWords ?? 1}. La nota automática no suma puntos por cantidad de palabras: compará tu texto con la rúbrica y la respuesta modelo.`,
        errorType: it.errorType,
        rubric: it.rubric ?? null,
        words,
      };
    }
    const graded = gradeExamItem(given, it);
    earned += points * graded.ratio;
    if (graded.ok) {
      correct += 1;
    } else if (it.errorType in diagnosis) {
      diagnosis[it.errorType] += 1;
    }
    return {
      id: it.id,
      ok: graded.ok,
      ratio: graded.ratio,
      expected: it.answer,
      explanation: graded.ok
        ? it.explanation
        : graded.ratio > 0
          ? `${it.explanation} Puntaje parcial: ${Math.round(graded.ratio * 100)}%.`
          : it.explanation,
      errorType: it.errorType,
      selfCheck: false,
    };
  });
  const score = possible <= 0 ? 0 : Math.round((earned / possible) * 10);
  return { score, schoolGrade: schoolGrade(score), correct, total: exam.items.length, diagnosis, detail };
}

function gradeExamItem(given: string, item: MockItem) {
  if (item.answerType === "mc" || item.answerType === "numeric" || item.answerType === "expression") {
    const ok = answersMatchItem(given, item);
    return { ok, ratio: ok ? 1 : 0 };
  }
  if (item.elements?.length || item.fields?.length) {
    const graded = gradeTextAnswer(given, item);
    return { ok: graded.ok, ratio: graded.ratio };
  }
  const ok = answersMatchItem(given, item);
  return { ok, ratio: ok ? 1 : 0 };
}

function numericValue(value: string) {
  const text = value.trim().toLowerCase().replace(",", ".").replace(/\s+/g, "");
  if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text);
  const frac = text.match(/^(-?\d+)\/(-?\d+)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  return null;
}

export function answersMatch(given: string, expected: string) {
  return answersMatchItem(given, { answer: expected, answerType: "text" });
}

export function answersMatchItem(
  given: string,
  item: {
    answer: string;
    answerType?: string;
    accepted?: string[];
    keywords?: string[];
    flexible?: boolean;
    elements?: { rol: string; valor: string[] }[];
    fields?: { rol: string; valor: string[] }[];
    forbidden?: string[];
    copies?: string[];
    valid?: string[];
  },
) {
  if (item.answerType === "mc" || item.answerType === "numeric" || item.answerType === "expression") {
    const a = normalizeAnswer(given);
    const b = normalizeAnswer(item.answer);
    if (a === b) return true;
    const na = numericValue(given);
    const nb = numericValue(item.answer);
    return na != null && nb != null && Math.abs(na - nb) < 1e-9;
  }
  if (item.elements?.length || item.fields?.length) {
    return gradeTextAnswer(given, item).ok;
  }
  if (item.answerType === "text" || item.flexible) {
    const folded = foldAnswer(given);
    const options = [item.answer, ...(item.accepted ?? [])].map(foldAnswer);
    return options.includes(folded);
  }
  const folded = foldAnswer(given);
  const options = [item.answer, ...(item.accepted ?? [])].map(foldAnswer);
  if (options.includes(folded)) return true;
  const na = numericValue(given);
  const nb = numericValue(item.answer);
  return na != null && nb != null && Math.abs(na - nb) < 1e-9;
}

export function foldAnswer(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function wordCount(value: string) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

export function normalizeAnswer(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ").replace(",", ".");
}

export async function maybeAiHint(prompt: string) {
  const key = process.env.AI_API_KEY?.trim();
  const url = process.env.AI_API_URL?.trim();
  if (!key || !url) return null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({ prompt, max_tokens: 180 }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { text?: string; hint?: string };
    return data.hint || data.text || null;
  } catch {
    return null;
  }
}
