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
  veinte: 20, veintiuno: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25,
  treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100,
};

const DENOMINATORS: Record<string, number> = {
  medio: 2, media: 2, medios: 2, tercio: 3, tercios: 3, cuarto: 4, cuartos: 4, quinto: 5, quintos: 5,
  sexto: 6, sextos: 6, septimo: 7, septimos: 7, octavo: 8, octavos: 8, noveno: 9, novenos: 9,
  decimo: 10, decimos: 10, doceavo: 12, doceavos: 12, quinceavo: 15, quinceavos: 15,
};

function fold(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export function wordsToDigits(value: string) {
  const text = fold(value);
  const fraction = text.match(/\b(un|uno|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciseis|diecisiete|dieciocho|diecinueve|veinte)\s+(medios?|tercios?|cuartos?|quintos?|sextos?|septimos?|octavos?|novenos?|decimos?|doceavos?|quinceavos?)\b/);
  if (fraction) {
    const numerator = CARDINALS[fraction[1]];
    const denominator = DENOMINATORS[fraction[2]];
    if (numerator != null && denominator) return numerator / denominator;
  }
  if (/\bmedio\b|\bmedia\b/.test(text) && !/\bmedios\b/.test(text)) return 0.5;
  const cardinal = text.match(/\b(cero|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien)\b/);
  if (cardinal) return CARDINALS[cardinal[1]] ?? null;
  return null;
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

export function hintLeaksSpokenAnswer(hint: string, answer: string) {
  const foldedHint = fold(hint);
  const foldedAnswer = fold(answer).trim();
  if ((foldedAnswer === "si" || foldedAnswer === "sí") && /respuesta es afirmativa|la respuesta es si\b/.test(foldedHint)) return true;
  if (foldedAnswer === "no" && /no son densos|no pertenece|no tiene solucion|conjunto solucion es vacio|no hay solucion|los enteros no/.test(foldedHint)) return true;
  if (foldedAnswer === "infinitas" && /hay infinitas|infinitas soluciones/.test(foldedHint)) return true;
  if (foldedAnswer === "ninguna" && /no hay solucion|conjunto solucion es vacio|no tiene solucion/.test(foldedHint)) return true;
  if (foldedAnswer === "creciente" && /\bes creciente\b|la recta crece|la funcion crece/.test(foldedHint)) return true;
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
  for (const sentence of text.split(/[.!?]+/)) {
    const key = hintSentenceKey(sentence);
    if (key.split(" ").length < 6) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()].filter(([, count]) => count > limit).map(([sentence, count]) => ({ sentence, count }));
}
