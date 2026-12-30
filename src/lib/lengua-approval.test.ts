import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { asApproval } from "./approved-topics.ts";

const LEN_MODELS = ["LEN-07-U4-T1", "LEN-09-U3-T3", "LEN-11-U1-T2"];

function validRecord(id: string) {
  return { id, revisor: "Sofía", fecha: "2026-12-30", commit: "41e66ca" };
}

function runValidate(records: unknown[]) {
  const dir = mkdtempSync(path.join(tmpdir(), "approved-"));
  const file = path.join(dir, "approved-topics.json");
  writeFileSync(file, JSON.stringify({ revisado_aprobado: records }));
  return spawnSync(
    process.execPath,
    ["--experimental-strip-types", "--import", "./scripts/alias-register.mjs", "scripts/validate-content.ts"],
    { encoding: "utf8", env: { ...process.env, APPROVED_TOPICS_PATH: file } },
  );
}

describe("lengua approval records", () => {
  it("accepts a valid record for each model topic and leaves approved-topics.json empty", () => {
    const approved = JSON.parse(readFileSync("src/data/approved-topics.json", "utf8")) as { revisado_aprobado: unknown[] };
    assert.deepEqual(approved.revisado_aprobado, []);
    for (const id of LEN_MODELS) {
      assert.deepEqual(asApproval(validRecord(id)), validRecord(id));
    }
    const result = runValidate(LEN_MODELS.map(validRecord));
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const after = JSON.parse(readFileSync("src/data/approved-topics.json", "utf8")) as { revisado_aprobado: unknown[] };
    assert.deepEqual(after.revisado_aprobado, []);
  });

  it("rejects an approved Lengua draft", () => {
    const result = runValidate([validRecord("LEN-07-U1-T1")]);
    assert.notEqual(result.status, 0);
    assert.match(`${result.stdout}\n${result.stderr}`, /borrador|contenido completo|validador completo/);
  });
});
