import { numericValue } from "../lib/grading-numeric";

function close(a: number, b: number) {
  return Math.abs(a - b) < 1e-6;
}

function num(answer: string) {
  return numericValue(answer.replace(/[−–—]/g, "-"));
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

function isIrreducibleFraction(answer: string, origNum: number, origDen: number) {
  const m = answer.trim().replace(/\s+/g, "").match(/^(-?\d+)\/(\d+)$/);
  if (!m) return false;
  const n = Number(m[1]);
  const d = Number(m[2]);
  if (d <= 0 || gcd(n, d) !== 1) return false;
  const g = gcd(origNum, origDen);
  return n === origNum / g && d === origDen / g;
}

function isExactFraction(answer: string, expectedNum: number, expectedDen: number) {
  const m = answer.trim().replace(/\s+/g, "").match(/^(-?\d+)\/(\d+)$/);
  if (!m) return false;
  return Number(m[1]) === expectedNum && Number(m[2]) === expectedDen;
}

function isComputedNum(expected: number) {
  return (answer: string) => {
    const value = num(answer);
    return value != null && close(value, expected);
  };
}

export const pilotoMat07Checks: Record<string, (answer: string) => boolean> = {
  // MAT-07-U2-T1 (recalculated independently from each item's data)
  "MAT-07-U2-T1-d1": isComputedNum((8 - 3) / 8),
  "MAT-07-U2-T1-d2": isComputedNum(2 * (15 / 5)),
  "MAT-07-U2-T1-d3": (a) => isIrreducibleFraction(a, 12, 18),
  "MAT-07-U2-T1-d4": isComputedNum((3 * 800) / 4),
  "MAT-07-U2-T1-p1": isComputedNum(5 / 4),
  "MAT-07-U2-T1-p2": (a) => isIrreducibleFraction(a, 10, 25),
  "MAT-07-U2-T1-p3": (a) => isExactFraction(a, 3 * (28 / 7), 28),
  "MAT-07-U2-T1-p4": (a) => {
    const greater = ["3/8", "4/9", "5/8", "2/5"].filter((option) => {
      const v = num(option);
      return v != null && v > 1 / 2;
    });
    return greater.length === 1 && a === greater[0];
  },
  "MAT-07-U2-T1-p5": (a) => isIrreducibleFraction(a, 24, 36),
  "MAT-07-U2-T1-p6": isComputedNum(Math.max(3 / 4, 5 / 6)),
  "MAT-07-U2-T1-p7": (a) => isIrreducibleFraction(a, 4, 6),
  "MAT-07-U2-T1-p8": isComputedNum((2 * 45) / 5),
  "MAT-07-U2-T1-p9": isComputedNum(120 - (3 * 120) / 8),
  "MAT-07-U2-T1-p10::p10-a": (a) => isIrreducibleFraction(a, 14, 21),
  "MAT-07-U2-T1-p10::p10-b": (a) => isIrreducibleFraction(a, 10, 15),
  "MAT-07-U2-T1-p11": (a) => isIrreducibleFraction(a, 1 + 2, 3 * 2),
  "MAT-07-U2-T1-p12": isComputedNum(240 - 240 / 4 - 240 / 3),
  "MAT-07-U2-T1-m1": (a) => isIrreducibleFraction(a, 15, 25),
  "MAT-07-U2-T1-m2": (a) => isExactFraction(a, 4 * 2, 6 * 2),
  "MAT-07-U2-T1-m3": isComputedNum((5 * 36) / 9),
  "MAT-07-U2-T1-m4": isComputedNum(7 / 5),
  "MAT-07-U2-T1-A1": isComputedNum(3 / 8),
  "MAT-07-U2-T1-A2": (a) => isIrreducibleFraction(a, 18, 24),
  "MAT-07-U2-T1-A3": isComputedNum(9 * (16 / 4)),
  "MAT-07-U2-T1-A4": isComputedNum(Math.min(2 / 3, 5 / 8, 7 / 12, 3 / 4)),
  "MAT-07-U2-T1-A5": isComputedNum((4 + 3) / 4),
  "MAT-07-U2-T1-A6": isComputedNum((5 * 60) / 12),
  "MAT-07-U2-T1-A7::A7-p": isComputedNum((2 * 90) / 5),
  "MAT-07-U2-T1-A7::A7-e": isComputedNum(90 - (2 * 90) / 5),
  "MAT-07-U2-T1-B1": isComputedNum((12 - 5) / 12),
  "MAT-07-U2-T1-B2": (a) => isIrreducibleFraction(a, 20, 35),
  "MAT-07-U2-T1-B3": isComputedNum(7 * (30 / 10)),
  "MAT-07-U2-T1-B4": isComputedNum(Math.max(4 / 5, 7 / 10, 11 / 15, 13 / 20)),
  "MAT-07-U2-T1-B5": isComputedNum(5 / 3),
  "MAT-07-U2-T1-B6": isComputedNum((2 * 1500) / 3),
  "MAT-07-U2-T1-B7::B7-c": isComputedNum((3 * 1000) / 5),
  "MAT-07-U2-T1-B7::B7-q": isComputedNum(1000 - (3 * 1000) / 5),

  // MAT-07-U2-T3 (recalculated independently from each item's data)
  "MAT-07-U2-T3-d1": isComputedNum(Number("4.37".split(".")[1][1])),
  "MAT-07-U2-T3-d2": isComputedNum(3 / 4),
  "MAT-07-U2-T3-d3": isComputedNum(3.45 + 1.8),
  "MAT-07-U2-T3-d4": isComputedNum((20 * 500) / 100),
  "MAT-07-U2-T3-p1": isComputedNum(3 + 8 / 100),
  "MAT-07-U2-T3-p2": (a) => isIrreducibleFraction(a, 6, 10),
  "MAT-07-U2-T3-p3": isComputedNum(7.2 - 2.65),
  "MAT-07-U2-T3-p4": isComputedNum((2 / 5) * 100),
  "MAT-07-U2-T3-p5": isComputedNum(2.4 * 1.5),
  "MAT-07-U2-T3-p6": isComputedNum(9.6 / 0.4),
  "MAT-07-U2-T3-p7": isComputedNum(Math.max(0.45, 0.409, 0.5, 0.499)),
  "MAT-07-U2-T3-p8": isComputedNum(8000 * (1 - 15 / 100)),
  "MAT-07-U2-T3-p9": isComputedNum(12000 * (1 + 10 / 100)),
  "MAT-07-U2-T3-p10::p10-a": isComputedNum((25 * 20000) / 100),
  "MAT-07-U2-T3-p10::p10-b": isComputedNum(20000 * (1 - 25 / 100)),
  "MAT-07-U2-T3-p11": isComputedNum(3 * 1450.5 + 648.5),
  "MAT-07-U2-T3-p12": isComputedNum((140 / 400) * 100),
  "MAT-07-U2-T3-m1": isComputedNum(7 / 20),
  "MAT-07-U2-T3-m2": isComputedNum(5.8 + 3.45),
  "MAT-07-U2-T3-m3": isComputedNum((30 * 1200) / 100),
  "MAT-07-U2-T3-m4": (a) => isIrreducibleFraction(a, 12, 100),
  "MAT-07-U2-T3-A1": isComputedNum(Number("12.609".split(".")[1][2])),
  "MAT-07-U2-T3-A2": (a) => isIrreducibleFraction(a, 45, 100),
  "MAT-07-U2-T3-A3": isComputedNum(10 - 3.72),
  "MAT-07-U2-T3-A4": isComputedNum(1.25 * 3.2),
  "MAT-07-U2-T3-A5": isComputedNum(Math.min(0.7, 0.68, 0.609, 0.71)),
  "MAT-07-U2-T3-A6": isComputedNum(6400 * (1 + 15 / 100)),
  "MAT-07-U2-T3-A7::A7-d": isComputedNum((18 * 50000) / 100),
  "MAT-07-U2-T3-A7::A7-f": isComputedNum(50000 * (1 - 18 / 100)),
  "MAT-07-U2-T3-B1": isComputedNum(Number("8.254".split(".")[1][0])),
  "MAT-07-U2-T3-B2": isComputedNum(9 / 25),
  "MAT-07-U2-T3-B3": isComputedNum(4.85 + 2.9),
  "MAT-07-U2-T3-B4": isComputedNum(7.5 / 0.25),
  "MAT-07-U2-T3-B5": (a) => isIrreducibleFraction(a, 65, 100),
  "MAT-07-U2-T3-B6": isComputedNum(9000 * (1 - 20 / 100)),
  "MAT-07-U2-T3-B7::B7-r": isComputedNum((12 * 80000) / 100),
  "MAT-07-U2-T3-B7::B7-f": isComputedNum(80000 * (1 + 12 / 100)),

  // MAT-07-U1-T2 (recalculated independently from each item's data)
  "MAT-07-U1-T2-d1": (a) => { const v = num(a); return v != null && [5, 8, 9, 14].includes(v) && 36 % v === 0; },
  "MAT-07-U1-T2-d2": (a) => { const v = num(a); return v != null && [124, 235, 342, 416].includes(v) && v % 3 === 0; },
  "MAT-07-U1-T2-d3": (a) => { const v = num(a); return v != null && [21, 27, 29, 33].includes(v) && v % 3 !== 0; },
  "MAT-07-U1-T2-d4": isComputedNum((6 * 8) / gcd(6, 8)),
  "MAT-07-U1-T2-p1": isComputedNum(Math.ceil(31 / 7) * 7),
  "MAT-07-U1-T2-p2": isComputedNum([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((d) => 12 % d === 0).length),
  "MAT-07-U1-T2-p3": (a) => { const v = num(a); return v != null && [125, 240, 312, 405].includes(v) && v % 2 === 0 && v % 5 === 0; },
  "MAT-07-U1-T2-p4": (a) => a.replace(/\s+/g, "") === "2^2·3·5" && 2 ** 2 * 3 * 5 === 60,
  "MAT-07-U1-T2-p5": (a) => {
    let n = 72; let e2 = 0; let e3 = 0;
    while (n % 2 === 0) { n /= 2; e2++; }
    while (n % 3 === 0) { n /= 3; e3++; }
    return close(num(a) ?? NaN, e2 + e3);
  },
  "MAT-07-U1-T2-p6": isComputedNum(gcd(24, 36)),
  "MAT-07-U1-T2-p7": isComputedNum((12 * 15) / gcd(12, 15)),
  "MAT-07-U1-T2-p8": isComputedNum(3 * 4 * 2),
  "MAT-07-U1-T2-p9": isComputedNum((12 * 18) / gcd(12, 18)),
  "MAT-07-U1-T2-p10::p10-s": isComputedNum(1 + 4 + 1),
  "MAT-07-U1-T2-p11": isComputedNum(gcd(42, 56)),
  "MAT-07-U1-T2-p12": isComputedNum(3 * 4),
  "MAT-07-U1-T2-m1": (a) => { const v = num(a); return v != null && [17, 23, 31, 39].includes(v) && v % 3 === 0; },
  "MAT-07-U1-T2-m2": isComputedNum(gcd(18, 30)),
  "MAT-07-U1-T2-m3": isComputedNum((9 * 12) / gcd(9, 12)),
  "MAT-07-U1-T2-m4": isComputedNum(4 * 3),
  "MAT-07-U1-T2-A1": (a) => { const v = num(a); return v != null && [18, 28, 36, 42].includes(v) && v % 4 === 0 && v % 3 === 0; },
  "MAT-07-U1-T2-A2": (a) => a.replace(/\s+/g, "") === "3^2·5" && 3 ** 2 * 5 === 45,
  "MAT-07-U1-T2-A3": isComputedNum(gcd(28, 42)),
  "MAT-07-U1-T2-A4": isComputedNum((10 * 14) / gcd(10, 14)),
  "MAT-07-U1-T2-A5": isComputedNum(2 * 5 * 3),
  "MAT-07-U1-T2-A6": isComputedNum((15 * 20) / gcd(15, 20)),
  "MAT-07-U1-T2-A7::A7-dcm": isComputedNum(gcd(36, 48)),
  "MAT-07-U1-T2-A7::A7-tot": isComputedNum(36 / gcd(36, 48) + 48 / gcd(36, 48)),
  "MAT-07-U1-T2-B1": (a) => { const v = num(a); return v != null && [235, 378, 412, 506].includes(v) && v % 9 === 0; },
  "MAT-07-U1-T2-B2": (a) => a.replace(/\s+/g, "") === "2^2·3·7" && 2 ** 2 * 3 * 7 === 84,
  "MAT-07-U1-T2-B3": isComputedNum(gcd(32, 48)),
  "MAT-07-U1-T2-B4": isComputedNum((8 * 14) / gcd(8, 14)),
  "MAT-07-U1-T2-B5": isComputedNum(3 * 2 * 3),
  "MAT-07-U1-T2-B6": (() => { const l1 = (6 * 8) / gcd(6, 8); return isComputedNum((l1 * 12) / gcd(l1, 12)); })(),
  "MAT-07-U1-T2-B7::B7-l": isComputedNum(gcd(30, 45)),
  "MAT-07-U1-T2-B7::B7-t": isComputedNum(30 / gcd(30, 45) + 45 / gcd(30, 45)),
};
