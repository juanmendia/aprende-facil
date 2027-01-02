import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { spawn, type ChildProcess } from "node:child_process";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import QRCode from "qrcode";
import { createHmac } from "node:crypto";
import { closeLocalDb, sql } from "./db.ts";
import { randomId, sha256 } from "./crypto.ts";
import { getTopic } from "./catalog.ts";
import { mpQrDataUrl } from "./mp-qr.ts";
import { mpPaymentLink } from "./mp-payment-link.ts";

const require = createRequire(import.meta.url);

type PaymentProps = {
  status: string;
  initPoint?: string | null;
  qr?: string | null;
  onRetry: () => void;
};

function loadComponent() {
  const source = readFileSync("src/components/MpPaymentOptions.tsx", "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2019, esModuleInterop: true },
  }).outputText;
  const mod = { exports: {} as { MpPaymentOptions: (props: PaymentProps) => React.ReactNode } };
  const localRequire = (name: string) => {
    if (name === "@/lib/mp-payment-link") return { mpPaymentLink };
    if (name === "next/link") return { __esModule: true, default: (props: { href: string; children?: React.ReactNode }) => createElement("a", { href: props.href }, props.children) };
    return require(name);
  };
  new Function("require", "module", "exports", compiled)(localRequire, mod, mod.exports);
  return mod.exports.MpPaymentOptions;
}

function render(props: Omit<PaymentProps, "onRetry">) {
  const Component = loadComponent();
  return renderToStaticMarkup(createElement(Component, { ...props, onRetry: () => undefined }));
}

const sample = "https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=123-456&source=aprende+facil&x=%2F";

function svgOf(dataUrl: string) {
  const prefix = "data:image/svg+xml;base64,";
  assert.ok(dataUrl.startsWith(prefix));
  return Buffer.from(dataUrl.slice(prefix.length), "base64").toString("utf8");
}

test("el QR codifica exactamente el init_point y tiene margen blanco", async () => {
  const qr = await mpQrDataUrl(sample);
  assert.ok(qr);
  const svg = svgOf(qr);
  const code = QRCode.create(sample, { errorCorrectionLevel: "Q" });
  const encoded = code.segments.flatMap((segment) => Array.from(segment.data as unknown as ArrayLike<number>));
  assert.equal(Buffer.from(encoded).toString("utf8"), sample);

  // Reconstruir los módulos dibujados en el SVG.
  const size = code.modules.size + 8;
  assert.ok(svg.includes('viewBox="0 0 ' + size + " " + size + '"'));
  assert.ok(svg.includes('<path fill="#ffffff" d="M0 0h' + size + "v" + size + "H0z\"/>"));
  const dark = svg.match(/<path stroke="#000000" d="([^"]+)"/)?.[1] ?? "";
  assert.ok(dark);
  const pixels = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  let x = 0;
  let y = 0;
  for (const match of dark.matchAll(/([Mmh])(-?\d+(?:\.\d+)?)(?:[ ,](-?\d+(?:\.\d+)?))?/g)) {
    const [, command, first, second] = match;
    if (command === "M") {
      x = Number(first);
      y = Number(second);
    } else if (command === "m") {
      x += Number(first);
      y += Number(second);
    } else {
      const length = Number(first);
      for (let i = 0; i < length; i++) pixels[Math.floor(y)][x + i] = true;
      x += length;
    }
  }
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const inside = row >= 4 && col >= 4 && row < size - 4 && col < size - 4;
      assert.equal(pixels[row][col], inside && Boolean(code.modules.get(row - 4, col - 4)), "módulo " + row + "," + col);
    }
  }
  assert.notEqual(await mpQrDataUrl(sample + "otro"), qr);
  assert.equal(await mpQrDataUrl(""), null);
  assert.equal(mpPaymentLink("javascript:alert(1)"), "");
});

