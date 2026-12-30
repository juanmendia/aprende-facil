import assert from "node:assert/strict";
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

  it("rejects a mutated system pair and a mutated vertex", () => {
    const system = handwrittenTopics["MAT-09-U2-T4"].content.diagnostic.find((entry) => entry.id.endsWith("-d1"));
    const vertex = handwrittenTopics["MAT-10-U3-T1"].content.practice.find((entry) => entry.id.endsWith("-p6"));
    assert.equal(system?.check?.("(4, 3)"), true);
    assert.equal(system?.check?.("(5, 3)"), false);
    assert.equal(vertex?.check?.("(5, 2)"), true);
    assert.equal(vertex?.check?.("(4, 2)"), false);
  });
});
