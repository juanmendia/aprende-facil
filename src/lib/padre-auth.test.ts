import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createHmac } from "node:crypto";
import { describe, it } from "node:test";
import { closeLocalDb, sql } from "./db.ts";
import { randomId, sha256 } from "./crypto.ts";

const PORT = 3462;
const BASE = `http://127.0.0.1:${PORT}`;

function signSessionToken(token: string) {
  const secret = process.env.SESSION_SECRET ?? "padre-auth-secret";
  const signature = createHmac("sha256", secret).update(token).digest("base64url");
  return `${token}.${signature}`;
}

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

async function seedFamily(label: string, deviceCount = 1) {
  const accountId = randomId("acc");
  const token = randomId("tok");
  const fingerprint = `${label}-device`;
  const until = new Date(Date.now() + 86400000).toISOString();
  await sql("insert into accounts (id, email, display_name, holder_code) values ($1,$2,$3,$4)", [
    accountId,
    `${accountId}@example.test`,
    label,
    `AF-${accountId.slice(-6)}`,
  ]);
  const deviceIds: string[] = [];
  for (let i = 0; i < deviceCount; i++) {
    const deviceId = randomId("dev");
    deviceIds.push(deviceId);
    await sql("insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,$3,$4,$5)", [
      deviceId,
      accountId,
      `${label} ${i + 1}`,
      "padre",
      i === 0 ? fingerprint : `${fingerprint}-${i}`,
    ]);
  }
  await sql(
    "insert into sessions (id, account_id, device_id, role, token_hash, expires_at) values ($1,$2,$3,$4,$5,$6)",
    [randomId("ses"), accountId, deviceIds[0], "padre", sha256(token), until],
  );
  return { accountId, deviceIds, fingerprint, cookie: signSessionToken(token) };
}

function headers(cookie?: string, device = "anon-device") {
  return {
    ...(cookie ? { cookie: `af_session=${cookie}; af_device=${device}` } : {}),
    "x-device-id": device,
    origin: BASE,
    "content-type": "application/json",
  };
}

describe("padre auth", () => {
  it("redirige /padre sin sesión y protege cada endpoint del tablero", async () => {
    process.env.SESSION_SECRET = "padre-auth-secret";
    const familyA = await seedFamily("Familia A", 1);
    const familyB = await seedFamily("Familia B", 2);
    await closeLocalDb();

    const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(PORT)], {
      env: { ...process.env, SESSION_SECRET: "padre-auth-secret", NODE_ENV: "development" },
      stdio: "ignore",
      detached: true,
    });
    try {
      await waitForServer();

      const anonymousPage = await fetch(`${BASE}/padre`, { redirect: "manual" });
      assert.ok(anonymousPage.status === 307 || anonymousPage.status === 302 || anonymousPage.status === 303);
      assert.match(anonymousPage.headers.get("location") ?? "", /\/ingresar/);

      const endpoints: { name: string; run: (cookie?: string, device?: string) => Promise<Response> }[] = [
        { name: "tablero", run: (cookie, device) => fetch(`${BASE}/api/padre/tablero`, { headers: headers(cookie, device) }) },
        { name: "devices", run: (cookie, device) => fetch(`${BASE}/api/devices`, { headers: headers(cookie, device) }) },
        { name: "link-code", run: (cookie, device) => fetch(`${BASE}/api/devices/link-code`, { method: "POST", headers: headers(cookie, device) }) },
        { name: "link-revoke", run: (cookie, device) => fetch(`${BASE}/api/devices/link-code`, { method: "DELETE", headers: headers(cookie, device) }) },
        {
          name: "replace",
          run: (cookie, device) =>
            fetch(`${BASE}/api/devices/replace`, {
              method: "POST",
              headers: headers(cookie, device),
              body: JSON.stringify({ deviceId: familyB.deviceIds[0], password: "clave-de-prueba" }),
            }),
        },
        { name: "simulate-third", run: (cookie, device) => fetch(`${BASE}/api/devices/simulate-third`, { method: "POST", headers: headers(cookie, device) }) },
        { name: "qa-get", run: (cookie, device) => fetch(`${BASE}/api/padre/qa`, { headers: headers(cookie, device) }) },
        {
          name: "qa-post",
          run: (cookie, device) =>
            fetch(`${BASE}/api/padre/qa`, {
              method: "POST",
              headers: headers(cookie, device),
              body: JSON.stringify({ email: "qa@aprendefacil.test", password: "clave-de-prueba" }),
            }),
        },
        { name: "cortesia-get", run: (cookie, device) => fetch(`${BASE}/api/padre/cortesia`, { headers: headers(cookie, device) }) },
        {
          name: "cortesia-post",
          run: (cookie, device) =>
            fetch(`${BASE}/api/padre/cortesia`, {
              method: "POST",
              headers: headers(cookie, device),
              body: JSON.stringify({ email: "familia@example.test", topicIds: ["MAT-08-U3-T2"] }),
            }),
        },
        {
          name: "owner-password",
          run: (cookie, device) =>
            fetch(`${BASE}/api/auth/owner/password`, {
              method: "POST",
              headers: headers(cookie, device),
              body: JSON.stringify({ password: "clave-de-prueba", confirm: "clave-de-prueba" }),
            }),
        },
      ];

      for (const endpoint of endpoints) {
        const response = await endpoint.run();
        assert.equal(response.status, 401, endpoint.name);
      }

      const foreign = await fetch(`${BASE}/api/devices/replace`, {
        method: "POST",
        headers: headers(familyA.cookie, familyA.fingerprint),
        body: JSON.stringify({ deviceId: familyB.deviceIds[0], password: "clave-de-prueba" }),
      });
      assert.equal(foreign.status, 403, "replace otra familia");

      for (const endpoint of endpoints.filter((item) => item.name.startsWith("qa") || item.name.startsWith("cortesia") || item.name === "owner-password")) {
        const response = await endpoint.run(familyA.cookie, familyA.fingerprint);
        assert.equal(response.status, 403, `${endpoint.name} otra familia`);
      }

      const full = await fetch(`${BASE}/api/devices/link-code`, {
        method: "POST",
        headers: headers(familyB.cookie, familyB.fingerprint),
      });
      assert.equal(full.status, 409);

      const logout = await fetch(`${BASE}/api/auth/logout`, {
        method: "POST",
        headers: headers(familyA.cookie, familyA.fingerprint),
      });
      assert.equal(logout.status, 200);
      const after = await fetch(`${BASE}/api/padre/tablero`, { headers: headers(familyA.cookie, familyA.fingerprint) });
      assert.equal(after.status, 401);
      const pageAfter = await fetch(`${BASE}/padre`, {
        headers: headers(familyA.cookie, familyA.fingerprint),
        redirect: "manual",
      });
      assert.match(pageAfter.headers.get("location") ?? "", /\/ingresar/);
    } finally {
      if (server.pid) {
        try {
          process.kill(-server.pid, "SIGTERM");
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
        }
      }
    }
  });
});
