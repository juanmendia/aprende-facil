const UNIT_PATTERN =
  /(?:cm\^?2|m\^?2|mm\^?2|km\^?2|cm²|m²|mm²|km²|cm|mm|km|m|kg|g|l|ml|hs?|min|s|°|grados?)$/i;

function unifyApostrophes(value: string) {
  return value.replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'");
}

function stripAssignment(value: string) {
  return value.replace(/^[a-z]\s*=\s*/i, "").trim();
}

function stripUnits(value: string) {
  return value.replace(UNIT_PATTERN, "").trim();
}

function normalizeNumericText(value: string) {
  let text = unifyApostrophes(value).trim().toLowerCase();
  text = text.replace(/\s+/g, "");
  text = text.replace(/,/g, ".");
  text = stripAssignment(text);
  text = stripUnits(text);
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

export function numericValue(value: string) {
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

export function numericAnswersMatch(given: string, expected: string) {
  if (!given.trim()) return false;
  if (pairMatch(given, expected)) return true;
  const na = numericValue(given);
  const nb = numericValue(expected);
  if (na != null && nb != null && Math.abs(na - nb) < 1e-9) return true;
  const compactGiven = normalizeNumericText(given);
  const compactExpected = normalizeNumericText(expected);
  if (compactGiven && compactGiven === compactExpected) return true;
  return compactExpression(given) === compactExpression(expected);
}

export function choiceAnswersMatch(given: string, expected: string) {
  if (!given.trim()) return false;
  return given.trim() === expected.trim() || given.trim().toLowerCase() === expected.trim().toLowerCase();
}
