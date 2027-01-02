import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { describe, it } from "node:test";
import { handwrittenTopics } from "../content/index.ts";
import { briefHintsNearlyEqual, contentWordCount, hintFinalClauseLacksItemData, hintLeaksShortOrEquivalentAnswer, hintLeaksSpokenAnswer, hintSimilarity, hintSimilarityWithFormulas, repeatedExplanationSentences, repeatedHintSentences, repeatedHintSequences, wordsToDigits } from "./anti-relleno.ts";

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

  it("conserva los pares parecidos de main en los temas de Matemática fuera de los 7", () => {
    const restTopics = new Set(["MAT-07-U3-T1", "MAT-10-U2-T1", "MAT-10-U2-T2", "MAT-11-U1-T3", "MAT-11-U2-T3", "MAT-12-U4-T1", "MAT-12-U4-T2"]);
    const stopwords = new Set([
      "a", "al", "como", "con", "cual", "cuando", "de", "del", "el", "ella", "en", "es", "esa", "ese", "eso", "esta", "este", "esto",
      "hay", "la", "las", "le", "lo", "los", "mas", "me", "mi", "muy", "no", "o", "para", "pero", "por", "que", "se", "si", "sin",
      "su", "sus", "te", "tu", "un", "una", "uno", "y", "ya",
    ]);
    function mainSimilarity(left: string, right: string) {
      const words = (hint: string) => hint.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
        .replace(/\$[^$]*\$/g, " ")
        .replace(/[^a-zñ0-9\s]/g, " ")
        .split(/\s+/)
        .filter((token) => token.length > 1 && !stopwords.has(token));
      const grams = (hint: string) => {
        const tokens = words(hint);
        const set = new Set<string>();
        for (let i = 0; i <= tokens.length - 3; i++) set.add(tokens.slice(i, i + 3).join(" "));
        return set;
      };
      const a = grams(left);
      const b = grams(right);
      if (!a.size || !b.size) return 0;
      let shared = 0;
      for (const gram of a) if (b.has(gram)) shared += 1;
      return shared / (a.size + b.size - shared);
    }
    const rows: { topicId: string; itemId: string; hint: string }[] = [];
    for (const [topicId, topic] of Object.entries(handwrittenTopics)) {
      const items = [...topic.content.diagnostic, ...topic.content.practice, ...topic.content.miniCheck, ...topic.exams.A.items, ...topic.exams.B.items];
      for (const item of items) for (const hint of item.hints) rows.push({ topicId, itemId: item.id, hint });
    }
    function pairsFor(topicId: string, useCurrent: boolean) {
      const pairs: string[] = [];
      for (let i = 0; i < rows.length; i++) {
        for (let j = i + 1; j < rows.length; j++) {
          if (rows[i].topicId !== topicId && rows[j].topicId !== topicId) continue;
          if (rows[i].hint.trim().toLowerCase() === rows[j].hint.trim().toLowerCase()) continue;
          const bothRest = restTopics.has(rows[i].topicId) && restTopics.has(rows[j].topicId);
          const similarity = useCurrent
            ? (bothRest ? hintSimilarityWithFormulas(rows[i].hint, rows[j].hint) : hintSimilarity(rows[i].hint, rows[j].hint))
            : mainSimilarity(rows[i].hint, rows[j].hint);
          if (similarity < 0.72) continue;
          pairs.push(`${rows[i].itemId}::${rows[i].hint}||${rows[j].itemId}::${rows[j].hint}`);
        }
      }
      return pairs;
    }
    for (const topicId of Object.keys(handwrittenTopics)) {
      if (restTopics.has(topicId)) continue;
      const original = pairsFor(topicId, false);
      const current = pairsFor(topicId, true);
      assert.equal(current.length, original.length, topicId);
      assert.deepEqual(current, original, topicId);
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

  it("rechaza la cola genérica de doce frases pegada a una pista", () => {
    const tails = [
      "elegí la propiedad que justifica el paso siguiente",
      "controlá las unidades o la forma que pide la respuesta",
      "separá lo conocido de lo que todavía falta hallar",
      "compará ese dato con lo que pide la consigna",
      "decidí qué operación corresponde antes de calcular",
      "escribí el paso intermedio con tus palabras",
      "revisá si el dato entra en la fórmula o en el gráfico",
      "marcá qué cantidad cambia y cuál queda fija",
      "traducí la pregunta a una cuenta o a una condición",
      "comprobá el orden de las operaciones que vas a usar",
      "mirá si hace falta despejar, reemplazar o comparar",
      "anotá la relación entre los datos antes de operar",
    ];
    const rows = tails.flatMap((tail) => [
      { topicId: "MAT-12-U4-T2", hint: `En $x^3$ el exponente es $3$, y para seguir ${tail} a partir de $f(x)=x^3$` },
      { topicId: "MAT-12-U4-T2", hint: `Derivá $x^2$, y para seguir ${tail} a partir de $f(x)=x^2$` },
      { topicId: "MAT-12-U4-T2", hint: `Igualá la derivada a cero, y para seguir ${tail} a partir de $x^2-2x$` },
      { topicId: "MAT-12-U4-T2", hint: `Mirá la pendiente, y para seguir ${tail} a partir de $f(x)=5x$` },
    ]);
    const problems = repeatedHintSequences(rows);
    assert.ok(problems.some((problem) => problem.sequence.includes("seguir") && problem.count > 3));
    assert.equal(hintFinalClauseLacksItemData("Derivá la función. Después revisá el procedimiento.", "¿Cuál es la derivada de $f(x)=x^3$?"), true);
  });

  it("deja pasar pistas reales que nombran un paso del ítem", () => {
    const rows = [
      { topicId: "MAT-08-U3-T2", hint: "La clasificación por lados mira cuántos lados miden lo mismo." },
      { topicId: "MAT-12-U4-T2", hint: "En $x^3$ el exponente $3$ baja como factor y el nuevo exponente queda en $2$." },
      { topicId: "MAT-07-U3-T1", hint: "Los $1600$ pesos corresponden a $2$ kilos, así que un kilo cuesta la mitad." },
    ];
    assert.deepEqual(repeatedHintSequences(rows), []);
    assert.equal(hintFinalClauseLacksItemData(rows[1].hint, "¿Cuál es la derivada de $f(x)=x^3$?"), false);
    assert.equal(hintFinalClauseLacksItemData("Igualá los denominadores. Después se suman los numeradores con sus signos.", "Calculá la suma de dos fracciones."), false);
    assert.equal(briefHintsNearlyEqual(rows.map((row) => row.hint)), false);
  });

  it("detecta tres pistas breves casi iguales y deja pasar tres pistas distintas", () => {
    assert.equal(
      briefHintsNearlyEqual([
        "Sumá los dos números del problema.",
        "Sumá los dos números del ejercicio.",
        "Sumá los dos números de la cuenta.",
        "Después revisá el signo.",
      ]),
      true,
    );
    assert.equal(
      briefHintsNearlyEqual([
        "La derivada de una constante es cero.",
        "En $x^3$ el exponente baja como factor.",
        "El nuevo exponente es uno menos que el original.",
        "Escribí la función derivada, no un número.",
      ]),
      false,
    );
  });

  it("detecta claves cortas de 1 y 2 cifras, equivalentes y escritas en palabras en pistas", () => {
    // 1 cifra
    assert.equal(hintLeaksShortOrEquivalentAnswer("Al dividir queda $7$ como resultado.", "7"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("El cociente es siete.", "7"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("Dividí el numerador por el divisor común.", "7"), false);
    // 2 cifras
    assert.equal(hintLeaksShortOrEquivalentAnswer("La cuenta final te deja $18$ porciones.", "18"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("Quedan dieciocho unidades en total.", "18"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("Sumá treinta y cinco al subtotal.", "35"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("Multiplicá la base por la altura del rectángulo.", "18"), false);
    // Fracción equivalente y decimal equivalente
    assert.equal(hintLeaksShortOrEquivalentAnswer("Al amplificar queda 6/8 antes de simplificar.", "3/4"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("Esa fracción equivale a $\\dfrac{6}{8}$.", "3/4"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("En decimal representa 0,75 del total.", "3/4"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("Son seis octavos de la torta.", "3/4"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("Dividí numerador y denominador por su divisor común.", "3/4"), false);
    // Exponentes y subíndices no disparan falsos positivos
    assert.equal(hintLeaksShortOrEquivalentAnswer("El término principal tiene $x^2$ con coeficiente positivo.", "2"), false);
    assert.equal(wordsToDigits("treinta y cinco"), 35);
    assert.equal(wordsToDigits("seis octavos"), 0.75);
  });

  it("detecta sí/no, no existe, crece y decrece anticipados, pero permite condicionales con Si", () => {
    assert.equal(hintLeaksSpokenAnswer("Por eso el precio no es proporcional a los kilómetros.", "no"), true);
    assert.equal(hintLeaksSpokenAnswer("Por eso el perímetro sí es proporcional al lado.", "sí"), true);
    assert.equal(hintLeaksSpokenAnswer("Como los laterales son distintos, el límite no existe.", "no existe"), true);
    assert.equal(hintLeaksSpokenAnswer("Como los laterales son distintos, el límite no existe.", "no"), true);
    assert.equal(hintLeaksSpokenAnswer("Al aumentar el exponente, la función crece.", "creciente"), true);
    assert.equal(hintLeaksSpokenAnswer("Como la base es menor que uno, la función decrece.", "decrece"), true);
    // Condicionales con «Si...» que dejan la decisión al estudiante
    assert.equal(hintLeaksSpokenAnswer("Si al duplicar el lado no se duplica el área, entonces no es proporcional.", "no"), false);
    assert.equal(hintLeaksSpokenAnswer("Si el valor sube al aumentar x, la función crece; compará dos puntos.", "creciente"), false);
  });
});
