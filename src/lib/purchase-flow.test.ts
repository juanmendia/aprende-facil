import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createHmac } from "node:crypto";
import { describe, it } from "node:test";
import { closeLocalDb, sql } from "./db.ts";
import { randomId, sha256 } from "./crypto.ts";

const PORT = 3463;
const BASE = `http://127.0.0.1:${PORT}`;
const APPROVED = "MAT-08-U3-T2";
const BLOCKED = "MAT-07-U1-T1";

function signSessionToken(token: string) {
  const signature = createHmac("sha256", "purchase-flow-secret").update(token).digest("base64url");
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

function cookieHeader(response: Response) {
  const cookies = response.headers.getSetCookie?.() ?? [];
  return cookies.map((cookie) => cookie.split(";")[0]).join("; ");
}

async function seedOwner() {
  const accountId = randomId("acc");
  const deviceId = randomId("dev");
  const token = randomId("tok");
  const fingerprint = "owner-flow-device";
  const until = new Date(Date.now() + 86400000).toISOString();
  await sql("insert into accounts (id, email, display_name, holder_code, is_owner) values ($1,$2,$3,$4,true)", [
    accountId,
    `${accountId}@owner.test`,
    "Dueño",
    `AF-${accountId.slice(-6)}`,
  ]);
  await sql("insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,$3,$4,$5)", [
    deviceId,
    accountId,
    "Dueño · prueba",
    "padre",
    fingerprint,
  ]);
  await sql(
    "insert into sessions (id, account_id, device_id, role, token_hash, expires_at) values ($1,$2,$3,$4,$5,$6)",
    [randomId("ses"), accountId, deviceId, "padre", sha256(token), until],
  );
  await closeLocalDb();
  return { cookie: `af_session=${signSessionToken(token)}; af_device=${fingerprint}`, fingerprint };
}

describe("purchase flow", () => {
  it("lets a family buy an approved topic only after the owner approves the transfer", async () => {
    const owner = await seedOwner();
    const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(PORT)], {
      env: {
        ...process.env,
        SESSION_SECRET: "purchase-flow-secret",
        NODE_ENV: "development",
        MP_ACCESS_TOKEN: "",
        TRANSFER_ALIAS: "alias.prueba",
        TRANSFER_CBU: "0000000000000000000001",
        TRANSFER_HOLDER: "Titular de prueba",
      },
      stdio: "ignore",
      detached: true,
    });
    try {
      await waitForServer();
      const device = `family-${Date.now()}`;
      const registered = await fetch(`${BASE}/api/auth/register`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: BASE, "x-device-id": device },
        body: JSON.stringify({
          email: `${device}@example.test`,
          password: "clave-prueba-1",
          confirm: "clave-prueba-1",
          displayName: "Familia flujo",
          deviceId: device,
        }),
      });
      assert.equal(registered.status, 200);
      const familyCookie = cookieHeader(registered);
      const familyHeaders = {
        cookie: familyCookie,
        "x-device-id": device,
        origin: BASE,
        "content-type": "application/json",
      };

      const blockedBuy = await fetch(`${BASE}/api/checkout/create`, {
        method: "POST",
        headers: familyHeaders,
        body: JSON.stringify({ subject: "MAT", canonicalYear: 7, topicIds: [BLOCKED] }),
      });
      assert.equal(blockedBuy.status, 400);

      const created = await fetch(`${BASE}/api/checkout/create`, {
        method: "POST",
        headers: familyHeaders,
        body: JSON.stringify({ subject: "MAT", canonicalYear: 8, topicIds: [APPROVED] }),
      });
      const order = await created.json();
      assert.equal(created.status, 200);
      assert.equal(order.method, "transfer");
      assert.equal(String(order.checkoutUrl).startsWith("/checkout/orden?"), true);

      const before = await fetch(`${BASE}/api/alumno/tema/${APPROVED}`, { headers: familyHeaders });
      assert.equal(before.status, 403);

      const selfPay = await fetch(`${BASE}/api/checkout/pay`, {
        method: "POST",
        headers: familyHeaders,
        body: JSON.stringify({ orderId: order.orderId }),
      });
      assert.equal(selfPay.status, 402);

      const approved = await fetch(`${BASE}/api/padre/cortesia`, {
        method: "POST",
        headers: {
          cookie: owner.cookie,
          "x-device-id": owner.fingerprint,
          origin: BASE,
          "content-type": "application/json",
        },
        body: JSON.stringify({ orderId: order.orderId }),
      });
      assert.equal(approved.status, 200);

      const after = await fetch(`${BASE}/api/alumno/tema/${APPROVED}`, { headers: familyHeaders });
      assert.equal(after.status, 200);
      const content = await after.json();
      assert.equal(content.topic.title.length > 0, true);
      assert.equal(JSON.stringify(content).includes("\"answer\""), false);
      assert.equal(JSON.stringify(content).includes("accepted"), false);

      const blockedServe = await fetch(`${BASE}/api/alumno/tema/${BLOCKED}`, { headers: familyHeaders });
      assert.equal(blockedServe.status, 403);

      const ownerOpen = await fetch(`${BASE}/api/alumno/tema/${APPROVED}`, {
        headers: {
          cookie: owner.cookie,
          "x-device-id": owner.fingerprint,
          origin: BASE,
        },
      });
      assert.equal(ownerOpen.status, 200);
      const ownerBlocked = await fetch(`${BASE}/api/alumno/tema/${BLOCKED}`, {
        headers: {
          cookie: owner.cookie,
          "x-device-id": owner.fingerprint,
          origin: BASE,
        },
      });
      assert.equal(ownerBlocked.status, 403);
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
