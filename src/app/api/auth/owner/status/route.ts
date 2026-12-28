import { sql } from "@/lib/db";
import { json } from "@/lib/http";
import { normalizeEmail, ownerEmailRegistered } from "@/lib/owner";
import { applyRuntimeSecrets } from "@/lib/runtime-secrets";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const limited = await rateLimit("owner-status", 60, 60_000);
  if (!limited.ok) return json({ error: "Demasiadas consultas. Esperá un momento." }, 429);
  await applyRuntimeSecrets();
  const email = normalizeEmail(new URL(request.url).searchParams.get("email") ?? "");
  if (!email || !(await ownerEmailRegistered(email))) {
    return json({ passwordSet: false, ownerEmail: false });
  }
  const rows = await sql<{ email: string }>("select email from owner_credentials where email = $1", [email]);
  return json({
    passwordSet: Boolean(rows[0]),
    ownerEmail: true,
  });
}
