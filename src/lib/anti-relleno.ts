const STOPWORDS = new Set([
  "a", "al", "como", "con", "cual", "cuando", "de", "del", "el", "ella", "en", "es", "esa", "ese", "eso", "esta", "este", "esto",
  "hay", "la", "las", "le", "lo", "los", "mas", "me", "mi", "muy", "no", "o", "para", "pero", "por", "que", "se", "si", "sin",
  "su", "sus", "te", "tu", "un", "una", "uno", "y", "ya",
]);

const ORDINALS =
  /\b(primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|septim[oa]|octav[oa]|noven[oa]|decim[oa]|undecim[oa]|duodecim[oa]|vigesim[oa]|trigesim[oa]|decimo\w+|vigesimo\w+|trigesimo\w+)\b/g;

const CARDINALS: Record<string, number> = {
  cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
  diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
  veinte: 20, veintiun: 21, veintiuno: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25,
  veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29,
  treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100,
  doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500, seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900,
};

const TENS: Record<string, number> = {
  treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90,
};

const UNITS: Record<string, number> = {
  un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
};

const DENOMINATORS: Record<string, number> = {
  medio: 2, media: 2, medios: 2, tercio: 3, tercios: 3, cuarto: 4, cuartos: 4, quinto: 5, quintos: 5,
  sexto: 6, sextos: 6, septimo: 7, septimos: 7, octavo: 8, octavos: 8, noveno: 9, novenos: 9,
  decimo: 10, decimos: 10, onceavo: 11, onceavos: 11, doceavo: 12, doceavos: 12, quinceavo: 15, quinceavos: 15,
  dieciseisavo: 16, dieciseisavos: 16, veinteavo: 20, veinteavos: 20, centesimo: 100, centesimos: 100,
};

