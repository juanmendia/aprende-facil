export type KeyElement = {
  rol: string;
  valor: string[];
};

export type InvalidCase = {
  text: string;
  ratio: number;
};

export type TextGradeItem = {
  answer: string;
  accepted?: string[];
  elements?: KeyElement[];
  fields?: KeyElement[];
  forbidden?: string[];
  copies?: string[];
  valid?: string[];
  invalid?: InvalidCase[];
  partial?: InvalidCase[];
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

function negatedKey(text: string, phrase: string) {
  const folded = foldAnswer(text);
  const target = foldAnswer(phrase);
  if (!target) return false;
  const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(`(?:^|\\s)no\\s+(?:es|son)\\s+(?:un|una|el|la)?\\s*${escaped}(?:\\s|$)`),
    new RegExp(`(?:^|\\s)(?:jamas|nunca)\\s+(?:\\w+\\s+){0,4}${escaped}(?:\\s|$)`),
    new RegExp(`(?:^|\\s)no\\s+${escaped}(?:\\s|$)`),
  ];
  return patterns.some((pattern) => pattern.test(folded));
}

function affirmsKey(text: string, phrase: string) {
  return hasPhrase(text, phrase) && !negatedKey(text, phrase);
}

function parseStructured(given: string): Record<string, string> | null {
  const trimmed = given.trim();
  if (!trimmed.startsWith("{")) return null;
  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    const fields: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "string") fields[foldAnswer(key)] = value;
    }
    return fields;
  } catch {
    return null;
  }
}

function fieldHit(value: string, field: KeyElement, fields: KeyElement[]) {
  const folded = foldAnswer(value);
  const own = field.valor.some((accepted) => folded === foldAnswer(accepted) || affirmsKey(value, accepted));
  if (!own) return false;
  const mixed = fields.some((other) => {
    if (other.rol === field.rol) return false;
    return other.valor.some((accepted) => {
      if (!affirmsKey(value, accepted)) return false;
      return !field.valor.some((mine) => hasPhrase(mine, accepted));
    });
  });
  return !mixed;
}

function gradeFields(given: string, fields: KeyElement[]): TextGrade {
  const structured = parseStructured(given);
  const matched: string[] = [];
  const missing: string[] = [];
  for (const field of fields) {
    const label = foldAnswer(field.rol);
    let value = structured?.[label] ?? "";
    if (!structured) {
      const folded = foldAnswer(given);
      const match = folded.match(new RegExp(`(?:^|\\s)${label.replace(/\s+/g, "\\s+")}\\s+(.+?)(?=\\s+(?:${fields.map((item) => foldAnswer(item.rol).replace(/\s+/g, "\\s+")).join("|")})\\b|$)`));
      value = match?.[1] ?? "";
    }
    if (value && fieldHit(value, field, fields)) matched.push(field.rol);
    else missing.push(field.rol);
  }
  const ratio = fields.length ? matched.length / fields.length : 0;
  return { ratio, ok: ratio === 1, matched, missing };
}

function labeledValue(text: string, rol: string, roles: string[]) {
  const folded = foldAnswer(text);
  const label = foldAnswer(rol).replace(/\s+/g, "\\s+");
  const others = roles.map((item) => foldAnswer(item).replace(/\s+/g, "\\s+")).join("|");
  const match = folded.match(new RegExp(`(?:^|\\s)${label}\\s+(?:es\\s+)?(.+?)(?=\\s+(?:${others})\\b|$)`));
  if (match?.[1]) return match[1].trim();
  const reversed = folded.match(new RegExp(`([\\p{L}\\p{N}]+(?:\\s+[\\p{L}\\p{N}]+){0,6})\\s+${label}(?:\\s|$)`, "u"));
  return reversed?.[1]?.trim() ?? "";
}

function elementHit(text: string, element: KeyElement, roles: string[]) {
  const labeled = labeledValue(text, element.rol, roles);
  if (labeled) return element.valor.some((value) => affirmsKey(labeled, value));
  return element.valor.some((value) => affirmsKey(text, value));
}

function keysIncludeAffirmativeDuty(item: TextGradeItem) {
  const keys = [item.answer, ...(item.accepted ?? []), ...(item.valid ?? [])].map(foldAnswer);
  return keys.some((key) => /\bdeberia\b|\bdebe\b/.test(key) && !/\bno deberia\b|\bno debe\b/.test(key));
}

function rejectsNegatedAnswer(text: string, item: TextGradeItem) {
  const folded = foldAnswer(text);
  if (/^(no se|no se cual|no se que)\b/.test(folded)) return true;
  if (folded.startsWith("no es cierto que")) return true;
  if (/\bno deberia\b|\bno debe\b/.test(folded) && keysIncludeAffirmativeDuty(item)) return true;
  const keys = [item.answer, ...(item.accepted ?? []), ...(item.elements ?? []).flatMap((element) => element.valor), ...(item.fields ?? []).flatMap((field) => field.valor)];
  return keys.some((key) => negatedKey(text, key) && !keys.some((other) => affirmsKey(text, other) && foldAnswer(other) !== foldAnswer(key)));
}

export function gradeTextAnswer(given: string, item: TextGradeItem): TextGrade {
  const folded = foldAnswer(given);
  const empty = { ratio: 0, ok: false, matched: [], missing: (item.fields ?? item.elements ?? []).map((element) => element.rol) };
  if (!folded && !parseStructured(given)) return empty;

  const declared = [item.answer, ...(item.accepted ?? []), ...(item.valid ?? [])].map(foldAnswer);
  if (declared.includes(folded)) {
    return { ratio: 1, ok: true, matched: (item.fields ?? item.elements ?? []).map((element) => element.rol), missing: [] };
  }
  const partial = (item.partial ?? []).find((entry) => foldAnswer(entry.text) === folded);
  if (partial) {
    return { ratio: partial.ratio, ok: false, matched: [], missing: (item.fields ?? item.elements ?? []).map((element) => element.rol) };
  }

  if ((item.copies ?? []).some((copy) => foldAnswer(copy) === folded)) return empty;
  if ((item.forbidden ?? []).some((phrase) => affirmsKey(given, phrase))) return empty;
  if (rejectsNegatedAnswer(given, item)) return empty;

  if (item.fields?.length) {
    return gradeFields(given, item.fields);
  }

  const elements = item.elements ?? [];
  if (!elements.length) return empty;
  const roles = elements.map((element) => element.rol);
  if (roles.some((rol) => labeledValue(given, rol, roles) && !elementHit(given, elements.find((element) => element.rol === rol)!, roles))) {
    return { ratio: 0, ok: false, matched: [], missing: roles };
  }
  const matched = elements.filter((element) => elementHit(given, element, roles)).map((element) => element.rol);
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
