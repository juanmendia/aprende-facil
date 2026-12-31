import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { describe, it } from "node:test";
import { createHmac } from "node:crypto";
import { closeLocalDb, sql } from "./db.ts";
import { randomId, sha256 } from "./crypto.ts";

function signSessionToken(token: string) {
  const secret = process.env.SESSION_SECRET ?? "revoke-test-secret";
  const signature = createHmac("sha256", secret).update(token).digest("base64url");
  return `${token}.${signature}`;
}

const PORT = 3461;
const BASE = `http://127.0.0.1:${PORT}`;
const TOPIC = "MAT-07-U1-T1";
const LEN_TOPIC = "LEN-07-U1-T1";
const DEVICE = "revoke-device";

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

async function seedRevokedPurchase() {
  const accountId = randomId("acc");
  const deviceRow = randomId("dev");
  const token = randomId("tok");
  const until = new Date(Date.now() + 86400000).toISOString();
  await sql("insert into accounts (id, email, display_name, holder_code) values ($1,$2,$3,$4)", [
    accountId,
    `${accountId}@example.test`,
    "Familia revocada",
    `AF-${accountId.slice(-6)}`,
  ]);
  await sql("insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,$3,$4,$5)", [
    deviceRow,
    accountId,
    "Prueba",
    "padre",
    DEVICE,
  ]);
  await sql(
    "insert into sessions (id, account_id, device_id, role, token_hash, expires_at) values ($1,$2,$3,$4,$5,$6)",
    [randomId("ses"), accountId, deviceRow, "padre", sha256(token), until],
  );
  await sql(
    "insert into entitlements (id, account_id, topic_id, subject, canonical_year, valid_until, order_id) values ($1,$2,$3,$4,$5,$6,$7)",
    [randomId("ent"), accountId, TOPIC, "MAT", 8, until, "revocado"],
  );
  await sql(
    "insert into entitlements (id, account_id, topic_id, subject, canonical_year, valid_until, order_id) values ($1,$2,$3,$4,$5,$6,$7)",
    [randomId("ent"), accountId, LEN_TOPIC, "LEN", 7, until, "revocado"],
  );
  await sql(
    "insert into mock_attempts (id, account_id, exam_id, topic_ids, variant) values ($1,$2,$3,$4,$5)",
    [randomId("att"), accountId, `${TOPIC}-SIM-A`, JSON.stringify([TOPIC]), "A"],
  );
  await sql(
    "insert into mock_attempts (id, account_id, exam_id, topic_ids, variant) values ($1,$2,$3,$4,$5)",
    [randomId("att"), accountId, `${LEN_TOPIC}-SIM-A`, JSON.stringify([LEN_TOPIC]), "A"],
  );
  await closeLocalDb();
  return signSessionToken(token);
}

function headers(cookie: string) {
  return {
    cookie: `af_session=${cookie}; af_device=${DEVICE}`,
    "x-device-id": DEVICE,
    origin: BASE,
    "content-type": "application/json",
  };
}

describe("revoked topic routes", () => {
  it("does not serve a purchased topic after approval is revoked", async () => {
    process.env.SESSION_SECRET ??= "revoke-test-secret";
    const cookie = await seedRevokedPurchase();
    const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(PORT)], {
      env: { ...process.env, SESSION_SECRET: process.env.SESSION_SECRET, NODE_ENV: "development" },
      stdio: "ignore",
      detached: true,
    });
    try {
      await waitForServer();
      const tema = await fetch(`${BASE}/api/alumno/tema/${TOPIC}`, { headers: headers(cookie) });
      const practica = await fetch(`${BASE}/api/alumno/practica`, {
        method: "POST",
        headers: headers(cookie),
        body: JSON.stringify({ topicId: TOPIC, itemId: `${TOPIC}-p1`, answer: "1" }),
      });
      const simulacro = await fetch(`${BASE}/api/alumno/simulacro`, {
        method: "POST",
        headers: headers(cookie),
        body: JSON.stringify({ action: "start", topicId: TOPIC, variant: "A" }),
      });
      const integrador = await fetch(`${BASE}/api/alumno/simulacro`, {
        method: "POST",
        headers: headers(cookie),
        body: JSON.stringify({ action: "start", variant: "I" }),
      });
      const entrega = await fetch(`${BASE}/api/alumno/simulacro`, {
        method: "POST",
        headers: headers(cookie),
        body: JSON.stringify({ action: "submit", examId: `${TOPIC}-SIM-A`, answers: {} }),
      });
      const lenguaTema = await fetch(`${BASE}/api/alumno/tema/${LEN_TOPIC}`, { headers: headers(cookie) });
      const lenguaPractica = await fetch(`${BASE}/api/alumno/practica`, {
        method: "POST",
        headers: headers(cookie),
        body: JSON.stringify({ topicId: LEN_TOPIC, itemId: `${LEN_TOPIC}-p-v1-0`, answer: "sustantivo" }),
      });
      const lenguaSimulacro = await fetch(`${BASE}/api/alumno/simulacro`, {
        method: "POST",
        headers: headers(cookie),
        body: JSON.stringify({ action: "start", topicId: LEN_TOPIC, variant: "A" }),
      });
      const lenguaEntrega = await fetch(`${BASE}/api/alumno/simulacro`, {
        method: "POST",
        headers: headers(cookie),
        body: JSON.stringify({ action: "submit", examId: `${LEN_TOPIC}-SIM-A`, answers: {} }),
      });
      const tablero = await fetch(`${BASE}/api/padre/tablero`, { headers: headers(cookie) });
      const tableroBody = await tablero.json();
      const temaBody = await tema.json();
      const practicaBody = await practica.json();
      const simulacroBody = await simulacro.json();
      const integradorBody = await integrador.json();
      const entregaBody = await entrega.json();
      const lenguaTemaBody = await lenguaTema.json();
      const lenguaPracticaBody = await lenguaPractica.json();
      const lenguaSimulacroBody = await lenguaSimulacro.json();
      const lenguaEntregaBody = await lenguaEntrega.json();
      assert.equal(tema.status, 403);
      assert.equal(practica.status, 403);
      assert.equal(simulacro.status, 403);
      assert.ok(integrador.status === 400 || integrador.status === 403);
      assert.equal(entrega.status, 403);
      assert.equal(lenguaTema.status, 403);
      assert.equal(lenguaPractica.status, 403);
      assert.equal(lenguaSimulacro.status, 403);
      assert.equal(lenguaEntrega.status, 403);
      assert.equal(tablero.status, 200);
      assert.deepEqual(tableroBody.topics, []);
      assert.deepEqual(tableroBody.attempts, []);
      for (const body of [temaBody, practicaBody, simulacroBody, integradorBody, entregaBody, lenguaTemaBody, lenguaPracticaBody, lenguaSimulacroBody, lenguaEntregaBody]) {
        const text = JSON.stringify(body);
        assert.equal(text.includes("explanation"), false);
        assert.equal(text.includes("answer"), false);
        assert.equal(Boolean(body.exam?.items?.length), false);
      }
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
