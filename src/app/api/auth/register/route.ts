import { sql } from "@/lib/db";
import { bad, json, readJson } from "@/lib/http";
import { openFamilySession } from "@/lib/family-auth";
import { ownerEmailRegistered, normalizeEmail } from "@/lib/owner";
import { hashPassword, passwordProblem } from "@/lib/password";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo crear la cuenta desde ese origen.", 403);
  const body = await readJson<{
    email?: string;
    password?: string;
    confirm?: string;
    displayName?: string;
    deviceId?: string;
    accountKind?: string;
    student?: { name?: string; jurisdiction?: string; canonicalYear?: number; orientation?: string; school?: string };
  }>(request);
  const email = normalizeEmail(body?.email ?? "");
  const password = body?.password ?? "";
  const deviceId = body?.deviceId?.trim() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !deviceId) return bad("Ingresá un correo válido.");
  const limited = await rateLimit(`register:${email}`, 5, 10 * 60_000);
  const overall = await rateLimit("register:all", 20, 60_000);
  if (!limited.ok || !overall.ok) return bad("Demasiados intentos. Esperá unos minutos.", 429);
  const problem = passwordProblem(password, body?.confirm ?? "");
  if (problem) return bad(problem);
  if (await ownerEmailRegistered(email)) return bad("Ese correo no se puede usar para crear una cuenta familiar.");

  const existing = await sql<{ email: string }>("select email from family_credentials where email = $1", [email]);
  if (existing[0]) return bad("Ese correo ya tiene una cuenta. Ingresá con tu contraseña.");

  const passwordHash = await hashPassword(password);
  const inserted = await sql<{ email: string }>(
    `insert into family_credentials (email, password_hash) values ($1, $2) on conflict (email) do nothing returning email`,
    [email, passwordHash],
  );
  if (!inserted[0]) return bad("Ese correo ya tiene una cuenta. Ingresá con tu contraseña.");
  const opened = await openFamilySession(email, body?.displayName ?? "", deviceId, request.headers.get("user-agent") ?? "");
  if ("error" in opened) return json({ error: opened.error, code: "code" in opened ? opened.code : undefined }, opened.status);
  const kind = body?.accountKind === "alumno" ? "alumno" : "familia";
  await sql("update accounts set account_kind = $2 where id = $1", [opened.account.id, kind]);
  const { createStudent, listStudents, updateStudent } = await import("@/lib/students");
  const existingStudents = await listStudents(opened.account.id);
  const fallback = body?.displayName?.trim() || body?.student?.name || "Alumno";
  if (!existingStudents.length) {
    await createStudent(opened.account.id, body?.student ?? {}, fallback);
  } else if (body?.student) {
    await updateStudent(opened.account.id, existingStudents[0].id, { ...body.student, name: body.student.name || fallback });
  }
  return json({ ok: true, role: "padre", displayName: opened.account.display_name, accountKind: kind });
}
