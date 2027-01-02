export type PracticeLevel = "base" | "estandar" | "desafio";

export type Rubric = {
  criteria: { name: string; description: string }[];
  modelAnswer: string;
  fragment?: string;
  minWords: number;
};

export type AnswerStep = {
  id: string;
  prompt: string;
  answer: string;
  accepted?: string[];
  invalid?: string[];
  answerType?: "numeric" | "expression" | "text" | "mc";
  expectedUnit?: string;
  requireForm?: boolean | "factored" | "canonical" | "polynomial" | "decimal";
  unitless?: boolean;
  requireOrder?: boolean;
  check?: (answer: string) => boolean;
  points: number;
};

export type MathSelfCheck = {
  prompt: string;
  rubric: string[];
  modelAnswer: string;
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
  invalid?: string[] | { text: string; ratio: number }[];
  partial?: { text: string; ratio: number }[];
  singleAnswer?: boolean;
  expectedUnit?: string;
  requireForm?: boolean | "factored" | "canonical" | "polynomial" | "decimal";
  unitless?: boolean;
  requireOrder?: boolean;
  check?: (answer: string) => boolean;
  openCheck?: boolean;
  steps?: AnswerStep[];
  figure?: string;
  explanation: string;
  hints: [string, string, string, string];
  errorTags: string[];
  selfCheck?: boolean | MathSelfCheck;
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
  figure?: string;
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
  points: number;
  kind?: "comprension" | "desarrollo" | "analisis" | "produccion";
};

export type MockExam = {
  id: string;
  topicIds: string[];
  variant: "A" | "B" | "I";
  title: string;
  suggestedMinutes: number;
  maxPoints: number;
  items: MockItem[];
};

export type HandwrittenTopic = {
  content: TopicContent;
  exams: { A: MockExam; B: MockExam };
};
