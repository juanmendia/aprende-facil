import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { spawn, type ChildProcess } from "node:child_process";
import { describe, it } from "node:test";
import { verifyMpSignature } from "./mercadopago.ts";
import { safeNext } from "./safe-next.ts";
import { isChunkLoadFailure } from "./prefetch-guard.ts";
import { closeLocalDb, sql } from "./db.ts";
import { randomId, sha256 } from "./crypto.ts";

async function stopServer(child: ChildProcess | undefined) {
  if (!child?.pid || child.exitCode !== null || child.signalCode !== null) return;
  await new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, 5000);
    child.once("exit", () => {
      clearTimeout(timer);
      resolve();
    });
    try {
      process.kill(-child.pid!, "SIGTERM");
    } catch {
      clearTimeout(timer);
      resolve();
    }
  });
}

const read = (file: string) => readFileSync(file, "utf8");

function signMp(dataId: string, requestId: string, ts: number, secret: string) {
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${ts};`;
  const v1 = createHmac("sha256", secret).update(manifest).digest("hex");
  return `ts=${ts},v1=${v1}`;
}

function signSession(token: string, secret: string) {
  return `${token}.${createHmac("sha256", secret).update(token).digest("base64url")}`;
}

function cookieHeader(response: Response) {
  return (response.headers.getSetCookie?.() ?? []).map((cookie) => cookie.split(";")[0]).join("; ");
}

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

describe("Mercado Pago: firma, safeNext, chunks y UI", () => {
  it("valida y rechaza firmas HMAC-SHA256 de x-signature", () => {
    const secret = "webhook-secret-test";
    const now = 1_700_000_000_000;
    const ts = Math.floor(now / 1000);
    const valid = signMp("123456789", "req-abc", ts, secret);

    assert.equal(verifyMpSignature({ signatureHeader: valid, requestId: "req-abc", dataId: "123456789", secret, nowMs: now }).ok, true);
    assert.equal(verifyMpSignature({ signatureHeader: valid, requestId: "req-abc", dataId: "999999999", secret, nowMs: now }).ok, false);
    assert.equal(verifyMpSignature({ signatureHeader: valid, requestId: "req-otro", dataId: "123456789", secret, nowMs: now }).ok, false);
    assert.equal(verifyMpSignature({ signatureHeader: valid, requestId: "req-abc", dataId: "123456789", secret: "otro-secreto", nowMs: now }).ok, false);
    assert.equal(verifyMpSignature({ signatureHeader: null, requestId: "req-abc", dataId: "123456789", secret, nowMs: now }).ok, false);
    assert.equal(verifyMpSignature({ signatureHeader: valid, requestId: "req-abc", dataId: "123456789", secret: "", nowMs: now }).ok, false);

    const oldTs = ts - 600;
    const expired = signMp("123456789", "req-abc", oldTs, secret);
    assert.equal(verifyMpSignature({ signatureHeader: expired, requestId: "req-abc", dataId: "123456789", secret, nowMs: now }).ok, false);
  });

  it("safeNext preserva /alumno/<id>#explicacion y bloquea open redirects", () => {
    assert.equal(safeNext("/alumno/MAT-09-U2-T2#explicacion"), "/alumno/MAT-09-U2-T2#explicacion");
    assert.equal(safeNext("/alumno/MAT-09-U2-T2"), "/alumno/MAT-09-U2-T2");
    assert.equal(safeNext("//evil.example/alumno/MAT-09-U2-T2"), "/padre");
    assert.equal(safeNext("https://evil.example/alumno/MAT-09-U2-T2"), "/padre");
    assert.equal(safeNext("/alumno/../dueno"), "/padre");
    assert.equal(safeNext("/alumno/MAT-09-U2-T2\\x"), "/padre");
    assert.equal(safeNext("/cualquier-ruta"), "/padre");
  });

  it("detecta ChunkLoadError sin confundirlo con otros errores", () => {
    const chunkErr = new Error("Loading chunk 123 failed.");
    chunkErr.name = "ChunkLoadError";
    assert.equal(isChunkLoadFailure(chunkErr), true);
    assert.equal(isChunkLoadFailure(new Error("Failed to load chunk /_next/static/chunks/x.js")), true);
    assert.equal(isChunkLoadFailure(new Error("Error común")), false);
    assert.equal(read("src/components/PrefetchGuard.tsx").includes("CHUNK_RELOAD_KEY"), true);
  });

  it("el mail de código incluye link directo al tema con NEXT_PUBLIC_APP_URL o fallback", () => {
    const source = read("src/lib/access-code.ts");
    assert.match(source, /topicStudyEmailUrl/);
    assert.equal(source.includes("/ingresar?next="), true);
    assert.match(source, /#explicacion/);
    assert.equal(source.includes("https://aprende-facil.com.ar"), true);
  });

  it("estado vacío sin compras y UX de «Estudiar el tema» + «Explicación del tema» primero", () => {
    for (const file of ["src/app/padre/page.tsx", "src/app/alumno/page.tsx"]) {
      const source = read(file);
      assert.match(source, /Todavía no tenés temas. Elegí qué estudiar/, file);
      assert.match(source, /Sumar temas/, file);
      assert.match(source, /Estudiar el tema/, file);
      assert.match(source, /#explicacion/, file);
    }
    const padre = read("src/app/padre/page.tsx");
    assert.match(padre, /Para repasar juntos/);
    assert.equal(padre.includes("paid && topics.some((t) => !t.expired)"), true);

    const study = read("src/app/alumno/[id]/topic-study.tsx");
    const explIdx = study.indexOf("Explicación del tema");
    const pracIdx = study.indexOf("Practicá");
    assert.ok(explIdx > 0 && pracIdx > explIdx, "La explicación debe aparecer antes de Practicá");
    assert.match(study, /id="explicacion"/);
    assert.match(study, /id="practica"/);

    // Steering 1 y 2
    assert.match(read("src/app/checkout/orden/page.tsx"), /showAmount={false}/);
    const panel = read("src/app/home-client.tsx").slice(read("src/app/home-client.tsx").indexOf('data-testid="panel-precio"'));
    assert.equal(panel.includes("truncate"), false);

    // Panel dueño MP
    const dueno = read("src/app/dueno/page.tsx");
    assert.equal(dueno.includes("Pagada con Mercado Pago (automático)"), true);
  });
});

describe("Mercado Pago: integración con API mockeada", () => {
  it("sin MP_ACCESS_TOKEN oculta MP y rechaza crear orden MP con 503", async () => {
    const port = 3476;
    const base = `http://127.0.0.1:${port}`;
    const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(port)], {
      env: {
        ...process.env,
        NODE_ENV: "development",
        SESSION_SECRET: "mp-off-secret",
        MP_ACCESS_TOKEN: "",
        MP_WEBHOOK_SECRET: "",
        TRANSFER_ALIAS: "alias.prueba",
        TRANSFER_HOLDER: "Titular",
      },
      stdio: "ignore",
      detached: true,
    });
    try {
      await waitForServer(base);
      const quoteRes = await fetch(`${base}/api/pricing/cotizar`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: base },
        body: JSON.stringify({ subject: "MAT", canonicalYear: 9, topicIds: ["MAT-09-U2-T2"] }),
      });
      const quoteData = await quoteRes.json();
      assert.equal(quoteRes.status, 200);
      assert.equal(quoteData.mpReady, false);
      assert.equal(quoteData.transferReady, true);

      const mpRes = await fetch(`${base}/api/checkout/create`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: base },
        body: JSON.stringify({
          subject: "MAT",
          canonicalYear: 9,
          topicIds: ["MAT-09-U2-T2"],
          method: "mp",
          email: `mp-off-${Date.now()}@example.test`,
        }),
      });
      assert.equal(mpRes.status, 503);
    } finally {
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

  it("flujo completo MP: preferencia, webhook firma/monto/pendiente/rechazado/aprobado/duplicado y 2 toques a explicación", async () => {
    const webhookSecret = "mp-webhook-secret-local";
    const sessionSecret = "mp-on-secret";
    const run = Date.now();
    const ownerEmail = `owner-mp-${run}@example.test`;
    const buyerEmail = `mama-mp-${run}@example.test`;
    const pendingEmail = `pend-mp-${run}@example.test`;
    const rejectedEmail = `rech-mp-${run}@example.test`;
    const topicId = "MAT-09-U2-T2";

    const preferencesReceived: Record<string, unknown>[] = [];
    const mockPayments = new Map<string, Record<string, unknown>>();

    const mockMp: Server = createServer((req, res) => {
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      if (req.method === "POST" && url.pathname === "/checkout/preferences") {
        let raw = "";
        req.on("data", (chunk) => (raw += chunk));
        req.on("end", () => {
          const payload = JSON.parse(raw) as Record<string, unknown>;
          preferencesReceived.push(payload);
          const prefId = `pref-${preferencesReceived.length}`;
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify({ id: prefId, init_point: `https://mp.example.test/checkout/${prefId}` }));
        });
        return;
      }
      if (req.method === "GET" && url.pathname.startsWith("/v1/payments/")) {
        const id = url.pathname.split("/").pop() ?? "";
        const found = mockPayments.get(id);
        if (!found) {
          res.writeHead(404, { "content-type": "application/json" });
          res.end(JSON.stringify({ message: "not found" }));
          return;
        }
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify(found));
        return;
      }
      res.writeHead(404);
      res.end();
    });

    await new Promise<void>((resolve) => mockMp.listen(0, "127.0.0.1", () => resolve()));
    const mpPort = (mockMp.address() as { port: number }).port;
    const mpBase = `http://127.0.0.1:${mpPort}`;

    const ownerAccount = randomId("acc");
    const ownerDevice = randomId("dev");
    const ownerToken = randomId("tok");
    await sql("insert into accounts (id, email, display_name, holder_code, is_owner) values ($1,$2,$3,$4,true)", [
      ownerAccount,
      ownerEmail,
      "Dueño",
      `AF-M${String(run).slice(-5)}`,
    ]);
    await sql("insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,$3,$4,$5)", [
      ownerDevice,
      ownerAccount,
      "Dueño",
      "padre",
      "owner-mp-device",
    ]);
    await sql(
      "insert into sessions (id, account_id, device_id, role, token_hash, expires_at) values ($1,$2,$3,$4,$5,$6)",
      [randomId("ses"), ownerAccount, ownerDevice, "padre", sha256(ownerToken), new Date(Date.now() + 86400000).toISOString()],
    );
    await closeLocalDb();

    const port = 3477;
    const base = `http://127.0.0.1:${port}`;
    const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(port)], {
      env: {
        ...process.env,
        NODE_ENV: "development",
        SESSION_SECRET: sessionSecret,
        OWNER_EMAIL: ownerEmail,
        OWNER_INITIAL_PASSWORD: "clave-dueno-mp",
        MP_ACCESS_TOKEN: "TEST-mock-token",
        MP_PUBLIC_CHECKOUT: "true",
        MP_WEBHOOK_SECRET: webhookSecret,
        MP_API_BASE_URL: mpBase,
        TRANSFER_ALIAS: "alias.prueba",
        TRANSFER_HOLDER: "Titular",
      },
      stdio: "ignore",
      detached: true,
    });
    let unsignedServer: ChildProcess | undefined;
    const ownerCookie = `af_session=${signSession(ownerToken, sessionSecret)}; af_device=owner-mp-device`;

    async function sendWebhook(paymentId: string, overrideSig?: string) {
      const ts = Math.floor(Date.now() / 1000);
      const reqId = `req-${paymentId}-${ts}`;
      const sig = overrideSig ?? signMp(paymentId, reqId, ts, webhookSecret);
      return fetch(`${base}/api/mp/webhook?data.id=${paymentId}&type=payment`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-signature": sig,
          "x-request-id": reqId,
        },
        body: JSON.stringify({ type: "payment", data: { id: paymentId } }),
      });
    }

    try {
      await waitForServer(base);

      // 1. Crear orden MP
      const created = await fetch(`${base}/api/checkout/create`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: base },
        body: JSON.stringify({
          subject: "MAT",
          canonicalYear: 9,
          topicIds: [topicId],
          method: "mp",
          email: buyerEmail,
          student: { name: "Sofi", jurisdiction: "LPA", canonicalYear: 9 },
        }),
      });
      const order = await created.json();
      assert.equal(created.status, 200);
      assert.equal(order.method, "mp");
      assert.equal(order.initPoint.startsWith("https://mp.example.test/checkout/pref-"), true);

      const pref = preferencesReceived[0] as {
        external_reference: string;
        notification_url: string;
        auto_return: string;
        payer: { email: string };
        items: { title: string; currency_id: string; unit_price: number }[];
      };
      assert.equal(pref.external_reference, order.orderId);
      assert.equal(pref.notification_url.endsWith("/api/mp/webhook"), true);
      assert.equal(pref.auto_return, "approved");
      assert.equal(pref.payer.email, buyerEmail);
      assert.equal(pref.items[0].currency_id, "ARS");
      assert.equal(pref.items[0].unit_price, order.amount);
      assert.match(pref.items[0].title, /Función lineal/i);

      // 2. Redirect sin webhook NO acredita
      const viewToken = new URL(`${base}${order.orderUrl}`).searchParams.get("vista") ?? "";
      const beforeHook = await (await fetch(`${base}/api/checkout/orden?orden=${order.orderId}&vista=${viewToken}`)).json();
      assert.equal(beforeHook.status, "pending");
      assert.equal(beforeHook.provider, "mp");

      // 3. Firma inválida -> 401
      const badSig = await sendWebhook("pay-bad", "ts=1700000000,v1=deadbeef");
      assert.equal(badSig.status, 401);

      // 4. Aprobado con monto distinto -> NO acredita
      mockPayments.set("pay-wrong-amt", {
        id: "pay-wrong-amt",
        status: "approved",
        status_detail: "accredited",
        external_reference: order.orderId,
        currency_id: "ARS",
        transaction_amount: order.amount - 1,
      });
      const mismatchRes = await sendWebhook("pay-wrong-amt");
      assert.equal(mismatchRes.status, 200);
      assert.equal((await mismatchRes.json()).credited, false);
      const afterMismatch = await (await fetch(`${base}/api/checkout/orden?orden=${order.orderId}&vista=${viewToken}`)).json();
      assert.equal(afterMismatch.status, "pending");

      // 5. Aprobado con monto exacto y ARS -> acredita
      mockPayments.set("pay-ok-1", {
        id: "pay-ok-1",
        status: "approved",
        status_detail: "accredited",
        external_reference: order.orderId,
        currency_id: "ARS",
        transaction_amount: order.amount,
      });
      const okRes = await sendWebhook("pay-ok-1");
      assert.equal(okRes.status, 200);
      assert.equal((await okRes.json()).credited, true);

      const afterOk = await (await fetch(`${base}/api/checkout/orden?orden=${order.orderId}&vista=${viewToken}`)).json();
      assert.equal(afterOk.status, "paid");
      assert.equal(afterOk.mpPaymentId, "pay-ok-1");

      // Verificar en /dueno (access-codes)
      const ownerData = await (
        await fetch(`${base}/api/padre/access-codes`, {
          headers: { cookie: ownerCookie, "x-device-id": "owner-mp-device" },
        })
      ).json();
      const mpEntry = ownerData.mpOrders.find((o: { id: string }) => o.id === order.orderId);
      assert.ok(mpEntry);
      assert.equal(mpEntry.status, "paid");
      assert.equal(mpEntry.mpPaymentId, "pay-ok-1");
      assert.equal(ownerData.pending.some((o: { id: string }) => o.id === order.orderId), false);

      const codeRow = ownerData.codes.find((c: { email: string }) => c.email === buyerEmail);
      assert.ok(codeRow?.code);
      assert.equal(codeRow.text.includes("/ingresar?next=%2Falumno%2FMAT-09-U2-T2%23explicacion"), true);

      // 6. Notificación duplicada -> idempotente (no cambia código ni duplica)
      const dupRes = await sendWebhook("pay-ok-1");
      assert.equal(dupRes.status, 200);
      const dupJson = await dupRes.json();
      assert.equal(dupJson.alreadyPaid, true);
      assert.equal(dupJson.credited, false);
      const ownerData2 = await (
        await fetch(`${base}/api/padre/access-codes`, {
          headers: { cookie: ownerCookie, "x-device-id": "owner-mp-device" },
        })
      ).json();
      assert.equal(ownerData2.codes.find((c: { email: string }) => c.email === buyerEmail)?.code, codeRow.code);

      // 7. Mamá entra por primera vez con correo + código y llega a la explicación del tema
      const loginRes = await fetch(`${base}/api/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: base, "x-device-id": "mama-phone-1" },
        body: JSON.stringify({ email: buyerEmail, password: codeRow.code, deviceId: "mama-phone-1" }),
      });
      assert.equal(loginRes.status, 200);
      const mamaCookie = cookieHeader(loginRes);
      const temaApi = await fetch(`${base}/api/alumno/tema/${topicId}`, {
        headers: { cookie: mamaCookie, "x-device-id": "mama-phone-1", origin: base },
      });
      assert.equal(temaApi.status, 200);
      const temaJson = await temaApi.json();
      assert.ok(temaJson.content.summary60s.length > 10);

      // 8. Pago pendiente -> no acredita
      const pendCreated = await (
        await fetch(`${base}/api/checkout/create`, {
          method: "POST",
          headers: { "content-type": "application/json", origin: base },
          body: JSON.stringify({ subject: "MAT", canonicalYear: 9, topicIds: [topicId], method: "mp", email: pendingEmail }),
        })
      ).json();
      mockPayments.set("pay-pend-1", {
        id: "pay-pend-1",
        status: "pending",
        status_detail: "pending_waiting_payment",
        external_reference: pendCreated.orderId,
        currency_id: "ARS",
        transaction_amount: pendCreated.amount,
      });
      const pendHook = await sendWebhook("pay-pend-1");
      assert.equal(pendHook.status, 200);
      assert.equal((await pendHook.json()).credited, false);
      const pendVista = new URL(`${base}${pendCreated.orderUrl}`).searchParams.get("vista") ?? "";
      const pendOrder = await (await fetch(`${base}/api/checkout/orden?orden=${pendCreated.orderId}&vista=${pendVista}`)).json();
      assert.equal(pendOrder.status, "pending");
      assert.equal(pendOrder.mpStatus, "pending");

      // 9. Pago rechazado -> estado rejected, no acredita
      const rejCreated = await (
        await fetch(`${base}/api/checkout/create`, {
          method: "POST",
          headers: { "content-type": "application/json", origin: base },
          body: JSON.stringify({ subject: "MAT", canonicalYear: 9, topicIds: [topicId], method: "mp", email: rejectedEmail }),
        })
      ).json();
      mockPayments.set("pay-rej-1", {
        id: "pay-rej-1",
        status: "rejected",
        status_detail: "cc_rejected_other_reason",
        external_reference: rejCreated.orderId,
        currency_id: "ARS",
        transaction_amount: rejCreated.amount,
      });
      const rejHook = await sendWebhook("pay-rej-1");
      assert.equal(rejHook.status, 200);
      assert.equal((await rejHook.json()).credited, false);
      const rejVista = new URL(`${base}${rejCreated.orderUrl}`).searchParams.get("vista") ?? "";
      const rejOrder = await (await fetch(`${base}/api/checkout/orden?orden=${rejCreated.orderId}&vista=${rejVista}`)).json();
      assert.equal(rejOrder.status, "rejected");
      assert.equal(rejOrder.mpStatus, "rejected");

      // 10. Con secreto configurado, IPN sin firma o con firma inválida -> 401
      const unsignedIpn = await fetch(base + "/api/mp/webhook?topic=payment&id=pay-ok-1", { method: "POST" });
      assert.equal(unsignedIpn.status, 401);
      const invalidIpn = await fetch(base + "/api/mp/webhook?topic=payment&id=pay-ok-1", {
        method: "POST",
        headers: { "x-signature": "ts=1700000000,v1=deadbeef", "x-request-id": "req-invalid" },
      });
      assert.equal(invalidIpn.status, 401);

      const newOrder = async (suffix: string) => {
        const response = await fetch(base + "/api/checkout/create", {
          method: "POST",
          headers: { "content-type": "application/json", origin: base },
          body: JSON.stringify({ subject: "MAT", canonicalYear: 9, topicIds: [topicId], method: "mp", email: "ipn-" + suffix + "-" + run + "@example.test" }),
        });
        assert.equal(response.status, 200);
        const data = await response.json();
        const vista = new URL(base + data.orderUrl).searchParams.get("vista") ?? "";
        return { id: data.orderId as string, amount: data.amount as number, vista };
      };
      const ipnOrder = await newOrder("a");
      const webOrder = await newOrder("b");

      // Reiniciar sin secreto, con la misma base local y la misma API mockeada.
      await stopServer(server);
      const ipnBase = "http://127.0.0.1:" + port;
      unsignedServer = spawn("npx", ["next", "dev", "--turbopack", "-p", String(port)], {
        env: {
          ...process.env,
          NODE_ENV: "development",
          SESSION_SECRET: sessionSecret,
          MP_ACCESS_TOKEN: "TEST-mock-token",
          MP_PUBLIC_CHECKOUT: "true",
          MP_WEBHOOK_SECRET: "",
          MP_API_BASE_URL: mpBase,
          TRANSFER_ALIAS: "alias.prueba",
          TRANSFER_HOLDER: "Titular",
        },
        stdio: "ignore",
        detached: true,
      });
      await waitForServer(ipnBase);

      const notify = async (query: string, payload?: unknown) => {
        const response = await fetch(ipnBase + "/api/mp/webhook" + query, {
          method: "POST",
          ...(payload === undefined ? {} : { headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }),
        });
        assert.equal(response.status, 200);
        return response.json();
      };
      const state = async (o: { id: string; vista: string }) =>
        (await fetch(ipnBase + "/api/checkout/orden?orden=" + o.id + "&vista=" + o.vista)).json();

      const setPayment = (id: string, o: { id: string; amount: number }, overrides: Record<string, unknown> = {}) => {
        mockPayments.set(id, {
          id,
          status: "approved",
          status_detail: "accredited",
          external_reference: o.id,
          currency_id: "ARS",
          transaction_amount: o.amount,
          ...overrides,
        });
      };

      assert.deepEqual(await notify("?topic=payment&id=123", { id: "123", status: "approved", external_reference: ipnOrder.id }), { ok: true, ignored: true });
      assert.deepEqual(await notify("?topic=payment&id=..", undefined), { ok: true, ignored: true });
      assert.equal((await state(ipnOrder)).status, "pending");

      setPayment("ipn-1", ipnOrder, { status: "pending" });
      assert.equal((await notify("?topic=payment&id=ipn-1", { topic: "payment", resource: "ipn-1", status: "approved" })).credited, false);

      setPayment("ipn-1", ipnOrder, { transaction_amount: ipnOrder.amount - 1 });
      assert.equal((await notify("?topic=payment&id=ipn-1")).reason, "mismatch");
      setPayment("ipn-1", ipnOrder, { currency_id: "USD" });
      assert.equal((await notify("?topic=payment&id=ipn-1")).reason, "mismatch");
      setPayment("ipn-1", ipnOrder, { external_reference: "ord_inexistente" });
      assert.deepEqual(await notify("?topic=payment&id=ipn-1", { external_reference: ipnOrder.id }), { ok: true, ignored: true });
      setPayment("ipn-1", ipnOrder, { external_reference: "" });
      assert.deepEqual(await notify("?topic=payment&id=ipn-1"), { ok: true, ignored: true });
      setPayment("ipn-1", ipnOrder, { status: "pending" });
      assert.equal((await state(ipnOrder)).status, "pending");

      setPayment("ipn-1", ipnOrder);
      assert.deepEqual(await notify("?topic=merchant_order&id=ipn-1"), { ok: true, ignored: true });
      assert.deepEqual(await notify("", { topic: "merchant_order", resource: "ipn-1" }), { ok: true, ignored: true });
      assert.equal((await state(ipnOrder)).status, "pending");

      assert.equal((await notify("?topic=payment&id=ipn-1")).credited, true);
      assert.equal((await state(ipnOrder)).status, "paid");
      const repeated = await notify("", { topic: "payment", resource: "ipn-1" });
      assert.equal(repeated.credited, false);
      assert.equal(repeated.alreadyPaid, true);

      setPayment("ipn-2", webOrder);
      assert.equal((await notify("?type=payment&data.id=ipn-2", { type: "payment", data: { id: "ipn-2" } })).credited, true);
      assert.equal((await state(webOrder)).status, "paid");
      assert.equal((await notify("", { type: "payment", data: { id: "ipn-2" } })).alreadyPaid, true);

      const ownerIpn = await (
        await fetch(ipnBase + "/api/padre/access-codes", {
          headers: { cookie: ownerCookie, "x-device-id": "owner-mp-device" },
        })
      ).json();
      const ipnCodes = ownerIpn.codes.filter((c: { email: string }) => c.email === "ipn-a-" + run + "@example.test");
      assert.equal(ipnCodes.length, 1);
      assert.ok(ipnCodes[0].code);
    } finally {
      mockMp.close();
      await stopServer(unsignedServer);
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