function fold(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function extractWordNumbers(value: string): number[] {
  const text = fold(value);
  const found: number[] = [];
  // Fractions in words, e.g. "tres cuartos", "seis octavos", "un medio"
  const numPattern =
    "(un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciseis|diecisiete|dieciocho|diecinueve|veinte|veintiun|veintiuno|veintidos|veintitres|veinticuatro|veinticinco)";
  const denPattern =
    "(medios?|media|tercios?|cuartos?|quintos?|sextos?|septimos?|octavos?|novenos?|decimos?|onceavos?|doceavos?|quinceavos?|dieciseisavos?|veinteavos?|centesimos?)";
  const fracRe = new RegExp(`\\b${numPattern}\\s+${denPattern}\\b`, "g");
  let remainder = text.replace(fracRe, (_m, nWord: string, dWord: string) => {
    const num = CARDINALS[nWord];
    const den = DENOMINATORS[dWord];
    if (num != null && den) found.push(num / den);
    return " ";
  });

  // Standalone "medio" / "media" (only when not preceded by a numerator already consumed)
  remainder = remainder.replace(/\b(medio|media)\b/g, () => {
    found.push(0.5);
    return " ";
  });

  // Compound tens + units: "treinta y cinco", "cuarenta y dos", etc.
  const compoundRe = /\b(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)\s+y\s+(uno|una|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b/g;
  remainder = remainder.replace(compoundRe, (_m, t: string, u: string) => {
    found.push(TENS[t] + UNITS[u]);
    return " ";
  });

  // Compound hundreds: "trescientos sesenta", "doscientos treinta y cinco"
  remainder = remainder.replace(/\b(ciento|doscientos|trescientos|cuatrocientos|quinientos|seiscientos|setecientos|ochocientos|novecientos)\s+([a-z]+)(?:\s+y\s+([a-z]+))?/g, (whole: string, h: string, rest: string, unit?: string) => {
    const hundreds = CARDINALS[h];
    const restValue = CARDINALS[rest];
    if (restValue == null || restValue <= 0 || restValue >= 100) return whole;
    if (unit && TENS[rest] && UNITS[unit]) {
      found.push(hundreds + TENS[rest] + UNITS[unit]);
      return " ";
    }
    found.push(hundreds + restValue);
    return " ";
  });

  // Simple cardinals (exclude "un"/"una" as articles unless exact standalone in wordsToDigits)
  const cardRe =
    /\b(cero|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciseis|diecisiete|dieciocho|diecinueve|veinte|veintiuno|veintidos|veintitres|veinticuatro|veinticinco|veintiseis|veintisiete|veintiocho|veintinueve|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|doscientos|trescientos|cuatrocientos|quinientos|seiscientos|setecientos|ochocientos|novecientos)\b/g;
  for (const m of remainder.matchAll(cardRe)) {
    const val = CARDINALS[m[1]];
    if (val != null) found.push(val);
  }
  return found;
}

export function wordsToDigits(value: string) {
  const nums = extractWordNumbers(value);
  if (nums.length > 0) return nums[0];
  const text = fold(value).trim();
  if (text === "un" || text === "una") return 1;
  return null;
}

export function parseNumericKey(answer: string): number | null {
  const trimmed = answer.trim().replace(/[−–—]/g, "-").replace(/\$/g, "").trim();
  const pct = trimmed.match(/^(-?\d+(?:[.,]\d+)?)\s*%$/);
  if (pct) {
    const v = Number(pct[1].replace(",", "."));
    return Number.isFinite(v) ? v : null;
  }
  const frac = trimmed.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    const den = Number(frac[2]);
    return den !== 0 ? Number(frac[1]) / den : null;
  }
  const num = trimmed.match(/^(-?\d+(?:[.,]\d+)?)$/);
  if (num) {
    const v = Number(num[1].replace(",", "."));
    return Number.isFinite(v) ? v : null;
  }
  return wordsToDigits(trimmed);
}

export function extractHintNumbers(hint: string): number[] {
  const out: number[] = [];
  // Strip exponents (^2, ^{10}) and subscripts (_2, _{10}) so x^2 or log_2 aren't mistaken for standalone numbers
  let cleaned = hint.replace(/[\^_]\s*(?:\{[^}]*\}|-?\d+)/g, " ");
  // LaTeX fractions: \frac{a}{b} or \dfrac{a}{b}
  cleaned = cleaned.replace(/\\d?frac\{\s*(-?\d+)\s*\}\{\s*(\d+)\s*\}/g, (_m, a: string, b: string) => {
    const den = Number(b);
    if (den !== 0) out.push(Number(a) / den);
    return " ";
  });
  // Slash fractions: a/b
  cleaned = cleaned.replace(/(?<![\d\/])(-?\d+)\s*\/\s*(\d+)(?!\d)/g, (_m, a: string, b: string) => {
    const den = Number(b);
    if (den !== 0) out.push(Number(a) / den);
    return " ";
  });
  // Percentages: p%
  cleaned = cleaned.replace(/(?<![a-zA-Z\d])(-?\d+(?:[.,]\d+)?)\s*%/g, (_m, p: string) => {
    const v = Number(p.replace(",", "."));
    if (Number.isFinite(v)) {
      out.push(v);
      out.push(v / 100);
    }
    return " ";
  });
  // Standalone integers and decimals
  const numRe = /(?<![a-zA-Z\d])(-?\d+(?:[.,]\d+)?)(?![a-zA-Z\d])/g;
  for (const m of cleaned.matchAll(numRe)) {
    const v = Number(m[1].replace(",", "."));
    if (Number.isFinite(v)) out.push(v);
  }
  // Numbers written in words
  for (const v of extractWordNumbers(hint)) out.push(v);
  return out;
}


