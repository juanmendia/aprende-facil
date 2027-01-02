const UNIT_PATTERN =
  /(cm\^?2|m\^?2|mm\^?2|km\^?2|cm²|m²|mm²|km²|pulgadas?|pesos?|litros?|minutos?|segundos?|horas?|días?|kilómetros?|centímetros?|metros?|cm|mm|km|m|kg|g|ml|lts?|hs|h|min|seg|°|grados?|l)$/i;

const UNIT_ALIASES: [RegExp, string][] = [
  [/^(litros?|lts?|l)$/i, "l"],
  [/^(minutos?|min)$/i, "min"],
  [/^(segundos?|seg|s)$/i, "s"],
  [/^(horas?|hs|h)$/i, "h"],
  [/^días?$/i, "días"],
  [/^pesos?$/i, "pesos"],
  [/^(°|grados?)$/i, "°"],
  [/^pulgadas?$/i, "pulgadas"],
  [/^kilómetros?$|^km$/i, "km"],
  [/^centímetros?$|^cm$/i, "cm"],
  [/^metros?$|^m$/i, "m"],
];

export function canonicalUnit(unit: string) {
  const u = unit.trim().toLowerCase().replace("²", "^2");
  for (const [pattern, canonical] of UNIT_ALIASES) if (pattern.test(u)) return canonical;
  return u;
}

function unifyApostrophes(value: string) {
  return value.replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'");
}

function unifyMathSigns(value: string) {
  return value.replace(/[−–—]/g, "-").replace(/²/g, "^2").replace(/\$/g, "");
}

function stripAssignment(value: string) {
  return value.replace(/^[a-z]\s*=\s*/i, "").trim();
}

export function extractUnit(value: string) {
  const text = unifyMathSigns(unifyApostrophes(value)).trim().toLowerCase().replace(/\s+/g, "");
  const seconds = text.match(/^(-?\d+(?:[.,]\d+)?)s$/i);
  if (seconds) return "s";
  const match = text.match(UNIT_PATTERN);
  if (!match) return null;
  const raw = match[1].toLowerCase().replace("²", "^2");
  return canonicalUnit(raw);
}

function stripKnownUnit(value: string) {
  const text = unifyApostrophes(value).trim();
  const unit = extractUnit(text);
  if (!unit) return text;
  if (/^(-?\d+(?:[.,]\d+)?)\s*s$/i.test(text.replace(/\s+/g, ""))) {
    return text.replace(/s$/i, "").trim();
  }
  return text.replace(UNIT_PATTERN, "").trim();
}

function normalizeNumericText(value: string) {
  let text = unifyApostrophes(value).trim().toLowerCase();
  text = text.replace(/\s+/g, "");
  text = text.replace(/,/g, ".");
  text = stripAssignment(text);
  text = stripKnownUnit(text).replace(/\s+/g, "");
  if (text.startsWith("+")) text = text.slice(1);
  if (/^\.\d+$/.test(text)) text = `0${text}`;
  if (/^-\.\d+$/.test(text)) text = `-0${text.slice(1)}`;
  return text;
}

function parseFraction(text: string) {
  const frac = text.match(/^(-?\d+)\/(-?\d+)$/);
  if (!frac) return null;
  const denominator = Number(frac[2]);
  if (!denominator) return null;
  return Number(frac[1]) / denominator;
}

function mixedNumber(value: string) {
  const text = unifyMathSigns(value).trim().replace(",", ".");
  const match = text.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/);
  if (!match) return null;
  const whole = Number(match[2]);
  const numerator = Number(match[3]);
  const denominator = Number(match[4]);
  if (!denominator) return null;
  const sign = match[1] === "-" ? -1 : 1;
  return sign * (whole + numerator / denominator);
}

export function numericValue(value: string) {
  const mixed = mixedNumber(value);
  if (mixed != null) return mixed;
  const text = normalizeNumericText(value);
  if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text);
  return parseFraction(text);
}

function compactExpression(value: string) {
  return unifyApostrophes(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/sqrt/g, "√")
    .replace(/\*/g, "")
    .replace(/·/g, "")
    .replace(/√\(([^)]+)\)/g, "√$1");
}

function splitPair(value: string) {
  if (/^-?\d+,\d+$/.test(value.trim())) return null;
  const text = unifyApostrophes(value)
    .trim()
    .toLowerCase()
    .replace(/[()]/g, " ")
    .replace(/\s+/g, " ");
  const labeled = [...text.matchAll(/([xy])\s*=\s*([+-]?\d+(?:[.,]\d+)?(?:\/[+-]?\d+)?)/g)];
  if (labeled.length >= 2) {
    const map = Object.fromEntries(labeled.map((match) => [match[1], match[2].replace(",", ".")]));
    if (map.x != null && map.y != null) return [map.x, map.y] as [string, string];
  }
  const parts = text
    .split(/[;,]/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 2) return [parts[0], parts[1]] as [string, string];
  return null;
}

