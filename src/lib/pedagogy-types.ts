export type PracticeLevel = "base" | "estandar" | "desafio";

export type PracticeItem = {
  id: string;
  level: PracticeLevel;
  statement: string;
  answerType: "numeric" | "expression" | "text" | "mc";
  choices?: string[];
  answer: string;
  explanation: string;
  hints: [string, string, string, string];
  errorTags: string[];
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
};

export type MockItem = PracticeItem & {
  errorType: "conceptual" | "procedimiento" | "calculo" | "justificacion";
  points: number;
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
