import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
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
    const file = "src/content/mat-08-u2-t1.ts";
    const original = readFileSync(file, "utf8");
    const mutated = original.replace(
      'item(`${topicId}-d1`, "base", "Traducí al lenguaje simbólico: el doble de un número, aumentado en cinco. Usá la letra $x$.", "2x+5"',
      'item(`${topicId}-d1`, "base", "Traducí al lenguaje simbólico: el doble de un número, aumentado en cinco. Usá la letra $x$.", "2x+99"',
    );
    assert.notEqual(mutated, original);
    writeFileSync(file, mutated);
    try {
      execFileSync("npm", ["run", "validate:content"], { encoding: "utf8", stdio: "pipe" });
      assert.fail("el validador tenía que rechazar la clave mutada 2x+99");
    } catch (error) {
      const output = `${(error as { stdout?: string }).stdout ?? ""}${(error as { stderr?: string }).stderr ?? ""}`;
      assert.match(output, /MAT-08-U2-T1-d1|2x\+99|verificación independiente/);
    } finally {
      writeFileSync(file, original);
    }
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