function pairMatch(given: string, expected: string) {
  const a = splitPair(given);
  const b = splitPair(expected);
  if (!a || !b) return false;
  const ax = numericValue(a[0]);
  const ay = numericValue(a[1]);
  const bx = numericValue(b[0]);
  const by = numericValue(b[1]);
  if (ax == null || ay == null || bx == null || by == null) return false;
  return Math.abs(ax - bx) < 1e-9 && Math.abs(ay - by) < 1e-9;
}

function unitsCompatible(given: string, expectedUnit?: string, unitless?: boolean) {
  const givenUnit = extractUnit(given);
  if (!givenUnit) return true;
  if (unitless) {
    const text = unifyMathSigns(given).trim();
    if (/^-?\d[\d\s.,/]*\s*[a-zA-Záéíóú²³°^0-9].*[a-zA-Záéíóú²³°]$/.test(text) || /\d\s*(?:m|cm|km|mm)(?:²|\^2|2)$/i.test(text)) return false;
  }
  if (!expectedUnit) return true;
  return canonicalUnit(givenUnit) === canonicalUnit(expectedUnit);
}

function radicalValue(value: string) {
  const text = compactExpression(value);
  const simple = text.match(/^√(\d+(?:\.\d+)?)$/);
  if (simple) return Math.sqrt(Number(simple[1]));
  const coeff = text.match(/^(-?\d+(?:\.\d+)?)√(\d+(?:\.\d+)?)$/);
  if (coeff) return Number(coeff[1]) * Math.sqrt(Number(coeff[2]));
  return numericValue(value);
}

type Poly = number[];

function trimPoly(poly: Poly) {
  const next = [...poly];
  while (next.length > 1 && Math.abs(next[next.length - 1]) < 1e-9) next.pop();
  return next;
}

function addPoly(a: Poly, b: Poly) {
  const out = Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? 0) + (b[i] ?? 0));
  return trimPoly(out);
}

function mulPoly(a: Poly, b: Poly) {
  const out = Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) out[i + j] += a[i] * b[j];
  }
  return trimPoly(out);
}

function parsePoly(source: string): Poly | null {
  const text = compactExpression(unifyMathSigns(source)).replace(/y=/g, "");
  if (!text || /[^0-9x+\-*/^().]/.test(text)) return null;
  let i = 0;
  const peek = () => text[i];
  const eat = (ch: string) => {
    if (text[i] !== ch) return false;
    i += 1;
    return true;
  };
  function parseExpr(): Poly | null {
    let left = parseTerm();
    if (!left) return null;
    while (peek() === "+" || peek() === "-") {
      const sign = peek() === "-" ? -1 : 1;
      i += 1;
      const right = parseTerm();
      if (!right) return null;
      left = addPoly(left, right.map((coef) => coef * sign));
    }
    return left;
  }
  function parseTerm(): Poly | null {
    let left = parseFactor();
    if (!left) return null;
    while (peek() === "*" || peek() === "(" || peek() === "x" || (peek() >= "0" && peek() <= "9")) {
      if (peek() === "*") i += 1;
      const right = parseFactor();
      if (!right) return null;
      left = mulPoly(left, right);
    }
    return left;
  }
  function parseFactor(): Poly | null {
    let sign = 1;
    if (eat("+")) sign = 1;
    else if (eat("-")) sign = -1;
    let base: Poly | null = null;
    if (eat("(")) {
      base = parseExpr();
      if (!base || !eat(")")) return null;
    } else if (eat("x")) {
      base = [0, 1];
    } else {
      const start = i;
      while ((peek() >= "0" && peek() <= "9") || peek() === ".") i += 1;
      if (start === i) return null;
      base = [Number(text.slice(start, i))];
    }
    if (eat("^")) {
      const start = i;
      while (peek() >= "0" && peek() <= "9") i += 1;
      const exp = Number(text.slice(start, i));
      if (!Number.isInteger(exp) || exp < 0 || exp > 6) return null;
      let powered: Poly = [1];
      for (let k = 0; k < exp; k++) powered = mulPoly(powered, base);
      base = powered;
    }
    return base.map((coef) => coef * sign);
  }
  const poly = parseExpr();
  if (!poly || i !== text.length) return null;
  return poly;
}

function samePoly(a: Poly, b: Poly) {
  if (a.length !== b.length) return false;
  return a.every((coef, index) => Math.abs(coef - b[index]) < 1e-8);
}

function leading(poly: Poly) {
  return poly[poly.length - 1] ?? 0;
}

function isFactoredForm(value: string) {
  const text = compactExpression(unifyMathSigns(value)).replace(/y=/g, "");
  const factors = [...text.matchAll(/\(([^()]+)\)/g)].map((match) => match[1]);
  if (factors.length < 2) return false;
  if (!/^[+-]?\d*(\([^()]+\))+$/.test(text)) return false;
  return factors.every((factor) => /x/.test(factor) && !/x\^2/.test(factor));
}

function isWrittenAsProduct(value: string) {
  const text = compactExpression(unifyMathSigns(value)).replace(/y=/g, "");
  const factors = [...text.matchAll(/\(([^()]+)\)(?:\^\d+)?/g)].map((match) => match[1]);
  if (factors.length < 1) return false;
  if (!/^[+-]?\d*(\([^()]+\))(?:\^\d+)?((\([^()]+\))(?:\^\d+)?)*$/.test(text)) return false;
  return factors.every((factor) => /x/.test(factor));
}

