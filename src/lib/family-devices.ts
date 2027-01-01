import { sql } from "@/lib/db";
import { displayDeviceName } from "@/lib/device-label";
import { normalizeEmail } from "@/lib/owner";

export const OWNER_DEVICE_RESET_BLOCKED =
  "No se pueden liberar los dispositivos de la cuenta del dueño: esa acción te dejaría sin sesión.";

export type FamilyDeviceView = {
  id: string;
  name: string;
  createdAt: string;
  lastSeenAt: string;
  revoked: boolean;
};

export type FamilyDevicesLookup = {
  email: string;
  displayName: string;
  owner: boolean;
  canReset: boolean;
  warning: string | null;
  replacementsUsed: number;
  devices: FamilyDeviceView[];
};

function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function lookupFamilyDevices(emailRaw: string): Promise<
  { ok: true; data: FamilyDevicesLookup } | { ok: false; error: string; status: 400 | 404 }
> {
  const email = normalizeEmail(emailRaw);
  if (!email || !validEmail(email)) return { ok: false, error: "Ingresá el correo exacto de la familia.", status: 400 };

  const account = (
    await sql<{
      id: string;
      email: string;
      display_name: string;
      is_owner: boolean;
      replacements_used: number;
    }>("select id, email, display_name, is_owner, replacements_used from accounts where email = $1", [email])
  )[0];
  if (!account) return { ok: false, error: "No hay una cuenta con ese correo.", status: 404 };

  const devices = await sql<{
    id: string;
    label: string;
    role: string;
    revoked_at: string | null;
    created_at: string;
    last_seen_at: string;
  }>(
    "select id, label, role, revoked_at, created_at, last_seen_at from devices where account_id = $1 order by created_at",
    [account.id],
  );

  const owner = Boolean(account.is_owner);
  return {
    ok: true,
    data: {
      email: account.email,
      displayName: account.display_name,
      owner,
      canReset: !owner,
      warning: owner ? OWNER_DEVICE_RESET_BLOCKED : null,
      replacementsUsed: account.replacements_used,
      devices: devices.map((device) => ({
        id: device.id,
        name: displayDeviceName(device.label, device.role, device.created_at),
        createdAt: device.created_at,
        lastSeenAt: device.last_seen_at,
        revoked: Boolean(device.revoked_at),
      })),
    },
  };
}

export async function resetFamilyDevices(emailRaw: string): Promise<
  | { ok: true; email: string; devices: 0; sessions: 0; replacementsUsed: 0 }
  | { ok: false; error: string; status: 400 | 403 | 404 }
> {
  const lookup = await lookupFamilyDevices(emailRaw);
  if (!lookup.ok) return lookup;
  if (!lookup.data.canReset) return { ok: false, error: OWNER_DEVICE_RESET_BLOCKED, status: 403 };

  const account = (await sql<{ id: string }>("select id from accounts where email = $1", [lookup.data.email]))[0];
  if (!account) return { ok: false, error: "No hay una cuenta con ese correo.", status: 404 };

  await sql("delete from sessions where account_id = $1", [account.id]);
  await sql("delete from devices where account_id = $1", [account.id]);
  await sql("update accounts set replacements_used = 0 where id = $1", [account.id]);

  return { ok: true, email: lookup.data.email, devices: 0, sessions: 0, replacementsUsed: 0 };
}
