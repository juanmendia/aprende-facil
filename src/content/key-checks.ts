import { usesContentQualityChecks } from "../lib/content-quality-scope";
import { numericValue } from "../lib/grading-numeric";
import { ola1Checks } from "./ola1-key-checks";
import { ola1RestChecks } from "./ola1-rest-key-checks";
import { pilotoMat07Checks } from "./piloto-mat07-key-checks";
import type { AnswerStep, HandwrittenTopic, PracticeItem } from "../lib/pedagogy-types";

function close(a: number, b: number) {
  return Math.abs(a - b) < 1e-6;
}

function num(answer: string) {
  return numericValue(answer);
}

function passengerSum(answer: string, total: number) {
  const text = answer.toLowerCase().replace(/\s+/g, "");
  const unique = [...new Set([...text.matchAll(/[a-z]/g)].map((match) => match[0]))];
  if (unique.length !== 2 || text.split("=").length !== 2) return false;
  const [u, v] = unique;
  const holds = (left: number, right: number) => {
    const expr = text.replaceAll(u, `(${left})`).replaceAll(v, `(${right})`);
    if (!/^[0-9+\-*/().=]+$/.test(expr)) return false;
    const [lhs, rhs] = expr.split("=");
    try {
      const a = Function(`return (${lhs})`)();
      const b = Function(`return (${rhs})`)();
      return typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-8;
    } catch {
      return false;
    }
  };
  return holds(12, total - 12) && holds(7, total - 7) && holds(0, total) && !holds(12, 12);
}

function pairOf(answer: string) {
  const text = answer.toLowerCase().replace(/[()]/g, " ");
  const labeled = [...text.matchAll(/([xy])\s*=\s*([+-]?\d+(?:[.,]\d+)?(?:\/[+-]?\d+)?)/g)];
  if (labeled.length >= 2) {
    const map = Object.fromEntries(labeled.map((match) => [match[1], match[2]]));
    const x = numericValue(map.x);
    const y = numericValue(map.y);
    if (x != null && y != null) return [x, y] as const;
  }
  const parts = text.split(/[;,]/).map((part) => part.trim()).filter(Boolean);
  if (parts.length !== 2) return null;
  const x = numericValue(parts[0]);
  const y = numericValue(parts[1]);
  if (x == null || y == null) return null;
  return [x, y] as const;
}

