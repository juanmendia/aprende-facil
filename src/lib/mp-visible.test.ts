import { test } from "node:test";
import assert from "node:assert/strict";
import { mpVisible } from "./mercadopago";

function req(cookie?: string) {
  return new Request("https://aprende-facil.com.ar/api/pricing/cotizar", { headers: cookie ? { cookie } : {} });
}

test("MP oculto al público sin MP_PUBLIC_CHECKOUT aunque haya token", () => {
  process.env.MP_ACCESS_TOKEN = "APP_USR-test";
  delete process.env.MP_PUBLIC_CHECKOUT;
  assert.equal(mpVisible(req()), false);
  assert.equal(mpVisible(req("otra=1")), false);
});

test("MP visible con la cookie de prueba", () => {
  process.env.MP_ACCESS_TOKEN = "APP_USR-test";
  delete process.env.MP_PUBLIC_CHECKOUT;
  assert.equal(mpVisible(req("a=b; af_mp_prueba=1")), true);
});

test("MP visible al público con MP_PUBLIC_CHECKOUT=true", () => {
  process.env.MP_ACCESS_TOKEN = "APP_USR-test";
  process.env.MP_PUBLIC_CHECKOUT = "true";
  assert.equal(mpVisible(req()), true);
  delete process.env.MP_PUBLIC_CHECKOUT;
});

test("sin token nunca se muestra", () => {
  delete process.env.MP_ACCESS_TOKEN;
  process.env.MP_PUBLIC_CHECKOUT = "true";
  assert.equal(mpVisible(req("af_mp_prueba=1")), false);
  delete process.env.MP_PUBLIC_CHECKOUT;
});
