import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:http";
import { describe, it } from "node:test";
import { closeLocalDb, sql } from "./db.ts";
import { randomId, sha256 } from "./crypto.ts";
import { createHmac } from "node:crypto";

const PORT = 3467;
const MAIL_PORT = 3468;
const BASE = `http://127.0.0.1:${PORT}`;
const RUN = Date.now();
const OWNER_EMAIL = `owner-code-${RUN}@example.test`;
const OWNER_PASSWORD = "clave-dueno-1";
const FAMILY_EMAIL = `familia-clave-${RUN}@example.test`;
const FAMILY_PASSWORD = "clave-familia-1";
const BUYER = `compra-codigo-${RUN}@example.test`;
const APPROVED = "MAT-08-U3-T2";
const SECOND = "MAT-08-U1-T2";

function sign(token: string) {
  return `${token}.${createHmac("sha256", "access-code-secret").update(token).digest("base64url")}`;
}

async function waitForServer() {
  for (let i = 0; i < 40; i++) {
    try {
      if ((await fetch(`${BASE}/api/catalog`)).ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error("El servidor de prueba no arrancó.");
}

function cookieHeader(response: Response) {
  return (response.headers.getSetCookie?.() ?? []).map((cookie) => cookie.split(";")[0]).join("; ");
}

function headers(device: string, cookie?: string) {
  return {
    "content-type": "application/json",
    origin: BASE,
    "x-device-id": device,
    ...(cookie ? { cookie } : {}),
  };
}

describe("access code", () => {
  it("buys without an account, issues a code, and keeps owner and password login working", async () => {
    const mailHits: { ok: boolean }[] = [];
    let mailOk = true;
    const mail = createServer((request, response) => {
      mailHits.push({ ok: mailOk });
      response.statusCode = mailOk ? 200 : 500;
      response.end(mailOk ? "{\"id\":\"mail\"}" : "fail");
      request.resume();
    });
    await new Promise<void>((resolve) => mail.listen(MAIL_PORT, "127.0.0.1", resolve));

    await sql("delete from rate_events where bucket like $1 or bucket like $2 or bucket like $3", ["order-%", "family-login%", "owner-login%"]);
    await closeLocalDb();

    const ownerAccount = randomId("acc");
    const ownerDevice = randomId("dev");
    const ownerToken = randomId("tok");
    await sql("insert into accounts (id, email, display_name, holder_code, is_owner) values ($1,$2,$3,$4,true)", [
      ownerAccount,
      OWNER_EMAIL,
      "Dueño",
      `AF-C${String(RUN).slice(-5)}`,
    ]);
    await sql("insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,$3,$4,$5)", [
      ownerDevice,
      ownerAccount,
      "Dueño",
      "padre",
      "owner-code-device",
    ]);
    await sql(
      "insert into sessions (id, account_id, device_id, role, token_hash, expires_at) values ($1,$2,$3,$4,$5,$6)",
      [randomId("ses"), ownerAccount, ownerDevice, "padre", sha256(ownerToken), new Date(Date.now() + 86400000).toISOString()],
    );
    await closeLocalDb();

    const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(PORT)], {
      env: {
        ...process.env,
        SESSION_SECRET: "access-code-secret",
        OWNER_EMAIL,
        OWNER_INITIAL_PASSWORD: OWNER_PASSWORD,
        NODE_ENV: "development",
        TRANSFER_ALIAS: "alias.prueba",
        TRANSFER_CBU: "0000000000000000000001",
        TRANSFER_HOLDER: "Titular de prueba",
        TRANSFER_BANK: "Brubank",
        RESEND_API_KEY: "re_prueba",
        EMAIL_FROM: "Aprende Fácil <codigos@aprende-facil.com.ar>",
        RESEND_API_URL: `http://127.0.0.1:${MAIL_PORT}/emails`,
        NEXT_PUBLIC_APP_URL: "https://aprende-facil.com.ar",
      },
      stdio: "ignore",
      detached: true,
    });

    const ownerCookie = `af_session=${sign(ownerToken)}; af_device=owner-code-device`;

    try {
      await waitForServer();

      const anonymous = await fetch(`${BASE}/api/alumno/tema/${APPROVED}`, { headers: headers("anon-code") });
      assert.equal(anonymous.status, 401);

      const created = await fetch(`${BASE}/api/checkout/create`, {
        method: "POST",
        headers: headers("buyer-device"),
        body: JSON.stringify({
          subject: "MAT",
          canonicalYear: 8,
          topicIds: [APPROVED],
          email: BUYER,
          displayName: "Familia código",
        }),
      });
      const order = await created.json();
      assert.equal(created.status, 200);
      assert.match(String(order.checkoutUrl), /vista=/);

      const approved = await fetch(`${BASE}/api/padre/cortesia`, {
        method: "POST",
        headers: headers("owner-code-device", ownerCookie),
        body: JSON.stringify({ orderId: order.orderId }),
      });
      const approvedBody = await approved.json();
      assert.equal(approved.status, 200);
      assert.equal(approvedBody.emailed, true);
      assert.equal(mailHits.length > 0, true);
      const code = String(approvedBody.code);
      assert.match(code, /^[A-HJ-KM-NP-Z2-9]{8,10}$/);

      const login = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers("buyer-device"),
        body: JSON.stringify({ email: BUYER, password: code, deviceId: "buyer-device" }),
      });
      assert.equal(login.status, 200);
      const buyerCookie = cookieHeader(login);
      const opened = await fetch(`${BASE}/api/alumno/tema/${APPROVED}`, { headers: headers("buyer-device", buyerCookie) });
      assert.equal(opened.status, 200);
      const blocked = await fetch(`${BASE}/api/alumno/tema/MAT-07-U1-T1`, { headers: headers("buyer-device", buyerCookie) });
      assert.equal(blocked.status, 403);

      mailOk = false;
      const second = await fetch(`${BASE}/api/checkout/create`, {
        method: "POST",
        headers: headers("buyer-device"),
        body: JSON.stringify({ subject: "MAT", canonicalYear: 8, topicIds: [SECOND], email: BUYER }),
      });
      const secondOrder = await second.json();
      assert.equal(second.status, 200);
      const secondApproved = await fetch(`${BASE}/api/padre/cortesia`, {
        method: "POST",
        headers: headers("owner-code-device", ownerCookie),
        body: JSON.stringify({ orderId: secondOrder.orderId }),
      });
      const secondBody = await secondApproved.json();
      assert.equal(secondApproved.status, 200);
      assert.equal(secondBody.code, code);
      assert.equal(secondBody.emailed, false);

      const visible = await fetch(`${BASE}/api/padre/access-codes`, { headers: headers("owner-code-device", ownerCookie) });
      const visibleBody = await visible.json();
      const row = visibleBody.codes.find((item: { email: string }) => item.email === BUYER);
      assert.equal(row.code, code);
      assert.equal(row.mailStatus, "failed");

      const regenerated = await fetch(`${BASE}/api/padre/access-codes`, {
        method: "POST",
        headers: headers("owner-code-device", ownerCookie),
        body: JSON.stringify({ accountId: row.accountId, action: "regenerate" }),
      });
      const regeneratedBody = await regenerated.json();
      assert.equal(regenerated.status, 200);
      assert.notEqual(regeneratedBody.code, code);
      const freshCode = String(regeneratedBody.code);

      const oldLogin = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers("buyer-old"),
        body: JSON.stringify({ email: BUYER, password: code, deviceId: "buyer-old" }),
      });
      assert.equal(oldLogin.status, 401);

      const ownerLogin = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers("owner-code-device"),
        body: JSON.stringify({ email: OWNER_EMAIL, password: OWNER_PASSWORD, deviceId: "owner-code-device" }),
      });
      assert.equal(ownerLogin.status, 200);
      assert.equal((await ownerLogin.json()).owner, true);

      const registered = await fetch(`${BASE}/api/auth/register`, {
        method: "POST",
        headers: headers("familia-clave"),
        body: JSON.stringify({
          email: FAMILY_EMAIL,
          password: FAMILY_PASSWORD,
          confirm: FAMILY_PASSWORD,
          displayName: "Familia clave",
          deviceId: "familia-clave",
        }),
      });
      assert.equal(registered.status, 200);
      const familyLogin = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers("familia-clave-2"),
        body: JSON.stringify({ email: FAMILY_EMAIL, password: FAMILY_PASSWORD, deviceId: "familia-clave-2" }),
      });
      assert.equal(familyLogin.status, 200);

      let limited = 0;
      for (let i = 0; i < 10; i++) {
        const attempt = await fetch(`${BASE}/api/auth/login`, {
          method: "POST",
          headers: headers(`limit-${i}`),
          body: JSON.stringify({ email: BUYER, password: "CODIGOMALO", deviceId: `limit-${i}` }),
        });
        if (attempt.status === 429) {
          limited = 429;
          break;
        }
      }
      assert.equal(limited, 429);

      if (server.pid) {
        try {
          process.kill(-server.pid, "SIGTERM");
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
      await sql("delete from rate_events where bucket = $1", [`family-login-fail:${BUYER}`]);
      await sql("update accounts set access_code_until = $2 where email = $1", [BUYER, new Date(Date.now() - 60_000).toISOString()]);
      await sql("update entitlements set valid_until = $2 where account_id in (select id from accounts where email = $1)", [
        BUYER,
        new Date(Date.now() - 60_000).toISOString(),
      ]);
      await closeLocalDb();
      const restarted: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(PORT)], {
        env: {
          ...process.env,
          SESSION_SECRET: "access-code-secret",
          OWNER_EMAIL,
          OWNER_INITIAL_PASSWORD: OWNER_PASSWORD,
          NODE_ENV: "development",
          TRANSFER_ALIAS: "alias.prueba",
          TRANSFER_CBU: "0000000000000000000001",
          TRANSFER_HOLDER: "Titular de prueba",
          TRANSFER_BANK: "Brubank",
          RESEND_API_KEY: "re_prueba",
          EMAIL_FROM: "Aprende Fácil <codigos@aprende-facil.com.ar>",
          RESEND_API_URL: `http://127.0.0.1:${MAIL_PORT}/emails`,
        },
        stdio: "ignore",
        detached: true,
      });
      try {
        await waitForServer();
        const expiredLogin = await fetch(`${BASE}/api/auth/login`, {
          method: "POST",
          headers: headers("buyer-expired"),
          body: JSON.stringify({ email: BUYER, password: freshCode, deviceId: "buyer-expired" }),
        });
        assert.equal(expiredLogin.status, 401);
        assert.match(String((await expiredLogin.json()).error), /venció/);
      } finally {
        if (restarted.pid) {
          try {
            process.kill(-restarted.pid, "SIGTERM");
          } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
          }
        }
      }
    } finally {
      mail.close();
      if (server.pid) {
        try {
          process.kill(-server.pid, "SIGTERM");
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
        }
      }
      await closeLocalDb();
    }
  });
});
