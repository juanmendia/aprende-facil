import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { asApproval } from "./approved-topics.ts";

const LEN_MODELS = ["LEN-07-U4-T1", "LEN-09-U3-T3", "LEN-11-U1-T2"];

describe("lengua approval records", () => {
  it("accepts a valid record for each model topic and leaves approved-topics.json empty", () => {
    const approved = JSON.parse(readFileSync("src/data/approved-topics.json", "utf8")) as { revisado_aprobado: unknown[] };
    assert.deepEqual(approved.revisado_aprobado, []);
    for (const id of LEN_MODELS) {
      assert.deepEqual(asApproval({ id, revisor: "Sofía", fecha: "2026-12-30", commit: "41e66ca" }), {
        id,
        revisor: "Sofía",
        fecha: "2026-12-30",
        commit: "41e66ca",
      });
    }
    const lengua = spawnSync(
      process.execPath,
      ["--experimental-strip-types", "--import", "./scripts/alias-register.mjs", "scripts/validate-lengua.mjs"],
      { encoding: "utf8" },
    );
    assert.equal(lengua.status, 0, lengua.stderr || lengua.stdout);
    const after = JSON.parse(readFileSync("src/data/approved-topics.json", "utf8")) as { revisado_aprobado: unknown[] };
    assert.deepEqual(after.revisado_aprobado, []);
  });
});
