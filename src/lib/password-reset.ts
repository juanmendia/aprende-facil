import { randomBytes } from "node:crypto";
import { sql } from "@/lib/db";
import { randomId, sha256 } from "@/lib/crypto";
import { normalizeEmail, ownerEmailRegistered } from "@/lib/owner";
import { hashPassword, passwordProblem } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";
import { applyRuntimeSecrets } from "@/lib/runtime-secrets";

export const RESET_NEUTRAL = "Si el correo está registrado, te vamos a mandar el link para cambiar la contraseña.";
function resetTtlMs() {
  const override = Number(process.env.PASSWORD_RESET_TTL_MS ?? "");
  return Number.isFinite(override) && override > 0 ? override : 60 * 60_000;
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

function appUrl(request: Request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  return new URL(request.url).origin;
}

export async function sendMail(to: string, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.EMAIL_FROM?.trim() ?? "";
  if (!key || !from) return false;
  const endpoint = process.env.RESEND_API_URL?.trim() || "https://api.resend.com/emails";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function sendResetEmail(to: string, url: string) {
  return sendMail(
    to,
    "Cambiá tu contraseña de Aprende Fácil",
    `Para cambiar la contraseña, abrí este link. Vence en 60 minutos y se puede usar una sola vez.\n\n${url}`,
  );
}

async function accountRegistered(email: string) {
  const family = await sql<{ email: string }>("select email from family_credentials where email = $1", [email]);
  if (family[0]) return { registered: true, owner: false, codeOnly: false };
  const owner = await ownerEmailRegistered(email);
  if (owner) return { registered: true, owner: true, codeOnly: false };
  const code = await sql<{ email: string }>("select email from accounts where email = $1 and access_code_hash is not null", [email]);
  if (code[0]) return { registered: true, owner: false, codeOnly: true };
  return { registered: false, owner: false, codeOnly: false };
}

export async function requestPasswordReset(emailRaw: string, ip: string, request: Request) {
  const email = normalizeEmail(emailRaw);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false as const, error: "Ingresá un correo válido.", status: 400 as const };

  const ttl = resetTtlMs();
  const byEmail = await rateLimit(`reset-email:${email}`, 5, ttl);
  const byIp = await rateLimit(`reset-ip:${ip}`, 20, ttl);
  if (!byEmail.ok || !byIp.ok) return { ok: false as const, error: "Demasiados intentos. Esperá unos minutos.", status: 429 as const };

  await applyRuntimeSecrets();
  const account = await accountRegistered(email);
  if (account.registered) {
    await sql("update password_resets set used_at = now(), pending_url = null where email = $1 and used_at is null", [email]);
    if (account.codeOnly) {
      const current = (
        await sql<{ id: string; access_code_plain: string | null; access_code_until: string | null }>(
          "select id, access_code_plain, access_code_until from accounts where email = $1",
          [email],
        )
      )[0];
      const code = current?.access_code_plain ?? "";
      const until = current?.access_code_until ?? new Date().toISOString();
      const { accessMailText } = await import("@/lib/access-code");
      const text = accessMailText({ email, code, topics: [], validUntil: until });
      const emailed = code ? await sendMail(email, "Tu código de acceso de Aprende Fácil", text) : false;
      await sql(
        `insert into password_resets (id, email, token_hash, expires_at, delivery, pending_url, is_owner, kind)
         values ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [randomId("rst"), email, sha256(randomBytes(16).toString("hex")), new Date(Date.now() + ttl).toISOString(), emailed ? "email" : "pending", emailed ? null : text, false, "code"],
      );
    } else {
      const token = randomBytes(32).toString("base64url");
      const url = `${appUrl(request)}/restablecer?token=${encodeURIComponent(token)}`;
      const emailed = await sendResetEmail(email, url);
      const delivery = emailed ? "email" : "pending";
      if (!emailed && account.owner) {
        console.info(`Pedido de contraseña del dueño. Link de un solo uso, vence en 60 minutos: ${url}`);
      }
      await sql(
        `insert into password_resets (id, email, token_hash, expires_at, delivery, pending_url, is_owner, kind)
         values ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          randomId("rst"),
          email,
          sha256(token),
          new Date(Date.now() + ttl).toISOString(),
          delivery,
          delivery === "pending" && !account.owner ? url : null,
          account.owner,
          "password",
        ],
      );
    }
  }

  return { ok: true as const, message: RESET_NEUTRAL };
}

