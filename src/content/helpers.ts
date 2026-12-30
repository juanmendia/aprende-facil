import type { AnswerStep, MockItem, PracticeItem, PracticeLevel } from "../lib/pedagogy-types";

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
    accepted: extra?.accepted,
    invalid: extra?.invalid,
    expectedUnit: extra?.expectedUnit,
    requireForm: extra?.requireForm,
    steps: extra?.steps,
    figure: extra?.figure,
    explanation,
    hints,
    errorTags: extra?.errorTags ?? ["procedimiento"],
  };
}

export function step(
  id: string,
  prompt: string,
  answer: string,
  points: number,
  extra?: Partial<AnswerStep>,
): AnswerStep {
  return {
    id,
    prompt,
    answer,
    points,
    accepted: extra?.accepted,
    invalid: extra?.invalid,
    answerType: extra?.answerType ?? "text",
    expectedUnit: extra?.expectedUnit,
  };
}

export function mockItem(
  base: PracticeItem,
  errorType: MockItem["errorType"],
  points: number,
): MockItem {
  return { ...base, errorType, points };
}
