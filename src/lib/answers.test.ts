import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answersMatch } from "./answers.ts";
import { correctChoiceIndex, shuffleChoicesForItem } from "./choice-order.ts";
import { gradeFromPoints } from "./grading-scale.ts";
import { getTopicExam, gradeExam } from "./pedagogy.ts";

describe("math answers", () => {
  it("accepts .5, +7, x=7, units, fractions and yes/no punctuation", () => {
    assert.equal(answersMatch(".5", "0.5", "numeric"), true);
    assert.equal(answersMatch("+7", "7", "numeric"), true);
    assert.equal(answersMatch("x=7", "7", "numeric"), true);
    assert.equal(answersMatch("x = 7", "7", "numeric"), true);
    assert.equal(answersMatch("7 cm", "7", "numeric"), true);
    assert.equal(answersMatch("1/2", "0.5", "numeric"), true);
    assert.equal(answersMatch("0,5", "1/2", "numeric"), true);
    assert.equal(answersMatch("no.", "no"), true);
    assert.equal(answersMatch("sí.", "si"), true);
    assert.equal(answersMatch("8", "7", "numeric"), false);
    assert.equal(answersMatch("", "7", "numeric"), false);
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
      assert.equal(first.includes(item.answer), true);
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
    assert.equal(result.score, 0);
    assert.equal(result.gradeScale.label, "Escala 0 a 10");
    assert.equal(gradeFromPoints(0, 10, { minGrade: 1, maxGrade: 10, requireMinimumOne: true, label: "1 a 10" }), 1);
  });
});
