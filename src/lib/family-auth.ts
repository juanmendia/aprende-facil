import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { randomCode, randomId } from "@/lib/crypto";
import { cookieOptions, createSession, DEVICE_COOKIE, SESSION_COOKIE } from "@/lib/session";
import { normalizeEmail } from "@/lib/owner";
import { deviceLabelFromUserAgent } from "@/lib/device-label";

export async function openFamilySession(email: string, displayName: string, deviceId: string, userAgent = "") {
  const normalized = normalizeEmail(email);
  let account = (
    await sql<{ id: string; display_name: string; holder_code: string; is_owner: boolean }>(
      "select id, display_name, holder_code, is_owner from accounts where email = $1",
      [normalized],
    )
  )[0];
  if (account?.is_owner) return { error: "Ese correo no entra por este formulario.", status: 403 as const };
  if (!account) {
    const id = randomId("acc");
    const holder = `AF-${randomCode(6)}`;
    const name = displayName.trim() || "Familia";
    await sql("insert into accounts (id, email, display_name, holder_code) values ($1,$2,$3,$4)", [
      id,
      normalized,
      name,
      holder,
    ]);
    account = { id, display_name: name, holder_code: holder, is_owner: false };
  }

  const devices = await sql<{ id: string; fingerprint: string; revoked_at: string | null }>(
    "select id, fingerprint, revoked_at from devices where account_id = $1",
    [account.id],
  );
  const active = devices.filter((device) => !device.revoked_at);
  let deviceRowId = devices.find((device) => device.fingerprint === deviceId && !device.revoked_at)?.id;
  if (!deviceRowId) {
    if (active.length >= 2) {
      return {
        error: "Esta cuenta ya tiene 2 dispositivos registrados. Cerrar sesión no libera el lugar.",
        status: 403 as const,
        code: "DEVICE_LIMIT",
      };
    }
    deviceRowId = randomId("dev");
    await sql(
      "insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,$3,$4,$5)",
      [deviceRowId, account.id, deviceLabelFromUserAgent(userAgent, "padre"), "padre", deviceId],
    );
  }

  const { ensureDefaultStudent } = await import("@/lib/students");
  if (!account.is_owner) await ensureDefaultStudent(account.id, account.display_name);

  const session = await createSession(account.id, deviceRowId, "padre");
  const jar = await cookies();
  jar.set(SESSION_COOKIE, session.token, cookieOptions(session.expires));
  jar.set(DEVICE_COOKIE, deviceId, cookieOptions(session.expires));
  return { account };
}
