import { sql } from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { bad, json, readJson } from "@/lib/http";
import { hashPassword, passwordProblem } from "@/lib/password";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo guardar la contraseña desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  if (!auth.owner) return bad("Solo el dueño puede definir esta contraseña.", 403);
  const limited = await rateLimit(`owner-password:${auth.accountId}`, 5, 10 * 60_000);
  if (!limited.ok) return bad("Demasiados intentos. Esperá unos minutos.", 429);

  const body = await readJson<{ password?: string; confirm?: string }>(request);
  const password = body?.password ?? "";
  const problem = passwordProblem(password, body?.confirm ?? "");
  if (problem) return bad(problem);
  const passwordHash = await hashPassword(password);
  await sql(
    `insert into owner_credentials (email, password_hash, updated_at)
     values ($1, $2, now())
     on conflict (email) do update set password_hash = excluded.password_hash, updated_at = now()`,
    [auth.email, passwordHash],
  );
  return json({ ok: true });
}
