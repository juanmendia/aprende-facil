import assert from "node:assert/strict";
import test from "node:test";
import { modelo07U4T1 } from "../data/lengua/modelo-07-u4-t1.ts";
import { modelo09U3T3 } from "../data/lengua/modelo-09-u3-t3.ts";
import { modelo11U1T2 } from "../data/lengua/modelo-11-u1-t2.ts";
import { getLenguaContent, getLenguaExam } from "./lengua/index.ts";
import { prepareModeloItem, serializeFields } from "./lengua/prepare-item.ts";
import type { ModeloPack } from "../data/lengua/types.ts";
import { gradeTextAnswer } from "./grading-text.ts";

const topics = ["LEN-07-U4-T1", "LEN-09-U3-T3", "LEN-11-U1-T2"];
const packs: Record<string, ModeloPack> = {
  "LEN-07-U4-T1": modelo07U4T1,
  "LEN-09-U3-T3": modelo09U3T3,
  "LEN-11-U1-T2": modelo11U1T2,
};

function gradingSlice(item: { answer: string; accepted?: string[]; elements?: unknown; fields?: unknown; forbidden?: string[]; copies?: string[]; valid?: string[]; invalid?: unknown; partial?: unknown }) {
  return {
    answer: item.answer,
    accepted: item.accepted,
    elements: item.elements,
    fields: item.fields,
    forbidden: item.forbidden,
    copies: item.copies,
    valid: item.valid,
    invalid: item.invalid,
    partial: item.partial,
  };
}

function servedOpenItems(topicId: string) {
  const content = getLenguaContent(topicId);
  const examA = getLenguaExam(topicId, "A");
  const examB = getLenguaExam(topicId, "B");
  assert.ok(content && examA && examB, topicId);
  return [...content.practice, ...examA.items, ...examB.items].filter((item) => item.answerType !== "mc" && !item.selfCheck);
}

function servedItem(topicId: string, variant: "practica" | "A" | "B", fragment: string) {
  const items = variant === "practica"
    ? getLenguaContent(topicId)?.practice
    : getLenguaExam(topicId, variant)?.items;
  const item = items?.find((entry) => entry.statement.split("\n\n").at(-1)?.includes(fragment));
  assert.ok(item, fragment);
  return item;
}

for (const topicId of topics) {
  test(`${topicId}: el ítem servido conserva las reglas de corrección`, () => {
    const pack = packs[topicId];
    const content = getLenguaContent(topicId);
    const examA = getLenguaExam(topicId, "A");
    const examB = getLenguaExam(topicId, "B");
    assert.ok(content && examA && examB);
    const pairs = [
      ...pack.practice.map((item, index) => [item, content.practice[index]] as const),
      ...pack.examA.items.map((item, index) => [item, examA.items[index]] as const),
      ...pack.examB.items.map((item, index) => [item, examB.items[index]] as const),
    ];
    for (const [source, served] of pairs) {
      const prepared = prepareModeloItem(topicId, "x", source, 0);
      assert.deepEqual(gradingSlice(served), gradingSlice(prepared), source.statement);
      if (served.answerType !== "mc" && !served.selfCheck) {
        assert.equal(gradeTextAnswer("banana frita", served).ratio, 0, served.statement);
      }
    }
  });

  test(`${topicId}: las claves servidas al alumno dan 100 %`, () => {
    for (const item of servedOpenItems(topicId)) {
      assert.equal(gradeTextAnswer(item.answer, item).ratio, 1, item.statement);
      for (const variant of [...(item.accepted ?? []), ...(item.valid ?? [])]) {
        assert.equal(gradeTextAnswer(variant, item).ratio, 1, variant);
      }
      const serialized = serializeFields(item);
      if (serialized) assert.equal(gradeTextAnswer(serialized, item).ratio, 1, item.statement);
    }
  });

  test(`${topicId}: cada ítem abierto servido declara inválidas y parciales con sentido`, () => {
    for (const item of servedOpenItems(topicId)) {
      assert.ok(item.invalid?.some((entry) => typeof entry !== "string" && !/^no se\b/.test(entry.text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase())), item.statement);
      if (item.singleAnswer) {
        assert.equal(item.partial?.length ?? 0, 0, item.statement);
      } else {
        assert.ok(item.partial?.length, item.statement);
      }
      for (const invalid of item.invalid ?? []) {
        if (typeof invalid === "string") continue;
        assert.equal(gradeTextAnswer(invalid.text, item).ratio, invalid.ratio, invalid.text);
      }
      for (const partial of item.partial ?? []) {
        const ratio = gradeTextAnswer(partial.text, item).ratio;
        assert.equal(ratio, partial.ratio, partial.text);
        assert.ok(ratio > 0 && ratio < 1, partial.text);
      }
    }
  });
}

