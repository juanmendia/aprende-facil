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

function keysOf(expected: string, accepted?: string[]) {
  return [expected, ...(accepted ?? [])];
}

export function answersMatch(
  given: string,
  expected: string,
  answerType?: string,
  options?: { accepted?: string[]; expectedUnit?: string; requireForm?: boolean; requireOrder?: boolean },
) {
  if (!given.trim()) return false;
  const keys = keysOf(expected, options?.accepted);
  if (answerType === "mc") return keys.some((key) => choiceAnswersMatch(given, key));
  if (answerType === "numeric" || answerType === "expression") {
    return keys.some((key) =>
      numericAnswersMatch(given, key, { expectedUnit: options?.expectedUnit, requireForm: options?.requireForm }),
    );
  }
  if (keys.some((key) => choiceAnswersMatch(given, key) || normalizeAnswer(given) === normalizeAnswer(key))) {
    return true;
  }
  if (keys.some((key) => numericAnswersMatch(given, key, { expectedUnit: options?.expectedUnit, requireForm: options?.requireForm }))) {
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

export function matchItem(
  given: string,
  item: Pick<PracticeItem, "answer" | "answerType" | "accepted" | "expectedUnit" | "requireForm" | "requireOrder">,
) {
  return answersMatch(given, item.answer, item.answerType, {
    accepted: item.accepted,
    expectedUnit: item.expectedUnit,
    requireForm: item.requireForm,
    requireOrder: item.requireOrder,
  });
}

export function matchStep(given: string, step: AnswerStep) {
  return answersMatch(given, step.answer, step.answerType, {
    accepted: step.accepted,
    expectedUnit: step.expectedUnit,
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
