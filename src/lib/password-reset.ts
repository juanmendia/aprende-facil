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

async function sendResetEmail(to: string, url: string) {
  const key = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.RESET_FROM_EMAIL?.trim() ?? "";
  if (!key || !from) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "Cambiá tu contraseña de Aprende Fácil",
        text: `Para cambiar la contraseña, abrí este link. Vence en 60 minutos y se puede usar una sola vez.\n\n${url}`,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function accountRegistered(email: string) {
  const family = await sql<{ email: string }>("select email from family_credentials where email = $1", [email]);
  if (family[0]) return { registered: true, owner: false };
  const owner = await ownerEmailRegistered(email);
  if (!owner) return { registered: false, owner: false };
  return { registered: true, owner: true };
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
    const token = randomBytes(32).toString("base64url");
    const url = `${appUrl(request)}/restablecer?token=${encodeURIComponent(token)}`;
    await sql("update password_resets set used_at = now(), pending_url = null where email = $1 and used_at is null", [email]);
    const emailed = await sendResetEmail(email, url);
    const delivery = emailed ? "email" : account.owner ? "owner-log" : "pending";
    if (!emailed && account.owner) {
      console.info(`Pedido de contraseña del dueño. Link de un solo uso, vence en 60 minutos: ${url}`);
    }
    await sql(
      `insert into password_resets (id, email, token_hash, expires_at, delivery, pending_url, is_owner)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        randomId("rst"),
        email,
        sha256(token),
        new Date(Date.now() + ttl).toISOString(),
        delivery,
        delivery === "pending" ? url : null,
        account.owner,
      ],
    );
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
  return sql<{ id: string; email: string; pending_url: string; expires_at: string; created_at: string }>(
    `select id, email, pending_url, expires_at, created_at
       from password_resets
      where delivery = 'pending'
        and is_owner = false
        and used_at is null
        and pending_url is not null
        and expires_at > now()
      order by created_at desc`,
  );
}
