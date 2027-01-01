import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { json } from "@/lib/http";
import { displayDeviceName } from "@/lib/device-label";

export async function GET(request: Request) {
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const devices = await sql<{
    id: string;
    label: string;
    role: string;
    revoked_at: string | null;
    created_at: string;
    last_seen_at: string;
  }>(
    "select id, label, role, revoked_at, created_at, last_seen_at from devices where account_id = $1 order by created_at",
    [auth.accountId],
  );
  return json({
    devices: devices.map((device) => ({
      ...device,
      displayName: displayDeviceName(device.label, device.role, device.created_at),
      current: device.id === auth.deviceId,
    })),
    activeCount: devices.filter((d) => !d.revoked_at).length,
    replacementsUsed: auth.replacementsUsed,
    limit: auth.owner ? null : 2,
  });
}
