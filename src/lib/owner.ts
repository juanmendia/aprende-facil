import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { randomCode, randomId } from "@/lib/crypto";
import { cookieOptions, createSession, DEVICE_COOKIE, SESSION_COOKIE } from "@/lib/session";
import { catalog } from "@/lib/catalog";
import { deviceLabelFromUserAgent } from "@/lib/device-label";
import { verifyPassword } from "@/lib/password";
import { rateLimit } from "@/lib/rate-limit";

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function configuredOwnerEmail() {
  return normalizeEmail(process.env.OWNER_EMAIL ?? "");
}

export function isOwnerEmail(email: string) {
  const owner = configuredOwnerEmail();
  return Boolean(owner) && normalizeEmail(email) === owner;
}

export function ownerTopicIds() {
  return catalog.topics.map((topic) => topic.id);
}

export async function accountIsOwner(accountId: string) {
  const rows = await sql<{ is_owner: boolean }>("select is_owner from accounts where id = $1", [accountId]);
  return Boolean(rows[0]?.is_owner);
}

export async function ownerEmailRegistered(email: string) {
  const normalized = normalizeEmail(email);
  if (isOwnerEmail(normalized)) return true;
  const rows = await sql<{ is_owner: boolean }>("select is_owner from accounts where email = $1", [normalized]);
  return Boolean(rows[0]?.is_owner);
}

export async function ensureOwnerAccount(email: string, displayName = "") {
  const normalized = normalizeEmail(email);
  const name = displayName.trim() || (isOwnerEmail(normalized) ? "Dueño" : "Administrador");
  const existing = (await sql<{ id: string }>("select id from accounts where email = $1", [normalized]))[0];
  if (existing) {
    await sql("update accounts set is_owner = true, display_name = $2 where id = $1", [existing.id, name]);
    return existing.id;
  }
  const id = randomId("acc");
  await sql(
    "insert into accounts (id, email, display_name, holder_code, is_owner) values ($1,$2,$3,$4,true)",
    [id, normalized, name, `AF-${randomCode(6)}`],
  );
  return id;
}

export async function authenticateOwnerLogin(email: string, password: string) {
  const normalized = normalizeEmail(email);
  const overall = await rateLimit("owner-login:all", 30, 60_000);
  if (!overall.ok) return { ok: false as const, error: "Demasiados intentos. Esperá unos minutos.", status: 429 as const };

  const owner = await ownerEmailRegistered(normalized);
  const rows = owner
    ? await sql<{ password_hash: string }>("select password_hash from owner_credentials where email = $1", [normalized])
    : [];
  if (owner && !rows[0]) {
    return { ok: false as const, error: "La cuenta del dueño todavía no tiene una contraseña configurada.", status: 403 as const };
  }
  const ok = rows[0] && password.length <= 128 ? await verifyPassword(password, rows[0].password_hash) : false;
  if (!ok) {
    const failures = await rateLimit(`owner-login-fail:${normalized}`, 8, 10 * 60_000);
    if (!failures.ok) return { ok: false as const, error: "Demasiados intentos. Esperá unos minutos.", status: 429 as const };
    return { ok: false as const, error: "Correo o contraseña incorrectos.", status: 401 as const };
  }
  return { ok: true as const, email: normalized };
}

export async function openOwnerSession(email: string, deviceFp: string, deviceLabel: string, userAgent = "") {
  const accountId = await ensureOwnerAccount(email);
  const devices = await sql<{ id: string; fingerprint: string; revoked_at: string | null }>(
    "select id, fingerprint, revoked_at from devices where account_id = $1",
    [accountId],
  );
  let deviceRowId = devices.find((device) => device.fingerprint === deviceFp && !device.revoked_at)?.id;
  if (!deviceRowId) {
    deviceRowId = randomId("dev");
    await sql(
      "insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,$3,$4,$5)",
      [deviceRowId, accountId, deviceLabel || deviceLabelFromUserAgent(userAgent, "dueno"), "padre", deviceFp],
    );
  }
  const session = await createSession(accountId, deviceRowId, "padre");
  const jar = await cookies();
  jar.set(SESSION_COOKIE, session.token, cookieOptions(session.expires));
  jar.set(DEVICE_COOKIE, deviceFp, cookieOptions(session.expires));
  return { accountId };
}
