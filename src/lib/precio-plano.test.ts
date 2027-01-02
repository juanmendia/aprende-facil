import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { quoteCart, UNIT_PRICE } from "./pricing.ts";
import { createMpPreference } from "./mercadopago.ts";

test("cada tema cuesta 5000, con o sin temas comprados anteriormente", () => {
  assert.equal(UNIT_PRICE, 5000);
  const topics = ["MAT-08-U3-T2", "MAT-08-U1-T2", "MAT-08-U2-T1"];
  for (const count of [1, 2, 3]) {
    const selected = topics.slice(0, count);
    for (const owned of [[], ["MAT-08-otro"], selected]) {
      const quote = quoteCart({
        subject: "MAT",
        canonicalYear: 8,
        topicIds: selected,
        ownedTopicIds: owned,
        subjectTopicCount: 3,
      });
      assert.equal(quote.price, count * 5000);
      assert.equal(quote.billableCount, count);
      assert.equal(quote.validityDays, 14);
    }
  }
  assert.equal(quoteCart({ subject: "MAT", canonicalYear: 8, topicIds: [], ownedTopicIds: [], subjectTopicCount: 3 }).price, 0);
});

test("no quedan textos de promociones anteriores en src", () => {
  const forbidden = new RegExp(
    ["\\b" + "com" + "bos?\\b", "2 temas.{0,12}9\\.?000", "4[×x]3", "Materia completa", "Prueba 4"].join("|"),
    "i",
  );
  const found: string[] = [];
  function walk(dir: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (/\.(ts|tsx|js|jsx|json|css)$/.test(file) && !file.endsWith(".test.ts")) {
        const lines = readFileSync(file, "utf8").split("\n");
        lines.forEach((line, i) => {
          if (forbidden.test(line)) found.push(file + ":" + (i + 1) + ": " + line.slice(0, 160));
        });
      }
    }
  }
  walk("src");
  assert.deepEqual(found, []);
});

test("Mercado Pago recibe el descriptor y un ítem por tema", async () => {
  const original = globalThis.fetch;
  const previous = { token: process.env.MP_ACCESS_TOKEN, base: process.env.MP_API_BASE_URL };
  let payload: Record<string, unknown> = {};
  try {
    process.env.MP_ACCESS_TOKEN = "TEST-mock-token";
    process.env.MP_API_BASE_URL = "http://mp.mock.test";
    globalThis.fetch = async (_input, init) => {
      payload = JSON.parse(String(init?.body));
      return new Response(JSON.stringify({ id: "pref-test", init_point: "https://mp.example.test/pay" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };
    await createMpPreference({
      orderId: "ord-test",
      viewToken: "vista",
      topicIds: ["t1", "t2", "t3"],
      topicTitles: ["Función lineal", "Fracciones", "Geometría"],
      amountArs: 15000,
      payerEmail: "familia@example.test",
      origin: "https://aprende-facil.com.ar",
    });
    assert.equal(payload.statement_descriptor, "APRENDEFACIL");
    const items = payload.items as Record<string, unknown>[];
    assert.deepEqual(
      items.map(({ id, title, unit_price, quantity, currency_id }) => ({ id, title, unit_price, quantity, currency_id })),
      [
        { id: "t1", title: "Aprende Fácil – Función lineal", unit_price: 5000, quantity: 1, currency_id: "ARS" },
        { id: "t2", title: "Aprende Fácil – Fracciones", unit_price: 5000, quantity: 1, currency_id: "ARS" },
        { id: "t3", title: "Aprende Fácil – Geometría", unit_price: 5000, quantity: 1, currency_id: "ARS" },
      ],
    );
  } finally {
    globalThis.fetch = original;
    if (previous.token === undefined) delete process.env.MP_ACCESS_TOKEN;
    else process.env.MP_ACCESS_TOKEN = previous.token;
    if (previous.base === undefined) delete process.env.MP_API_BASE_URL;
    else process.env.MP_API_BASE_URL = previous.base;
  }
});