test("orden MP pendiente muestra botón y QR del mismo enlace; pagada no muestra ninguno", async () => {
  const qr = await mpQrDataUrl(sample);
  const pending = render({ status: "pending", initPoint: sample, qr });
  const anchor = pending.match(/<a\b[^>]*>Pagar con Mercado Pago<\/a>/)?.[0] ?? "";
  const href = anchor.match(/href="([^"]+)"/)?.[1]?.replaceAll("&amp;", "&");
  assert.equal(href, sample);
  assert.equal(anchor.includes("target="), false);
  assert.ok(pending.includes('src="' + qr + '"'));
  assert.ok(pending.includes("¿Estás en la compu? Escaneá con tu celular para pagar"));
  assert.ok(pending.includes("<details"));
  assert.equal(/<details[^>]*\sopen/.test(pending), false);
  assert.ok(pending.includes("Pagar desde otro dispositivo (QR)"));

  const paid = render({ status: "paid", initPoint: sample, qr });
  assert.equal(paid, "");

  const missing = render({ status: "pending", initPoint: null, qr: null });
  assert.match(missing, /role="alert"/);
  assert.ok(missing.includes("No pudimos obtener el enlace de pago de Mercado Pago"));
  assert.ok(missing.includes("Reintentar"));
  assert.equal(missing.includes("<img"), false);
  assert.equal(missing.includes(">Pagar con Mercado Pago</a>"), false);
});

