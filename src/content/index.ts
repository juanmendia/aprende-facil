import type { HandwrittenTopic } from "../lib/pedagogy-types";
import { attachKeyChecks } from "./key-checks";
import { mat07u2t2 } from "./mat-07-u2-t2";
import { mat08u1t2 } from "./mat-08-u1-t2";
import { mat08u2t1 } from "./mat-08-u2-t1";
import { mat08u3t2 } from "./mat-08-u3-t2";
import { mat09u2t2 } from "./mat-09-u2-t2";
import { mat09u2t4 } from "./mat-09-u2-t4";
import { mat10u3t1 } from "./mat-10-u3-t1";

export const MODEL_TOPIC_IDS = ["MAT-08-U3-T2", "MAT-09-U2-T4", "MAT-10-U3-T1"] as const;

export const OLA1_TOPIC_IDS: readonly string[] = ["MAT-07-U2-T2", "MAT-08-U1-T2", "MAT-08-U2-T1", "MAT-09-U2-T2"];

export const handwrittenTopics: Record<string, HandwrittenTopic> = {
  "MAT-07-U2-T2": attachKeyChecks(mat07u2t2),
  "MAT-08-U1-T2": attachKeyChecks(mat08u1t2),
  "MAT-08-U2-T1": attachKeyChecks(mat08u2t1),
  "MAT-08-U3-T2": attachKeyChecks(mat08u3t2),
  "MAT-09-U2-T2": attachKeyChecks(mat09u2t2),
  "MAT-09-U2-T4": attachKeyChecks(mat09u2t4),
  "MAT-10-U3-T1": attachKeyChecks(mat10u3t1),
};

export function getHandwrittenTopic(topicId: string) {
  return handwrittenTopics[topicId] ?? null;
}
