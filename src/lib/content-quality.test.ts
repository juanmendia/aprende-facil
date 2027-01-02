import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { handwrittenTopics } from "../content/index.ts";
import { matchItem, matchStep } from "./answers.ts";
import { hintLeaksShortOrEquivalentAnswer, hintLeaksSpokenAnswer } from "./anti-relleno.ts";
import { answerFormProblems, finalHintLacksMath, repeatedExerciseExamples } from "./content-quality.ts";

const ids = ["MAT-07-U2-T1", "MAT-07-U2-T3", "MAT-07-U1-T2"];
function find(id: string, short: string) {
  const t = handwrittenTopics[id];
  const found = [...t.content.diagnostic, ...t.content.practice, ...t.content.miniCheck, ...t.exams.A.items, ...t.exams.B.items]
    .find((entry) => entry.id === id + "-" + short);
  assert.ok(found, id + "-" + short);
  return found;
}

describe("controles de calidad del piloto de Matemática", () => {
  it("detecta por mutación un ejemplo resuelto o una vista previa que repite un ejercicio", () => {
    for (const id of ids) {
      const t = handwrittenTopics[id];
      assert.deepEqual(repeatedExerciseExamples(t), [], id);
      const exercise = t.content.practice[0];
      const example = t.content.workedExamples[0];
      const original = example.body;
      const preview = t.content.preview;
      try {
        example.body = exercise.statement + " " + exercise.explanation;
        assert.ok(repeatedExerciseExamples(t).some((e) => e.includes("ejemplo resuelto 1") && e.includes(exercise.id)));
        example.body = original;
        t.content.preview = "Vista previa: " + exercise.statement;
        assert.ok(repeatedExerciseExamples(t).some((e) => e.includes("vista previa") && e.includes(exercise.id)));
      } finally {
        example.body = original;
        t.content.preview = preview;
      }
    }
    const decimals = handwrittenTopics["MAT-07-U2-T3"];
    const preview = decimals.content.preview;
    try {
      decimals.content.preview = "Vista previa de 1.º año: pasar $\\dfrac{3}{4}$ a $0,75$.";
      assert.ok(repeatedExerciseExamples(decimals).some((e) => e.includes("MAT-07-U2-T3-d2")));
    } finally {
      decimals.content.preview = preview;
    }
  });

  it("detecta por mutación una P4 que solo indica el formato o la unidad", () => {
    const item = find("MAT-07-U2-T1", "p8");
    assert.equal(finalHintLacksMath(item.hints[3]), false);
    for (const bad of [
      "Conservá la unidad km en la respuesta final sobre lo ya recorrido.",
      "Expresá la longitud cortada en metros.",
      "Escribí el número decimal exacto con coma o punto decimal.",
      "Escribí únicamente el valor del denominador faltante.",
      "Escribí el resultado acompañado de la unidad pesos.",
    ]) {
      const mutated = { ...item, hints: [...item.hints] };
      mutated.hints[3] = bad;
      assert.equal(finalHintLacksMath(mutated.hints[3]), true, bad);
    }
  });

  it("detecta por mutación unidades o formas de respuesta distintas de las pedidas", () => {
    const fractions = handwrittenTopics["MAT-07-U2-T1"];
    const p9 = find("MAT-07-U2-T1", "p9");
    for (const good of ["75", "75 litros", "75 l", "75 L"]) assert.equal(matchItem(good, p9), true, good);
    for (const bad of ["75 cm", "75 minutos", "74 litros"]) assert.equal(matchItem(bad, p9), false, bad);

    const divisibility = handwrittenTopics["MAT-07-U1-T2"];
    const minutes = find("MAT-07-U1-T2", "p9");
    assert.equal(matchItem("36 minutos", minutes), true);
    assert.equal(matchItem("36 min", minutes), true);
    assert.equal(matchItem("36 cm", minutes), false);
    const seconds = find("MAT-07-U1-T2", "A6");
    assert.equal(matchItem("60 segundos", seconds), true);
    assert.equal(matchItem("60 s", seconds), true);
    for (const t of [divisibility]) {
      const step = find(t.content.topicId, "A7").steps?.[0];
      assert.ok(step);
      assert.equal(matchStep("12", step), true);
      assert.equal(matchStep("12 cm", step), false);
      assert.equal(matchStep("12 pesos", step), false);
    }

    const decimals = handwrittenTopics["MAT-07-U2-T3"];
    for (const [short, fraction] of [["d2", "3/4"], ["m1", "7/20"], ["B2", "9/25"]]) {
      const item = find("MAT-07-U2-T3", short);
      assert.equal(matchItem(item.answer, item), true);
      assert.equal(matchItem(fraction, item), false);
      const form = item.requireForm;
      try {
        delete item.requireForm;
        assert.ok(answerFormProblems(decimals).some((e) => e.includes(item.id) && e.includes("decimal")));
      } finally {
        item.requireForm = form;
      }
    }
    const unit = minutes.expectedUnit;
    try {
      minutes.expectedUnit = "segundos";
      assert.ok(answerFormProblems(divisibility).some((e) => e.includes(minutes.id)));
      delete minutes.expectedUnit;
      assert.ok(answerFormProblems(divisibility).some((e) => e.includes(minutes.id)));
    } finally {
      minutes.expectedUnit = unit;
    }
    const count = find("MAT-07-U1-T2", "A7").steps?.[0];
    assert.ok(count);
    try {
      count.unitless = false;
      assert.ok(answerFormProblems(divisibility).some((e) => e.includes("A7")));
    } finally {
      count.unitless = true;
    }
    for (const t of [fractions, decimals, divisibility]) assert.deepEqual(answerFormProblems(t), []);
  });

  it("detecta Sí al comienzo, fracciones dadas por partes y respuestas anticipadas dentro de Si", () => {
    assert.equal(hintLeaksSpokenAnswer("Sí son equivalentes, porque se reducen al mismo valor.", "sí"), true);
    assert.equal(hintLeaksSpokenAnswer("Sí son primos entre sí.", "sí"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("Escribí primero la fracción con numerador $4$ y denominador $6$.", "2/3"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("Armá la fracción decimal con numerador $6$ y denominador $10$.", "3/5"), true);
    assert.equal(hintLeaksShortOrEquivalentAnswer("Escribí la cantidad de marcas sobre la cantidad de partes de la unidad.", "2/3"), false);
    assert.equal(hintLeaksSpokenAnswer("Si mirás bien los datos, la respuesta es no.", "no"), true);
    assert.equal(hintLeaksSpokenAnswer("Si la respuesta es no, contá los divisores.", "no"), true);
    assert.equal(hintLeaksSpokenAnswer("Si los divisores son iguales, compará los numeradores de ambas fracciones.", "sí"), false);
  });

  it("el validador rechaza las tres mutaciones de contenido y una fuga en un tema anterior", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "mutacion-calidad-"));
    try {
      cpSync("src", path.join(dir, "src"), { recursive: true });
      cpSync("scripts", path.join(dir, "scripts"), { recursive: true });
      cpSync("package.json", path.join(dir, "package.json"));
      symlinkSync(path.resolve("node_modules"), path.join(dir, "node_modules"));
      const mutate = (file: string, pattern: RegExp, replace: (m: string) => string) => {
        const target = path.join(dir, file);
        const original = readFileSync(target, "utf8");
        assert.match(original, pattern);
        writeFileSync(target, original.replace(pattern, replace));
      };
      const d3 = find("MAT-07-U2-T1", "d3");
      mutate("src/content/mat-07-u2-t1.ts", /preview:\s*"(?:[^"\\]|\\.)*"/, () => "preview: " + JSON.stringify(d3.statement));
      const p8 = find("MAT-07-U2-T1", "p8");
      {
        const target = path.join(dir, "src/content/mat-07-u2-t1.ts");
        const original = readFileSync(target, "utf8");
        const hint = JSON.stringify(p8.hints[3]);
        assert.ok(original.includes(hint));
        writeFileSync(target, original.replace(hint, () => JSON.stringify("Conservá la unidad km en la respuesta final.")));
      }
      mutate("src/content/mat-07-u2-t3.ts", /requireForm:\s*"decimal"/, () => 'requireForm: false');
      const legacyIds = ["MAT-07-U3-T1", "MAT-10-U2-T1", "MAT-10-U2-T2", "MAT-11-U1-T3", "MAT-11-U2-T3", "MAT-12-U4-T1", "MAT-12-U4-T2"];
      // El control de respuestas en palabras se prueba en cada uno de los siete temas anteriores.
      const legacyDone: string[] = [];
      for (const id of legacyIds) {
        const t = handwrittenTopics[id];
        const all = [...t.content.diagnostic, ...t.content.practice, ...t.content.miniCheck, ...t.exams.A.items, ...t.exams.B.items];
        const item = all.find((entry) => entry.answer === "no" || entry.answer === "sí") ?? all.find((entry) => /^\d+$/.test(entry.answer));
        assert.ok(item, id);
        const file = "src/content/" + id.toLowerCase() + ".ts";
        const target = path.join(dir, file);
        const original = readFileSync(target, "utf8");
        const words: Record<string, string> = { "0": "cero", "1": "uno", "2": "dos", "3": "tres", "4": "cuatro", "5": "cinco", "6": "seis", "7": "siete", "8": "ocho", "9": "nueve", "10": "diez" };
        let chosen = item;
        let leak = "";
        for (const candidate of all) {
          if (candidate.answer === "no") { chosen = candidate; leak = "Sí, no existe ninguna duda: la respuesta es no."; break; }
          if (candidate.answer === "sí") { chosen = candidate; leak = "Sí son equivalentes las dos expresiones del enunciado."; break; }
        }
        if (!leak) {
          const candidate = all.find((entry) => words[entry.answer]);
          assert.ok(candidate, id + " sin respuesta adecuada para la mutación");
          chosen = candidate;
          leak = "El resultado de este ejercicio es " + words[candidate.answer] + ".";
        }
        assert.equal(hintLeaksSpokenAnswer(leak, chosen.answer), true, id + ": " + leak + " / " + chosen.answer);
        const hint = JSON.stringify(chosen.hints[0]);
        assert.ok(original.includes(hint), id);
        writeFileSync(target, original.replace(hint, () => JSON.stringify(leak)));
        legacyDone.push(id);
      }
      let output = "";
      try {
        execFileSync("npm", ["run", "validate:content"], { cwd: dir, encoding: "utf8", stdio: "pipe" });
        assert.fail("El validador debió rechazar las mutaciones");
      } catch (error) {
        if (error instanceof assert.AssertionError) throw error;
        output = String((error as { stdout?: string }).stdout ?? "") + String((error as { stderr?: string }).stderr ?? "");
      }
      assert.match(output, /vista previa repite o resuelve el ejercicio MAT-07-U2-T1-d3/);
      assert.match(output, /la P4 de MAT-07-U2-T1-p8 no agrega un paso matemático/);
      assert.match(output, /MAT-07-U2-T3-d2 acepta una fracción cuando se pide un decimal/);
      for (const id of legacyDone) {
        assert.ok(output.split("\n").some((line) => line.includes(id + ":") && line.includes("dice o anticipa la respuesta")), id + "\n" + output);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
