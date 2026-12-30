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
});
