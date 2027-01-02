import { choiceAnswersMatch, numericAnswersMatch, numericValue } from "@/lib/grading-numeric";
import type { AnswerStep, PracticeItem } from "@/lib/pedagogy-types";

export { shuffleChoices, shuffleChoicesForItem } from "@/lib/choice-order";
export { numericValue };

function foldLite(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/\s+/g, " ")
    .replace(/[.!?]+$/g, "");
}

function yesNoValue(value: string) {
  const text = foldLite(value);
  if (text === "si" || text === "verdadero" || text === "v") return "si";
  if (text === "no" || text === "falso" || text === "f") return "no";
  return null;
}

function tokenSort(value: string) {
  return foldLite(value)
    .replace(/,/g, " ")
    .replace(/\by\b/g, " ")
    .split(" ")
    .filter(Boolean)
    .sort()
    .join(" ");
}

export function normalizeAnswer(value: string) {
  return foldLite(value).replace(",", ".");
}

function passengerEquation(answer: string, total: number) {
  const compact = answer.toLowerCase().replace(/\s+/g, "").replace(/[−–—]/g, "-");
  const piece = compact.match(/[a-z](?:[+\-][a-z])?=[0-9+\-a-z]+|[0-9]+=[a-z][+\-][a-z]|[a-z]=[0-9]+[+\-][a-z]/)?.[0] ?? compact;
  const text = piece;
  const unique = [...new Set([...text.matchAll(/[a-z]/g)].map((match) => match[0]))];
  if (unique.length !== 2 || text.split("=").length !== 2) return false;
  const [u, v] = unique;
  const holds = (left: number, right: number) => {
    const expr = text.replaceAll(u, `(${left})`).replaceAll(v, `(${right})`);
    if (!/^[0-9+\-*/().=]+$/.test(expr)) return false;
    const [lhs, rhs] = expr.split("=");
    try {
      const a = Function(`return (${lhs})`)();
      const b = Function(`return (${rhs})`)();
      return typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-8;
    } catch {
      return false;
    }
  };
  return holds(12, total - 12) && holds(7, total - 7) && !holds(12, 12);
}

function keysOf(expected: string, accepted?: string[]) {
  return [expected, ...(accepted ?? [])];
}

export function answersMatch(
  given: string,
  expected: string,
  answerType?: string,
  options?: { accepted?: string[]; expectedUnit?: string; requireForm?: boolean | string; requireOrder?: boolean; unitless?: boolean },
) {
  if (!given.trim()) return false;
  if (canonicalPhrase(given) === canonicalPhrase(expected) && canonicalPhrase(expected) !== foldLite(given)) return true;
  const keys = keysOf(expected, options?.accepted);
  if (answerType === "mc") return keys.some((key) => choiceAnswersMatch(given, key));
  if (expected.replace(/\s+/g, "") === "a+e=30" || options?.accepted?.includes("a=30-e")) {
    return passengerEquation(given, 30);
  }
  if (answerType === "numeric" || answerType === "expression") {
    const normalizedGiven = given.replace(/^\s*f\s*\(\s*x\s*\)\s*=/i, "y=");
    return keys.some((key) =>
      numericAnswersMatch(normalizedGiven, key, { expectedUnit: options?.expectedUnit, requireForm: options?.requireForm, unitless: options?.unitless }),
    );
  }
  if (keys.some((key) => choiceAnswersMatch(given, key) || normalizeAnswer(given) === normalizeAnswer(key))) {
    return true;
  }
  const givenExpr = given.toLowerCase().replace(/\s+/g, "").replace(/^f\(x\)=/, "y=");
  if (keys.some((key) => key.toLowerCase().replace(/\s+/g, "") === givenExpr || key.toLowerCase().replace(/\s+/g, "") === given.toLowerCase().replace(/\s+/g, "").replace(/^y=/, "f(x)="))) {
    return true;
  }
  if (keys.some((key) => numericAnswersMatch(given, key, { expectedUnit: options?.expectedUnit, requireForm: options?.requireForm, unitless: options?.unitless }))) {
    return true;
  }
  const yesA = yesNoValue(given);
  if (yesA && keys.some((key) => yesNoValue(key) === yesA)) return true;
  if (
    !options?.requireOrder &&
    keys.some(
      (key) =>
        !/[()]/.test(key) &&
        tokenSort(given) === tokenSort(key) &&
        tokenSort(key).includes(" "),
    )
  ) {
    return true;
  }
  return false;
}

function canonicalPhrase(value: string) {
  const text = foldLite(value);
  if (text === "infinitas soluciones" || text === "infinitas") return "infinitas";
  if (text === "ninguna solucion" || text === "no tiene solucion" || text === "ninguna") return "ninguna";
  if (text === "una solucion" || text === "una") return "una";
  if (text === "es creciente" || text === "creciente") return "creciente";
  if (text === "es decreciente" || text === "decreciente") return "decreciente";
  return text;
}

export function matchItem(
  given: string,
  item: Pick<PracticeItem, "unitless" | "answer" | "answerType" | "accepted" | "expectedUnit" | "requireForm" | "requireOrder" | "check" | "openCheck">,
) {
  if (item.openCheck && item.check) return item.check(given);
  if (canonicalPhrase(given) === canonicalPhrase(item.answer) && canonicalPhrase(item.answer) !== foldLite(given)) {
    return true;
  }
  const accepted = [...(item.accepted ?? [])];
  return answersMatch(given, item.answer, item.answerType, {
    accepted,
    expectedUnit: item.expectedUnit,
    unitless: item.unitless,
    requireForm: item.requireForm,
    requireOrder: item.requireOrder,
  }) || accepted.some((variant) => canonicalPhrase(given) === canonicalPhrase(variant));
}

export function matchStep(given: string, step: AnswerStep) {
  return answersMatch(given, step.answer, step.answerType, {
    accepted: step.accepted,
    expectedUnit: step.expectedUnit,
    unitless: step.unitless,
    requireForm: step.requireForm,
    requireOrder: step.requireOrder,
  });
}

export function gradeItemResponse(
  item: PracticeItem,
  given: string,
  stepAnswers?: Record<string, string>,
) {
  if (item.steps?.length) {
    const earned = item.steps.reduce((sum, step) => {
      const value = stepAnswers?.[step.id] ?? "";
      return sum + (matchStep(value, step) ? step.points : 0);
    }, 0);
    const total = item.steps.reduce((sum, step) => sum + step.points, 0);
    return { ok: earned === total && total > 0, earned, total };
  }
  const ok = matchItem(given, item);
  return { ok, earned: ok ? 1 : 0, total: 1 };
}
