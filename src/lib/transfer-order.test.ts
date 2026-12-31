import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { describe, it } from "node:test";

async function waitForServer(base: string) {
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(`${base}/api/catalog`)).ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error("El servidor de prueba no arrancó.");
}

function cookieHeader(response: Response) {
  return (response.headers.getSetCookie?.() ?? []).map((cookie) => cookie.split(";")[0]).join("; ");
}

async function withServer(port: number, env: Record<string, string>, run: (base: string) => Promise<void>) {
  const base = `http://127.0.0.1:${port}`;
  const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(port)], {
    env: { ...process.env, NODE_ENV: "development", ...env },
    stdio: "ignore",
    detached: true,
  });
  try {
    await waitForServer(base);
    await run(base);
  } finally {
    if (server.pid) {
      try {
        process.kill(-server.pid, "SIGTERM");
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
      }
    }
  }
}

async function register(base: string) {
  const device = `transfer-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const registered = await fetch(`${base}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: base, "x-device-id": device },
    body: JSON.stringify({
      email: `${device}@example.test`,
      password: "clave-prueba-1",
      confirm: "clave-prueba-1",
      displayName: "Familia transferencia",
      deviceId: device,
    }),
  });
  assert.equal(registered.status, 200);
  return {
    cookie: cookieHeader(registered),
    device,
  };
}

describe("transfer orders", () => {
  it("refuses to create an order when transfer details are missing", async () => {
    await withServer(3465, {
      SESSION_SECRET: "transfer-missing-secret",
      TRANSFER_ALIAS: "",
      TRANSFER_CBU: "",
      TRANSFER_HOLDER: "",
      TRANSFER_BANK: "",
    }, async (base) => {
      const family = await register(base);
      const created = await fetch(`${base}/api/checkout/create`, {
        method: "POST",
        headers: { cookie: family.cookie, "x-device-id": family.device, origin: base, "content-type": "application/json" },
        body: JSON.stringify({ subject: "MAT", canonicalYear: 8, topicIds: ["MAT-08-U3-T2"] }),
      });
      const body = await created.json();
      assert.equal(created.status, 503);
      assert.equal(body.error, "Pronto vas a poder pagar por transferencia.");
    });
  });

  it("creates a pending transfer order when alias or CBU is configured", async () => {
    await withServer(3466, {
      SESSION_SECRET: "transfer-ready-secret",
      TRANSFER_ALIAS: "alias.prueba",
      TRANSFER_CBU: "0000000000000000000001",
      TRANSFER_HOLDER: "Titular de prueba",
      TRANSFER_BANK: "Banco de prueba",
    }, async (base) => {
      const family = await register(base);
      const created = await fetch(`${base}/api/checkout/create`, {
        method: "POST",
        headers: { cookie: family.cookie, "x-device-id": family.device, origin: base, "content-type": "application/json" },
        body: JSON.stringify({ subject: "MAT", canonicalYear: 8, topicIds: ["MAT-08-U3-T2"] }),
      });
      const order = await created.json();
      assert.equal(created.status, 200);
      assert.equal(order.method, "transfer");
      assert.match(String(order.checkoutUrl), /^\/checkout\/orden\?/);
      const detail = await fetch(`${base}/api/checkout/orden?orden=${order.orderId}`, {
        headers: { cookie: family.cookie, "x-device-id": family.device, origin: base },
      });
      const payload = await detail.json();
      assert.equal(detail.status, 200);
      assert.equal(payload.transfer.alias, "alias.prueba");
      assert.equal(payload.transfer.cbu, "0000000000000000000001");
      assert.equal(payload.amount, order.amount);
    });
  });
});