function isCanonicalForm(value: string) {
  const text = compactExpression(unifyMathSigns(value)).replace(/y=/g, "");
  return /^[+-]?\d*(\(x[+-]\d+(?:\.\d+)?\))?\^2[+-]\d+(?:\.\d+)?$/.test(text) || /^[+-]?\d*\(x[+-]\d+(?:\.\d+)?\)\^2[+-]\d+(?:\.\d+)?$/.test(text);
}

function isPolynomialForm(value: string) {
  const text = compactExpression(unifyMathSigns(value)).replace(/y=/g, "");
  return /x\^2/.test(text) && !/[()]/.test(text);
}

function formMatches(value: string, form?: string | boolean) {
  if (!form) return true;
  if (form === true || form === "factored") return isWrittenAsProduct(value);
  if (form === "canonical") return isCanonicalForm(value);
  if (form === "polynomial") return isPolynomialForm(value);
  return true;
}

function polynomialsMatch(given: string, expected: string, requireForm?: string | boolean) {
  const givenPoly = parsePoly(given);
  const expectedPoly = parsePoly(expected);
  if (!givenPoly || !expectedPoly) return false;
  if (!samePoly(givenPoly, expectedPoly)) return false;
  if (Math.abs(leading(givenPoly) - leading(expectedPoly)) > 1e-8) return false;
  if (!formMatches(given, requireForm || (isFactoredForm(expected) ? "factored" : false))) return false;
  const samples = [-2, -1, 0, 1, 2, 3, 4];
  return samples.every((x) => {
    const evalPoly = (poly: Poly) => poly.reduce((sum, coef, power) => sum + coef * x ** power, 0);
    return Math.abs(evalPoly(givenPoly) - evalPoly(expectedPoly)) < 1e-7;
  });
}

export function numericAnswersMatch(
  given: string,
  expected: string,
  options?: { expectedUnit?: string; requireForm?: boolean | string; unitless?: boolean },
) {
  if (!given.trim()) return false;
  const givenAssign = unifyMathSigns(given).trim().match(/^([a-z])\s*=/i);
  const expectedAssign = unifyMathSigns(expected).trim().match(/^([a-z])\s*=/i);
  if (givenAssign && expectedAssign && givenAssign[1].toLowerCase() !== expectedAssign[1].toLowerCase()) return false;
  const givenNorm = unifyMathSigns(given);
  const expectedNorm = unifyMathSigns(expected);
  if (!unitsCompatible(givenNorm, options?.expectedUnit, options?.unitless)) return false;
  if (/x/.test(expectedNorm) && /[a-wz]/i.test(givenNorm.replace(/sqrt/gi, ""))) return false;
  const givenIsPoly = Boolean(parsePoly(givenNorm) && /x/.test(givenNorm));
  const givenCore = !givenIsPoly && (options?.expectedUnit || extractUnit(givenNorm)) ? stripKnownUnit(givenNorm) : givenNorm;
  const expectedCore = extractUnit(expectedNorm) && !parsePoly(expectedNorm) ? stripKnownUnit(expectedNorm) : expectedNorm;
  if (pairMatch(givenCore, expectedCore)) return true;
  if (parsePoly(expectedCore) && /x/.test(compactExpression(expectedCore))) {
    return polynomialsMatch(givenCore, expectedCore, options?.requireForm || isFactoredForm(expectedCore));
  }
  if (!options?.requireForm) {
    const givenRadical = radicalValue(givenCore);
    const expectedRadical = radicalValue(expectedCore);
    if (givenRadical != null && expectedRadical != null && Math.abs(givenRadical - expectedRadical) < 1e-9) {
      return true;
    }
  }
  if (options?.requireForm === true && /^-?\d+\s*\/\s*\d+$/.test(expectedCore.trim())) {
    const cleanG = givenCore.replace(/\s+/g, "");
    const cleanE = expectedCore.replace(/\s+/g, "");
    return cleanG === cleanE;
  }
  if (options?.requireForm === "decimal") {
    const decimal = givenCore.trim().replace(",", ".");
    if (!/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(decimal)) return false;
    const expectedDecimal = numericValue(expectedCore);
    return expectedDecimal != null && Math.abs(Number(decimal) - expectedDecimal) < 1e-9;
  }
  const na = numericValue(givenCore);
  const nb = numericValue(expectedCore);
  if (na != null && nb != null && Math.abs(na - nb) < 1e-9) return true;
  const compactGiven = normalizeNumericText(givenCore);
  const compactExpected = normalizeNumericText(expectedCore);
  if (compactGiven && compactGiven === compactExpected) return true;
  return compactExpression(givenCore) === compactExpression(expectedCore);
}

export function choiceAnswersMatch(given: string, expected: string) {
  if (!given.trim()) return false;
  return given.trim() === expected.trim() || given.trim().toLowerCase() === expected.trim().toLowerCase();
}
