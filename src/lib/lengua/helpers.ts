import type { PracticeItem, PracticeLevel } from "@/lib/pedagogy-types";

export type Hint4 = [string, string, string, string];

export type ItemDraft = {
  level: PracticeLevel;
  statement: string;
  answer: string;
  explanation: string;
  hints: Hint4;
  choices?: string[];
  errorTags?: string[];
};

export function toItems(topicId: string, prefix: string, drafts: ItemDraft[]): PracticeItem[] {
  return drafts.map((draft, index) => ({
    id: `${topicId}-${prefix}${index}`,
    level: draft.level,
    statement: draft.statement,
    answerType: draft.choices ? "mc" : "text",
    choices: draft.choices,
    answer: draft.answer,
    explanation: draft.explanation,
    hints: draft.hints,
    errorTags: draft.errorTags ?? ["conceptual"],
  }));
}

export function mc(
  level: PracticeLevel,
  statement: string,
  choices: string[],
  answer: string,
  explanation: string,
  hints: Hint4,
): ItemDraft {
  return { level, statement, choices, answer, explanation, hints, errorTags: ["conceptual"] };
}

export function tx(
  level: PracticeLevel,
  statement: string,
  answer: string,
  explanation: string,
  hints: Hint4,
  errorTags: string[] = ["justificacion"],
): ItemDraft {
  return { level, statement, answer, explanation, hints, errorTags };
}
