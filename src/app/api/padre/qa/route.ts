import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { bad, json, readJson } from "@/lib/http";
import { sameSiteWrite } from "@/lib/rate-limit";
import { configuredOwnerEmail, ensureOwnerAccount, normalizeEmail } from "@/lib/owner";
import { hashPassword, passwordProblem } from "@/lib/password";
import { randomCode, randomId } from "@/lib/crypto";

export async function GET(request: Request) {
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  if (!gate.auth?.owner) return bad("Solo el dueño puede ver las cuentas de prueba.", 403);
  const accounts = await sql<{ email: string; display_name: string; is_owner: boolean }>(
    "select email, display_name, is_owner from accounts where email like $1 order by email",
    ["%@aprendefacil.test"],
  );
  return json({
    accounts: accounts.map((account) => ({
      email: account.email,
      displayName: account.display_name,
      owner: account.is_owner,
    })),
  });
}

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo crear la cuenta desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  if (!gate.auth?.owner) return bad("Solo el dueño puede crear cuentas de prueba.", 403);

  const body = await readJson<{ email?: string; password?: string; displayName?: string; owner?: boolean }>(request);
  const email = normalizeEmail(body?.email ?? "");
  const password = body?.password ?? "";
  if (!email.endsWith("@aprendefacil.test")) return bad("Las cuentas de prueba usan un correo @aprendefacil.test.");
  if (email === configuredOwnerEmail()) return bad("Ese correo no es una cuenta de prueba.");
  const problem = passwordProblem(password);
  if (problem) return bad(problem);

  if (body?.owner) {
    await ensureOwnerAccount(email, body.displayName || "QA Administrador");
    const passwordHash = await hashPassword(password);
    await sql(
      `insert into owner_credentials (email, password_hash, updated_at)
       values ($1, $2, now())
       on conflict (email) do update set password_hash = excluded.password_hash, updated_at = now()`,
      [email, passwordHash],
    );
  } else {
    const existing = (await sql<{ id: string }>("select id from accounts where email = $1", [email]))[0];
    if (!existing) {
      await sql("insert into accounts (id, email, display_name, holder_code, is_owner) values ($1,$2,$3,$4,false)", [
        randomId("acc"),
        email,
        body?.displayName?.trim() || "Familia QA",
        `AF-${randomCode(6)}`,
      ]);
    }
    const passwordHash = await hashPassword(password);
    await sql(
      `insert into family_credentials (email, password_hash, updated_at)
       values ($1, $2, now())
       on conflict (email) do update set password_hash = excluded.password_hash, updated_at = now()`,
      [email, passwordHash],
    );
  }
  return json({ ok: true, email });
}
