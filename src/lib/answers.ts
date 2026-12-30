import { choiceAnswersMatch, numericAnswersMatch, numericValue } from "@/lib/grading-numeric";

export { shuffleChoices, shuffleChoicesForItem } from "@/lib/choice-order";
export { numericValue };

function foldLite(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ").replace(/[.!?]+$/g, "");
}

function yesNoValue(value: string) {
  const text = foldLite(value);
  if (text === "si" || text === "sí") return "si";
  if (text === "no") return "no";
  return null;
}

export function normalizeAnswer(value: string) {
  return foldLite(value).replace(",", ".");
}

export function answersMatch(given: string, expected: string, answerType?: string) {
  if (!given.trim()) return false;
  if (answerType === "mc") return choiceAnswersMatch(given, expected);
  if (answerType === "numeric" || answerType === "expression") {
    return numericAnswersMatch(given, expected);
  }
  if (numericAnswersMatch(given, expected)) return true;
  if (choiceAnswersMatch(given, expected)) return true;
  const yesA = yesNoValue(given);
  const yesB = yesNoValue(expected);
  if (yesA && yesB) return yesA === yesB;
  return normalizeAnswer(given) === normalizeAnswer(expected);
}
