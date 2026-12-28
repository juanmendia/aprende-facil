import QRCode from "qrcode";
import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { randomCode, randomId, sha256 } from "@/lib/crypto";
import { bad, json } from "@/lib/http";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo generar el código desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const issued = await rateLimit(`link-code:${auth.accountId}`, 5, 10 * 60_000);
  if (!issued.ok) return bad("Pediste demasiados códigos de vinculación. Esperá unos minutos.", 429);
  const code = randomCode(8);
  const id = randomId("lnk");
  const expires = new Date(Date.now() + 15 * 60_000);
  await sql(
    "insert into link_codes (id, account_id, code_hash, expires_at) values ($1,$2,$3,$4)",
    [id, auth.accountId, sha256(code), expires.toISOString()],
  );
  const origin = new URL(request.url).origin;
  const payload = `${origin}/vincular?codigo=${code}`;
  const qrDataUrl = await QRCode.toDataURL(payload, { margin: 1, width: 240 });
  return json({ code, expiresAt: expires.toISOString(), qrDataUrl, payload });
}
