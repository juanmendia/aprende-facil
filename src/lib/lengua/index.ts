import { toItems } from "@/lib/lengua/helpers";
import { year07, type LenguaPack } from "@/lib/lengua/year-07";
import { year08 } from "@/lib/lengua/year-08";
import { year09 } from "@/lib/lengua/year-09";
import { year10 } from "@/lib/lengua/year-10";
import { year11 } from "@/lib/lengua/year-11";
import { year12 } from "@/lib/lengua/year-12";
import type { TopicContent } from "@/lib/pedagogy-types";

export const lenguaPacks: Record<string, LenguaPack> = {
  ...year07,
  ...year08,
  ...year09,
  ...year10,
  ...year11,
  ...year12,
};

export function getLenguaContent(topicId: string, variant = 1): TopicContent | null {
  const pack = lenguaPacks[topicId];
  if (!pack) return null;
  const practice = toItems(topicId, `p-v${variant}-`, pack.items);
  const rotated =
    variant === 1
      ? practice
      : [...practice.slice(variant % practice.length), ...practice.slice(0, variant % practice.length)];
  const diagnostic = toItems(topicId, "d", pack.items.slice(0, 4)).map((item) => ({
    ...item,
    level: "base" as const,
  }));
  const miniCheck = toItems(topicId, "m", pack.items.slice(4, 10));
  return {
    topicId,
    diagnostic,
    summary60s: pack.summary60s,
    microSteps: pack.microSteps,
    workedExamples: pack.workedExamples,
    typicalErrors: pack.typicalErrors,
    practice: rotated,
    cheatSheet: pack.cheatSheet,
    miniCheck,
    studyTogether: pack.studyTogether,
    preview: pack.preview,
  };
}
