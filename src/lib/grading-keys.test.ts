import assert from "node:assert/strict";
import test from "node:test";
import { modelo07U4T1 } from "../data/lengua/modelo-07-u4-t1.ts";
import { modelo09U3T3 } from "../data/lengua/modelo-09-u3-t3.ts";
import { modelo11U1T2 } from "../data/lengua/modelo-11-u1-t2.ts";
import { gradeTextAnswer } from "./grading-text.ts";
import type { ModeloItem, ModeloPack } from "../data/lengua/types.ts";

const packs: ModeloPack[] = [modelo07U4T1, modelo09U3T3, modelo11U1T2];

function gradable(pack: ModeloPack) {
  return [...pack.practice, ...pack.examA.items, ...pack.examB.items].filter((item) => !item.choices && !item.selfCheck);
}

function grade(item: ModeloItem, text: string) {
  return gradeTextAnswer(text, item).ratio;
}

for (const pack of packs) {
  test(`${pack.id}: las claves y variantes válidas dan 100 %`, () => {
    for (const item of gradable(pack)) {
      assert.equal(grade(item, item.answer), 1, `${pack.id}: clave «${item.answer}»`);
      for (const variant of [...(item.accepted ?? []), ...(item.valid ?? [])]) {
        assert.equal(grade(item, variant), 1, `${pack.id}: variante «${variant}»`);
      }
    }
  });

  test(`${pack.id}: las variantes inválidas dan el puntaje declarado`, () => {
    for (const item of gradable(pack)) {
      for (const invalid of item.invalid ?? []) {
        assert.equal(grade(item, invalid.text), invalid.ratio, `${pack.id}: inválida «${invalid.text}»`);
      }
    }
  });
}

test("07 B7 acepta las denominaciones de «dos» y rechaza «marcadores» solo", () => {
  const item = modelo07U4T1.examB.items.find((entry) => entry.statement.includes("dos marcadores"));
  assert.ok(item);
  for (const variant of [
    "numeral y modifica a marcadores",
    "numeral cardinal y modifica a marcadores",
    "adjetivo numeral y modifica a marcadores",
    "cuantificador y modifica a marcadores",
    "determinante numeral y modifica a marcadores",
  ]) {
    assert.equal(grade(item, variant), 1);
  }
  assert.equal(grade(item, "marcadores"), 0);
});

test("11 B4 acepta la clave aunque contenga «no se la ve»", () => {
  const item = modelo11U1T2.examB.items.find((entry) => entry.statement.includes("Ricuerdo"));
  assert.ok(item);
  assert.equal(grade(item, item.answer), 1);
});
