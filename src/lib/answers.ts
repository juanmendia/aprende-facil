const UNIT_PATTERN =
  /(?:cm\^?2|m\^?2|mm\^?2|km\^?2|cm²|m²|mm²|km²|cm|mm|km|m|kg|g|l|ml|hs?|min|s|°|grados?)$/i;

const CONTRACTIONS: [RegExp, string][] = [
  [/\bcan't\b/g, "cannot"],
  [/\bcannot\b/g, "cannot"],
  [/\bwon't\b/g, "will not"],
  [/\bshan't\b/g, "shall not"],
  [/\bain't\b/g, "is not"],
  [/\blet's\b/g, "let us"],
  [/n't\b/g, " not"],
  [/\bi'm\b/g, "i am"],
  [/\byou're\b/g, "you are"],
  [/\bwe're\b/g, "we are"],
  [/\bthey're\b/g, "they are"],
  [/\bhe's\b/g, "he is"],
  [/\bshe's\b/g, "she is"],
  [/\bit's\b/g, "it is"],
  [/\bthat's\b/g, "that is"],
  [/\bthere's\b/g, "there is"],
  [/\bwhat's\b/g, "what is"],
  [/\bwho's\b/g, "who is"],
  [/\bi've\b/g, "i have"],
  [/\byou've\b/g, "you have"],
  [/\bwe've\b/g, "we have"],
  [/\bthey've\b/g, "they have"],
  [/\bi'll\b/g, "i will"],
  [/\byou'll\b/g, "you will"],
  [/\bhe'll\b/g, "he will"],
  [/\bshe'll\b/g, "she will"],
  [/\bwe'll\b/g, "we will"],
  [/\bthey'll\b/g, "they will"],
  [/\bi'd\b/g, "i would"],
  [/\byou'd\b/g, "you would"],
  [/\bhe'd\b/g, "he would"],
  [/\bshe'd\b/g, "she would"],
  [/\bwe'd\b/g, "we would"],
  [/\bthey'd\b/g, "they would"],
];

function unifyApostrophes(value: string) {
  return value.replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'");
}

function stripTrailingPunctuation(value: string) {
  return value.replace(/[.!?]+$/g, "").trim();
}

function expandContractions(value: string) {
  let text = value;
  for (const [pattern, replacement] of CONTRACTIONS) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/\s+not\b/g, " not").replace(/\s+/g, " ").trim();
}

export function normalizeAnswer(value: string) {
  return stripTrailingPunctuation(
    expandContractions(unifyApostrophes(value).trim().toLowerCase().replace(/\s+/g, " ")),
  ).replace(",", ".");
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

function yesNoValue(value: string) {
  const text = normalizeAnswer(value);
  if (text === "si" || text === "sí") return "si";
  if (text === "no") return "no";
  return null;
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
  if (ax == null || ay == null || bx == null || by == null) {
    return normalizeAnswer(a[0]) === normalizeAnswer(b[0]) && normalizeAnswer(a[1]) === normalizeAnswer(b[1]);
  }
  return Math.abs(ax - bx) < 1e-9 && Math.abs(ay - by) < 1e-9;
}

export function answersMatch(given: string, expected: string) {
  if (!given.trim()) return false;
  const a = normalizeAnswer(given);
  const b = normalizeAnswer(expected);
  if (a === b) return true;

  const yesA = yesNoValue(given);
  const yesB = yesNoValue(expected);
  if (yesA && yesB) return yesA === yesB;

  if (pairMatch(given, expected)) return true;

  const strippedGiven = normalizeAnswer(stripUnits(stripAssignment(unifyApostrophes(given).trim())));
  const strippedExpected = normalizeAnswer(stripUnits(stripAssignment(unifyApostrophes(expected).trim())));
  if (strippedGiven && strippedGiven === strippedExpected) return true;

  const na = numericValue(given);
  const nb = numericValue(expected);
  if (na != null && nb != null && Math.abs(na - nb) < 1e-9) return true;

  const compactGiven = normalizeNumericText(given);
  const compactExpected = normalizeNumericText(expected);
  if (compactGiven && compactGiven === compactExpected) return true;

  if (compactExpression(given) === compactExpression(expected)) return true;

  return false;
}

export function shuffleChoices<T>(choices: T[], random = Math.random) {
  const copy = [...choices];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
