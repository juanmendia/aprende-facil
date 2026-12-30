import type { HandwrittenTopic } from "../lib/pedagogy-types";
import { attachKeyChecks } from "./key-checks";
import { mat08u3t2 } from "./mat-08-u3-t2";
import { mat09u2t4 } from "./mat-09-u2-t4";
import { mat10u3t1 } from "./mat-10-u3-t1";

export const MODEL_TOPIC_IDS = ["MAT-08-U3-T2", "MAT-09-U2-T4", "MAT-10-U3-T1"] as const;

export const handwrittenTopics: Record<string, HandwrittenTopic> = {
  "MAT-08-U3-T2": attachKeyChecks(mat08u3t2),
  "MAT-09-U2-T4": attachKeyChecks(mat09u2t4),
  "MAT-10-U3-T1": attachKeyChecks(mat10u3t1),
};

export function getHandwrittenTopic(topicId: string) {
  return handwrittenTopics[topicId] ?? null;
}
