import type { MockItem, PracticeItem, PracticeLevel } from "../lib/pedagogy-types";

export function item(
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

export function mockItem(
  base: PracticeItem,
  errorType: MockItem["errorType"],
  points: number,
): MockItem {
  return { ...base, errorType, points };
}
