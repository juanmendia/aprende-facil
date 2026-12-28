import { readAuth } from "@/lib/session";
import { json } from "@/lib/http";
import { sql } from "@/lib/db";

export async function GET(request: Request) {
  const auth = await readAuth(request);
  if (!auth) return json({ authenticated: false });
  const entitlements = await sql<{ topic_id: string; subject: string; canonical_year: number; valid_until: string }>(
    "select topic_id, subject, canonical_year, valid_until from entitlements where account_id = $1 and valid_until > now()",
    [auth.accountId],
  );
  return json({
    authenticated: true,
    role: auth.role,
    owner: auth.owner,
    displayName: auth.displayName,
    holderCode: auth.holderCode,
    email: auth.role === "padre" || auth.owner ? auth.email : undefined,
    entitlements,
  });
}
