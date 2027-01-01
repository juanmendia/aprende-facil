import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { bad, json, readJson } from "@/lib/http";
import { sameSiteWrite } from "@/lib/rate-limit";
import { createStudent, listStudents, studentForAccount } from "@/lib/students";

async function accountKind(accountId: string) {
  const row = (await sql<{ account_kind: string; is_owner: boolean }>("select account_kind, is_owner from accounts where id = $1", [accountId]))[0];
  return row;
}

export async function GET(request: Request) {
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const kind = await accountKind(auth.accountId);
  return json({
    accountKind: kind?.is_owner ? "dueno" : kind?.account_kind ?? "familia",
    students: await listStudents(auth.accountId),
  });
}

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo guardar el alumno desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const kind = await accountKind(auth.accountId);
  if (kind?.account_kind === "alumno") return bad("Esta cuenta es de un alumno y no suma otros alumnos.");
  const body = await readJson<{ name?: string; jurisdiction?: string; canonicalYear?: number; orientation?: string; school?: string }>(request);
  if (!body?.name?.trim()) return bad("Poné el nombre o apodo del alumno.");
  const student = await createStudent(auth.accountId, body, body.name.trim());
  return json({ student });
}

export async function PATCH(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo editar el alumno desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const body = await readJson<{ id?: string; name?: string; jurisdiction?: string; canonicalYear?: number; orientation?: string; school?: string }>(request);
  if (!body?.id) return bad("Falta el alumno.");
  const current = await studentForAccount(auth.accountId, body.id);
  if (!current) return bad("Alumno no encontrado.", 404);
  const year = Number(body.canonicalYear ?? current.canonical_year);
  await sql(
    `update students set name = $3, jurisdiction = $4, canonical_year = $5, orientation = $6, school = $7
      where id = $1 and account_id = $2`,
    [
      body.id,
      auth.accountId,
      body.name?.trim() || current.name,
      body.jurisdiction?.trim() || current.jurisdiction,
      year,
      year >= 10 ? body.orientation?.trim() || current.orientation : "comun",
      body.school?.trim() ?? current.school,
    ],
  );
  return json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo quitar el alumno desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const kind = await accountKind(auth.accountId);
  if (kind?.account_kind === "alumno") return bad("Esta cuenta es de un alumno y no puede quitarse a sí misma.");
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const students = await listStudents(auth.accountId);
  if (students.length <= 1) return bad("La cuenta tiene que conservar al menos un alumno.");
  const current = await studentForAccount(auth.accountId, id);
  if (!current) return bad("Alumno no encontrado.", 404);
  await sql("delete from students where id = $1 and account_id = $2", [id, auth.accountId]);
  return json({ ok: true });
}
