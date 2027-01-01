import QRCode from "qrcode";
import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { randomCode, randomId, sha256 } from "@/lib/crypto";
import { bad, json, readJson } from "@/lib/http";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { ensureDefaultStudent, studentForAccount } from "@/lib/students";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo generar el código desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const active = await sql<{ id: string }>(
    "select id from devices where account_id = $1 and revoked_at is null",
    [auth.accountId],
  );
  if (active.length >= 2) {
    return bad(
      "Los 2 lugares ya están ocupados. Para sumar otro equipo, primero reemplazá uno de los actuales. Cada familia tiene un solo reemplazo.",
      409,
    );
  }
  const issued = await rateLimit(`link-code:${auth.accountId}`, 5, 10 * 60_000);
  if (!issued.ok) return bad("Pediste demasiados códigos de vinculación. Esperá unos minutos.", 429);
  const body = await readJson<{ studentId?: string }>(request);
  const fallback = await ensureDefaultStudent(auth.accountId, auth.displayName);
  const student = body?.studentId ? await studentForAccount(auth.accountId, body.studentId) : fallback;
  if (!student) return bad("Elegí el alumno de este equipo.");
  const code = randomCode(8);
  const id = randomId("lnk");
  const expires = new Date(Date.now() + 15 * 60_000);
  await sql(
    "insert into link_codes (id, account_id, code_hash, expires_at, student_id) values ($1,$2,$3,$4,$5)",
    [id, auth.accountId, sha256(code), expires.toISOString(), student.id],
  );
  const origin = new URL(request.url).origin;
  const payload = `${origin}/vincular?codigo=${code}`;
  const qrDataUrl = await QRCode.toDataURL(payload, { margin: 1, width: 240 });
  return json({ code, expiresAt: expires.toISOString(), qrDataUrl, payload });
}

export async function DELETE(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo revocar el código desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  await sql(
    "update link_codes set consumed_at = now() where account_id = $1 and consumed_at is null",
    [auth.accountId],
  );
  return json({ ok: true, message: "El código anterior ya no sirve. Si hace falta, generá uno nuevo." });
}
