import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { describe, it } from "node:test";
import { closeLocalDb, sql } from "./db.ts";
import { randomId, sha256 } from "./crypto.ts";
import { hashPassword } from "./password.ts";

const PORT = 3466;
const BASE = `http://127.0.0.1:${PORT}`;
const OWNER_EMAIL = "owner-devices@example.test";
const OWNER_PASSWORD = "clave-dueno-1";
const FAMILY_EMAIL = "familia-devices@example.test";
const FAMILY_PASSWORD = "clave-familia-1";

async function waitForServer() {
  for (let i = 0; i < 40; i++) {
    try {
      const response = await fetch(`${BASE}/api/catalog`);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error("El servidor de prueba no arrancó.");
}

function cookieHeader(response: Response) {
  const cookies = response.headers.getSetCookie?.() ?? [];
  return cookies.map((cookie) => cookie.split(";")[0]).join("; ");
}

function headers(device: string, cookie?: string) {
  return {
    "content-type": "application/json",
    origin: BASE,
    "x-device-id": device,
    ...(cookie ? { cookie } : {}),
  };
}

async function seedFamily() {
  const accountId = randomId("acc");
  const passwordHash = await hashPassword(FAMILY_PASSWORD);
  const until = new Date(Date.now() + 86400000).toISOString();
  await sql("insert into accounts (id, email, display_name, holder_code, replacements_used) values ($1,$2,$3,$4,$5)", [
    accountId,
    FAMILY_EMAIL,
    "Familia dispositivos",
    `AF-${accountId.slice(-6)}`,
    1,
  ]);
  await sql("insert into family_credentials (email, password_hash) values ($1,$2)", [FAMILY_EMAIL, passwordHash]);
  const deviceIds: string[] = [];
  for (let i = 0; i < 2; i++) {
    const deviceId = randomId("dev");
    deviceIds.push(deviceId);
    await sql("insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,$3,$4,$5)", [
      deviceId,
      accountId,
      `Adulto · Chrome en Android ${i + 1}`,
      "padre",
      i === 0 ? "familia-devices-1" : "familia-devices-2",
    ]);
    await sql(
      "insert into sessions (id, account_id, device_id, role, token_hash, expires_at) values ($1,$2,$3,$4,$5,$6)",
      [randomId("ses"), accountId, deviceId, "padre", sha256(randomId("tok")), until],
    );
  }
  await sql(
    "insert into entitlements (id, account_id, topic_id, subject, canonical_year, valid_until, order_id) values ($1,$2,$3,$4,$5,$6,$7)",
    [randomId("ent"), accountId, "MAT-08-U3-T2", "MAT", 8, until, "soporte"],
  );
  return accountId;
}

describe("family devices reset", () => {
  it("lets the owner reset a family, blocks families and anonymous users, and leaves the owner session intact", async () => {
    process.env.SESSION_SECRET = "family-devices-secret";
    process.env.OWNER_EMAIL = OWNER_EMAIL;
    process.env.OWNER_INITIAL_PASSWORD = OWNER_PASSWORD;
    await sql("delete from entitlements where account_id in (select id from accounts where email in ($1, $2))", [
      OWNER_EMAIL,
      FAMILY_EMAIL,
    ]);
    await sql("delete from sessions where account_id in (select id from accounts where email in ($1, $2))", [OWNER_EMAIL, FAMILY_EMAIL]);
    await sql("delete from devices where account_id in (select id from accounts where email in ($1, $2))", [OWNER_EMAIL, FAMILY_EMAIL]);
    await sql("delete from owner_credentials where email = $1", [OWNER_EMAIL]);
    await sql("delete from family_credentials where email = $1", [FAMILY_EMAIL]);
    await sql("delete from students where account_id in (select id from accounts where email in ($1, $2))", [OWNER_EMAIL, FAMILY_EMAIL]);
    await sql("delete from accounts where email in ($1, $2)", [OWNER_EMAIL, FAMILY_EMAIL]);
    await sql("delete from rate_events where bucket like $1 or bucket like $2 or bucket like $3", [
      "family-devices-%",
      "owner-login%",
      "family-login%",
    ]);
    const familyAccountId = await seedFamily();
    await closeLocalDb();

    const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(PORT)], {
      env: {
        ...process.env,
        SESSION_SECRET: "family-devices-secret",
        OWNER_EMAIL,
        OWNER_INITIAL_PASSWORD: OWNER_PASSWORD,
        NODE_ENV: "development",
      },
      stdio: "ignore",
      detached: true,
    });

    try {
      await waitForServer();

      const anonymousGet = await fetch(`${BASE}/api/padre/family-devices?email=${encodeURIComponent(FAMILY_EMAIL)}`, {
        headers: headers("anon-devices"),
      });
      const anonymousPost = await fetch(`${BASE}/api/padre/family-devices`, {
        method: "POST",
        headers: headers("anon-devices"),
        body: JSON.stringify({ email: FAMILY_EMAIL, confirm: true }),
      });
      assert.equal(anonymousGet.status, 401);
      assert.equal(anonymousPost.status, 401);

      const familyLogin = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers("familia-devices-1"),
        body: JSON.stringify({ email: FAMILY_EMAIL, password: FAMILY_PASSWORD, deviceId: "familia-devices-1" }),
      });
      assert.equal(familyLogin.status, 200);
      const familyCookie = cookieHeader(familyLogin);

      const familyGet = await fetch(`${BASE}/api/padre/family-devices?email=${encodeURIComponent(FAMILY_EMAIL)}`, {
        headers: headers("familia-devices-1", familyCookie),
      });
      const familyPost = await fetch(`${BASE}/api/padre/family-devices`, {
        method: "POST",
        headers: headers("familia-devices-1", familyCookie),
        body: JSON.stringify({ email: FAMILY_EMAIL, confirm: true }),
      });
      assert.equal(familyGet.status, 403);
      assert.equal(familyPost.status, 403);

      const ownerLogin = await fetch(`${BASE}/api/auth/owner/login`, {
        method: "POST",
        headers: headers("owner-devices-1"),
        body: JSON.stringify({ email: OWNER_EMAIL, password: OWNER_PASSWORD, deviceId: "owner-devices-1" }),
      });
      assert.equal(ownerLogin.status, 200);
      const ownerCookie = cookieHeader(ownerLogin);

      const lookup = await fetch(`${BASE}/api/padre/family-devices?email=${encodeURIComponent(FAMILY_EMAIL)}`, {
        headers: headers("owner-devices-1", ownerCookie),
      });
      const lookupBody = await lookup.json();
      assert.equal(lookup.status, 200);
      assert.equal(lookupBody.email, FAMILY_EMAIL);
      assert.equal(lookupBody.devices.length, 2);
      assert.ok(lookupBody.devices[0].name);
      assert.ok(lookupBody.devices[0].createdAt);
      assert.equal(lookupBody.replacementsUsed, 1);

      const ownerLookup = await fetch(`${BASE}/api/padre/family-devices?email=${encodeURIComponent(OWNER_EMAIL)}`, {
        headers: headers("owner-devices-1", ownerCookie),
      });
      const ownerLookupBody = await ownerLookup.json();
      assert.equal(ownerLookup.status, 200);
      assert.equal(ownerLookupBody.canReset, false);
      assert.match(String(ownerLookupBody.warning), /sin sesión/);

      const ownerBlocked = await fetch(`${BASE}/api/padre/family-devices`, {
        method: "POST",
        headers: headers("owner-devices-1", ownerCookie),
        body: JSON.stringify({ email: OWNER_EMAIL, confirm: true }),
      });
      const ownerBlockedBody = await ownerBlocked.json();
      assert.equal(ownerBlocked.status, 403);
      assert.match(String(ownerBlockedBody.error), /sin sesión/);

      const reset = await fetch(`${BASE}/api/padre/family-devices`, {
        method: "POST",
        headers: headers("owner-devices-1", ownerCookie),
        body: JSON.stringify({ email: FAMILY_EMAIL, confirm: true }),
      });
      const resetBody = await reset.json();
      assert.equal(reset.status, 200);
      assert.equal(resetBody.devices, 0);
      assert.equal(resetBody.sessions, 0);
      assert.equal(resetBody.replacementsUsed, 0);

      const after = await fetch(`${BASE}/api/padre/family-devices?email=${encodeURIComponent(FAMILY_EMAIL)}`, {
        headers: headers("owner-devices-1", ownerCookie),
      });
      const afterBody = await after.json();
      assert.equal(after.status, 200);
      assert.equal(afterBody.devices.length, 0);
      assert.equal(afterBody.replacementsUsed, 0);

      const familyAfter = await fetch(`${BASE}/api/me`, { headers: headers("familia-devices-1", familyCookie) });
      assert.equal((await familyAfter.json()).authenticated, false);

      const ownerStillIn = await fetch(`${BASE}/api/me`, { headers: headers("owner-devices-1", ownerCookie) });
      const ownerMe = await ownerStillIn.json();
      assert.equal(ownerMe.authenticated, true);
      assert.equal(ownerMe.owner, true);
    } finally {
      if (server.pid) {
        try {
          process.kill(-server.pid, "SIGTERM");
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
      const devices = await sql<{ n: number | string }>("select count(*) as n from devices where account_id = $1", [familyAccountId]);
      const sessions = await sql<{ n: number | string }>("select count(*) as n from sessions where account_id = $1", [familyAccountId]);
      const account = (
        await sql<{ replacements_used: number; email: string }>("select replacements_used, email from accounts where id = $1", [
          familyAccountId,
        ])
      )[0];
      const entitlements = await sql<{ n: number | string }>("select count(*) as n from entitlements where account_id = $1", [
        familyAccountId,
      ]);
      const password = await sql<{ email: string }>("select email from family_credentials where email = $1", [FAMILY_EMAIL]);
      assert.equal(Number(devices[0]?.n), 0);
      assert.equal(Number(sessions[0]?.n), 0);
      assert.equal(account?.replacements_used, 0);
      assert.equal(account?.email, FAMILY_EMAIL);
      assert.equal(Number(entitlements[0]?.n), 1);
      assert.equal(password[0]?.email, FAMILY_EMAIL);
      await closeLocalDb();
    }
  });
});