function evalPoly(answer: string, x: number) {
  const text = answer
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/y=/g, "")
    .replace(/·/g, "*");
  if (!text || /[^0-9x+\-*/^().]/.test(text)) return null;
  try {
    const fn = new Function("x", `return (${text.replace(/\^/g, "**").replace(/(\d)(x|\()/g, "$1*$2").replace(/\)\(/g, ")*(").replace(/x\(/g, "x*(")});`);
    const value = fn(x);
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

const checks: Record<string, (answer: string) => boolean> = {
  "MAT-08-U3-T2-d2": (answer) => {
    const c = num(answer);
    return c != null && close(6 * 6 + 8 * 8, c * c);
  },
  "MAT-08-U3-T2-p2": (answer) => {
    const c = num(answer);
    return c != null && c > 0 && close(9 * 9 + 12 * 12, c * c);
  },
  "MAT-08-U3-T2-p5": (answer) => {
    const leg = num(answer);
    return leg != null && close(13 * 13 - 5 * 5, leg * leg);
  },
  "MAT-08-U3-T2-p6": (answer) => {
    const text = answer.replace(/\s+/g, "").replace("*", "");
    return text === "6√2" && close(6 * 6 + 6 * 6, 72);
  },
  "MAT-08-U3-T2-p8": (answer) => {
    const value = num(answer);
    return value != null && close(value, 7.5);
  },
  "MAT-08-U3-T2-p9": (answer) => {
    const height = num(answer);
    return height != null && close(50 * 50 - 40 * 40, height * height);
  },
  "MAT-08-U3-T2-p10": (answer) => {
    const distance = num(answer);
    return distance != null && close(6 * 6 + 8 * 8, distance * distance);
  },
  "MAT-08-U3-T2-p11::p11-j": (answer) => {
    const value = num(answer);
    return value != null && close(value, 3 + 4) && 3 + 4 < 8;
  },
  "MAT-08-U3-T2-p12": (answer) => {
    const text = answer.replace(/\s+/g, "").replace("*", "");
    return text === "30√2" && close(30 * 30 + 30 * 30, 1800);
  },
  "MAT-08-U3-T2-m2": (answer) => {
    const leg = num(answer);
    return leg != null && close(17 * 17 - 8 * 8, leg * leg);
  },
  "MAT-08-U3-T2-m4": (answer) => {
    const leg = num(answer);
    return leg != null && close(10 * 10 - 8 * 8, leg * leg);
  },
  "MAT-08-U3-T2-A3": (answer) => {
    const c = num(answer);
    return c != null && close(20 * 20 + 21 * 21, c * c);
  },
  "MAT-08-U3-T2-A5": (answer) => {
    const c = num(answer);
    return c != null && close(9 * 9 + 12 * 12, c * c);
  },
  "MAT-08-U3-T2-A6::A6-s": (answer) => close(num(answer) ?? NaN, 9 * 9 + 12 * 12),
  "MAT-08-U3-T2-A6::A6-c": (answer) => close(num(answer) ?? NaN, 16 * 16),
  "MAT-08-U3-T2-A7::A7-p": (answer) => close(num(answer) ?? NaN, 16 * 16 + 12 * 12),
  "MAT-08-U3-T2-A7::A7-d": (answer) => {
    const diagonal = num(answer);
    return diagonal != null && close(16 * 16 + 12 * 12, diagonal * diagonal);
  },
  "MAT-08-U3-T2-A7::A7-r": (answer) => close(num(answer) ?? NaN, 16 + 12 + 20),
  "MAT-08-U3-T2-B4::B4-j": (answer) => close(num(answer) ?? NaN, 180),
  "MAT-08-U3-T2-B3": (answer) => {
    const leg = num(answer);
    return leg != null && close(41 * 41 - 9 * 9, leg * leg);
  },
  "MAT-08-U3-T2-B5": (answer) => {
    const height = num(answer);
    return height != null && close(25 * 25 - 7 * 7, height * height);
  },
  "MAT-08-U3-T2-B7::B7-s": (answer) => close(num(answer) ?? NaN, 18 * 18 + 24 * 24),
  "MAT-08-U3-T2-B7::B7-d": (answer) => {
    const distance = num(answer);
    return distance != null && close(18 * 18 + 24 * 24, distance * distance);
  },
  "MAT-09-U2-T4-d1": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[0] + pair[1], 7) && close(pair[0] - pair[1], 1));
  },
  "MAT-09-U2-T4-p1": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[0] + pair[1], 9) && close(pair[0] - pair[1], 3));
  },
  "MAT-09-U2-T4-p2": (answer) => close(num(answer) ?? NaN, 3) && close((num(answer) ?? NaN) + 2, 5),
  "MAT-09-U2-T4-p4": (answer) => [0, 2, 5].every((x) => close(evalPoly(answer, x) ?? NaN, 11 - x)),
  "MAT-09-U2-T4-p5": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[1], 2 * pair[0] - 1) && close(3 * pair[0] + pair[1], 14));
  },
  "MAT-09-U2-T4-p6": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[1], 4 * pair[0] - 5) && close(pair[1], pair[0] + 4));
  },
  "MAT-09-U2-T4-p8": (answer) => {
    const x = num(answer);
    return x != null && close(x + (x - 4), 18);
  },
  "MAT-09-U2-T4-p9": (answer) => {
    const hens = num(answer);
    return hens != null && close(hens + (20 - hens), 20) && close(2 * hens + 4 * (20 - hens), 56);
  },
  "MAT-09-U2-T4-p11": (answer) => {
    const y = num(answer);
    if (y == null) return false;
    const x = 1 + y;
    return close(x + 2 * y, 16) && close(x - y, 1);
  },
  "MAT-09-U2-T4-p12": (answer) => {
    const x = num(answer);
    return x != null && close(2 * x + 1, -x + 7);
  },
  "MAT-09-U2-T4-m1": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[0], 3) && close(pair[0] + pair[1], 5));
  },
  "MAT-09-U2-T4-m4": (answer) => {
    const price = num(answer);
    if (price == null) return false;
    const juice = 800 - price;
    return close(3 * price + 2 * juice, 2100);
  },
  "MAT-09-U2-T4-A1": (answer) => {
    const text = answer.replace(/\s+/g, "").toLowerCase();
    return text === "x-y=5" || text === "x=y+5" || text === "y=x-5";
  },
  "MAT-09-U2-T4-A7::A7-p": (answer) => passengerSum(answer, 30),
  "MAT-09-U2-T4-A2": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[0] + pair[1], 10) && close(pair[0] - pair[1], 2));
  },
  "MAT-09-U2-T4-A3": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[1], pair[0] + 3) && close(2 * pair[0] + pair[1], 12));
  },
  "MAT-09-U2-T4-A5": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(2 * pair[0] + 3 * pair[1], 13) && close(4 * pair[0] - 3 * pair[1], 5));
  },
  "MAT-09-U2-T4-A6": (answer) => {
    const y = num(answer);
    if (y == null) return false;
    const x = y - 1;
    return close(y, -2 * x + 7);
  },
  "MAT-09-U2-T4-A7::A7-s": (answer) => close(num(answer) ?? NaN, 150 * 15),
  "MAT-09-U2-T4-A7::A7-a": (answer) => {
    const adults = num(answer);
    return adults != null && close(adults + (30 - adults), 30) && close(400 * adults + 250 * (30 - adults), 9750);
  },
  "MAT-09-U2-T4-B3": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[1], 5 * pair[0] - 4) && close(pair[1], 2 * pair[0] + 5));
  },
  "MAT-09-U2-T4-B4::B4-j": (answer) => close(num(answer) ?? NaN, 2 * 2),
  "MAT-09-U2-T4-B6::B6-n": (answer) => close(num(answer) ?? NaN, 1),
  "MAT-09-U2-T4-B5": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(3 * pair[0] + pair[1], 11) && close(pair[0] - pair[1], 1));
  },
  "MAT-09-U2-T4-B7::B7-p": (answer) => close(num(answer) ?? NaN, 34 / 2),
  "MAT-09-U2-T4-B7::B7-l": (answer) => {
    const length = num(answer);
    return length != null && close(length + (length - 5), 17);
  },
  "MAT-10-U3-T1-d1": (answer) => close(num(answer) ?? NaN, 2),
  "MAT-10-U3-T1-d3": (answer) => close(num(answer) ?? NaN, 25 - 24),
  "MAT-10-U3-T1-d4": (answer) => close(num(answer) ?? NaN, 6 / 2),
  "MAT-10-U3-T1-p1": (answer) => close(num(answer) ?? NaN, -7),
  "MAT-10-U3-T1-p3": (answer) => close(num(answer) ?? NaN, -8 / 2),
  "MAT-10-U3-T1-p4": (answer) => close(num(answer) ?? NaN, 1) && close(4 - 4, 0),
  "MAT-10-U3-T1-p5": (answer) => {
    const roots = answer.split(/,| y /).map((part) => num(part.trim()));
    return (
      roots.length === 2 &&
      roots[0] != null &&
      roots[1] != null &&
      roots[0] !== roots[1] &&
      roots.every((x) => x != null && close(x * x - 5 * x + 6, 0)) &&
      roots[0] <= roots[1]
    );
  },
  "MAT-10-U3-T1-p6": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[0], 5) && close(pair[1], 2));
  },
  "MAT-10-U3-T1-p7": (answer) => [0, 1, 3, 5].every((x) => close(evalPoly(answer, x) ?? NaN, x * x - 6 * x + 8)),
  "MAT-10-U3-T1-p8": (answer) => {
    const value = num(answer.replace(/^x\s*=\s*/i, ""));
    return value != null && close(value, 8 / 4);
  },
  "MAT-10-U3-T1-p9": (answer) => {
    const x = num(answer);
    return x != null && close(x, 5) && close(x * (10 - x), 25);
  },
  "MAT-10-U3-T1-p10": (answer) => [0, 1, 2].every((x) => close(evalPoly(answer, x) ?? NaN, x * x + 4 * x + 1)),
  "MAT-10-U3-T1-p11::p11-t": (answer) => close(num(answer) ?? NaN, 16 / 8),
  "MAT-10-U3-T1-p11::p11-h": (answer) => {
    const height = num(answer);
    return height != null && close(-4 * 4 + 16 * 2, height);
  },
  "MAT-10-U3-T1-m1": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[0], 0) && close(pair[1], 0));
  },
  "MAT-10-U3-T1-m2": (answer) => close(num(answer) ?? NaN, 16 - 40),
  "MAT-10-U3-T1-m4": (answer) => close(num(answer) ?? NaN, -9 + 18 - 5),
  "MAT-10-U3-T1-A1::A1-a": (answer) => close(num(answer) ?? NaN, -2),
  "MAT-10-U3-T1-A2::A2-d": (answer) => close(num(answer) ?? NaN, 36 - 36),
  "MAT-10-U3-T1-A2::A2-n": (answer) => close(num(answer) ?? NaN, 1),
  "MAT-10-U3-T1-A3": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[0], 1) && close(pair[1], 1 - 2 - 3));
  },
  "MAT-10-U3-T1-A4::A4-r": (answer) => {
    const roots = answer.split(/,| y /).map((part) => num(part.trim()));
    return roots.length === 2 && roots.every((x) => x != null && close(x * x - 2 * x - 3, 0));
  },
  "MAT-10-U3-T1-A4::A4-f": (answer) => [0, 2, 4].every((x) => close(evalPoly(answer, x) ?? NaN, x * x - 2 * x - 3)),
  "MAT-10-U3-T1-A5": (answer) => [0, 1, 3].every((x) => close(evalPoly(answer, x) ?? NaN, x * x - 2 * x - 3)),
  "MAT-10-U3-T1-A6::A6-c": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[0], 0) && close(pair[1], -3));
  },
  "MAT-10-U3-T1-A7::A7-x": (answer) => close(num(answer) ?? NaN, 6 / 2),
  "MAT-10-U3-T1-A7::A7-h": (answer) => close(num(answer) ?? NaN, -9 + 18),
  "MAT-10-U3-T1-B1": (answer) => {
    const pair = pairOf(answer);
    return Boolean(pair && close(pair[0], -4) && close(pair[1], -5));
  },
  "MAT-10-U3-T1-B2": (answer) => close(num(answer) ?? NaN, 0) && 1 - 24 < 0,
  "MAT-10-U3-T1-B3": (answer) => {
    const roots = answer.split(/,| y /).map((part) => num(part.trim()));
    return roots.length === 2 && roots.every((x) => x != null && close(x * x - 9, 0));
  },
  "MAT-10-U3-T1-B4::B4-x": (answer) => close(num(answer) ?? NaN, -4 / 4),
  "MAT-10-U3-T1-B4::B4-y": (answer) => close(num(answer) ?? NaN, 2 - 4 - 1),
  "MAT-10-U3-T1-B5": (answer) => [0, 1, 2].every((x) => close(evalPoly(answer, x) ?? NaN, 2 * (x - 1) * (x - 3))),
  "MAT-10-U3-T1-B7::B7-x": (answer) => close(num(answer) ?? NaN, 6),
  "MAT-10-U3-T1-B7::B7-p": (answer) => close(num(answer) ?? NaN, 6 * 6),
};

Object.assign(checks, ola1Checks);
Object.assign(checks, ola1RestChecks);
Object.assign(checks, pilotoMat07Checks);

function attachField<T extends PracticeItem | AnswerStep>(field: T, id: string) {
  const check = checks[id];
  if (check) field.check = check;
}

export function attachKeyChecks(topic: HandwrittenTopic) {
  const items = [
    ...topic.content.diagnostic,
    ...topic.content.practice,
    ...topic.content.miniCheck,
    ...topic.exams.A.items,
    ...topic.exams.B.items,
  ];
  for (const item of items) {
    if (usesContentQualityChecks(topic.content.topicId)) {
      if (item.answerType === "numeric" && !item.expectedUnit) item.unitless = true;
      for (const step of item.steps ?? []) {
        if (step.answerType === "numeric" && !step.expectedUnit) step.unitless = true;
      }
    }
    attachField(item, item.id);
    for (const step of item.steps ?? []) attachField(step, `${item.id}::${step.id}`);
  }
  return topic;
}

export function keyCheckOf(id: string) {
  return checks[id];
}
