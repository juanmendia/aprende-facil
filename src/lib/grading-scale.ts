import scaleJson from "@/data/grading-scale.json";

export type GradingScale = {
  minGrade: number;
  maxGrade: number;
  requireMinimumOne: boolean;
  label: string;
};

export const gradingScale: GradingScale = {
  minGrade: Number(scaleJson.minGrade ?? 0),
  maxGrade: Number(scaleJson.maxGrade ?? 10),
  requireMinimumOne: Boolean(scaleJson.requireMinimumOne),
  label: String(scaleJson.label ?? "Escala 0 a 10"),
};

export function gradeFromPoints(pointsEarned: number, pointsTotal: number, scale = gradingScale) {
  if (pointsTotal <= 0) return scale.requireMinimumOne ? Math.max(1, scale.minGrade) : scale.minGrade;
  const raw = (pointsEarned / pointsTotal) * scale.maxGrade;
  let grade = Math.round(raw * 10) / 10;
  if (pointsEarned <= 0) {
    grade = scale.requireMinimumOne ? Math.max(1, scale.minGrade) : scale.minGrade;
  } else if (grade < scale.minGrade) {
    grade = scale.minGrade;
  }
  if (grade > scale.maxGrade) grade = scale.maxGrade;
  return grade;
}