test("prepareModeloItem acepta una variante envuelta si el ítem no trae elements", () => {
  const source = modelo07U4T1.practice[0];
  assert.equal(source.elements, undefined);
  assert.equal(source.fields, undefined);
  const prepared = prepareModeloItem("LEN-07-U4-T1", "p", source, 0);
  assert.ok(prepared.elements?.some((element) => element.rol === "respuesta" && element.valor.includes("sustantivo")));
  assert.equal(gradeTextAnswer("Creo que es un sustantivo", prepared).ratio, 1);
  const served = servedItem("LEN-07-U4-T1", "practica", "qué clase de palabra es «preceptora»");
  assert.equal(gradeTextAnswer("Creo que es un sustantivo", served).ratio, 1);
});

test("07 EJ10 da crédito parcial a «ustedes»", () => {
  const item = servedItem("LEN-07-U4-T1", "practica", "Traigan una cartulina");
  assert.equal(gradeTextAnswer("ustedes", item).ratio, 0.5);
});

test("07 EJ12 no da 100 % si solo explica «nuevamente»", () => {
  const item = servedItem("LEN-07-U4-T1", "practica", "escribió nuevamente");
  assert.equal(gradeTextAnswer("nuevamente es adverbio porque modifica al verbo", item).ratio, 0.5);
  assert.equal(gradeTextAnswer(item.answer, item).ratio, 1);
});

test("07 B7 acepta las denominaciones de «dos» y rechaza «marcadores» solo", () => {
  const item = servedItem("LEN-07-U4-T1", "B", "dos marcadores");
  const variants = [
    "numeral y modifica a marcadores",
    "numeral cardinal y modifica a marcadores",
    "adjetivo numeral y modifica a marcadores",
    "cuantificador y modifica a marcadores",
    "determinante numeral y modifica a marcadores",
  ];
  for (const variant of variants) {
    assert.equal(gradeTextAnswer(variant, item).ratio, 1, variant);
    assert.equal(gradeTextAnswer(JSON.stringify({ clase: variant.split(" y modifica")[0], modifica: "marcadores" }), item).ratio, 1, variant);
  }
  assert.equal(gradeTextAnswer("marcadores", item).ratio, 0);
  assert.equal(gradeTextAnswer("adjetivo", item).ratio, 0);
  assert.equal(gradeTextAnswer(JSON.stringify({ clase: "numeral cardinal", modifica: "" }), item).ratio, 0.5);
});

test("11 EJ9 y EJ10 no dan 100 % a la respuesta incompleta", () => {
  const clothes = servedItem("LEN-11-U1-T2", "practica", "signos de ropa y de cuerpo");
  const geography = servedItem("LEN-11-U1-T2", "practica", "solo como una descripción geográfica");
  assert.equal(gradeTextAnswer("el fraque sin la divisa", clothes).ratio, 0.5);
  assert.equal(gradeTextAnswer("deriva costumbres de ese mal", geography).ratio, 0.5);
  assert.ok(gradeTextAnswer("signos de ropa", clothes).ratio < 1);
  assert.ok(gradeTextAnswer("no es solo geografia", geography).ratio < 1);
});

test("11 B4 acepta la clave aunque contenga «no se la ve»", () => {
  const item = servedItem("LEN-11-U1-T2", "B", "Ricuerdo");
  assert.equal(gradeTextAnswer(item.answer, item).ratio, 1);
  assert.equal(gradeTextAnswer("antes la gauchada andaba alegre y bien montada y hoy no se la ve de aporriada", item).ratio, 1);
  assert.equal(gradeTextAnswer("hoy la gauchada sigue alegre y bien montada", item).ratio, 0);
  assert.equal(gradeTextAnswer("la gauchada no andaba alegre", item).ratio, 0);
});
