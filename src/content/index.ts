import type { HandwrittenTopic } from "../lib/pedagogy-types";
import { attachKeyChecks } from "./key-checks";
import { mat07u1t2 } from "./mat-07-u1-t2";
import { mat07u2t1 } from "./mat-07-u2-t1";
import { mat07u2t2 } from "./mat-07-u2-t2";
import { mat07u2t3 } from "./mat-07-u2-t3";
import { mat07u3t1 } from "./mat-07-u3-t1";
import { mat10u2t1 } from "./mat-10-u2-t1";
import { mat10u2t2 } from "./mat-10-u2-t2";
import { mat11u1t3 } from "./mat-11-u1-t3";
import { mat11u2t3 } from "./mat-11-u2-t3";
import { mat12u4t1 } from "./mat-12-u4-t1";
import { mat12u4t2 } from "./mat-12-u4-t2";
import { mat08u1t2 } from "./mat-08-u1-t2";
import { mat08u2t1 } from "./mat-08-u2-t1";
import { mat08u3t2 } from "./mat-08-u3-t2";
import { mat09u2t2 } from "./mat-09-u2-t2";
import { mat09u2t4 } from "./mat-09-u2-t4";
import { mat10u3t1 } from "./mat-10-u3-t1";

export const MODEL_TOPIC_IDS = ["MAT-08-U3-T2", "MAT-09-U2-T4", "MAT-10-U3-T1"] as const;

export const OLA1_TOPIC_IDS: readonly string[] = [
  "MAT-07-U2-T2",
  "MAT-07-U3-T1",
  "MAT-08-U1-T2",
  "MAT-08-U2-T1",
  "MAT-09-U2-T2",
  "MAT-10-U2-T1",
  "MAT-10-U2-T2",
  "MAT-11-U1-T3",
  "MAT-11-U2-T3",
  "MAT-12-U4-T1",
  "MAT-12-U4-T2",
];

export const PILOTO_MAT07_IDS: readonly string[] = ["MAT-07-U2-T1", "MAT-07-U2-T3", "MAT-07-U1-T2"];

export const handwrittenTopics: Record<string, HandwrittenTopic> = {
  "MAT-07-U1-T2": attachKeyChecks(mat07u1t2),
  "MAT-07-U2-T1": attachKeyChecks(mat07u2t1),
  "MAT-07-U2-T2": attachKeyChecks(mat07u2t2),
  "MAT-07-U2-T3": attachKeyChecks(mat07u2t3),
  "MAT-07-U3-T1": attachKeyChecks(mat07u3t1),
  "MAT-10-U2-T1": attachKeyChecks(mat10u2t1),
  "MAT-10-U2-T2": attachKeyChecks(mat10u2t2),
  "MAT-11-U1-T3": attachKeyChecks(mat11u1t3),
  "MAT-11-U2-T3": attachKeyChecks(mat11u2t3),
  "MAT-12-U4-T1": attachKeyChecks(mat12u4t1),
  "MAT-12-U4-T2": attachKeyChecks(mat12u4t2),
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
