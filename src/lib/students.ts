import { sql } from "@/lib/db";
import { randomId } from "@/lib/crypto";

export type StudentInput = {
  name?: string;
  jurisdiction?: string;
  canonicalYear?: number;
  orientation?: string;
  school?: string;
};

export type Student = {
  id: string;
  account_id: string;
  name: string;
  jurisdiction: string;
  canonical_year: number;
  orientation: string;
  school: string;
};

export function normalizeStudent(input: StudentInput, fallbackName: string) {
  const name = input.name?.trim() || fallbackName;
  const jurisdiction = input.jurisdiction?.trim() || "LPA";
  const canonicalYear = Number(input.canonicalYear ?? 7);
  const orientation = canonicalYear >= 10 ? input.orientation?.trim() || "comun" : "comun";
  const school = input.school?.trim() || "";
  return { name, jurisdiction, canonicalYear, orientation, school };
}

export async function listStudents(accountId: string) {
  return sql<Student>(
    "select id, account_id, name, jurisdiction, canonical_year, orientation, school from students where account_id = $1 order by created_at",
    [accountId],
  );
}

export async function ensureDefaultStudent(accountId: string, name: string) {
  const existing = await listStudents(accountId);
  if (existing[0]) return existing[0];
  const id = `stu_${accountId}`;
  await sql(
    `insert into students (id, account_id, name, jurisdiction, canonical_year, orientation, school)
     values ($1,$2,$3,'LPA',7,'comun','')
     on conflict (id) do nothing`,
    [id, accountId, name || "Alumno"],
  );
  return (await listStudents(accountId))[0];
}

export async function createStudent(accountId: string, input: StudentInput, fallbackName: string) {
  const student = normalizeStudent(input, fallbackName);
  const id = randomId("stu");
  await sql(
    `insert into students (id, account_id, name, jurisdiction, canonical_year, orientation, school)
     values ($1,$2,$3,$4,$5,$6,$7)`,
    [id, accountId, student.name, student.jurisdiction, student.canonicalYear, student.orientation, student.school],
  );
  return (await sql<Student>("select id, account_id, name, jurisdiction, canonical_year, orientation, school from students where id = $1", [id]))[0];
}

export async function updateStudent(accountId: string, studentId: string, input: StudentInput) {
  const current = await studentForAccount(accountId, studentId);
  if (!current) return null;
  const next = normalizeStudent(
    {
      name: input.name ?? current.name,
      jurisdiction: input.jurisdiction ?? current.jurisdiction,
      canonicalYear: input.canonicalYear ?? current.canonical_year,
      orientation: input.orientation ?? current.orientation,
      school: input.school ?? current.school,
    },
    current.name,
  );
  await sql(
    `update students set name = $3, jurisdiction = $4, canonical_year = $5, orientation = $6, school = $7
      where id = $1 and account_id = $2`,
    [studentId, accountId, next.name, next.jurisdiction, next.canonicalYear, next.orientation, next.school],
  );
  return studentForAccount(accountId, studentId);
}

export function normalizeStudentName(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function findMatchingStudent(accountId: string, input: StudentInput) {
  const wanted = normalizeStudent(input, input.name?.trim() || "Alumno");
  const students = await listStudents(accountId);
  return (
    students.find(
      (student) =>
        normalizeStudentName(student.name) === normalizeStudentName(wanted.name) &&
        student.canonical_year === wanted.canonicalYear &&
        student.jurisdiction === wanted.jurisdiction,
    ) ?? null
  );
}

export async function studentForAccount(accountId: string, studentId: string) {
  return (
    await sql<Student>(
      "select id, account_id, name, jurisdiction, canonical_year, orientation, school from students where id = $1 and account_id = $2",
      [studentId, accountId],
    )
  )[0] ?? null;
}
