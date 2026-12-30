import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answersMatch, matchItem } from "./answers.ts";
import { correctChoiceIndex, shuffleChoicesForItem } from "./choice-order.ts";
import { gradeFromPoints } from "./grading-scale.ts";
import { getTopicExam, gradeExam } from "./pedagogy.ts";

describe("math answers", () => {
  it("accepts .5, +7, x=7, units when the statement does not require another unit", () => {
    assert.equal(answersMatch(".5", "0.5", "numeric"), true);
    assert.equal(answersMatch("+7", "7", "numeric"), true);
    assert.equal(answersMatch("x=7", "7", "numeric"), true);
    assert.equal(answersMatch("x = 7", "7", "numeric"), true);
    assert.equal(answersMatch("7 cm", "7", "numeric"), true);
    assert.equal(answersMatch("7 m", "7", "numeric"), true);
    assert.equal(answersMatch("1/2", "0.5", "numeric"), true);
    assert.equal(answersMatch("0,5", "1/2", "numeric"), true);
    assert.equal(answersMatch("1 1/2", "3/2", "numeric"), true);
    assert.equal(answersMatch("8", "7", "numeric"), false);
    assert.equal(answersMatch("", "7", "numeric"), false);
  });

  it("rejects a different unit when the item expects cm", () => {
    assert.equal(answersMatch("7 cm", "7", "numeric", { expectedUnit: "cm" }), true);
    assert.equal(answersMatch("7", "7", "numeric", { expectedUnit: "cm" }), true);
    assert.equal(answersMatch("7 m", "7", "numeric", { expectedUnit: "cm" }), false);
    assert.equal(answersMatch("7 km", "7", "numeric", { expectedUnit: "cm" }), false);
  });
});

describe("intervalo de racionales", () => {
  it("acepta cualquier racional estrictamente entre un quinto y un cuarto", async () => {
    const { handwrittenTopics } = await import("../content/index.ts");
    const item = handwrittenTopics["MAT-08-U1-T2"].content.practice.find((entry) => entry.id.endsWith("-p10"));
    assert.ok(item);
    for (const good of ["7/30", "2/9", "0,21"]) assert.equal(matchItem(good, item), true, good);
    for (const bad of ["1/5", "0,3"]) assert.equal(matchItem(bad, item), false, bad);
  });
});

describe("text and equivalents", () => {
  it("does not accept truncated words and accepts declared equivalents", () => {
    assert.equal(answersMatch("infinitas", "infinitas"), true);
    assert.equal(answersMatch("infinita", "infinitas"), false);
    assert.equal(answersMatch("compás", "compás"), true);
    assert.equal(answersMatch("compá", "compás"), false);
    assert.equal(answersMatch("incentro", "incentro"), true);
    assert.equal(answersMatch("incentros", "incentro"), false);
    assert.equal(answersMatch("verdadero", "sí"), true);
    assert.equal(answersMatch("no tiene solución", "incompatible", "text", { accepted: ["no tiene solución"] }), true);
    assert.equal(answersMatch("infinitas soluciones", "infinitas", "text", { accepted: ["infinitas soluciones"] }), true);
    assert.equal(answersMatch("ninguna solución", "ninguna"), true);
    assert.equal(answersMatch("no tiene solución", "ninguna"), true);
    assert.equal(answersMatch("es creciente", "creciente"), true);
    assert.equal(answersMatch("f(x)=3x-1", "y=3x-1", "expression"), true);
    assert.equal(answersMatch("2 y 3", "2, 3", "text", { accepted: ["2 y 3"] }), true);
    assert.equal(answersMatch("escaleno y rectángulo", "escaleno rectángulo"), true);
    assert.equal(answersMatch("(x-4)(x-2)", "(x-2)(x-4)", "expression"), true);
    assert.equal(answersMatch("99(x-4)(x-2)", "(x-2)(x-4)", "expression", { requireForm: true }), false);
    assert.equal(answersMatch("(x-2)(x-4)+5", "(x-2)(x-4)", "expression", { requireForm: true }), false);
    assert.equal(answersMatch("(x-2)(x-4) basura", "(x-2)(x-4)", "expression", { requireForm: true }), false);
    assert.equal(answersMatch("12 cm", "12", "numeric", { expectedUnit: "m" }), false);
    assert.equal(answersMatch("12 km", "12", "numeric", { expectedUnit: "m" }), false);
    assert.equal(answersMatch("12 m", "12", "numeric", { expectedUnit: "m" }), true);
    assert.equal(answersMatch("(x−4)(x−2)", "(x-2)(x-4)", "expression", { requireForm: "factored" }), true);
    assert.equal(answersMatch("3(2x+3)", "3(2x+3)", "expression", { requireForm: "factored" }), true);
    assert.equal(answersMatch("6x+9", "3(2x+3)", "expression", { requireForm: "factored" }), false);
    assert.equal(answersMatch("(x-2)(x^2+2x+4)", "(x-2)(x^2+2x+4)", "expression", { requireForm: "factored" }), true);
    assert.equal(answersMatch("x^3-8", "(x-2)(x^2+2x+4)", "expression", { requireForm: "factored" }), false);
    assert.equal(answersMatch("x^2+4x+1", "(x+2)^2-3", "expression", { requireForm: "canonical" }), false);
    assert.equal(answersMatch("(x+2)^2-3", "(x+2)^2-3", "expression", { requireForm: "canonical" }), true);
    assert.equal(answersMatch("2(x-1)(x-3)", "2x^2-8x+6", "expression", { requireForm: "polynomial" }), false);
    assert.equal(answersMatch("2x²-8x+6", "2x^2-8x+6", "expression", { requireForm: "polynomial" }), true);
    assert.equal(answersMatch("y=2", "x=2", "expression"), false);
    assert.equal(answersMatch("a=30-e", "a+e=30", "expression", { accepted: ["a=30-e"] }), true);
    assert.equal(answersMatch("m+n=30", "a+e=30", "expression", { accepted: ["a=30-e"] }), true);
    assert.equal(answersMatch("a+e=29", "a+e=30", "expression", { accepted: ["a=30-e"] }), false);
    assert.equal(answersMatch("√72", "6√2", "expression"), true);
    assert.equal(answersMatch("√72", "6√2", "expression", { requireForm: true }), false);
    assert.equal(answersMatch("-x+11", "11-x", "expression", { accepted: ["-x+11"] }), true);
    assert.equal(answersMatch("(3,7)", "(7, 3)", "text"), false);
    assert.equal(answersMatch("x=3, y=7/3", "(3, 7/3)"), true);
  });
});

