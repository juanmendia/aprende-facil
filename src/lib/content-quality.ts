import type { AnswerStep, HandwrittenTopic, PracticeItem } from "./pedagogy-types";
import { matchItem, matchStep } from "./answers";
import { canonicalUnit } from "./grading-numeric";

function folded(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function cleanStatement(text: string) {
  return text
    .replace(/Consigna\s+\d+\s*\([^)]*\)\.?\s*/gi, "")
    .replace(/Paso\s+\d+\.\s*/gi, "");
}

function numbersOf(text: string): string[] {
  const cleaned = cleanStatement(text).replace(/\\d?frac/g, " ").replace(/\{,\}/g, ",");
  return [...new Set([...cleaned.matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => String(Number(m[0].replace(",", ".")))))];
}

function normalizedMath(text: string) {
  return text.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2").replace(/\\cdot|\\times|\*/g, "·").replace(/[\s$]/g, "");
}

function escapeRe(text: string) {
  return text.replace(/[.*+?^$\{\}()|[\]\\]/g, "\\$&");
}

const COMMON = new Set(["para", "como", "cada", "cual", "cuales", "cuant", "escri", "entre", "desde", "hasta", "sobre", "estos", "estas", "este", "esta", "tiene", "tienen", "pued", "puede", "numero", "numer", "frac", "fracc", "consig", "punto", "puntos", "desarrollo", "desarr", "debes", "tambien", "misma", "mismo", "todos", "todo", "otra", "otro"]);
function stems(text: string): Set<string> {
  const words = folded(cleanStatement(text).replace(/\$[^$]*\$/g, " ")).match(/[a-zñ]+/g) ?? [];
  return new Set(words.filter((w) => w.length >= 4).map((w) => w.slice(0, 5)).filter((w) => !COMMON.has(w)));
}

function compactOccurrence(text: string, data: string[]): boolean {
  const normalized = text.replace(/\\d?frac/g, " ");
  const occurrences = [...normalized.matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => ({
    value: String(Number(m[0].replace(",", "."))),
    index: m.index ?? 0,
  }));
  for (let i = 0; i < occurrences.length; i++) {
    const seen = new Set<string>();
    for (let j = i; j < occurrences.length; j++) {
      if (occurrences[j].index - occurrences[i].index > 120) break;
      if (data.includes(occurrences[j].value)) seen.add(occurrences[j].value);
      if (seen.size === data.length) return true;
    }
  }
  return false;
}

function fractionsOf(text: string): string[] {
  const normalized = text.replace(/\\d?frac\{(\d+)\}\{([^{}]*)\}/g, "$1/$2");
  return [...normalized.matchAll(/(\d+)\s*\/\s*(\d+)/g)].map((m) => m[1] + "/" + m[2]);
}

