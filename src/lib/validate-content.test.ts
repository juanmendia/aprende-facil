import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { handwrittenTopics } from "../content/index.ts";
import { keyCheckOf } from "../content/key-checks.ts";

describe("independent key checks", () => {
  it("accepts the published key and rejects a mutated key", () => {
    const item = handwrittenTopics["MAT-08-U3-T2"].content.practice.find((entry) => entry.id.endsWith("-p2"));
    assert.ok(item?.check);
    assert.equal(item.check(item.answer), true);
    assert.equal(item.check("16"), false);
    assert.equal(keyCheckOf("MAT-08-U3-T2-p2")?.("16"), false);
  });

  it("rejects changing 2x+5 to 2x+99 in MAT-08-U2-T1", () => {
    const check = keyCheckOf("MAT-08-U2-T1-d1");
    assert.ok(check);
    assert.equal(check("2x+5"), true);
    assert.equal(check("2x+99"), false);
    const dir = mkdtempSync(path.join(tmpdir(), "mutacion-"));
    try {
      cpSync("src", path.join(dir, "src"), { recursive: true });
      cpSync("scripts", path.join(dir, "scripts"), { recursive: true });
      cpSync("package.json", path.join(dir, "package.json"));
      symlinkSync(path.resolve("node_modules"), path.join(dir, "node_modules"));
      const file = path.join(dir, "src/content/mat-08-u2-t1.ts");
      const original = readFileSync(file, "utf8");
      const mutated = original.replace(
        'item(`${topicId}-d1`, "base", "Traducí al lenguaje simbólico: el doble de un número, aumentado en cinco. Usá la letra $x$.", "2x+5"',
        'item(`${topicId}-d1`, "base", "Traducí al lenguaje simbólico: el doble de un número, aumentado en cinco. Usá la letra $x$.", "2x+99"',
      );
      assert.notEqual(mutated, original);
      writeFileSync(file, mutated);
      execFileSync("npm", ["run", "validate:content"], { cwd: dir, encoding: "utf8", stdio: "pipe" });
      assert.fail("el validador tenía que rechazar la clave mutada 2x+99");
    } catch (error) {
      if (error instanceof assert.AssertionError) throw error;
      const output = `${(error as { stdout?: string }).stdout ?? ""}${(error as { stderr?: string }).stderr ?? ""}`;
      assert.match(output, /MAT-08-U2-T1-d1|2x\+99|verificación independiente/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    assert.equal(readFileSync("src/content/mat-08-u2-t1.ts", "utf8").includes('"2x+99"'), false);
    const division = keyCheckOf("MAT-07-U2-T2-A7::A7-c");
    assert.ok(division);
    for (const good of ["7/8:1/8", "7/8 : 1/8", "(7/8):(1/8)", "7/8÷1/8", "(7/8)/(1/8)"]) {
      assert.equal(division(good), true, good);
    }
    assert.equal(division("7/8*1/8"), false);
    assert.equal(division("1/8:7/8"), false);
  });

  it("rejects changing both the key and its inline isNum in MAT-07-U3-T1", () => {
    const check = keyCheckOf("MAT-07-U3-T1-p8");
    assert.ok(check);
    assert.equal(check("420"), true);
    assert.equal(check("421"), false);
    const dir = mkdtempSync(path.join(tmpdir(), "mutacion-clave-"));
    try {
      cpSync("src", path.join(dir, "src"), { recursive: true });
      cpSync("scripts", path.join(dir, "scripts"), { recursive: true });
      cpSync("package.json", path.join(dir, "package.json"));
      symlinkSync(path.resolve("node_modules"), path.join(dir, "node_modules"));
      const file = path.join(dir, "src/content/mat-07-u3-t1.ts");
      const original = readFileSync(file, "utf8");
      const mutated = original.replace(
        /"420", "La velocidad es \$60\$ km por hora\. En siete horas recorre \$420\$ km\."/,
        '"421", "La velocidad es $60$ km por hora. En siete horas recorre $420$ km."',
      ).replace("check: isNum(420)", "check: isNum(421)");
      assert.notEqual(mutated, original);
      assert.match(mutated, /"421"/);
      assert.match(mutated, /isNum\(421\)/);
      writeFileSync(file, mutated);
      execFileSync("npm", ["run", "validate:content"], { cwd: dir, encoding: "utf8", stdio: "pipe" });
      assert.fail("el validador tenía que rechazar la clave mutada 421 junto con isNum(421)");
    } catch (error) {
      if (error instanceof assert.AssertionError) throw error;
      const output = `${(error as { stdout?: string }).stdout ?? ""}${(error as { stderr?: string }).stderr ?? ""}`;
      assert.match(output, /MAT-07-U3-T1-p8|421|verificación independiente/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
    assert.equal(readFileSync("src/content/mat-07-u3-t1.ts", "utf8").includes("isNum(421)"), false);
  });

  it("rejects a mutated system pair and a mutated vertex", () => {
    const system = handwrittenTopics["MAT-09-U2-T4"].content.diagnostic.find((entry) => entry.id.endsWith("-d1"));
    const vertex = handwrittenTopics["MAT-10-U3-T1"].content.practice.find((entry) => entry.id.endsWith("-p6"));
    assert.equal(system?.check?.("(4, 3)"), true);
    assert.equal(system?.check?.("(5, 3)"), false);
    assert.equal(vertex?.check?.("(5, 2)"), true);
    assert.equal(vertex?.check?.("(4, 2)"), false);
  });

  it("rejects short keys (1-digit, 2-digit, word-written, equivalent fraction) and yes/no leaks in pilot hints via mutation", () => {
    const cases: { file: string; find: string; replace: string; pattern: RegExp; label: string }[] = [
      {
        label: "clave corta de 1 cifra en pista",
        file: "src/content/mat-07-u2-t3.ts",
        find: '"Identificá cuál de los dos dígitos decimales ocupa ese segundo lugar.",',
        replace: '"Identificá cuál de los dos dígitos decimales ocupa ese segundo lugar, que es 7.",',
        pattern: /MAT-07-U2-T3-d1|clave corta/,
      },
      {
        label: "clave corta de 2 cifras en pista",
        file: "src/content/mat-07-u1-t2.ts",
        find: '"Multiplicá esas potencias para obtener el mayor divisor compartido.",',
        replace: '"Multiplicá esas potencias para obtener el mayor divisor compartido, que da 12.",',
        pattern: /MAT-07-U1-T2-p6|clave corta/,
      },
      {
        label: "clave escrita en palabras en pista",
        file: "src/content/mat-07-u1-t2.ts",
        find: '"Duplicá la cantidad de pares de divisores que encontraste y restá uno si algún divisor aparece repetido en su par.",',
        replace: '"Duplicá la cantidad de pares de divisores y contá los que quedaron, que son seis en total.",',
        pattern: /MAT-07-U1-T2-p2|clave corta|palabras/,
      },
      {
        label: "fracción equivalente en pista",
        file: "src/content/mat-07-u2-t1.ts",
        find: '"Simplificá el numerador y el denominador con un mismo divisor común cada vez.",',
        replace: '"Dividí el numerador $18$ y el denominador $24$ y llegás a 6/8 antes de terminar.",',
        pattern: /MAT-07-U2-T1-A2|clave corta|equivalente/,
      },
      {
        label: "sí/no anticipado en pista",
        file: "src/content/mat-07-u1-t2.ts",
        find: '"Si la suma de las cifras es múltiplo de $3$, dividí $141$ por $3$ y compará el cociente con $1$ y con $141$.",',
        replace: '"Por eso el número $141$ no es primo.",',
        pattern: /MAT-07-U1-T2-p10|anticipa/,
      },
      {
        label: "mutación de clave + isNum en ítem y paso del piloto",
        file: "src/content/mat-07-u2-t1.ts",
        find: 'step("A7-p", "Paso 1. ¿Cuántos libros están prestados?", "36", 1, {\n                  answerType: "numeric",\n                  invalid: ["18", "54"],\n                  check: isNum(36),\n                }),',
        replace: 'step("A7-p", "Paso 1. ¿Cuántos libros están prestados?", "37", 1, {\n                  answerType: "numeric",\n                  invalid: ["18", "54"],\n                  check: isNum(37),\n                }),',
        pattern: /MAT-07-U2-T1-A7::A7-p|verificación independiente/,
      },
    ];

    const dir = mkdtempSync(path.join(tmpdir(), "mutacion-piloto-"));
    try {
      cpSync("src", path.join(dir, "src"), { recursive: true });
      cpSync("scripts", path.join(dir, "scripts"), { recursive: true });
      cpSync("package.json", path.join(dir, "package.json"));
      symlinkSync(path.resolve("node_modules"), path.join(dir, "node_modules"));
      for (const c of cases) {
        const target = path.join(dir, c.file);
        const original = readFileSync(target, "utf8");
        const mutated = original.replace(c.find, c.replace);
        assert.notEqual(mutated, original, `No se encontró el patrón de mutación para: ${c.label}`);
        writeFileSync(target, mutated);
      }
      let output = "";
      let failed = false;
      try {
        execFileSync("npm", ["run", "validate:content"], { cwd: dir, encoding: "utf8", stdio: "pipe" });
      } catch (error) {
        failed = true;
        output = `${(error as { stdout?: string }).stdout ?? ""}${(error as { stderr?: string }).stderr ?? ""}`;
      }
      assert.equal(failed, true, "El validador debió rechazar las 6 mutaciones del piloto");
      for (const c of cases) {
        assert.match(output, c.pattern, `Faltó detectar ${c.label} en la salida: ${output}`);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("scores 10/10 with keys and 0 empty on A/B exams of all 3 pilot topics, and checks decimal/fraction grading", async () => {
    const { gradeItemResponse, matchItem } = await import("./answers.ts");
    for (const topicId of ["MAT-07-U2-T1", "MAT-07-U2-T3", "MAT-07-U1-T2"]) {
      const topic = handwrittenTopics[topicId];
      assert.ok(topic, topicId);
      for (const variant of ["A", "B"] as const) {
        const exam = topic.exams[variant];
        let fullScore = 0;
        let emptyScore = 0;
        for (const it of exam.items) {
          const stepAnswers = it.steps
            ? Object.fromEntries(it.steps.map((s) => [s.id, s.answer]))
            : undefined;
          const full = gradeItemResponse(it, it.answer, stepAnswers);
          assert.equal(full.ok, true, `${topicId}-${variant} ${it.id} debe dar ok con la clave`);
          fullScore += it.points * (full.earned / full.total);

          const emptySteps = it.steps
            ? Object.fromEntries(it.steps.map((s) => [s.id, ""]))
            : undefined;
          const empty = gradeItemResponse(it, "", emptySteps);
          assert.equal(empty.earned, 0, `${topicId}-${variant} ${it.id} vacío debe dar 0`);
          emptyScore += it.points * (empty.earned / empty.total);
        }
        assert.ok(Math.abs(fullScore - 10) < 1e-6, `${topicId}-${variant} debe sumar 10 y sumó ${fullScore}`);
        assert.equal(emptyScore, 0);
      }
    }
    // Decimal comma vs thousands/pair bug regression
    const m1 = handwrittenTopics["MAT-07-U2-T3"].content.miniCheck[0];
    assert.equal(matchItem("0,35", m1), true);
    assert.equal(matchItem("0.35", m1), true);
    assert.equal(matchItem("0,035", m1), false);
    // Irreducible fraction requireForm check
    const d3 = handwrittenTopics["MAT-07-U2-T1"].content.diagnostic[2];
    assert.equal(matchItem("2/3", d3), true);
    assert.equal(matchItem("12/18", d3), false);
    assert.equal(matchItem("6/9", d3), false);
  });
});