async function waitForServer(base: string, child: ChildProcess) {
  for (let i = 0; i < 120; i++) {
    if (child.exitCode !== null) throw new Error("El servidor de prueba terminó antes de arrancar.");
    try {
      if ((await fetch(base + "/api/catalog")).ok) return;
    } catch {
      // sigue arrancando
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("El servidor de prueba no arrancó.");
}

test("la orden MP guarda y reutiliza su preferencia y permite reintentar si falta el enlace", async () => {
  type Preference = { external_reference: string; items: { unit_price: number }[] };
  const preferences = new Map<string, Preference>();
  let nextMode: "ok" | "missing" | "fail" = "ok";
  let lookups = 0;
  let paidPayment: Record<string, unknown> = {};

  const mock: Server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const send = (status: number, data: unknown) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(data));
    };
    if (req.method === "POST" && url.pathname === "/checkout/preferences") {
      let raw = "";
      req.on("data", (chunk) => (raw += chunk));
      req.on("end", () => {
        const mode = nextMode;
        nextMode = "ok";
        if (mode === "fail") return send(500, { message: "error simulado" });
        const id = "qr-" + Date.now() + "-" + (preferences.size + 1);
        preferences.set(id, JSON.parse(raw) as Preference);
        send(200, mode === "missing" ? { id } : { id, init_point: "https://mp.example.test/checkout?pref_id=" + id + "&a=1" });
      });
      return;
    }
    if (req.method === "GET" && url.pathname.startsWith("/checkout/preferences/")) {
      lookups++;
      const id = decodeURIComponent(url.pathname.split("/").pop() ?? "");
      const pref = preferences.get(id);
      if (!pref) return send(404, {});
      return send(200, { id, external_reference: pref.external_reference, init_point: "https://mp.example.test/checkout?pref_id=" + id + "&a=1" });
    }
    if (req.method === "GET" && url.pathname.startsWith("/v1/payments/9988")) {
      return send(200, paidPayment);
    }
    send(404, {});
  });
  await new Promise<void>((resolve) => mock.listen(0, "127.0.0.1", resolve));
  const mpBase = "http://127.0.0.1:" + (mock.address() as { port: number }).port;

  const returning = {
    account: randomId("acc"),
    student: randomId("stu"),
    device: randomId("dev"),
    token: randomId("tok"),
    email: randomId("returning") + "@example.test",
    expiry: new Date(Date.now() + 40 * 86400000).toISOString(),
  };
  await sql("insert into accounts (id, email, display_name, holder_code) values ($1,$2,'Familia',$3)", [
    returning.account, returning.email, randomId("AF"),
  ]);
  await sql("insert into students (id, account_id, name) values ($1,$2,'Sofi')", [returning.student, returning.account]);
  await sql("insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,'Familia','padre',$3)", [
    returning.device, returning.account, returning.device,
  ]);
  await sql(
    "insert into sessions (id, account_id, device_id, role, token_hash, expires_at) values ($1,$2,$3,'padre',$4,$5)",
    [randomId("ses"), returning.account, returning.device, sha256(returning.token), new Date(Date.now() + 86400000).toISOString()],
  );
  await sql("insert into subject_access (account_id, subject, canonical_year, valid_until) values ($1,'MAT',8,$2)", [
    returning.account, returning.expiry,
  ]);
  await sql(
    "insert into entitlements (id, account_id, topic_id, subject, canonical_year, valid_until, order_id, student_id) values ($1,$2,'MAT-08-anterior','MAT',8,$3,'anterior',$4)",
    [randomId("ent"), returning.account, returning.expiry, returning.student],
  );
  await closeLocalDb();
  const returningSignature = createHmac("sha256", "mp-qr-secret").update(returning.token).digest("base64url");
  const returningHeaders = {
    "content-type": "application/json",
    origin: "http://127.0.0.1:3488",
    cookie: "af_session=" + returning.token + "." + returningSignature + "; af_device=" + returning.device,
    "x-device-id": returning.device,
  };
  let paidAtStart = 0;
  let paidAtEnd = 0;
  const returningOrders: { id: string; amount: number; count: number }[] = [];

  const port = 3488;
  const base = "http://127.0.0.1:" + port;
  const server = spawn("npx", ["next", "dev", "--turbopack", "-p", String(port)], {
    env: {
      ...process.env,
      NODE_ENV: "development",
      DATABASE_URL: "",
      SESSION_SECRET: "mp-qr-secret",
      MP_ACCESS_TOKEN: "TEST-mock-token",
      MP_PUBLIC_CHECKOUT: "true",
      MP_WEBHOOK_SECRET: "",
        MP_API_BASE_URL: mpBase,
        PREVIAS_ACCESS_UNTIL: new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10),
        RESEND_API_KEY: "",
      TRANSFER_ALIAS: "alias.prueba",
      TRANSFER_HOLDER: "Titular",
    },
    stdio: "ignore",
    detached: true,
  });

  const headers = { "content-type": "application/json", origin: base };
  let counter = 0;
  type Created = { orderId: string; orderUrl: string; initPoint: string; preferenceId: string; amount: number };

  async function create(method: "mp" | "transfer" = "mp") {
    counter++;
    const response = await fetch(base + "/api/checkout/create", {
      method: "POST",
      headers,
      body: JSON.stringify({
        subject: "MAT",
        canonicalYear: 9,
        topicIds: ["MAT-09-U2-T2"],
        method,
        email: "qr-" + Date.now() + "-" + counter + "@example.test",
        student: { name: "Sofi", jurisdiction: "LPA", canonicalYear: 9 },
      }),
    });
    assert.equal(response.status, 200);
    return (await response.json()) as Created;
  }
  function token(order: Created) {
    return new URL(order.orderUrl, base).searchParams.get("vista") ?? "";
  }
  async function state(order: Created) {
    const response = await fetch(base + "/api/checkout/orden?orden=" + encodeURIComponent(order.orderId) + "&vista=" + encodeURIComponent(token(order)));
    assert.equal(response.status, 200);
    return response.json();
  }
  function retry(order: Created, viewToken = token(order)) {
    return fetch(base + "/api/checkout/preferencia", {
      method: "POST",
      headers,
      body: JSON.stringify({ orderId: order.orderId, viewToken }),
    });
  }

  let browser: Awaited<ReturnType<typeof import("playwright")["chromium"]["launch"]>> | undefined;
  try {
    await waitForServer(base, server);
    const order = await create();
    assert.equal(preferences.size, 1);
    assert.ok(order.orderUrl.startsWith("/checkout/orden?"));

    for (let i = 0; i < 2; i++) {
      const data = await state(order);
      assert.equal(data.status, "pending");
      assert.equal(data.mpInitPoint, order.initPoint);
      assert.equal(data.mpQr, await mpQrDataUrl(order.initPoint));
      assert.equal(data.amount, order.amount);
      assert.equal((await fetch(base + order.orderUrl)).status, 200);
    }
    assert.equal((await retry(order)).status, 200);
    assert.equal(preferences.size, 1);
    assert.equal(lookups, 0);
    assert.equal((await retry(order, "token-invalido")).status, 404);
    assert.equal((await fetch(base + "/api/checkout/orden?orden=" + order.orderId + "&vista=invalido")).status, 404);

    const { chromium } = await import("playwright");
    browser = await chromium.launch({
      executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
      args: ["--no-sandbox", "--disable-dev-shm-usage"],
    });
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    await page.route("https://mp.example.test/**", (route) => route.fulfill({ status: 200, body: "Mercado Pago simulado" }));
    await page.goto(base + order.orderUrl, { waitUntil: "networkidle" });
    const button = page.getByRole("link", { name: "Pagar con Mercado Pago", exact: true });
    await button.waitFor();
    assert.equal(await button.getAttribute("href"), order.initPoint);
    assert.equal(await button.getAttribute("target"), null);
    const desktopQr = page.getByTestId("mp-qr-desktop").locator("img");
    assert.equal(await desktopQr.isVisible(), true);
    assert.equal(await desktopQr.getAttribute("src"), await mpQrDataUrl(order.initPoint));

    await page.reload({ waitUntil: "networkidle" });
    await button.waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.getByTestId("mp-qr-mobile").locator("img").isVisible(), false);
    assert.equal(await button.isVisible(), true);
    await page.getByText("Pagar desde otro dispositivo (QR)").click();
    assert.equal(await page.getByTestId("mp-qr-mobile").locator("img").isVisible(), true);
    assert.equal(preferences.size, 1);

    nextMode = "missing";
    const missing = await create();
    assert.equal(missing.initPoint, "");
    let data = await state(missing);
    assert.equal(data.mpInitPoint, null);
    assert.equal(data.mpQr, null);
    assert.equal((await retry(missing)).status, 200);
    assert.ok((await state(missing)).mpInitPoint);
    assert.equal(preferences.size, 2);
    assert.equal(lookups, 1);

    nextMode = "fail";
    const failed = await create();
    data = await state(failed);
    assert.equal(data.mpInitPoint, null);
    await page.goto(base + failed.orderUrl, { waitUntil: "networkidle" });
    await page.getByTestId("mp-link-error").waitFor();
    const beforeRetry = preferences.size;
    const retries = await Promise.all([retry(failed), retry(failed)]);
    assert.ok(retries.some((response) => response.status === 200));
    assert.ok(retries.every((response) => [200, 409].includes(response.status)));
    assert.equal(preferences.size, beforeRetry + 1);
    data = await state(failed);
    assert.ok(data.mpInitPoint);
    assert.ok(data.mpQr);

    // El polling detecta el pago en la misma pantalla.
    await page.goto(base + order.orderUrl, { waitUntil: "networkidle" });
    await button.waitFor();
    await page.setViewportSize({ width: 1366, height: 900 });
    paidPayment = {
      id: 998877,
      status: "approved",
      status_detail: "accredited",
      external_reference: order.orderId,
      currency_id: "ARS",
      transaction_amount: order.amount,
    };
    paidAtStart = Date.now();
    const notification = await fetch(base + "/api/mp/webhook?type=payment&data.id=998877", {
      method: "POST",
      headers,
      body: JSON.stringify({ type: "payment", data: { id: "998877" } }),
    });
    assert.equal(notification.status, 200);
    assert.equal((await notification.json()).credited, true);
    paidAtEnd = Date.now();
    await page.getByRole("heading", { name: "Pago aprobado: te mandamos el código a tu correo" }).waitFor({ timeout: 15000 });
    assert.equal(await button.count(), 0);
    assert.equal(await page.getByTestId("mp-payment-options").count(), 0);
    data = await state(order);
    assert.equal(data.status, "paid");
    assert.equal(data.mpInitPoint, null);
    assert.equal(data.mpQr, null);
    const beforePaidRetry = preferences.size;
    assert.equal((await retry(order)).status, 409);
    assert.equal(preferences.size, beforePaidRetry);

    const transfer = await create("transfer");
    const transferData = await state(transfer);
    assert.equal(transferData.provider, "transfer");
    assert.equal(transferData.transfer.alias, "alias.prueba");
    assert.equal(transferData.mpInitPoint, null);
    assert.equal(transferData.mpQr, null);
    assert.equal((await retry(transfer)).status, 409);
    assert.equal(preferences.size, beforePaidRetry);

    const eighthGrade = ["MAT-08-U3-T2", "MAT-08-U1-T2", "MAT-08-U2-T1"];
    for (const withPrevious of [false, true]) {
      for (const count of [1, 2, 3]) {
        const topicIds = eighthGrade.slice(0, count);
        const authHeaders: Record<string, string> = withPrevious
          ? returningHeaders
          : { ...headers, "x-forwarded-for": "192.0.2." + count };
        const cart = {
          subject: "MAT",
          canonicalYear: 8,
          topicIds,
          method: "mp",
          email: withPrevious ? returning.email : "plano-" + Date.now() + "-" + count + "@example.test",
          studentId: withPrevious ? returning.student : undefined,
          student: { name: "Sofi", jurisdiction: "LPA", canonicalYear: 8 },
          price: 1,
          amount: 1,
        };
        const quoted = await (await fetch(base + "/api/pricing/cotizar", {
          method: "POST", headers: authHeaders, body: JSON.stringify(cart),
        })).json();
        assert.equal(quoted.quote.price, count * 5000);
        assert.equal(quoted.quote.validityDays, 14);
        if (withPrevious) assert.ok(quoted.ownedTopicIds.includes("MAT-08-anterior"));

        const createdResponse = await fetch(base + "/api/checkout/create", {
          method: "POST",
          headers: { ...authHeaders, "x-forwarded-for": "198.51.100." + (count + (withPrevious ? 10 : 0)) },
          body: JSON.stringify(cart),
        });
        const createdOrder = await createdResponse.json();
        assert.equal(createdResponse.status, 200, JSON.stringify(createdOrder));
        assert.equal(createdOrder.amount, count * 5000);
        const preference = preferences.get(createdOrder.preferenceId) as unknown as {
          statement_descriptor: string;
          items: { id: string; title: string; unit_price: number; quantity: number; currency_id: string }[];
        };
        assert.equal(preference.statement_descriptor, "APRENDEFACIL");
        assert.deepEqual(
          preference.items.map(({ id, title, unit_price, quantity, currency_id }) => ({ id, title, unit_price, quantity, currency_id })),
          topicIds.map((id) => ({
            id,
            title: "Aprende Fácil – " + getTopic(id)!.title,
            unit_price: 5000,
            quantity: 1,
            currency_id: "ARS",
          })),
        );
        if (withPrevious) returningOrders.push({ id: createdOrder.orderId, amount: createdOrder.amount, count });
      }
    }

    // Segunda compra del mismo alumno: los accesos anteriores conservan su fecha.
    for (const index of [0, 2]) {
      const purchase = returningOrders[index];
      const paymentId = 998800 + index;
      paidPayment = {
        id: paymentId,
        status: "approved",
        status_detail: "accredited",
        external_reference: purchase.id,
        currency_id: "ARS",
        transaction_amount: purchase.amount,
      };
      const response = await fetch(base + "/api/mp/webhook?type=payment&data.id=" + paymentId, {
        method: "POST",
        headers,
        body: JSON.stringify({ type: "payment", data: { id: String(paymentId) } }),
      });
      assert.equal(response.status, 200);
      const result = await response.json();
      assert.equal(result.credited, true, JSON.stringify({ result, purchase, paidPayment }));
    }
  } finally {
    await browser?.close();
    if (server.pid) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, 5000);
        server.once("exit", () => {
          clearTimeout(timer);
          resolve();
        });
        try {
          process.kill(-server.pid!, "SIGTERM");
        } catch {
          clearTimeout(timer);
          resolve();
        }
      });
    }
    mock.closeAllConnections();
    mock.close();
  }

  try {
    const day = 86400000;
    const rows = await sql<{ topic_id: string; valid_until: string; order_id: string }>(
      "select topic_id, valid_until, order_id from entitlements where account_id = $1",
      [returning.account],
    );
    assert.equal(rows.length, 4);
    const old = rows.find((row) => row.topic_id === "MAT-08-anterior")!;
    assert.equal(new Date(old.valid_until).toISOString(), returning.expiry);
    assert.equal(old.order_id, "anterior");
    for (const row of rows.filter((r) => r.topic_id !== "MAT-08-anterior")) {
      const paid = (await sql<{ paid_at: string }>("select paid_at from orders where id = $1", [row.order_id]))[0];
      const difference = new Date(row.valid_until).getTime() - new Date(paid.paid_at).getTime();
      assert.ok(Math.abs(difference - 14 * day) < 5000);
    }
    assert.equal(rows.find((r) => r.topic_id === "MAT-08-U3-T2")!.order_id, returningOrders[0].id);

    const firstRows = await sql<{ valid_until: string; paid_at: string }>(
      "select e.valid_until, o.paid_at from entitlements e join orders o on o.id = e.order_id where o.id not in (select unnest($1::text[])) and e.order_id is not null and o.paid_at >= to_timestamp($2 / 1000.0 - 10) and o.paid_at <= to_timestamp($3 / 1000.0 + 10)",
      [[...returningOrders.map((o) => o.id)], paidAtStart, paidAtEnd],
    );
    assert.ok(firstRows.length > 0);
    for (const row of firstRows) {
      assert.ok(Math.abs(new Date(row.valid_until).getTime() - new Date(row.paid_at).getTime() - 14 * day) < 5000);
    }
  } finally {
    await closeLocalDb();
  }
});
