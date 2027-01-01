import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { describe, it } from "node:test";
import { closeLocalDb, sql } from "./db.ts";
import { randomId } from "./crypto.ts";

const PORT = 3464;
const BASE = `http://127.0.0.1:${PORT}`;
const OWNER_EMAIL = "owner-login@example.test";
const OWNER_PASSWORD = "clave-dueno-1";
const FAMILY_EMAIL = "familia-login@example.test";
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

describe("owner login", () => {
  it("lets the owner enter from the normal login and keeps family login unchanged", async () => {
    process.env.SESSION_SECRET = "owner-login-secret";
    process.env.OWNER_EMAIL = OWNER_EMAIL;
    process.env.OWNER_INITIAL_PASSWORD = OWNER_PASSWORD;
    await sql("delete from sessions where account_id in (select id from accounts where email in ($1, $2))", [OWNER_EMAIL, FAMILY_EMAIL]);
    await sql("delete from devices where account_id in (select id from accounts where email in ($1, $2))", [OWNER_EMAIL, FAMILY_EMAIL]);
    await sql("delete from owner_credentials where email = $1", [OWNER_EMAIL]);
    await sql("delete from family_credentials where email = $1", [FAMILY_EMAIL]);
    await sql("delete from students where account_id in (select id from accounts where email in ($1, $2))", [OWNER_EMAIL, FAMILY_EMAIL]);
    await sql("delete from accounts where email in ($1, $2)", [OWNER_EMAIL, FAMILY_EMAIL]);
    await sql("delete from rate_events where bucket like $1 or bucket like $2", ["owner-login%", "family-login%"]);
    const ownerAccountId = randomId("acc");
    await sql("insert into accounts (id, email, display_name, holder_code, is_owner) values ($1,$2,$3,$4,true)", [
      ownerAccountId,
      OWNER_EMAIL,
      "Dueño",
      "AF-OWNER1",
    ]);
    for (let i = 0; i < 3; i++) {
      await sql("insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,$3,$4,$5)", [
        randomId("dev"),
        ownerAccountId,
        `Dueño extra ${i}`,
        "padre",
        `owner-extra-${i}`,
      ]);
    }
    await closeLocalDb();

    const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(PORT)], {
      env: {
        ...process.env,
        SESSION_SECRET: "owner-login-secret",
        OWNER_EMAIL,
        OWNER_INITIAL_PASSWORD: OWNER_PASSWORD,
        NODE_ENV: "development",
      },
      stdio: "ignore",
      detached: true,
    });

    try {
      await waitForServer();

      const ownerDevice = `owner-${Date.now()}`;
      const ownerLogin = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers(ownerDevice),
        body: JSON.stringify({ email: OWNER_EMAIL, password: OWNER_PASSWORD, deviceId: ownerDevice }),
      });
      const ownerBody = await ownerLogin.json();
      assert.equal(ownerLogin.status, 200);
      assert.equal(ownerBody.owner, true);
      const ownerCookie = cookieHeader(ownerLogin);
      assert.match(ownerCookie, /af_session=/);

      const me = await fetch(`${BASE}/api/me`, { headers: headers(ownerDevice, ownerCookie) });
      const meBody = await me.json();
      assert.equal(meBody.owner, true);

      const panel = await fetch(`${BASE}/padre`, { headers: { cookie: ownerCookie, "x-device-id": ownerDevice }, redirect: "manual" });
      assert.equal(panel.status, 200);
      const dueno = await fetch(`${BASE}/dueno`, { headers: { cookie: ownerCookie, "x-device-id": ownerDevice } });
      assert.equal(dueno.status, 200);

      const wrong = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers(`owner-wrong-${Date.now()}`),
        body: JSON.stringify({ email: OWNER_EMAIL, password: "clave-incorrecta", deviceId: `owner-wrong-${Date.now()}` }),
      });
      const wrongBody = await wrong.json();
      assert.equal(wrong.status, 401);
      assert.match(String(wrongBody.error), /incorrectos/);

      const registered = await fetch(`${BASE}/api/auth/register`, {
        method: "POST",
        headers: headers("familia-device"),
        body: JSON.stringify({
          email: FAMILY_EMAIL,
          password: FAMILY_PASSWORD,
          confirm: FAMILY_PASSWORD,
          displayName: "Familia login",
          deviceId: "familia-device",
        }),
      });
      assert.equal(registered.status, 200);

      const familyLogin = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers("familia-device-2"),
        body: JSON.stringify({ email: FAMILY_EMAIL, password: FAMILY_PASSWORD, deviceId: "familia-device-2" }),
      });
      const familyBody = await familyLogin.json();
      assert.equal(familyLogin.status, 200);
      assert.equal(familyBody.owner, undefined);
      assert.equal(familyBody.role, "padre");

      const extraDevice = `owner-extra-login-${Date.now()}`;
      const extraLogin = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers(extraDevice),
        body: JSON.stringify({ email: OWNER_EMAIL, password: OWNER_PASSWORD, deviceId: extraDevice }),
      });
      const extraBody = await extraLogin.json();
      assert.equal(extraLogin.status, 200);
      assert.equal(extraBody.owner, true);
      assert.equal(String(extraBody.error ?? "").includes("incorrect"), false);

      let limited = 0;
      for (let i = 0; i < 10; i++) {
        const attempt = await fetch(`${BASE}/api/auth/login`, {
          method: "POST",
          headers: headers(`owner-limit-${i}`),
          body: JSON.stringify({ email: OWNER_EMAIL, password: "otra-clave-mala", deviceId: `owner-limit-${i}` }),
        });
        if (attempt.status === 429) {
          limited = attempt.status;
          const body = await attempt.json();
          assert.match(String(body.error), /Demasiados intentos/);
          break;
        }
        assert.equal(attempt.status, 401);
      }
      assert.equal(limited, 429);
    } finally {
      if (server.pid) process.kill(-server.pid, "SIGTERM");
    }
  });
});