export async function consumePasswordReset(token: string, password: string, confirm: string) {
  const problem = passwordProblem(password, confirm);
  if (problem) return { ok: false as const, error: problem, status: 400 as const };
  const clean = token.trim();
  if (!clean) return { ok: false as const, error: "Falta el link para cambiar la contraseña.", status: 400 as const };

  const rows = await sql<{
    id: string;
    email: string;
    expires_at: string;
    used_at: string | null;
    is_owner: boolean;
  }>("select id, email, expires_at, used_at, is_owner from password_resets where token_hash = $1", [sha256(clean)]);
  const row = rows[0];
  if (!row) return { ok: false as const, error: "Ese link no es válido. Pedí uno nuevo.", status: 400 as const };
  if (row.used_at) return { ok: false as const, error: "Ese link ya se usó. Pedí uno nuevo.", status: 400 as const };
  if (new Date(row.expires_at).getTime() <= Date.now()) return { ok: false as const, error: "Ese link venció. Pedí uno nuevo.", status: 400 as const };

  const passwordHash = await hashPassword(password);
  if (row.is_owner) {
    await sql(
      `insert into owner_credentials (email, password_hash, updated_at)
       values ($1, $2, now())
       on conflict (email) do update set password_hash = excluded.password_hash, updated_at = now()`,
      [row.email, passwordHash],
    );
  } else {
    await sql(
      `insert into family_credentials (email, password_hash, updated_at)
       values ($1, $2, now())
       on conflict (email) do update set password_hash = excluded.password_hash, updated_at = now()`,
      [row.email, passwordHash],
    );
  }

  await sql("update password_resets set used_at = now(), pending_url = null where id = $1", [row.id]);
  await sql("update password_resets set used_at = now(), pending_url = null where email = $1 and used_at is null", [row.email]);
  await sql("delete from sessions where account_id in (select id from accounts where email = $1)", [row.email]);
  return { ok: true as const };
}

export async function pendingPasswordRequests() {
  return sql<{ id: string; email: string; pending_url: string | null; expires_at: string; created_at: string; is_owner: boolean; kind: string }>(
    `select id, email, pending_url, expires_at, created_at, is_owner, kind
       from password_resets
      where delivery = 'pending'
        and used_at is null
        and expires_at > now()
      order by created_at desc`,
  );
}

export async function resendPasswordReset(id: string, request: Request) {
  const rows = await sql<{ id: string; email: string; expires_at: string; used_at: string | null; is_owner: boolean; delivery: string; kind: string }>(
    "select id, email, expires_at, used_at, is_owner, delivery, kind from password_resets where id = $1",
    [id],
  );
  const row = rows[0];
  if (!row || row.delivery !== "pending" || row.used_at) return { ok: false as const, error: "Ese pedido ya no está pendiente.", status: 400 as const };
  if (new Date(row.expires_at).getTime() <= Date.now()) return { ok: false as const, error: "Ese pedido venció. Hay que pedir un link nuevo.", status: 400 as const };

  if (row.kind === "code") {
    const current = (
      await sql<{ access_code_plain: string | null; access_code_until: string | null }>(
        "select access_code_plain, access_code_until from accounts where email = $1",
        [row.email],
      )
    )[0];
    const code = current?.access_code_plain ?? "";
    const { accessMailText } = await import("@/lib/access-code");
    const text = accessMailText({
      email: row.email,
      code,
      topics: [],
      validUntil: current?.access_code_until ?? new Date().toISOString(),
    });
    const emailed = code ? await sendMail(row.email, "Tu código de acceso de Aprende Fácil", text) : false;
    await sql("update password_resets set delivery = $2 where id = $1", [row.id, emailed ? "email" : "pending"]);
    if (!emailed) return { ok: false as const, error: "No se pudo mandar el correo. El pedido sigue pendiente.", status: 502 as const };
    return { ok: true as const };
  }

  const token = randomBytes(32).toString("base64url");
  const url = `${appUrl(request)}/restablecer?token=${encodeURIComponent(token)}`;
  const emailed = await sendResetEmail(row.email, url);
  if (!emailed && row.is_owner) {
    console.info(`Pedido de contraseña del dueño. Link de un solo uso, vence en 60 minutos: ${url}`);
  }
  await sql(
    `update password_resets
        set token_hash = $2,
            delivery = $3,
            pending_url = $4
      where id = $1`,
    [row.id, sha256(token), emailed ? "email" : "pending", emailed || row.is_owner ? null : url],
  );
  if (!emailed) return { ok: false as const, error: "No se pudo mandar el correo. El pedido sigue pendiente.", status: 502 as const };
  return { ok: true as const };
}
