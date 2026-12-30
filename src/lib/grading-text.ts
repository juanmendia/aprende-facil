export type KeyElement = {
  rol: string;
  valor: string[];
};

export type TextGradeItem = {
  answer: string;
  accepted?: string[];
  elements?: KeyElement[];
  forbidden?: string[];
};

export type TextGrade = {
  ratio: number;
  ok: boolean;
  matched: string[];
  missing: string[];
};

export function foldAnswer(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasPhrase(text: string, phrase: string) {
  const haystack = ` ${foldAnswer(text)} `;
  const needle = ` ${foldAnswer(phrase)} `;
  if (!needle.trim()) return false;
  return haystack.includes(needle);
}

function negatedPhrase(text: string, phrase: string) {
  const folded = foldAnswer(text);
  const target = foldAnswer(phrase);
  if (!target) return false;
  const pattern = new RegExp(`(?:^|\\s)no(?:\\s+\\w+){0,4}\\s+${target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\s|$)`);
  return pattern.test(folded);
}

const ROLE_LABELS = ["sujeto", "predicado", "nucleo del sujeto", "nucleo del predicado", "nucleo", "adjetivo", "sustantivo", "clase"];

function roleValue(text: string, rol: string) {
  const folded = foldAnswer(text);
  const label = foldAnswer(rol).replace(/\s+/g, "\\s+");
  const labeled = folded.match(new RegExp(`(?:^|\\s)${label}\\s+(?:es|son)\\s+(.+?)(?=\\s+(?:${ROLE_LABELS.join("|")})\\b|$)`));
  if (labeled?.[1]) return labeled[1].trim();
  const reversed = folded.match(new RegExp(`([\\p{L}\\p{N} ]+?)\\s+${label}(?:\\s|$)`, "u"));
  return reversed?.[1]?.trim() ?? "";
}

function elementHit(text: string, element: KeyElement) {
  const labeled = roleValue(text, element.rol);
  if (labeled) {
    return element.valor.some((value) => hasPhrase(labeled, value) && !negatedPhrase(labeled, value));
  }
  return element.valor.some((value) => hasPhrase(text, value) && !negatedPhrase(text, value));
}

function roleMismatch(text: string, elements: KeyElement[]) {
  return elements.some((element) => {
    const labeled = roleValue(text, element.rol);
    if (!labeled) return false;
    return !element.valor.some((value) => hasPhrase(labeled, value));
  });
}

function rejectsClaim(text: string, item: TextGradeItem) {
  const folded = foldAnswer(text);
  if (!folded) return true;
  if (/\bno se\b|\bno se cual\b|\bno se que\b/.test(folded)) return true;
  if (folded.startsWith("no es cierto que") || folded.includes(" no es cierto que ")) return true;
  const claims = [item.answer, ...(item.accepted ?? []), ...(item.elements ?? []).flatMap((element) => element.valor)];
  if (claims.some((claim) => negatedPhrase(text, claim) && foldAnswer(claim).split(" ").length >= 1)) {
    const expected = foldAnswer(item.answer);
    if (expected && (folded.includes(`no ${expected}`) || negatedPhrase(text, item.answer))) return true;
    if ((item.elements ?? []).some((element) => element.valor.some((value) => negatedPhrase(text, value) && foldAnswer(value).split(" ").length <= 3))) {
      return true;
    }
  }
  if ((item.forbidden ?? []).some((phrase) => hasPhrase(text, phrase) && !negatedPhrase(text, phrase))) return true;
  return false;
}

export function gradeTextAnswer(given: string, item: TextGradeItem): TextGrade {
  const folded = foldAnswer(given);
  if (!folded) return { ratio: 0, ok: false, matched: [], missing: (item.elements ?? []).map((element) => element.rol) };
  if (rejectsClaim(given, item)) {
    return { ratio: 0, ok: false, matched: [], missing: (item.elements ?? []).map((element) => element.rol) };
  }

  const elements = item.elements ?? [];
  if (foldAnswer(item.answer) === folded) {
    return { ratio: 1, ok: true, matched: elements.map((element) => element.rol), missing: [] };
  }
  if ((item.accepted ?? []).map(foldAnswer).includes(folded)) {
    const complete = !elements.length || elements.every((element) => elementHit(given, element));
    if (complete) return { ratio: 1, ok: true, matched: elements.map((element) => element.rol), missing: [] };
  }

  if (!elements.length) return { ratio: 0, ok: false, matched: [], missing: [] };
  if (roleMismatch(given, elements)) {
    return { ratio: 0, ok: false, matched: [], missing: elements.map((element) => element.rol) };
  }

  const matched = elements.filter((element) => elementHit(given, element)).map((element) => element.rol);
  const missing = elements.filter((element) => !matched.includes(element.rol)).map((element) => element.rol);
  const ratio = matched.length / elements.length;
  return { ratio, ok: ratio === 1, matched, missing };
}

export function schoolGrade(score: number) {
  return {
    value: score,
    scale: "0 a 10",
    label: `Nota escolar: ${score} / 10`,
  };
}