function hintFractionParts(hint: string): number | null {
  const text = fold(hint).replace(/\$/g, "");
  const valueOf = (raw: string): number | null => {
    const t = raw.trim();
    if (/^\d+$/.test(t)) return Number(t);
    if (t in CARDINALS) return CARDINALS[t];
    return null;
  };
  const find = (role: string): number | null => {
    const before = new RegExp("\\b" + role + "\\s+(?:(?:es|sera|vale|igual\\s+a|de|queda)\\s+)?(\\d+|[a-z]+)", "u");
    const after = new RegExp("(\\d+|[a-z]+)\\s+(?:como|es\\s+el|en\\s+el|de)\\s+" + role + "\\b", "u");
    return valueOf(text.match(before)?.[1] ?? "") ?? valueOf(text.match(after)?.[1] ?? "");
  };
  const nv = find("numerador");
  const dv = find("denominador");
  if (nv != null && dv != null && dv !== 0) return nv / dv;
  const over = text.match(/\b(\d+)\s+(?:sobre|dividido\s+(?:por|entre))\s+(\d+)\b/);
  if (over && Number(over[2]) !== 0) return Number(over[1]) / Number(over[2]);
  return null;
}
export function hintLeaksShortOrEquivalentAnswer(hint: string, answer: string): boolean {
  const ansVal = parseNumericKey(answer);
  if (ansVal == null) return false;
  const isPct = /%\s*$/.test(answer.trim());
  const hintVals = extractHintNumbers(hint);
  const parts = hintFractionParts(hint);
  if (parts != null && /\//.test(answer)) hintVals.push(parts);
  for (const v of hintVals) {
    if (Math.abs(v - ansVal) < 1e-6) return true;
    if (isPct && Math.abs(v - ansVal / 100) < 1e-6) return true;
  }
  return false;
}

export function hintSentenceKey(sentence: string) {
  return fold(sentence)
    .replace(/\d+(?:[.,]\d+)?/g, "#")
    .replace(ORDINALS, "ord")
    .replace(/[^a-zñ#\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function hintSentences(hint: string) {
  return hint
    .split(/[.!?]+/)
    .map((part) => hintSentenceKey(part))
    .filter(Boolean);
}

export function contentWords(hint: string) {
  return fold(hint)
    .replace(/\$[^$]*\$/g, " ")
    .replace(/[^a-zñ0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOPWORDS.has(token));
}

function formulaWords(hint: string) {
  return fold(hint)
    .replace(/\$([^$]*)\$/g, " $1 ")
    .replace(/[^a-zñ0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 0 && !STOPWORDS.has(token));
}

export function hintTokenCount(hint: string) {
  const prose = contentWords(hint);
  const math = [...hint.matchAll(/\$([^$]*)\$/g)].flatMap((match) =>
    fold(match[1])
      .replace(/[^a-zñ0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean),
  );
  return prose.length + math.length;
}

export function contentWordCount(hint: string) {
  return contentWords(hint).length;
}

function trigrams(hint: string, words = contentWords(hint)) {
  const grams = new Set<string>();
  for (let i = 0; i <= words.length - 3; i++) grams.add(words.slice(i, i + 3).join(" "));
  return grams;
}

function jaccard(left: Set<string>, right: Set<string>) {
  if (!left.size || !right.size) return 0;
  let shared = 0;
  for (const gram of left) if (right.has(gram)) shared += 1;
  return shared / (left.size + right.size - shared);
}

export function hintSimilarity(left: string, right: string) {
  return jaccard(trigrams(left), trigrams(right));
}

export function hintSimilarityWithFormulas(left: string, right: string) {
  return jaccard(trigrams(left, formulaWords(left)), trigrams(right, formulaWords(right)));
}

export function repeatedHintSentences(hints: string[], limit = 2) {
  const counts = new Map<string, number>();
  for (const hint of hints) {
    for (const sentence of hintSentences(hint)) {
      counts.set(sentence, (counts.get(sentence) ?? 0) + 1);
    }
  }
  return [...counts.entries()].filter(([, count]) => count > limit).map(([sentence, count]) => ({ sentence, count }));
}

const NUMBER_WORDS: Record<number, string> = {
  0: "cero", 1: "uno", 2: "dos", 3: "tres", 4: "cuatro", 5: "cinco", 6: "seis", 7: "siete", 8: "ocho", 9: "nueve",
  10: "diez", 11: "once", 12: "doce", 13: "trece", 14: "catorce", 15: "quince", 16: "dieciseis", 17: "diecisiete",
  18: "dieciocho", 19: "diecinueve", 20: "veinte",
};
const DENOMINATOR_WORDS: Record<number, string[]> = {
  2: ["medio", "medios", "media"],
  3: ["tercio", "tercios"],
  4: ["cuarto", "cuartos"],
  5: ["quinto", "quintos"],
  6: ["sexto", "sextos"],
  7: ["septimo", "septimos"],
  8: ["octavo", "octavos"],
  9: ["noveno", "novenos"],
  10: ["decimo", "decimos"],
  12: ["doceavo", "doceavos"],
  15: ["quinceavo", "quinceavos"],
};

function spokenForms(answer: string) {
  const text = fold(answer).replace(",", ".").trim();
  const forms = new Set<string>();
  const fraction = text.match(/^(-?)(\d+)\/(\d+)$/);
  if (fraction) {
    const numerator = Number(fraction[2]);
    const denominator = Number(fraction[3]);
    const numWord = numerator === 1 ? "un" : NUMBER_WORDS[numerator];
    const denWords = DENOMINATOR_WORDS[denominator] ?? [];
    if (numerator === 1 && denominator === 2) forms.add("medio");
    if (numWord) for (const den of denWords) forms.add(`${numWord} ${den}`);
  }
  if (/^-?\d+$/.test(text)) {
    const value = Math.abs(Number(text));
    if (NUMBER_WORDS[value]) forms.add(NUMBER_WORDS[value]);
    if (value === 1) forms.add("uno");
  }
  return [...forms];
}

function nonConditionalText(hint: string) {
  const kept: string[] = [];
  for (const sentence of hint.split(/[!?]+|\.(?!\d)/)) {
    for (const part of sentence.split(/;+/)) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      // «Sí son...» afirma; solo «si» sin tilde inicia una condición.
      if (!/^si\b/i.test(trimmed)) {
        kept.push(trimmed);
        continue;
      }
      const comma = trimmed.search(/[,:]|\bentonces\b/i);
      if (comma < 0) continue;
      const premise = fold(trimmed.slice(0, comma));
      const rest = trimmed.slice(comma).replace(/^(?:[,:]|\bentonces\b)\s*/i, "");
      const emptyPremise = /^si\s+(?:miras|observas|lees|relees|te\s+fijas|analizas|pensas|prestas\s+atencion|ves|revisas|consideras|queres|lo\s+pensas|observamos|miramos|te\s+acercas)\b/.test(premise);
      if (emptyPremise) {
        kept.push(rest);
        continue;
      }
      // Afirmaciones independientes agregadas después de una condición.
      const independent = rest.split(/,\s*/);
      for (let i = 0; i < independent.length; i++) {
        const clause = independent[i];
        if ((i > 0 && clause) || /^(?:por\s+eso|por\s+lo\s+tanto|en\s+realidad|de\s+hecho|efectivamente)\b/.test(fold(clause)) || /^sí\b/i.test(clause)) {
          kept.push(clause);
        }
      }
      // Si la propia premisa afirma la respuesta antes de terminar la oración, revisarla.
      const assertion = trimmed.slice(0, comma).match(/\b(?:por\s+eso|la\s+respuesta\s+es)\b.*$/i);
      if (assertion) kept.push(assertion[0]);
    }
  }
  return kept.join(". ");
}

export function hintLeaksSpokenAnswer(hint: string, answer: string) {
  const foldedHint = fold(hint);
  const foldedNonCond = fold(nonConditionalText(hint));
  const foldedAnswer = fold(answer).trim();
  if (foldedAnswer === "si") {
    if (/\b(respuesta es afirmativa|la respuesta es si|si es|si son|si pertenece|si hay|si cumple|si divide|si son equivalentes)\b/.test(foldedNonCond)) {
      return true;
    }
  }
  if (foldedAnswer === "no") {
    if (
      /\b(no son densos|no pertenece|no tiene solucion|conjunto solucion es vacio|no hay solucion|los enteros no|no existe|no es proporcional|no es continua|no es derivable|no hay proporcionalidad|la respuesta es no|no es equivalente|no son equivalentes|no es multiplo|no es divisor|no es primo|no es divisible)\b/.test(
        foldedNonCond,
      )
    ) {
      return true;
    }
  }
  if (foldedAnswer === "no existe" && /\bno existe\b/.test(foldedNonCond)) return true;
  if (foldedAnswer === "infinitas" && /hay infinitas|infinitas soluciones/.test(foldedNonCond)) return true;
  if (foldedAnswer === "ninguna" && /no hay solucion|conjunto solucion es vacio|no tiene solucion|no existe/.test(foldedNonCond)) return true;
  if ((foldedAnswer === "creciente" || foldedAnswer === "crece") && /\b(es creciente|la recta crece|la funcion crece|crece)\b/.test(foldedNonCond)) {
    return true;
  }
  if ((foldedAnswer === "decreciente" || foldedAnswer === "decrece") && /\b(es decreciente|la recta decrece|la funcion decrece|decrece)\b/.test(foldedNonCond)) {
    return true;
  }
  for (const form of spokenForms(answer)) {
    const pattern = new RegExp(`\\b${form}\\b`);
    if (pattern.test(foldedHint)) return true;
  }
  return false;
}

export function hintSequenceWords(hint: string) {
  return fold(hint)
    .replace(/\$[^$]*\$/g, " expr ")
    .replace(/[^a-zñ0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOPWORDS.has(token));
}

export function hintWordSequences(hint: string, size = 5) {
  const words = hintSequenceWords(hint);
  const sequences: string[] = [];
  for (let i = 0; i <= words.length - size; i++) sequences.push(words.slice(i, i + size).join(" "));
  return sequences;
}

export function repeatedHintSequences(
  rows: { topicId: string; hint: string }[],
  size = 5,
  topicLimit = 3,
  corpusLimit = 8,
) {
  const topicCounts = new Map<string, Map<string, number>>();
  const corpusCounts = new Map<string, number>();
  for (const row of rows) {
    const seen = new Set(hintWordSequences(row.hint, size));
    const topic = topicCounts.get(row.topicId) ?? new Map<string, number>();
    for (const sequence of seen) {
      topic.set(sequence, (topic.get(sequence) ?? 0) + 1);
      corpusCounts.set(sequence, (corpusCounts.get(sequence) ?? 0) + 1);
    }
    topicCounts.set(row.topicId, topic);
  }
  const problems: { scope: string; sequence: string; count: number }[] = [];
  for (const [topicId, counts] of topicCounts) {
    for (const [sequence, count] of counts) {
      if (count > topicLimit) problems.push({ scope: topicId, sequence, count });
    }
  }
  for (const [sequence, count] of corpusCounts) {
    if (count > corpusLimit) problems.push({ scope: "corpus", sequence, count });
  }
  return problems;
}

export function hintFinalClauseLacksItemData(hint: string, statement: string) {
  const clauses = hint.split(/[,;:.!?]+/).map((part) => part.trim()).filter(Boolean);
  const clause = clauses.at(-1) ?? hint;
  if (/\d/.test(clause) || /\$[^$]+\$/.test(clause) || wordsToDigits(clause) != null) return false;
  if (/\b(medio|medios|tercio|tercios|cuarto|cuartos|quinto|quintos|sexto|sextos|septimo|septimos|octavo|octavos|noveno|novenos|decimo|decimos)\b/.test(fold(clause))) return false;
  if (/(?<!\p{L})[xyzntf](?!\p{L})/u.test(fold(clause))) return false;
  const statementWords = new Set(hintSequenceWords(statement));
  if (hintSequenceWords(clause).some((word) => statementWords.has(word))) return false;
  const folded = fold(clause);
  const mathStep = /\b(suma|suman|resta|restan|multiplica|multiplican|divide|dividen|reemplaza|reemplazan|factor|numerador|numeradores|denominador|coeficiente|coeficientes|ecuacion|ecuaciones|exponente|fraccion|inverso|pendiente|ordenada|potencia|limite|derivada)\b/;
  if (mathStep.test(folded)) return false;
  const metacognitive = /\b(procedimiento|revisa|comproba|verifica|pensa|recorda|segui|continua|intenta|volve|fijate|lee|rele|enunciado|consigna)\b/;
  return metacognitive.test(folded);
}

function wordOverlap(left: string, right: string) {
  const a = new Set(contentWords(left));
  const b = new Set(contentWords(right));
  if (!a.size || !b.size) return 0;
  let shared = 0;
  for (const word of a) if (b.has(word)) shared += 1;
  return shared / (a.size + b.size - shared);
}

export function briefHintsNearlyEqual(hints: string[], threshold = 0.6) {
  const brief = hints.filter((hint) => contentWordCount(hint) <= 6);
  if (brief.length < 3) return false;
  for (let i = 0; i < brief.length; i++) {
    for (let j = i + 1; j < brief.length; j++) {
      for (let k = j + 1; k < brief.length; k++) {
        const close =
          wordOverlap(brief[i], brief[j]) >= threshold &&
          wordOverlap(brief[i], brief[k]) >= threshold &&
          wordOverlap(brief[j], brief[k]) >= threshold;
        if (close) return true;
      }
    }
  }
  return false;
}

export function repeatedExplanationSentences(text: string, limit = 1) {
  const counts = new Map<string, number>();
  for (const raw of text.split(/[\n.!?]+/)) {
    const key = hintSentenceKey(raw);
    if (key.split(" ").length < 6) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].filter(([, count]) => count > limit).map(([sentence, count]) => ({ sentence, count }));
}
