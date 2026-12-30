import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { describe, it } from "node:test";
import { contentWordCount, hintLeaksSpokenAnswer, hintSimilarity, repeatedExplanationSentences, repeatedHintSentences } from "./anti-relleno.ts";

function hintsFromCommit(commit: string, file: string) {
  const source = execFileSync("git", ["show", `${commit}:${file}`], { encoding: "utf8" });
  const hints: string[] = [];
  for (const match of source.matchAll(/\[((?:\s*"(?:\\.|[^"\\])*"\s*,){3}\s*"(?:\\.|[^"\\])*"\s*)\]/g)) {
    for (const hint of match[1].matchAll(/"((?:\\.|[^"\\])*)"/g)) hints.push(hint[1]);
  }
  return { source, hints };
}

describe("anti-relleno", () => {
  it("rechaza la versión de la Ola 1 del commit 049106c", () => {
    const { source, hints } = hintsFromCommit("049106c", "src/content/mat-07-u2-t2.ts");
    assert.match(source, /Esto corresponde a la/);
    assert.ok(hints.length >= 80);
    assert.ok(hints.some((hint) => contentWordCount(hint) < 6 || /Esto corresponde a la/.test(hint)));
    const repeated = repeatedHintSentences(hints);
    assert.ok(repeated.some((entry) => entry.sentence.includes("esto corresponde a la ord consigna")));
    assert.ok(repeated.some((entry) => entry.count > 2));
  });

  it("detecta las variantes de relleno que el control anterior dejaba pasar", () => {
    const paraphrases = [
      "Antes de empezar, volvé a leer con calma todo el enunciado.",
      "Antes de comenzar, releé tranquilamente el enunciado completo.",
      "Antes de iniciar, volvé a leer con calma el enunciado entero.",
    ];
    assert.ok(hintSimilarity(paraphrases[0], paraphrases[1]) >= 0.4 || contentWordCount(paraphrases[0]) < 8);
    assert.equal(hintLeaksSpokenAnswer("Al sumar se obtienen tres quintos.", "3/5"), true);
    assert.equal(hintLeaksSpokenAnswer("Sumá los numeradores nuevos y simplificá.", "3/5"), false);
    const repeatedTwice = repeatedHintSentences([
      "Conviene volver a revisar esta cuenta con atención.",
      "Conviene volver a revisar esta cuenta con atención.",
    ], 1);
    assert.ok(repeatedTwice.some((entry) => entry.count === 2));
    const explanation = Array.from({ length: 30 }, () => "Conviene volver a revisar esta cuenta con atención.").join(" ");
    assert.ok(repeatedExplanationSentences(explanation, 1).some((entry) => entry.count === 30));
    assert.ok(contentWordCount("Esto es lo que hay que hacer.") < 4);
  });
});