function plain(text: string) {
  return folded(cleanStatement(text).replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2"))
    .replace(/[^a-z0-9/]+/g, " ")
    .trim();
}

function mathTokens(text: string): string {
  return normalizedMath(text).replace(/\\left|\\right|\{,\}/g, (m) => m === "{,}" ? "," : "");
}

function containsMath(haystack: string, needle: string): boolean {
  if (!needle) return false;
  const end = /[0-9]$/.test(needle) ? "($|[^0-9/]|[.,](?![0-9]))" : "";
  return new RegExp("(^|[^0-9.,/])" + escapeRe(needle) + end).test(haystack);
}

export function repeatedExerciseExamples(topic: HandwrittenTopic): string[] {
  const c = topic.content;
  const sections: { name: string; text: string }[] = [
    { name: "resumen", text: c.summary60s },
    ...c.microSteps.map((step, i) => ({ name: "micro-paso " + (i + 1), text: step.body })),
    ...c.workedExamples.map((step, i) => ({ name: "ejemplo resuelto " + (i + 1), text: step.title + ". " + step.body })),
    ...c.typicalErrors.map((step, i) => ({ name: "error típico " + (i + 1), text: step })),
    { name: "machete", text: c.cheatSheet },
    { name: "vista previa", text: c.preview },
  ];
  const items = [...c.diagnostic, ...c.practice, ...c.miniCheck, ...topic.exams.A.items, ...topic.exams.B.items];
  const out: string[] = [];
  for (const item of items) {
    const statementText = cleanStatement(item.statement);
    const data = numbersOf(statementText);
    const statement = plain(statementText);
    const fracs = [...new Set(fractionsOf(statementText))];
    const context = stems(statementText);
    const arithmetic = [...statementText.matchAll(/\$([^$]+)\$/g)]
      .map((m) => m[1])
      .filter((m) => /\d\s*(?:[+\-:]|\\cdot|\\times)\s*\d/.test(m))
      .map(mathTokens);

    for (const section of sections) {
      const sentences = section.text.split(/(?<=[.!?;])\s+(?=[A-ZÁÉÍÓÚ¿¡«(])/u);
      const windows = sentences.map((sentence, i) =>
        section.name.startsWith("ejemplo resuelto") || section.name === "vista previa"
          ? sentence + " " + (sentences[i + 1] ?? "")
          : sentence,
      );
      let match = statement.length >= 15 && plain(section.text).includes(statement);
      const sectionMath = mathTokens(section.text);
      if (arithmetic.length && arithmetic.every((e) => containsMath(sectionMath, e))) match = true;

      for (const w of windows) {
        if (match) break;
        const ns = new Set(numbersOf(w));
        const wf = fractionsOf(w);
        const wm = mathTokens(w);
        const generic = new Set(["parte","igual","recta","numer","divis","divid","unida","marca","canti","total","disti","dista","impr","improp","puede","poden","mayor","menor","corre","repre","obten","todos","forma"]);
        const overlap = [...stems(w)].filter((word) => context.has(word) && !generic.has(word)).length;
        const topicOverlap = [...stems(w)].filter((word) => context.has(word)).length;
        const answer = mathTokens(item.answer);
        const allData = data.length > 0 && data.every((d) => ns.has(d));
        const answerDerived = containsMath(wm, "=" + answer);

        if (item.answerType === "mc") {
          // Una opción resuelta directamente en la explicación también anticipa el ejercicio.
          if (/^\d+$/.test(item.answer)) {
            const n = item.answer;
            const digitSum = [...n].join("+");
            if (topicOverlap >= 1 && Number(n) >= 100 && (containsMath(wm, digitSum + "=") || containsMath(wm, n + "="))) {
              match = true;
              break;
            }
            if (/primo|compuesto/i.test(statementText)) {
              const lists = w.match(/(?:primeros\s+primos|primos\s+son|compuestos[^.]{0,30}?como)[^.]*\.?/gi) ?? [];
              if (lists.some((list) => numbersOf(list).includes(n))) {
                match = true;
                break;
              }
            }
          }
        }

        if (fracs.length) {
          if (!fracs.every((f) => wf.includes(f))) continue;
          const benchmark = item.answerType === "mc" && fracs.length === 1 && /mayor que|menor que/i.test(statementText);
          if (benchmark) {
            match = answerDerived && overlap >= 1;
            continue;
          }
          const remaining = numbersOf(statementText.replace(/\$[^$]*\\d?frac\{[^{}]*\}\{[^{}]*\}[^$]*\$/g, (m) =>
            fracs.length && !/\\d?frac\{\?\}|\\d?frac\{[^{}]*\}\{\?\}/.test(m) ? " " : m,
          )).filter((d) => !fracs.some((f) => f.split("/").includes(d)));
          if (remaining.length && !remaining.every((d) => ns.has(d))) continue;
          if (fracs.length >= 2 || remaining.length > 0) {
            match = compactOccurrence(w, data);
          } else {
            // Una sola fracción: la explicación la repite y la transforma o conserva el mismo contexto.
            const f = fracs[0];
            match = containsMath(wm, f + "=") || containsMath(wm, "=" + f) ||
              (containsMath(wm, answer) && answer !== f && (topicOverlap >= 1 || section.name === "vista previa")) ||
              (overlap >= 2 && /simplific|amplific|decimal|porcentaje/i.test(statementText));
          }
          continue;
        }

        if (!allData) continue;
        if (data.length >= 2) {
          if (!compactOccurrence(w, data)) continue;
          if (/diagrama de árbol/i.test(statementText) && !/árbol|arbol|combin|ramas|multiplic|consecutiv|opciones|entradas|menú/i.test(w)) continue;
          const [x, y] = data;
          const transformed =
            data.length === 2 &&
            [x + "/" + y, x + ":" + y, x + "·" + y, y + "·" + x, x + "+" + y, x + "-" + y].some((e) => {
              const escaped = escapeRe(e);
              return new RegExp("(^|[^0-9.,/·+\\-])" + escaped + "=").test(wm);
            });
          const product = data.join("·");
          const computed = data.length > 2 && (
            containsMath(wm, product) ||
            [...data].sort().join(",") === [...new Set(data)].sort().join(",") &&
            [...wm.matchAll(/(\d+(?:·\d+)+)=/g)].some((m) =>
              [...new Set(m[1].split("·"))].sort().join(",") === [...data].sort().join(",") &&
              m[1].split("·").length === data.length,
            )
          );
          const repeatedMeasurement = overlap >= 2 && (transformed || computed || answerDerived || data.every((d) => Number(d) >= 10));
          const sameKind = overlap >= 1 || (topicOverlap >= 1 && !/diagrama de árbol/i.test(statementText));
          if (repeatedMeasurement || ((transformed || computed) && sameKind)) match = true;
          else if ((transformed || computed) && data.some((d) => Number(d) >= 10)) match = true;
        } else {
          const d = data[0];
          if (Number(d) < 10 && !d.includes(".")) continue;
          const operated = containsMath(wm, d + "=") ||
            new RegExp("(^|[^0-9.,])" + escapeRe(d) + "[·:+\\-]\\d").test(wm) ||
            (d.includes(".") && containsMath(wm, d));
          if (operated && (topicOverlap >= 1 || (answerDerived && /divis|divisor|factor|primo|decimal/i.test(statementText)))) match = true;
        }
      }
      if (match) {
        out.push(c.topicId + ": " + section.name + " repite o resuelve el ejercicio " + item.id + ".");
        break;
      }
    }
  }
  return out;
}

export function finalHintLacksMath(hint: string): boolean {
  const text = folded(hint).replace(/\$[^$]*\$/g, (m) => /[+\-=]|\\cdot|\\frac|\\dfrac|\d\s*[:*/]\s*\d/.test(m) ? " operacion " : " ");
  const action = /\b(?:sum(?:a|ale|ar|ando|as|en)|rest(?:a|ale|ar|ando|as)|multiplic\w*|divid\w*|division\w*|simplific\w*|amplific\w*|factoriz\w*|descompon\w*|descomp\w*|compar\w*|calcul\w*|reconstru\w*|sustitu\w*|reemplaz\w*|duplic\w*|duplica|cont(?:a|ar|ando)|cuent[aá]\w*|agrup\w*|arm(?:a|ar|ando)|repart\w*|hall\w*|busc\w*|producto\w*|cociente\w*|diferencia\w*|operacion|divid\w*|compon\w*|coloc\w*|aline\w*|ped\w*|llev\w*|prob(?:a|ar|ando)|aplic\w*|ubic\w*|determin\w*|identific\w*|revisa\s+(?:si|que)|comprob\w*\s+(?:si|que|el|la|los|las)|verific\w*\s+(?:si|que|el|la|los|las))\b/;
  const concrete = /\b(?:sum(?:a|ale|ar|ando|as|en)|rest(?:a|ale|ar|ando|as)|multiplic\w*|divid\w*|division\w*|simplific\w*|amplific\w*|factoriz\w*|descompon\w*|descomp\w*|compar\w*|calcul\w*|reconstru\w*|sustitu\w*|reemplaz\w*|duplic\w*|cont(?:a|ar)|agrup\w*|arm(?:a|ar)|repart\w*|hall\w*|busc\w*|producto\w*|cociente\w*|diferencia\w*|operacion|aline\w*|prob(?:a|ar)|aplic\w*|determin\w*|identific\w*|divisor\w*|multiplo\w*|criterio\w*)\b/;
  if (/^\s*(?:escrib\w*|expres\w*|conserv\w*|elegi|seleccion\w*|marc\w*|anota\w*|responde|presenta\w*)\b/.test(text.trim())) {
    return !concrete.test(text);
  }
  if (/^\s*(?:el\s+resultado|la\s+respuesta|ese\s+resultado)\b/.test(text.trim())) {
    return !concrete.test(text);
  }
  return !action.test(text);
}

const UNIT_WORDS = "litros?|minutos?|segundos?|pesos?|horas?|días?|metros?|kilómetros?|centímetros?|km|cm|mm|kg|ml|m|l|g";

function askedUnit(prompt: string): string | null {
  const p = cleanStatement(prompt);
  const question = p.match(/¿[^?]*\?/g)?.join(" ") ?? p;
  const re = new RegExp("(?:cu[aá]nt[oa]s|cada\\s+cu[aá]nt[oa]s)\\s+(" + UNIT_WORDS + ")(?![a-záéíóúñ])", "i");
  const m = question.match(re);
  if (m) return m[1].toLowerCase();
  const findValue = p.match(/(?:precio\s+final|recargo|descuento).*\bpesos\b/i);
  if (findValue && /precio\s+final/i.test(p)) return "pesos";
  return null;
}

export function answerFormProblems(topic: HandwrittenTopic): string[] {
  const c = topic.content;
  const items = [...c.diagnostic, ...c.practice, ...c.miniCheck, ...topic.exams.A.items, ...topic.exams.B.items];
  const out: string[] = [];
  const checkField = (id: string, prompt: string, field: PracticeItem | AnswerStep, match: (given: string) => boolean) => {
    if (field.answerType !== "numeric") return;
    const fail = (message: string) => out.push(c.topicId + ": " + id + " " + message + ".");
    const p = folded(cleanStatement(prompt));
    const asksDecimal = /\b(?:como|en)\s+(?:(?:un|una)\s+)?(?:numero\s+decimal|expresion\s+decimal|escritura\s+decimal|decimal)\b|\bescribi\s+el\s+(?:numero\s+)?decimal\b/.test(p);
    const asksFraction = /\bfraccion\s+irreducible\b|\birreducible\b|\bcomo\s+(?:una\s+)?fraccion\b/.test(p);
    const fraction = field.answer.match(/^(-?\d+)\s*\/\s*(\d+)$/);
    if (asksDecimal) {
      if (field.requireForm !== "decimal") fail("pide un número decimal y no exige esa forma");
      if (/[\/]/.test(field.answer)) fail("pide un número decimal pero la clave es una fracción");
      const probe = asksDecimal && !field.answer.includes("/") ? field.answer.replace(",", ".") : "1";
      // Construir una fracción equivalente a la clave decimal.
      const [whole, decimals = ""] = probe.split(".");
      const den = 10 ** decimals.length;
      const num = Number(whole + decimals);
      if (Number.isFinite(num) && match(num + "/" + den)) fail("acepta una fracción cuando se pide un decimal");
    }
    if (asksFraction) {
      if (/[.,]/.test(field.answer)) fail("pide una fracción pero la clave es decimal");
      if (/irreducible|amplifica/.test(p) && fraction) {
        if (field.requireForm !== true) fail("pide una fracción en una forma determinada y no la exige");
        if (match(Number(fraction[1]) * 2 + "/" + Number(fraction[2]) * 2)) fail("acepta otra fracción equivalente cuando se pide una forma determinada");
      }
      const numeric = fraction ? Number(fraction[1]) / Number(fraction[2]) : NaN;
      if (fraction && Number.isFinite(numeric) && /^-?\d+(?:\.\d{1,6})?$/.test(String(numeric)) && Number(String(numeric)) === numeric) {
        if (/irreducible/.test(p) && match(String(numeric).replace(".", ","))) fail("acepta un decimal cuando se pide una fracción irreducible");
      }
    }
    const asked = askedUnit(prompt);
    if (asked) {
      if (!field.expectedUnit) fail("pide una respuesta en " + asked + " y no declara la unidad esperada");
      else if (canonicalUnit(field.expectedUnit) !== canonicalUnit(asked)) fail("declara la unidad " + field.expectedUnit + " pero pide " + asked);
    }
    const unit = field.expectedUnit ?? asked;
    if (unit) {
      for (const given of new Set([field.answer + " " + unit, ...(asked ? [field.answer + " " + asked] : [])])) {
        if (!match(given)) fail("rechaza la respuesta con la unidad correcta «" + given + "»");
      }
      const wrong = canonicalUnit(unit) === "cm" ? "kg" : "cm";
      if (match(field.answer + " " + wrong)) fail("acepta una unidad distinta de " + unit);
    } else {
      if (match(field.answer + " cm")) fail("acepta una unidad de medida cuando la respuesta no lleva unidad");
    }
  };
  for (const item of items) {
    if (item.steps?.length) {
      for (const step of item.steps) {
        checkField(item.id + "::" + step.id, step.prompt, step, (g) => matchStep(g, step));
      }
    } else {
      checkField(item.id, item.statement, item, (g) => matchItem(g, item));
    }
  }
  return out;
}

type NumericForm = { text: string; value: number; kind: "fraction" | "decimal" | "percent" | "integer" };

function numericForms(text: string): NumericForm[] {
  const normalized = text.replace(/\\d?frac\{(\d+)\}\{(\d+)\}/g, " $1/$2 ").replace(/\\%/g, "%");
  const out: NumericForm[] = [];
  const re = /(?<![\w/.,])(?<!\d[.,])(-)?(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+)|\s*%)?/g;
  for (const m of normalized.matchAll(re)) {
    const start = m.index ?? 0;
    const before = normalized.slice(Math.max(0, start - 2), start);
    const negative = Boolean(m[1]) && !/\d\s*$/.test(before);
    const base = Number(m[2].replace(",", "."));
    let value = base;
    let kind: NumericForm["kind"] = /[.,]/.test(m[2]) ? "decimal" : "integer";
    if (m[3] != null) {
      if (Number(m[3]) === 0) continue;
      value = base / Number(m[3]);
      kind = "fraction";
    } else if (m[0].endsWith("%")) {
      value = base / 100;
      kind = "percent";
    }
    out.push({ text: m[0].trim(), value: negative ? -value : value, kind });
  }
  return out;
}


function presentedEquivalences(text: string): NumericForm[] {
  // Valores que la explicación presenta como una igualdad o una conversión.
  const normalized = text
    .replace(/\\d?frac\{(\d+)\}\{(\d+)\}/g, " $1/$2 ")
    .replace(/\\%/g, "%")
    .replace(/\$/g, "");
  const atom = "-?\\d+(?:[.,]\\d+)?(?:\\s*/\\s*\\d+|\\s*%)?";
  const relation = "(?:\\s*=\\s*|,?\\s*(?:que\\s+)?(?:equivale(?:n)?\\s+a(?:l)?|es\\s+igual\\s+a(?:l)?)\\s*)";
  const chain = new RegExp("(?<![\\w.,/])" + atom + "(?:" + relation + atom + ")+", "gi");
  const out: NumericForm[] = [];
  for (const m of normalized.matchAll(chain)) {
    out.push(...numericForms(m[0]));
  }
  // Resultados calculados y conversiones descritas con palabras, también en la vista previa.
  const result = new RegExp("=\\s*(" + atom + ")", "g");
  for (const m of normalized.matchAll(result)) out.push(...numericForms(m[1]));
  const before = new RegExp("(?<![\\w.,/])(" + atom + ")\\s*=", "g");
  for (const m of normalized.matchAll(before)) out.push(...numericForms(m[1]));
  const verbal = new RegExp("(?<![\\w.,/])(" + atom + ")\\s+(?:a|como|en lugar de|en vez de)\\s+(" + atom + ")", "gi");
  for (const m of normalized.matchAll(verbal)) out.push(...numericForms(m[1]), ...numericForms(m[2]));
  return out;
}

export function equivalentAnswerExamples(topic: HandwrittenTopic): string[] {
  const c = topic.content;
  const sections = [
    { name: "resumen", text: c.summary60s },
    ...c.microSteps.map((s, i) => ({ name: "micro-paso " + (i + 1), text: s.body })),
    ...c.workedExamples.map((s, i) => ({ name: "ejemplo resuelto " + (i + 1), text: s.title + ". " + s.body })),
    ...c.typicalErrors.map((s, i) => ({ name: "error típico " + (i + 1), text: s })),
    { name: "machete", text: c.cheatSheet },
    { name: "vista previa", text: c.preview },
  ].map((s) => ({ ...s, values: presentedEquivalences(s.text ?? "") }));
  const items = [...c.diagnostic, ...c.practice, ...c.miniCheck, ...topic.exams.A.items, ...topic.exams.B.items];
  const out: string[] = [];
  for (const item of items) {
    const fields = [
      { id: item.id, answer: item.answer, prompt: item.statement },
      ...(item.steps ?? []).map((s) => ({ id: item.id + "::" + s.id, answer: s.answer, prompt: s.prompt })),
    ];
    for (const field of fields) {
      const raw = field.answer.trim().replace(/\\d?frac\{(\d+)\}\{(\d+)\}/g, "$1/$2");
      if (!/^-?\d+(?:[.,]\d+|\/\d+)?(?:\s*\\?%)?$/.test(raw)) continue;
      const key = numericForms(raw)[0];
      if (!key) continue;
      const asksPercent = /(?:a\s+qu[eé]\s+porcentaje|qu[eé]\s+porcentaje\s+(?:del|de\s+la|representa)|como\s+porcentaje)/i.test(field.prompt);
      const targets = [key.value];
      if (asksPercent && key.kind !== "percent") targets.push(key.value / 100);
      for (const section of sections) {
        const found = section.values.find((v) => {
          // Los enteros aislados también son datos y posiciones; se comparan fracciones, decimales y porcentajes.
          if (v.kind === "integer") return false;
          return targets.some((target) => Math.abs(v.value - target) < 1e-9);
        });
        if (found) {
          out.push(c.topicId + ": " + section.name + " muestra «" + found.text + "», equivalente a la clave «" + field.answer + "» de " + field.id + ".");
          break;
        }
      }
    }
  }
  return out;
}
