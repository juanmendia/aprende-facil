const ORDINALS =
  /\b(primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|septim[oa]|octav[oa]|noven[oa]|decim[oa]|undecim[oa]|duodecim[oa]|vigesim[oa]|trigesim[oa]|decimo\w+|vigesimo\w+|trigesimo\w+)\b/g;

export function hintSentenceKey(sentence: string) {
  return sentence
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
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

export function contentWordCount(hint: string) {
  return hint
    .replace(/\$[^$]*\$/g, " ")
    .split(/\s+/)
    .map((token) => token.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]/g, ""))
    .filter((token) => token.length > 0).length;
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