describe("multiple choice order", () => {
  it("matches the chosen option and shuffles deterministically without leaving the correct one always first", () => {
    assert.equal(answersMatch("went", "went", "mc"), true);
    assert.equal(answersMatch("go", "went", "mc"), false);
    const items = [
      { id: "MC-SAMPLE-1", choices: ["She is my sister.", "She are my sister.", "She am my sister.", "She be my sister."], answer: "She is my sister." },
      { id: "MC-SAMPLE-2", choices: ["went", "go", "goes", "going"], answer: "went" },
      { id: "MC-SAMPLE-3", choices: ["If I had time, I would help.", "If I have time, I will help.", "If I would have time, I help.", "If I has time, I would help."], answer: "If I had time, I would help." },
      { id: "MC-SAMPLE-4", choices: ["studying", "study", "to study", "studied"], answer: "studying" },
    ];
    const positions = items.map((item) => {
      const first = shuffleChoicesForItem(item.choices, item.id);
      const second = shuffleChoicesForItem(item.choices, item.id);
      assert.deepEqual(first, second);
      return correctChoiceIndex(first, item.answer);
    });
    assert.equal(positions.every((index) => index === 0), false);
    assert.ok(new Set(positions).size >= 2);
  });
});

describe("exam grading", () => {
  it("gives 0 points and shows the school grade separately when there are no hits", () => {
    const exam = getTopicExam("MAT-08-U3-T2", "A");
    assert.ok(exam);
    const result = gradeExam(exam, {});
    assert.equal(result.pointsEarned, 0);
    assert.equal(result.pointsTotal, 10);
    assert.equal(result.schoolGrade, 0);
    assert.equal(gradeFromPoints(0, 10, { minGrade: 1, maxGrade: 10, requireMinimumOne: true, label: "1 a 10" }), 1);
  });

  it("gives partial credit on a development item", () => {
    const exam = getTopicExam("MAT-08-U3-T2", "A");
    assert.ok(exam);
    const item = exam.items.find((entry) => entry.id.endsWith("-A7"));
    assert.ok(item?.steps?.length);
    const result = gradeExam(exam, {
      [`${item!.id}::A7-d`]: "20 cm",
    });
    assert.ok(result.pointsEarned > 0);
    assert.ok(result.pointsEarned < 10);
  });
});

void matchItem;
