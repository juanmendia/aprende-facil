import type { AnswerStep, HandwrittenTopic, PracticeItem } from "../lib/pedagogy-types";
import { mat07u3t1 } from "./mat-07-u3-t1";
import { mat10u2t1 } from "./mat-10-u2-t1";
import { mat10u2t2 } from "./mat-10-u2-t2";
import { mat11u1t3 } from "./mat-11-u1-t3";
import { mat11u2t3 } from "./mat-11-u2-t3";
import { mat12u4t1 } from "./mat-12-u4-t1";
import { mat12u4t2 } from "./mat-12-u4-t2";

const topics: HandwrittenTopic[] = [mat07u3t1, mat10u2t1, mat10u2t2, mat11u1t3, mat11u2t3, mat12u4t1, mat12u4t2];

export const ola1RestChecks: Record<string, (answer: string) => boolean> = {};

for (const topic of topics) {
  const items = [...topic.content.diagnostic, ...topic.content.practice, ...topic.content.miniCheck, ...topic.exams.A.items, ...topic.exams.B.items];
  for (const item of items) {
    const fields: Array<[string, PracticeItem | AnswerStep]> = item.steps?.length
      ? item.steps.map((step) => [`${item.id}::${step.id}`, step])
      : [[item.id, item]];
    for (const [id, field] of fields) {
      if (field.check) ola1RestChecks[id] = field.check;
    }
  }
}
