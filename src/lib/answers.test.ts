import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { answersMatch, shuffleChoices } from "./answers.ts";
import { gradeFromPoints } from "./grading-scale.ts";
import { getTopicExam, gradeExam } from "./pedagogy.ts";


describe("math answers", () => {
  it("accepts .5, +7, x=7, units, fractions and yes/no punctuation", () => {
    assert.equal(answersMatch(".5", "0.5"), true);
    assert.equal(answersMatch("+7", "7"), true);
    assert.equal(answersMatch("x=7", "7"), true);
    assert.equal(answersMatch("x = 7", "7"), true);
    assert.equal(answersMatch("7 cm", "7"), true);
    assert.equal(answersMatch("1/2", "0.5"), true);
    assert.equal(answersMatch("0,5", "1/2"), true);
    assert.equal(answersMatch("no.", "no"), true);
    assert.equal(answersMatch("sí.", "si"), true);
    assert.equal(answersMatch("8", "7"), false);
  });
});

describe("english answers", () => {
  it("accepts missing period, contractions and typographic apostrophes", () => {
    assert.equal(answersMatch("She studies every day", "She studies every day."), true);
    assert.equal(answersMatch("don't", "do not"), true);
    assert.equal(answersMatch("do not", "don't"), true);
    assert.equal(answersMatch("Don’t", "do not"), true);
    assert.equal(answersMatch("went.", "went"), true);
  });

  it("shuffles choices without dropping the correct option", () => {
    const original = ["a", "b", "c", "d"];
    const shuffled = shuffleChoices(original, () => 0);
    assert.deepEqual([...shuffled].sort(), original);
    assert.equal(shuffled.includes("a"), true);
  });
});

describe("exam grading", () => {
  it("shows 0/10 and grade 0 when there are no hits on the default scale", () => {
    const exam = getTopicExam("MAT-08-U3-T2", "A");
    assert.ok(exam);
    const result = gradeExam(exam, {});
    assert.equal(result.pointsEarned, 0);
    assert.equal(result.pointsTotal, 10);
    assert.equal(result.score, 0);
    assert.equal(gradeFromPoints(0, 10, { minGrade: 1, maxGrade: 10, requireMinimumOne: true, label: "1 a 10" }), 1);
  });
});
