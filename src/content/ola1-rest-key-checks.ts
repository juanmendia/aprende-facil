import { numericValue } from "../lib/grading-numeric";

function close(a: number, b: number) {
  return Math.abs(a - b) < 1e-6;
}

function valueOf(answer: string) {
  return numericValue(answer.replace(/[−–—]/g, "-"));
}

function sameNumber(answer: string, expected: number) {
  const got = valueOf(answer);
  return got != null && close(got, expected);
}

function evalAt(answer: string, x: number) {
  const text = answer
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/^f\(x\)=/, "")
    .replace(/^y=/, "")
    .replace(/·/g, "*");
  if (!text || /[^0-9x+\-*/^().]/.test(text)) return null;
  try {
    const fn = new Function(
      "x",
      "return (" +
        text
          .replace(/\^/g, "**")
          .replace(/(\d)(x|\()/g, "$1*$2")
          .replace(/\)\(/g, ")*(")
          .replace(/\)x/g, ")*x")
          .replace(/x\(/g, "x*(") +
        ")",
    );
    const value = fn(x);
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

function samePoly(answer: string, expected: (x: number) => number) {
  return [-2, -1, 0, 1, 2, 3, 4].every((x) => {
    const want = expected(x);
    if (!Number.isFinite(want)) return true;
    return close(evalAt(answer, x) ?? NaN, want);
  });
}

function sameLine(answer: string, expected: string) {
  const got = answer.toLowerCase().replace(/\s+/g, "").replace("−", "-");
  return got === expected || got === expected.replace("y=", "f(x)=");
}

function sameInequality(answer: string, expected: string) {
  return answer.toLowerCase().replace(/\s+/g, "") === expected;
}

function polyValue(coeffs: number[], x: number) {
  return coeffs.reduce((sum, coef, power) => sum + coef * x ** power, 0);
}

function remainder(coeffs: number[], root: number) {
  return polyValue(coeffs, root);
}

function derivativeAt(fn: (x: number) => number, x: number) {
  const h = 1e-4;
  return (fn(x + h) - fn(x - h)) / (2 * h);
}

function sameDerivative(answer: string, fn: (x: number) => number) {
  return [-1.5, -0.5, 0.5, 1.5, 2.5].every((x) => {
    const got = evalAt(answer, x);
    const want = derivativeAt(fn, x);
    return got != null && Math.abs(got - want) < 1e-4 * Math.max(1, Math.abs(want));
  });
}

function limitNear(fn: (x: number) => number, point: number) {
  const direct = fn(point);
  if (Number.isFinite(direct)) return direct;
  return fn(point + 1e-7);
}

function farLimit(fn: (x: number) => number) {
  return fn(1e8);
}

function sameLimit(answer: string, expected: number) {
  const got = valueOf(answer);
  return got != null && Math.abs(got - expected) < 1e-4;
}

export const ola1RestChecks: Record<string, (answer: string) => boolean> = {
  "MAT-07-U3-T1-d1": (answer) => sameNumber(answer, (900 / 3) * 5),
  "MAT-07-U3-T1-d2": (answer) => sameNumber(answer, (4 * 6) / 8),
  "MAT-07-U3-T1-d4": (answer) => sameNumber(answer, (180 / 3) * 5),
  "MAT-07-U3-T1-p1": (answer) => sameNumber(answer, (1600 / 2) * 5),
  "MAT-07-U3-T1-p2": (answer) => sameNumber(answer, (200 / 4) * 6),
  "MAT-07-U3-T1-p4": (answer) => sameNumber(answer, 80 * 3),
  "MAT-07-U3-T1-p5": (answer) => sameNumber(answer, (1 * 12) / 3),
  "MAT-07-U3-T1-p6": (answer) => sameNumber(answer, 3 * 200),
  "MAT-07-U3-T1-p8": (answer) => sameNumber(answer, (240 / 4) * 7),
  "MAT-07-U3-T1-p9": (answer) => sameNumber(answer, (200 / 5) * 8),
  "MAT-07-U3-T1-p10": (answer) => sameNumber(answer, (3 * 8) / 6),
  "MAT-07-U3-T1-p11": (answer) => sameNumber(answer, (6 * 50) / 100),
  "MAT-07-U3-T1-m1": (answer) => sameNumber(answer, (2000 / 4) * 7),
  "MAT-07-U3-T1-m2": (answer) => sameNumber(answer, (8 * 6) / 12),
  "MAT-07-U3-T1-m3": (answer) => sameNumber(answer, 5 * 100),
  "MAT-07-U3-T1-A1": (answer) => sameNumber(answer, (1800 / 3) * 5),
  "MAT-07-U3-T1-A3": (answer) => sameNumber(answer, (5 * 12) / 10),
  "MAT-07-U3-T1-A4::A4-e": (answer) => sameNumber(answer, 100),
  "MAT-07-U3-T1-A4::A4-r": (answer) => sameNumber(answer, 2 * 100),
  "MAT-07-U3-T1-A5": (answer) => sameNumber(answer, (150 / 3) * 8),
  "MAT-07-U3-T1-A7::A7-u": (answer) => sameNumber(answer, 120 / 4),
  "MAT-07-U3-T1-A7::A7-t": (answer) => sameNumber(answer, (120 / 4) * 7),
  "MAT-07-U3-T1-B1": (answer) => sameNumber(answer, (2500 / 5) * 8),
  "MAT-07-U3-T1-B2": (answer) => sameNumber(answer, (6 * 9) / 18),
  "MAT-07-U3-T1-B3": (answer) => sameNumber(answer, (350 / 5) * 8),
  "MAT-07-U3-T1-B4::B4-a": (answer) => sameNumber(answer, 2 * 2),
  "MAT-07-U3-T1-B4::B4-b": (answer) => sameNumber(answer, 4 * 4),
  "MAT-07-U3-T1-B5": (answer) => sameNumber(answer, 8 * 25),
  "MAT-07-U3-T1-B7::B7-p": (answer) => sameNumber(answer, 2 * 9),
  "MAT-07-U3-T1-B7::B7-h": (answer) => sameNumber(answer, (2 * 9) / 6),

  "MAT-10-U2-T1-d1": (answer) => sameNumber(answer, 3) && polyValue([7, -2, 0, 4], 1) !== 0,
  "MAT-10-U2-T1-d2": (answer) => samePoly(answer, (x) => polyValue([-1, 2, 3], x) + polyValue([4, -5, 1], x)),
  "MAT-10-U2-T1-d3": (answer) => sameNumber(answer, polyValue([1, -3, 2], 2)),
  "MAT-10-U2-T1-d4": (answer) => sameNumber(answer, remainder([6, -5, 1], 2)),
  "MAT-10-U2-T1-p1": (answer) => sameNumber(answer, 7),
  "MAT-10-U2-T1-p2": (answer) => samePoly(answer, (x) => polyValue([-2, 1, 3], x) - polyValue([1, -4, 1], x)),
  "MAT-10-U2-T1-p3": (answer) => samePoly(answer, (x) => (x + 5) * (x - 2)),
  "MAT-10-U2-T1-p4": (answer) => sameNumber(answer, polyValue([0, -2, 0, 1], 3)),
  "MAT-10-U2-T1-p5": (answer) => sameNumber(answer, remainder([-4, 3, 1], 1)),
  "MAT-10-U2-T1-p7": (answer) => sameNumber(answer, remainder([6, 5, 1], -2)),
  "MAT-10-U2-T1-p8": (answer) => samePoly(answer, (x) => polyValue([4, -1, 0, 2], x) + polyValue([-4, 0, 3, -1], x)),
  "MAT-10-U2-T1-p9": (answer) => sameNumber(answer, remainder([6, -5, -2, 1], 3)),
  "MAT-10-U2-T1-p10": (answer) => samePoly(answer, (x) => (2 * x - 3) * (x * x + x - 1)),
  "MAT-10-U2-T1-p11": (answer) => samePoly(answer, (x) => (x * x - 1) / (x - 1)),
  "MAT-10-U2-T1-p12": (answer) => sameNumber(answer, 0),
  "MAT-10-U2-T1-m1": (answer) => sameNumber(answer, 5),
  "MAT-10-U2-T1-m2": (answer) => sameNumber(answer, polyValue([0, -1, 3], -1)),
  "MAT-10-U2-T1-m3": (answer) => sameNumber(answer, remainder([-4, 0, 1], 2)),
  "MAT-10-U2-T1-A1": (answer) => sameNumber(answer, 4),
  "MAT-10-U2-T1-A2": (answer) => sameNumber(answer, polyValue([0, 4, 1], 3)),
  "MAT-10-U2-T1-A3": (answer) => samePoly(answer, (x) => polyValue([-2, 3, 1], x) + polyValue([5, -1, 2], x)),
  "MAT-10-U2-T1-A4::A4-v": (answer) => sameNumber(answer, polyValue([10, -7, 1], 2)),
  "MAT-10-U2-T1-A4::A4-r": (answer) => sameNumber(answer, remainder([10, -7, 1], 2)),
  "MAT-10-U2-T1-A5": (answer) => samePoly(answer, (x) => (x + 1) * (x + 6)),
  "MAT-10-U2-T1-A7::A7-a": (answer) => sameNumber(answer, 2) && remainder([-6, 1, 1], 2) === 0,
  "MAT-10-U2-T1-A7::A7-r": (answer) => sameNumber(answer, remainder([-6, 1, 1], 2)),
  "MAT-10-U2-T1-B1": (answer) => sameNumber(answer, -3),
  "MAT-10-U2-T1-B2": (answer) => samePoly(answer, (x) => polyValue([1, 2, 1], x) - polyValue([-5, 2, 0], x)),
  "MAT-10-U2-T1-B3": (answer) => sameNumber(answer, polyValue([-1, -1, 2], 2)),
  "MAT-10-U2-T1-B4::B4-a": (answer) => sameNumber(answer, -3),
  "MAT-10-U2-T1-B4::B4-v": (answer) => sameNumber(answer, polyValue([-6, 1, 1], -3)),
  "MAT-10-U2-T1-B5": (answer) => samePoly(answer, (x) => (3 * x - 1) * (x + 2)),
  "MAT-10-U2-T1-B7::B7-c": (answer) => sameNumber(answer, 0),
  "MAT-10-U2-T1-B7::B7-r": (answer) => sameNumber(answer, remainder([-1, 0, 0, 1], 1)),

  "MAT-10-U2-T2-d1": (answer) => samePoly(answer, (x) => 6 * x + 9),
  "MAT-10-U2-T2-d2": (answer) => samePoly(answer, (x) => x * x - 16),
  "MAT-10-U2-T2-d4": (answer) => {
    const roots = [1, 2, 3, 6].filter((n) => close(n * n - 5 * n + 6, 0) && n > 0);
    return sameNumber(answer, Math.min(...roots));
  },
  "MAT-10-U2-T2-p1": (answer) => samePoly(answer, (x) => 10 * x - 15),
  "MAT-10-U2-T2-p2": (answer) => samePoly(answer, (x) => x * x - 49),
  "MAT-10-U2-T2-p4": (answer) => samePoly(answer, (x) => (x * x - 9) / (x - 3)),
  "MAT-10-U2-T2-p5": (answer) => samePoly(answer, (x) => x * x + 10 * x + 25),
  "MAT-10-U2-T2-p6": (answer) => samePoly(answer, (x) => x * x + 3 * x + 2 * x + 6),
  "MAT-10-U2-T2-p7": (answer) => {
    const root = valueOf(answer);
    return root != null && close(root, 5) && close(root * root - 7 * root + 10, 0) && !close(4 * 4 - 7 * 4 + 10, 0);
  },
  "MAT-10-U2-T2-p8": (answer) => samePoly(answer, (x) => x * x * x - 8),
  "MAT-10-U2-T2-p9": (answer) => samePoly(answer, (x) => 2 * x * x - 8),
  "MAT-10-U2-T2-p11": (answer) => sameNumber(answer, (2 * 1 + 4) / (1 + 2)),
  "MAT-10-U2-T2-p12": (answer) => {
    const root = valueOf(answer);
    return root != null && root > 0 && close(root * root - 3 * root - 10, 0);
  },
  "MAT-10-U2-T2-m1": (answer) => samePoly(answer, (x) => 4 * x + 8),
  "MAT-10-U2-T2-m2": (answer) => samePoly(answer, (x) => x * x - 1),
  "MAT-10-U2-T2-m4": (answer) => samePoly(answer, (x) => (x * x - 4) / (x - 2)),
  "MAT-10-U2-T2-A1": (answer) => samePoly(answer, (x) => 12 * x + 18),
  "MAT-10-U2-T2-A2": (answer) => samePoly(answer, (x) => x * x - 36),
  "MAT-10-U2-T2-A4::A4-f": (answer) => samePoly(answer, (x) => x * x - 25),
  "MAT-10-U2-T2-A4::A4-s": (answer) => samePoly(answer, (x) => (x * x - 25) / (x - 5)),
  "MAT-10-U2-T2-A5": (answer) => samePoly(answer, (x) => x * x + 7 * x + 12),
  "MAT-10-U2-T2-A7::A7-c": (answer) => sameNumber(answer, 3) && (3 * 1 * 1 - 27) % 3 === 0,
  "MAT-10-U2-T2-A7::A7-f": (answer) => samePoly(answer, (x) => 3 * x * x - 27),
  "MAT-10-U2-T2-B1": (answer) => samePoly(answer, (x) => 9 * x - 6),
  "MAT-10-U2-T2-B2": (answer) => samePoly(answer, (x) => x * x - 81),
  "MAT-10-U2-T2-B3": (answer) => samePoly(answer, (x) => x * x + 4 * x + 3 * x + 12),
  "MAT-10-U2-T2-B5": (answer) => sameNumber(answer, (3 * 1 + 6) / (1 + 2)),
  "MAT-10-U2-T2-B7::B7-r": (answer) => {
    const root = valueOf(answer);
    return root != null && root > 0 && close(root * root + root - 12, 0);
  },

  "MAT-11-U1-T3-d1": (answer) => sameNumber(answer, Math.log(8) / Math.log(2)),
  "MAT-11-U1-T3-d2": (answer) => sameNumber(answer, Math.log(1) / Math.log(5)),
  "MAT-11-U1-T3-d3": (answer) => sameNumber(answer, Math.log(9 * 3) / Math.log(3)),
  "MAT-11-U1-T3-d4": (answer) => sameNumber(answer, 2 ** 4),
  "MAT-11-U1-T3-p1": (answer) => sameNumber(answer, Math.log(27) / Math.log(3)),
  "MAT-11-U1-T3-p2": (answer) => sameNumber(answer, Math.log(7) / Math.log(7)),
  "MAT-11-U1-T3-p3": (answer) => sameNumber(answer, Math.log(4) / Math.log(2) + Math.log(8) / Math.log(2)),
  "MAT-11-U1-T3-p4": (answer) => sameNumber(answer, 5 ** 2),
  "MAT-11-U1-T3-p5": (answer) => sameNumber(answer, Math.log(81) / Math.log(3) - Math.log(3) / Math.log(3)),
  "MAT-11-U1-T3-p6": (answer) => sameNumber(answer, 2 * (Math.log(8) / Math.log(2))),
  "MAT-11-U1-T3-p7": (answer) => sameNumber(answer, Math.log(16) / Math.log(4)),
  "MAT-11-U1-T3-p8": (answer) => sameNumber(answer, 2 ** 3 + 3),
  "MAT-11-U1-T3-p9": (answer) => sameNumber(answer, 3 ** 2 - 2),
  "MAT-11-U1-T3-p10": (answer) => sameNumber(answer, Math.log(25 * 5) / Math.log(5)),
  "MAT-11-U1-T3-p12": (answer) => sameNumber(answer, 4 ** (1 / 2)),
  "MAT-11-U1-T3-m1": (answer) => sameNumber(answer, Math.log(16) / Math.log(2)),
  "MAT-11-U1-T3-m2": (answer) => sameNumber(answer, 2 * (Math.log(9) / Math.log(3))),
  "MAT-11-U1-T3-m3": (answer) => sameNumber(answer, 2 ** 5),
  "MAT-11-U1-T3-A1": (answer) => sameNumber(answer, Math.log(32) / Math.log(2)),
  "MAT-11-U1-T3-A2": (answer) => sameNumber(answer, Math.log(1) / Math.log(9)),
  "MAT-11-U1-T3-A3": (answer) => sameNumber(answer, Math.log(4 * 16) / Math.log(2)),
  "MAT-11-U1-T3-A4::A4-p": (answer) => sameNumber(answer, 3 ** 3),
  "MAT-11-U1-T3-A4::A4-x": (answer) => sameNumber(answer, 3 ** 3),
  "MAT-11-U1-T3-A5": (answer) => sameNumber(answer, Math.log(64) / Math.log(2) - Math.log(8) / Math.log(2)),
  "MAT-11-U1-T3-A7::A7-a": (answer) => sameNumber(answer, 2 ** 4),
  "MAT-11-U1-T3-A7::A7-x": (answer) => sameNumber(answer, 2 ** 4 - 1),
  "MAT-11-U1-T3-B1": (answer) => sameNumber(answer, Math.log(64) / Math.log(4)),
  "MAT-11-U1-T3-B2": (answer) => sameNumber(answer, Math.log(6) / Math.log(6)),
  "MAT-11-U1-T3-B3": (answer) => sameNumber(answer, 2 * (Math.log(27) / Math.log(3))),
  "MAT-11-U1-T3-B5": (answer) => sameNumber(answer, Math.log(16) / Math.log(8)),
  "MAT-11-U1-T3-B6": (answer) => sameNumber(answer, 5 ** 1 + 4),
  "MAT-11-U1-T3-B7::B7-p": (answer) => sameNumber(answer, 8 * 2),
  "MAT-11-U1-T3-B7::B7-v": (answer) => sameNumber(answer, Math.log(8 * 2) / Math.log(2)),

  "MAT-11-U2-T3-d2": (answer) => sameLine(answer, "y=0") && farLimit((x) => 3 ** x) > -1e-3,
  "MAT-11-U2-T3-d3": (answer) => sameNumber(answer, 100 * 2 ** 3),
  "MAT-11-U2-T3-d4": (answer) => sameNumber(answer, Math.log(16) / Math.log(2)),
  "MAT-11-U2-T3-p3": (answer) => sameNumber(answer, 2 ** 0),
  "MAT-11-U2-T3-p4": (answer) => sameLine(answer, "y=0"),
  "MAT-11-U2-T3-p5": (answer) => sameNumber(answer, 1000 * 1.1 ** 2),
  "MAT-11-U2-T3-p6": (answer) => sameNumber(answer, Math.log(81) / Math.log(3)),
  "MAT-11-U2-T3-p7": (answer) => sameNumber(answer, 20 * 3 ** 2),
  "MAT-11-U2-T3-p9": (answer) => sameNumber(answer, Math.log(32) / Math.log(2) - 1),
  "MAT-11-U2-T3-p10": (answer) => sameLine(answer, "y=1"),
  "MAT-11-U2-T3-p11": (answer) => sameNumber(answer, Math.max(2 ** 5, 5 ** 2)),
  "MAT-11-U2-T3-p12": (answer) => sameNumber(answer, 40 * 3 ** 2),
  "MAT-11-U2-T3-m2": (answer) => sameNumber(answer, Math.log(64) / Math.log(2)),
  "MAT-11-U2-T3-m3": (answer) => sameNumber(answer, 10 * 2 ** 3),
  "MAT-11-U2-T3-A2": (answer) => sameNumber(answer, 3 ** 0),
  "MAT-11-U2-T3-A3": (answer) => sameNumber(answer, Math.log(32) / Math.log(2)),
  "MAT-11-U2-T3-A4::A4-p": (answer) => sameNumber(answer, 2 ** 3),
  "MAT-11-U2-T3-A4::A4-r": (answer) => sameNumber(answer, 25 * 2 ** 3),
  "MAT-11-U2-T3-A5": (answer) => sameLine(answer, "y=0"),
  "MAT-11-U2-T3-A7::A7-e": (answer) => sameNumber(answer, Math.log(9) / Math.log(3)),
  "MAT-11-U2-T3-A7::A7-x": (answer) => sameNumber(answer, Math.log(9) / Math.log(3) + 1),
  "MAT-11-U2-T3-B2": (answer) => sameNumber(answer, Math.log(25) / Math.log(5)),
  "MAT-11-U2-T3-B3": (answer) => sameNumber(answer, 2000 * 1.05 ** 1),
  "MAT-11-U2-T3-B5": (answer) => sameNumber(answer, Math.max(3 ** 4, 4 ** 2)),
  "MAT-11-U2-T3-B6": (answer) => sameLine(answer, "y=-4"),
  "MAT-11-U2-T3-B7::B7-p": (answer) => sameNumber(answer, 2 ** 3),
  "MAT-11-U2-T3-B7::B7-c": (answer) => sameNumber(answer, 15 * 2 ** 3),

  "MAT-12-U4-T1-d1": (answer) => sameLimit(answer, limitNear((x) => 3 * x + 1, 2)),
  "MAT-12-U4-T1-d2": (answer) => sameLimit(answer, farLimit((x) => 1 / x)),
  "MAT-12-U4-T1-p1": (answer) => sameLimit(answer, limitNear((x) => 4 * x - 2, 1)),
  "MAT-12-U4-T1-p2": (answer) => sameLimit(answer, limitNear((x) => x * x + 5, 0)),
  "MAT-12-U4-T1-p3": (answer) => sameLimit(answer, farLimit((x) => 3 / x)),
  "MAT-12-U4-T1-p5": (answer) => sameLimit(answer, limitNear((x) => (x * x - 9) / (x - 3), 3)),
  "MAT-12-U4-T1-p6": (answer) => sameNumber(answer, 4) && close(4, 4),
  "MAT-12-U4-T1-p7": (answer) => sameLine(answer, "x=5"),
  "MAT-12-U4-T1-p8": (answer) => sameLine(answer, "y=2") && close(farLimit((x) => 2 + 1 / x), 2),
  "MAT-12-U4-T1-p9": (answer) => sameLimit(answer, limitNear((x) => (x * x - 1) / (x - 1), 1)),
  "MAT-12-U4-T1-p11": (answer) => sameLimit(answer, farLimit((x) => (2 * x + 1) / (x + 3))),
  "MAT-12-U4-T1-m1": (answer) => sameLimit(answer, limitNear((x) => x + 3, 4)),
  "MAT-12-U4-T1-m2": (answer) => sameLimit(answer, limitNear((x) => (x * x - 25) / (x - 5), 5)),
  "MAT-12-U4-T1-m3": (answer) => sameLine(answer, "x=-2"),
  "MAT-12-U4-T1-A1": (answer) => sameLimit(answer, limitNear((x) => 5 * x - 1, 2)),
  "MAT-12-U4-T1-A2": (answer) => sameLimit(answer, farLimit((x) => 5 / x)),
  "MAT-12-U4-T1-A3": (answer) => sameLimit(answer, limitNear((x) => (x * x - 16) / (x - 4), 4)),
  "MAT-12-U4-T1-A4::A4-i": (answer) => sameNumber(answer, 2),
  "MAT-12-U4-T1-A5": (answer) => sameLine(answer, "x=3"),
  "MAT-12-U4-T1-A7::A7-c": (answer) => sameNumber(answer, 4),
  "MAT-12-U4-T1-A7::A7-l": (answer) => sameLimit(answer, farLimit((x) => (4 * x - 1) / (2 * x + 5))),
  "MAT-12-U4-T1-B1": (answer) => sameLimit(answer, limitNear((x) => 3 * x + 8, 0)),
  "MAT-12-U4-T1-B3": (answer) => sameLimit(answer, limitNear((x) => (x * x - 36) / (x - 6), 6)),
  "MAT-12-U4-T1-B5": (answer) => sameLine(answer, "y=1") && close(farLimit((x) => 1 + 2 / x), 1),
  "MAT-12-U4-T1-B7::B7-s": (answer) => samePoly(answer, (x) => (x * x - 4) / (x - 2)),
  "MAT-12-U4-T1-B7::B7-l": (answer) => sameLimit(answer, limitNear((x) => (x * x - 4) / (x - 2), 2)),

  "MAT-12-U4-T2-d1": (answer) => sameDerivative(answer, (x) => x ** 3),
  "MAT-12-U4-T2-d2": (answer) => sameNumber(answer, derivativeAt((x) => 5 * x, 1)),
  "MAT-12-U4-T2-d3": (answer) => sameNumber(answer, derivativeAt((x) => x * x, 3)),
  "MAT-12-U4-T2-d4": (answer) => {
    const x = valueOf(answer);
    return x != null && close(derivativeAt((t) => t * t - 2 * t, x), 0) && x > 0;
  },
  "MAT-12-U4-T2-p1": (answer) => sameDerivative(answer, (x) => x ** 4),
  "MAT-12-U4-T2-p2": (answer) => sameNumber(answer, derivativeAt(() => 9, 2)),
  "MAT-12-U4-T2-p3": (answer) => sameDerivative(answer, (x) => x * x + 3 * x),
  "MAT-12-U4-T2-p4": (answer) => sameNumber(answer, derivativeAt((x) => x * x, 4)),
  "MAT-12-U4-T2-p5": (answer) => sameDerivative(answer, (x) => (3 * x + 1) ** 2),
  "MAT-12-U4-T2-p6": (answer) => (sameInequality(answer, "x>0") || sameInequality(answer, "0<x")) && derivativeAt((x) => x * x, 1) > 0 && derivativeAt((x) => x * x, -1) < 0,
  "MAT-12-U4-T2-p7": (answer) => {
    const x = valueOf(answer);
    return x != null && close(derivativeAt((t) => t * t - 6 * t + 5, x), 0);
  },
  "MAT-12-U4-T2-p8": (answer) => samePoly(answer, (x) => 1 + derivativeAt((t) => t * t, 1) * (x - 1)),
  "MAT-12-U4-T2-p9": (answer) => {
    const x = valueOf(answer);
    return x != null && close(derivativeAt((t) => t * t - 2 * t, x), 0);
  },
  "MAT-12-U4-T2-p10": (answer) => sameDerivative(answer, (x) => x ** 3 - 3 * x),
  "MAT-12-U4-T2-p12": (answer) => {
    const x = 1;
    return sameNumber(answer, x * x - 2 * x) && close(derivativeAt((t) => t * t - 2 * t, x), 0);
  },
  "MAT-12-U4-T2-m1": (answer) => sameDerivative(answer, (x) => x * x),
  "MAT-12-U4-T2-m2": (answer) => sameNumber(answer, derivativeAt((x) => x * x, 5)),
  "MAT-12-U4-T2-m3": (answer) => {
    const x = valueOf(answer);
    return x != null && close(derivativeAt((t) => t * t - 4 * t, x), 0);
  },
  "MAT-12-U4-T2-A1": (answer) => sameDerivative(answer, (x) => x ** 5),
  "MAT-12-U4-T2-A2": (answer) => sameNumber(answer, derivativeAt(() => 7, 0)),
  "MAT-12-U4-T2-A3": (answer) => sameDerivative(answer, (x) => x * x + 5 * x),
  "MAT-12-U4-T2-A4::A4-d": (answer) => sameDerivative(answer, (x) => x * x),
  "MAT-12-U4-T2-A4::A4-p": (answer) => sameNumber(answer, derivativeAt((x) => x * x, 2)),
  "MAT-12-U4-T2-A5": (answer) => {
    const x = valueOf(answer);
    return x != null && close(derivativeAt((t) => t * t - 8 * t, x), 0);
  },
  "MAT-12-U4-T2-A7::A7-i": (answer) => sameNumber(answer, derivativeAt((x) => x + 2, 0)),
  "MAT-12-U4-T2-A7::A7-d": (answer) => sameDerivative(answer, (x) => (x + 2) ** 2),
  "MAT-12-U4-T2-B1": (answer) => sameDerivative(answer, (x) => x ** 6),
  "MAT-12-U4-T2-B2": (answer) => sameNumber(answer, derivativeAt((x) => 4 * x, 3)),
  "MAT-12-U4-T2-B3": (answer) => sameNumber(answer, derivativeAt((x) => x * x, 6)),
  "MAT-12-U4-T2-B5": (answer) => {
    const x = valueOf(answer);
    return x != null && close(derivativeAt((t) => t * t - 10 * t, x), 0);
  },
  "MAT-12-U4-T2-B6": (answer) => samePoly(answer, (x) => 9 + derivativeAt((t) => t * t, 3) * (x - 3)),
  "MAT-12-U4-T2-B7::B7-x": (answer) => {
    const x = valueOf(answer);
    return x != null && close(derivativeAt((t) => t * t - 4 * t, x), 0);
  },
  "MAT-12-U4-T2-B7::B7-v": (answer) => {
    const x = 2;
    return sameNumber(answer, x * x - 4 * x) && close(derivativeAt((t) => t * t - 4 * t, x), 0);
  },
};
