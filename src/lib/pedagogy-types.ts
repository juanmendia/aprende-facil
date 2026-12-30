export type PracticeLevel = "base" | "estandar" | "desafio";

export type Rubric = {
  criteria: { name: string; description: string }[];
  modelAnswer: string;
  fragment?: string;
  minWords: number;
};

export type PracticeItem = {
  id: string;
  level: PracticeLevel;
  statement: string;
  answerType: "numeric" | "expression" | "text" | "mc";
  choices?: string[];
  answer: string;
  accepted?: string[];
  keywords?: string[];
  elements?: { rol: string; valor: string[] }[];
  fields?: { rol: string; valor: string[]; label?: string }[];
  forbidden?: string[];
  copies?: string[];
  valid?: string[];
  invalid?: { text: string; ratio: number }[];
  partial?: { text: string; ratio: number }[];
  singleAnswer?: boolean;
  explanation: string;
  hints: [string, string, string, string];
  errorTags: string[];
  selfCheck?: boolean;
  rubric?: Rubric;
  minWords?: number;
  flexible?: boolean;
};

export type ReadingText = {
  id: string;
  title: string;
  source: string;
  kind: "prosa" | "poema";
  body: string;
};

export type LessonBlock = {
  title: string;
  body: string;
};

export type TopicContent = {
  topicId: string;
  diagnostic: PracticeItem[];
  summary60s: string;
  microSteps: LessonBlock[];
  workedExamples: LessonBlock[];
  typicalErrors: string[];
  practice: PracticeItem[];
  cheatSheet: string;
  miniCheck: PracticeItem[];
  studyTogether: string;
  preview: string;
  readings?: ReadingText[];
};

export type MockItem = PracticeItem & {
  errorType: "conceptual" | "procedimiento" | "calculo" | "justificacion" | "normativa";
  points?: number;
  kind?: "comprension" | "desarrollo" | "analisis" | "produccion";
};

export type MockExam = {
  id: string;
  topicIds: string[];
  variant: "A" | "B" | "I";
  title: string;
  suggestedMinutes: number;
  items: MockItem[];
};
