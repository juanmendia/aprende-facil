import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { describe, it } from "node:test";
import { handwrittenTopics } from "../content/index.ts";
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

  function finalPhrase(hint: string) {
    const sentences = hint.split(/(?<=[.!?])\s+/).map((part) => part.trim()).filter(Boolean);
    const last = sentences.at(-1) ?? hint;
    const comma = last.lastIndexOf(",");
    return (comma >= 0 ? last.slice(comma + 1) : last).trim().toLowerCase();
  }

  function repeatedTailProblem(hints: string[], limit = 8) {
    const endings = new Map<string, number>();
    for (const hint of hints) {
      const phrase = finalPhrase(hint);
      if (!phrase) continue;
      endings.set(phrase, (endings.get(phrase) ?? 0) + 1);
    }
    if ([...endings.values()].some((count) => count > limit)) return true;
    const normalized = hints.map((hint) => hint.trim().toLowerCase());
    for (let length = 24; length <= 80; length += 8) {
      const prefixes = new Map<string, number>();
      const suffixes = new Map<string, number>();
      for (const hint of normalized) {
        if (hint.length < length) continue;
        const prefix = hint.slice(0, length);
        const suffix = hint.slice(-length);
        prefixes.set(prefix, (prefixes.get(prefix) ?? 0) + 1);
        suffixes.set(suffix, (suffixes.get(suffix) ?? 0) + 1);
      }
      if ([...prefixes.values(), ...suffixes.values()].some((count) => count > limit)) return true;
    }
    return false;
  }

  it("rechaza una cola final, un prefijo o un sufijo repetido en muchas pistas", () => {
    const topicIds = ["MAT-07-U3-T1", "MAT-10-U2-T1", "MAT-10-U2-T2", "MAT-11-U1-T3", "MAT-11-U2-T3", "MAT-12-U4-T1", "MAT-12-U4-T2"];
    const tails = [
      "empezá ubicando esos datos.",
      "seguí el orden de la cuenta.",
      "relacioná esos datos entre sí.",
      "comprobá que el resultado tenga sentido.",
    ];
    for (const topicId of topicIds) {
      const topic = handwrittenTopics[topicId];
      const items = [...topic.content.diagnostic, ...topic.content.practice, ...topic.content.miniCheck, ...topic.exams.A.items, ...topic.exams.B.items];
      const hints = items.flatMap((item) => item.hints);
      assert.equal(repeatedTailProblem(hints), false, topicId);
      const restored = hints.map((hint, index) => `${hint.replace(/\.*$/, "")} En el ejercicio de datos, ${tails[index % tails.length]}`);
      assert.equal(repeatedTailProblem(restored), true, topicId);
    }
  });

  it("rechaza moldes y pistas duplicadas en los 7 temas restantes de la Ola 1", () => {
    const topicIds = ["MAT-07-U3-T1", "MAT-10-U2-T1", "MAT-10-U2-T2", "MAT-11-U1-T3", "MAT-11-U2-T3", "MAT-12-U4-T1", "MAT-12-U4-T2"];
    const mold = /(?:^|\s)(?:planteo|avance|cierre|control)\s*:|situaci[oó]n|\bcaso[a-záéíóúñ]{2,}/i;
    for (const topicId of topicIds) {
      const topic = handwrittenTopics[topicId];
      const items = [...topic.content.diagnostic, ...topic.content.practice, ...topic.content.miniCheck, ...topic.exams.A.items, ...topic.exams.B.items];
      const hints = items.flatMap((item) => item.hints);
      assert.equal(hints.length, 136, topicId);
      assert.equal(new Set(hints.map((hint) => hint.trim().toLowerCase())).size, hints.length, topicId);
      for (const item of items) {
        assert.equal(mold.test(item.statement), false, item.id);
        for (const hint of item.hints) assert.equal(mold.test(hint), false, `${item.id}: ${hint}`);
      }
    }
  });
});
