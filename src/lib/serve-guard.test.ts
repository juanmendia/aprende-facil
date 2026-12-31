import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { asApproval, assertTopicServable, isTopicPurchasable } from "./approved-topics.ts";

const CONTENT_ROUTES = [
  "src/app/api/alumno/tema/[id]/route.ts",
  "src/app/api/alumno/practica/route.ts",
  "src/app/api/alumno/simulacro/route.ts",
  "src/app/api/alumno/temas/route.ts",
  "src/app/api/padre/tablero/route.ts",
  "src/app/api/padre/cortesia/route.ts",
  "src/app/api/catalog/route.ts",
];

describe("revoked topic", () => {
  it("serves an approved topic and refuses an unapproved one, including for the owner", () => {
    assert.equal(isTopicPurchasable("MAT-08-U3-T2"), true);
    assert.equal(assertTopicServable("MAT-08-U3-T2", { owner: false }), true);
    assert.equal(assertTopicServable("MAT-08-U3-T2", { owner: true }), true);
    assert.equal(isTopicPurchasable("MAT-07-U1-T1"), false);
    assert.equal(assertTopicServable("MAT-07-U1-T1", { owner: false }), false);
    assert.equal(assertTopicServable("MAT-07-U1-T1", { owner: true }), false);
  });

  it("covers every content route with the servable check", () => {
    for (const file of CONTENT_ROUTES) {
      const source = readFileSync(file, "utf8");
      assert.match(source, /assertTopicServable|isTopicPurchasable|topicEntitled/, file);
    }
  });

  it("rejects an approval record with a bad date, commit, reviewer or missing content", () => {
    assert.equal(asApproval({ id: "MAT-08-U3-T2", revisor: "Sofía", fecha: "ayer", commit: "8000260" }), null);
    assert.equal(asApproval({ id: "MAT-08-U3-T2", revisor: "Sofía", fecha: "2026-12-30", commit: "xyz" }), null);
    assert.equal(asApproval({ id: "MAT-08-U3-T2", revisor: "Otra", fecha: "2026-12-30", commit: "8000260" }), null);
    assert.equal(asApproval({ id: "MAT-07-U1-T1", revisor: "Sofía", fecha: "2026-12-30", commit: "8000260" }), null);
    assert.equal(asApproval({ id: " MAT-08-U3-T2 ", revisor: "Sofía", fecha: "2026-12-30", commit: "8000260" }), null);
    assert.deepEqual(asApproval({ id: "MAT-08-U3-T2", revisor: "Sofía", fecha: "2026-12-30", commit: "8000260" }), {
      id: "MAT-08-U3-T2",
      revisor: "Sofía",
      fecha: "2026-12-30",
      commit: "8000260",
    });
  });
});
