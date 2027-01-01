import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { describe, it } from "node:test";
import { closeLocalDb, sql } from "./db.ts";
const RESET_NEUTRAL = "Si el correo está registrado, te vamos a mandar el link para cambiar la contraseña.";

const PORT = 3465;
const BASE = `http://127.0.0.1:${PORT}`;
const OWNER_EMAIL = "owner-reset@example.test";
const OWNER_PASSWORD = "clave-dueno-1";
const FAMILY_EMAIL = "familia-reset@example.test";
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

function headers(device: string, cookie?: string, ip = "203.0.113.10") {
  return {
    "content-type": "application/json",
    origin: BASE,
    "x-device-id": device,
    "x-forwarded-for": ip,
    ...(cookie ? { cookie } : {}),
  };
}

describe("password reset", () => {
  it("resets with a valid token, rejects expired and reused tokens, rate-limits, and closes sessions", async () => {
    process.env.SESSION_SECRET = "password-reset-secret";
    await sql("delete from password_resets where email in ($1, $2)", [FAMILY_EMAIL, OWNER_EMAIL]);
    await sql("delete from sessions where account_id in (select id from accounts where email in ($1, $2))", [FAMILY_EMAIL, OWNER_EMAIL]);
    await sql("delete from devices where account_id in (select id from accounts where email in ($1, $2))", [FAMILY_EMAIL, OWNER_EMAIL]);
    await sql("delete from family_credentials where email = $1", [FAMILY_EMAIL]);
    await sql("delete from owner_credentials where email = $1", [OWNER_EMAIL]);
    await sql("delete from accounts where email in ($1, $2)", [FAMILY_EMAIL, OWNER_EMAIL]);
    await sql("delete from rate_events where bucket like $1 or bucket like $2", ["reset-%", "owner-login%"]);
    await closeLocalDb();

    const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(PORT)], {
      env: {
        ...process.env,
        SESSION_SECRET: "password-reset-secret",
        OWNER_EMAIL,
        OWNER_INITIAL_PASSWORD: OWNER_PASSWORD,
        NEXT_PUBLIC_APP_URL: BASE,
        NODE_ENV: "development",
        RESEND_API_KEY: "",
        RESET_FROM_EMAIL: "",
        PASSWORD_RESET_TTL_MS: "20000",
      },
      stdio: "ignore",
      detached: true,
    });

    try {
      await waitForServer();

      const registered = await fetch(`${BASE}/api/auth/register`, {
        method: "POST",
        headers: headers("familia-reset-device"),
        body: JSON.stringify({
          email: FAMILY_EMAIL,
          password: FAMILY_PASSWORD,
          confirm: FAMILY_PASSWORD,
          displayName: "Familia reset",
          deviceId: "familia-reset-device",
        }),
      });
      assert.equal(registered.status, 200);
      const familyCookie = cookieHeader(registered);

      const unknown = await fetch(`${BASE}/api/auth/forgot`, {
        method: "POST",
        headers: headers("anon-reset", undefined, "203.0.113.11"),
        body: JSON.stringify({ email: "nadie-reset@example.test" }),
      });
      const known = await fetch(`${BASE}/api/auth/forgot`, {
        method: "POST",
        headers: headers("anon-reset", undefined, "203.0.113.12"),
        body: JSON.stringify({ email: FAMILY_EMAIL }),
      });
      const unknownBody = await unknown.json();
      const knownBody = await known.json();
      assert.equal(unknown.status, 200);
      assert.equal(known.status, 200);
      assert.equal(unknownBody.message, RESET_NEUTRAL);
      assert.equal(knownBody.message, RESET_NEUTRAL);
      assert.equal(unknownBody.message, knownBody.message);

      const ownerLogin = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers("owner-reset-device"),
        body: JSON.stringify({ email: OWNER_EMAIL, password: OWNER_PASSWORD, deviceId: "owner-reset-device" }),
      });
      assert.equal(ownerLogin.status, 200);
      const ownerCookie = cookieHeader(ownerLogin);

      const ownerForgot = await fetch(`${BASE}/api/auth/forgot`, {
        method: "POST",
        headers: headers("anon-reset", undefined, "203.0.113.13"),
        body: JSON.stringify({ email: OWNER_EMAIL }),
      });
      assert.equal(ownerForgot.status, 200);
      assert.equal((await ownerForgot.json()).message, RESET_NEUTRAL);

      const pending = await fetch(`${BASE}/api/padre/password-requests`, { headers: headers("owner-reset-device", ownerCookie) });
      const pendingBody = await pending.json();
      assert.equal(pending.status, 200);
      assert.equal(pendingBody.requests.length, 1);
      assert.equal(pendingBody.requests[0].email, FAMILY_EMAIL);
      assert.equal(JSON.stringify(pendingBody).includes(OWNER_EMAIL), false);
      const resetUrl = String(pendingBody.requests[0].url);
      const token = new URL(resetUrl).searchParams.get("token") ?? "";
      assert.ok(token);

      const reset = await fetch(`${BASE}/api/auth/reset`, {
        method: "POST",
        headers: headers("familia-reset-device"),
        body: JSON.stringify({ token, password: "clave-nueva-9", confirm: "clave-nueva-9" }),
      });
      assert.equal(reset.status, 200);

      const stale = await fetch(`${BASE}/api/me`, { headers: headers("familia-reset-device", familyCookie) });
      const staleBody = await stale.json();
      assert.equal(staleBody.authenticated, false);

      const reused = await fetch(`${BASE}/api/auth/reset`, {
        method: "POST",
        headers: headers("familia-reset-device"),
        body: JSON.stringify({ token, password: "clave-nueva-8", confirm: "clave-nueva-8" }),
      });
      assert.equal(reused.status, 400);
      assert.match(String((await reused.json()).error), /ya se usó/);

      const freshLogin = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers("familia-reset-device"),
        body: JSON.stringify({ email: FAMILY_EMAIL, password: "clave-nueva-9", deviceId: "familia-reset-device" }),
      });
      assert.equal(freshLogin.status, 200);

      const expiredForgot = await fetch(`${BASE}/api/auth/forgot`, {
        method: "POST",
        headers: headers("anon-reset", undefined, "203.0.113.14"),
        body: JSON.stringify({ email: FAMILY_EMAIL }),
      });
      assert.equal(expiredForgot.status, 200);
      const expiredPending = await fetch(`${BASE}/api/padre/password-requests`, { headers: headers("owner-reset-device", ownerCookie) });
      const expiredBody = await expiredPending.json();
      const expiredToken = new URL(String(expiredBody.requests[0].url)).searchParams.get("token") ?? "";
      await new Promise((resolve) => setTimeout(resolve, 21000));
      const expired = await fetch(`${BASE}/api/auth/reset`, {
        method: "POST",
        headers: headers("familia-reset-device"),
        body: JSON.stringify({ token: expiredToken, password: "clave-nueva-7", confirm: "clave-nueva-7" }),
      });
      assert.equal(expired.status, 400);
      assert.match(String((await expired.json()).error), /venció/);

      let limited = 0;
      for (let i = 0; i < 6; i++) {
        const attempt = await fetch(`${BASE}/api/auth/forgot`, {
          method: "POST",
          headers: headers("anon-reset", undefined, "203.0.113.40"),
          body: JSON.stringify({ email: "limite-reset@example.test" }),
        });
        if (attempt.status === 429) {
          limited = attempt.status;
          break;
        }
        assert.equal(attempt.status, 200);
      }
      assert.equal(limited, 429);
    } finally {
      if (server.pid) process.kill(-server.pid, "SIGTERM");
    }
  });
});
