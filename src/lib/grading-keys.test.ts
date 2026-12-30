import assert from "node:assert/strict";
import test from "node:test";
import { modelo07U4T1 } from "../data/lengua/modelo-07-u4-t1.ts";
import { modelo09U3T3 } from "../data/lengua/modelo-09-u3-t3.ts";
import { modelo11U1T2 } from "../data/lengua/modelo-11-u1-t2.ts";
import { prepareModeloItem, serializeFields } from "./lengua/prepare-item.ts";
import { gradeTextAnswer } from "./grading-text.ts";
import type { ModeloPack } from "../data/lengua/types.ts";

const packs: ModeloPack[] = [modelo07U4T1, modelo09U3T3, modelo11U1T2];

function preparedItems(pack: ModeloPack) {
  return [
    ...pack.practice.map((item, index) => prepareModeloItem(pack.id, "p", item, index)),
    ...pack.examA.items.map((item, index) => prepareModeloItem(pack.id, "A", item, index)),
    ...pack.examB.items.map((item, index) => prepareModeloItem(pack.id, "B", item, index)),
  ].filter((item) => item.answerType !== "mc" && !item.selfCheck);
}

for (const pack of packs) {
  test(`${pack.id}: las claves preparadas dan 100 %`, () => {
    for (const item of preparedItems(pack)) {
      assert.equal(gradeTextAnswer(item.answer, item).ratio, 1, item.statement);
      for (const variant of [...(item.accepted ?? []), ...(item.valid ?? [])]) {
        assert.equal(gradeTextAnswer(variant, item).ratio, 1, variant);
      }
      const serialized = serializeFields(item);
      if (serialized) assert.equal(gradeTextAnswer(serialized, item).ratio, 1, item.statement);
    }
  });

  test(`${pack.id}: cada ítem abierto declara una inválida y una parcial`, () => {
    for (const item of preparedItems(pack)) {
      assert.ok(item.invalid?.length, item.statement);
      assert.ok(item.partial?.length, item.statement);
      for (const invalid of item.invalid ?? []) {
        assert.equal(gradeTextAnswer(invalid.text, item).ratio, invalid.ratio, invalid.text);
      }
      for (const partial of item.partial ?? []) {
        const ratio = gradeTextAnswer(partial.text, item).ratio;
        assert.equal(ratio, partial.ratio, partial.text);
        assert.ok(ratio < 1, partial.text);
      }
    }
  });
}

test("07 EJ10 da crédito parcial a «ustedes»", () => {
  const item = prepareModeloItem("LEN-07-U4-T1", "p", modelo07U4T1.practice[9], 9);
  assert.equal(gradeTextAnswer("ustedes", item).ratio, 0.5);
});
