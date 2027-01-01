import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { catalog, publicTopic } from "./catalog.ts";
import { isTopicPurchasable, yearFullyApproved } from "./topic-review.ts";

describe("sale gate", () => {
  it("sells only the approved topics and leaves the rest as coming soon", () => {
    assert.equal(catalog.topics.length, 760);
    assert.equal(new Set(catalog.topics.map((topic) => topic.id)).size, 760);
    for (const id of ["MAT-07-U1-T1", "MAT-11-U1-T3", "MAT-11-U2-T4", "LEN-07-U1-T1", "ING-07-U1-T1"]) {
      assert.ok(catalog.topics.some((topic) => topic.id === id), id);
    }
    assert.equal(catalog.topics.find((topic) => topic.id === "MAT-11-U1-T3")?.canonicalYear, 12);
    assert.equal(catalog.topics.find((topic) => topic.id === "MAT-11-U2-T4")?.canonicalYear, 12);
    assert.equal(catalog.topics.filter((topic) => isTopicPurchasable(topic)).length, 10);
    assert.equal(isTopicPurchasable("MAT-08-U3-T2"), true);
    assert.equal(isTopicPurchasable("LEN-07-U4-T1"), true);
    assert.equal(isTopicPurchasable("MAT-07-U3-T1"), false);
    assert.equal(isTopicPurchasable("LEN-08-U1-T1"), false);
    const blocked = publicTopic(catalog.topics.find((topic) => topic.id === "MAT-07-U1-T1")!);
    assert.equal(blocked.selectable, false);
    assert.equal(blocked.saleLabel, "Próximamente");
    assert.equal(yearFullyApproved("MAT", 8), false);
    assert.equal(yearFullyApproved("ING", 7), false);
  });
});
