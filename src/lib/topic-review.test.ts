import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { catalog, publicTopic } from "./catalog.ts";
import { isTopicPurchasable, yearFullyApproved } from "./topic-review.ts";

describe("sale gate", () => {
  it("keeps math and english topics visible but not purchasable while the approved list is empty", () => {
    assert.equal(catalog.topics.length, 178);
    assert.equal(catalog.topics.filter((topic) => topic.subject === "LEN").length, 63);
    assert.equal(catalog.topics.every((topic) => !isTopicPurchasable(topic)), true);
    const sample = publicTopic(catalog.topics[0]);
    assert.equal(sample.selectable, false);
    assert.equal(sample.saleLabel, "Próximamente");
    assert.equal(yearFullyApproved("MAT", 8), false);
    assert.equal(yearFullyApproved("ING", 7), false);
    assert.equal(isTopicPurchasable("MAT-08-U3-T2"), false);
    assert.equal(isTopicPurchasable("LEN-08-U1-T1"), false);
  });
});
