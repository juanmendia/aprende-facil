import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { randomId, sha256 } from "@/lib/crypto";
import { getTopic } from "@/lib/catalog";

export const SESSION_COOKIE = "af_session";
export const DEVICE_COOKIE = "af_device";

export type SessionRole = "padre" | "alumno";

export type AuthContext = {
  accountId: string;
  email: string;
  displayName: string;
  holderCode: string;
  replacementsUsed: number;
  deviceId: string;
  role: SessionRole;
  sessionId: string;
  owner: boolean;
  studentId: string | null;
};

function sessionSecret() {
  const secret = process.env.SESSION_SECRET?.trim() ?? "";
  if (secret) return secret;
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    throw new Error("SESSION_SECRET is required in production");
  }
  const cache = globalThis as unknown as { devSessionSecret?: string };
  cache.devSessionSecret ??= randomBytes(32).toString("hex");
  return cache.devSessionSecret;
}

export function signSessionToken(token: string) {
  const signature = createHmac("sha256", sessionSecret()).update(token).digest("base64url");
  return `${token}.${signature}`;
}

export function readSignedSessionToken(value: string) {
  const split = value.lastIndexOf(".");
  if (split <= 0) return null;
  const token = value.slice(0, split);
  const signature = value.slice(split + 1);
  const expected = createHmac("sha256", sessionSecret()).update(token).digest("base64url");
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  return token;
}

export async function createSession(accountId: string, deviceId: string, role: SessionRole) {
  const token = randomId("tok");
  const id = randomId("ses");
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 15);
  await sql(
    "insert into sessions (id, account_id, device_id, role, token_hash, expires_at) values ($1,$2,$3,$4,$5,$6)",
    [id, accountId, deviceId, role, sha256(token), expires.toISOString()],
  );
  return { token: signSessionToken(token), expires };
}

export async function readAuth(request?: Request): Promise<AuthContext | null> {
  const jar = await cookies();
  const signed = jar.get(SESSION_COOKIE)?.value;
  const token = signed ? readSignedSessionToken(signed) : null;
  const deviceFp = request?.headers.get("x-device-id") || jar.get(DEVICE_COOKIE)?.value;
  if (!token || !deviceFp) return null;

  const rows = await sql<{
    session_id: string;
    account_id: string;
    device_id: string;
    role: SessionRole;
    expires_at: string;
    email: string;
    display_name: string;
    holder_code: string;
    replacements_used: number;
    is_owner: boolean;
    fingerprint: string;
    revoked_at: string | null;
    student_id: string | null;
  }>(
    `select s.id as session_id, s.account_id, s.device_id, s.role, s.expires_at,
            a.email, a.display_name, a.holder_code, a.replacements_used, a.is_owner,
            d.fingerprint, d.revoked_at, d.student_id
       from sessions s
       join accounts a on a.id = s.account_id
       join devices d on d.id = s.device_id
      where s.token_hash = $1`,
    [sha256(token)],
  );
  const row = rows[0];
  if (!row) return null;
  if (row.revoked_at) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;
  if (row.fingerprint !== deviceFp) return null;

  await sql("update devices set last_seen_at = now() where id = $1", [row.device_id]);
  return {
    accountId: row.account_id,
    email: row.email,
    displayName: row.display_name,
    holderCode: row.holder_code,
    replacementsUsed: row.replacements_used,
    deviceId: row.device_id,
    role: row.role,
    sessionId: row.session_id,
    owner: Boolean(row.is_owner),
    studentId: row.student_id,
  };
}

export async function requireAuth(request: Request, role?: SessionRole) {
  const auth = await readAuth(request);
  if (!auth) {
    return { error: Response.json({ error: "Necesitás ingresar de nuevo." }, { status: 401 }) };
  }
  if (role && auth.role !== role && !auth.owner) {
    return { error: Response.json({ error: "Esta acción no corresponde a este acceso." }, { status: 403 }) };
  }
  return { auth };
}

export async function topicEntitled(accountId: string, topicId: string, studentId?: string | null) {
  const owner = await sql<{ is_owner: boolean }>("select is_owner from accounts where id = $1", [accountId]);
  const { assertTopicServable } = await import("@/lib/approved-topics");
  if (!assertTopicServable(topicId, { owner: Boolean(owner[0]?.is_owner) })) return false;
  if (owner[0]?.is_owner) return Boolean(getTopic(topicId)) && assertTopicServable(topicId, { owner: true });
  const rows = studentId
    ? await sql<{ valid_until: string }>(
        "select valid_until from entitlements where account_id = $1 and topic_id = $2 and student_id = $3",
        [accountId, topicId, studentId],
      )
    : await sql<{ valid_until: string }>(
        "select valid_until from entitlements where account_id = $1 and topic_id = $2",
        [accountId, topicId],
      );
  const row = rows[0];
  if (!row) return false;
  return new Date(row.valid_until).getTime() > Date.now();
}

export function cookieOptions(expires: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  };
}
