import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { isPrefetchLoadFailure } from "./prefetch-guard.ts";

const read = (file: string) => readFileSync(file, "utf8");

describe("ALTO: Ingresar sin selectores", () => {
  it("/ingresar no tiene <select>, SchoolSelect ni labels de provincia, año o colegio", () => {
    const source = read("src/app/ingresar/page.tsx");
    assert.equal(/<select\b/i.test(source), false);
    assert.equal(source.includes("SchoolSelect"), false);
    assert.equal(/Provincia|Colegio|Escuela|>\s*Año|Orientaci[oó]n/.test(source), false);
    assert.match(source, /<h1[^>]*>Ingresar<\/h1>/);
    assert.match(source, /Correo/);
    assert.match(source, /Código de acceso o contraseña/);
    assert.match(source, /"Entrar"/);
  });

  it("el encabezado compartido tampoco agrega selectores", () => {
    assert.equal(/<select\b/i.test(read("src/components/Shell.tsx")), false);
  });
});

describe("Checkout: temas y monto antes del botón final", () => {
  const source = read("src/app/checkout/page.tsx");

  it("el resumen con temas y total está antes del botón Avanzar", () => {
    const summary = source.indexOf('data-testid="resumen-compra"');
    const button = source.lastIndexOf("Avanzar");
    assert.ok(summary > 0, "falta el resumen");
    assert.ok(button > summary, "el resumen tiene que estar antes de Avanzar");
    assert.match(source, /Temas elegidos/);
    assert.match(source, /Total a transferir/);
    assert.match(source, /topicTitles\.map/);
    assert.match(source, /formatArs\(quote\.price\)/);
  });

  it("el resumen no depende de la sesión", () => {
    const summary = source.slice(source.indexOf('data-testid="resumen-compra"'), source.lastIndexOf("Avanzar"));
    assert.equal(/authenticated|students\.length/.test(summary), false);
  });

  it("sin temas elegidos muestra aviso con link al temario y deshabilita el botón", () => {
    assert.match(source, /Todavía no elegiste ningún tema/);
    assert.match(source, /href="\/#catalogo"/);
    assert.match(source, /disabled=\{!canPay\}/);
    assert.match(source, /const canPay = hasTopics && Boolean\(quote\) && transferReady/);
  });

  it("no muestra códigos internos como nombre de tema", () => {
    assert.match(source, /INTERNAL_CODE\.test/);
  });

  it("la pantalla de la orden repite los temas y el monto", () => {
    const order = read("src/app/checkout/orden/page.tsx");
    assert.match(order, /data-testid="orden-resumen"/);
    assert.match(order, /order\.topics/);
    assert.match(order, /Total a transferir/);
    assert.match(order, /formatArs\(order\.amount\)/);
  });
});

describe("Medios y bajos de la auditoría visual", () => {
  it("M1: tras liberar dispositivos se limpia la lista, se avisa y se oculta el botón", () => {
    const source = read("src/app/dueno/page.tsx");
    assert.match(source, /Esta familia no tiene dispositivos activos\./);
    assert.match(source, /setFamilyReleased\(true\)/);
    assert.match(source, /devices: \[\]/);
    assert.match(source, /!familyReleased && !confirmReset/);
  });

  it("M3: tema bloqueado con título real y sin marca de agua vacía", () => {
    const client = read("src/app/alumno/[id]/topic-study.tsx");
    const server = read("src/app/alumno/[id]/page.tsx");
    assert.match(server, /getTopic\(id\)\?\.title/);
    assert.match(client, /title \|\| catalogTitle/);
    assert.equal(client.includes('{title || "Tema"}'), false);
    assert.match(client, /\{!error && watermark && \(\s*<p[^>]*>Material de uso personal/);
  });

  it("M4: los botones de modo miden al menos 44 px", () => {
    const client = read("src/app/alumno/[id]/topic-study.tsx");
    assert.match(client, /inline-flex min-h-11 items-center rounded-full px-3 py-2 text-sm/);
  });

  it("M5: «Suele darse en algunos colegios» aparece una sola vez por tarjeta", () => {
    const home = read("src/app/home-client.tsx");
    assert.equal(home.includes("topic.highlighted ?"), false);
    assert.equal((home.match(/\{topic\.schoolNote\}/g) ?? []).length, 1);
  });

  it("B1: selects con appearance none y borde consistente", () => {
    const css = read("src/app/globals.css");
    assert.match(css, /select \{[^}]*-webkit-appearance: none/);
    assert.match(css, /select \{[^}]*[^-]appearance: none/);
  });

  it("B2: link del pie de /dueno renombrado", () => {
    const source = read("src/app/dueno/page.tsx");
    assert.match(source, /Ir a órdenes y panel completo/);
    assert.equal(source.includes("Ir al panel del dueño"), false);
  });

  it("B3: panel de precio compacto con precio, cantidad y Avanzar", () => {
    const home = read("src/app/home-client.tsx");
    const panel = home.slice(home.indexOf('data-testid="panel-precio"'));
    assert.match(panel, /formatArs\(quote\.price\)/);
    assert.match(panel, /quote\.billableCount/);
    assert.match(panel, /Avanzar/);
    assert.equal(panel.includes("tutorHours"), false);
  });

  it("B4: áreas táctiles de 44 px en links, checkboxes e inputs de contraseña", () => {
    assert.match(read("src/app/ingresar/page.tsx"), /min-h-11 items-center underline">¿Olvidaste/);
    assert.match(read("src/app/ingresar/page.tsx"), /min-h-11 items-center underline-offset-2[^>]*>Acceso interno/);
    assert.match(read("src/app/home-client.tsx"), /min-h-11 items-center text-lg font-semibold text-ink">Ingresá con tu correo/);
    assert.match(read("src/app/pruebas/page.tsx"), /<label className="flex min-h-11 cursor-pointer/);
    assert.match(read("src/app/padre/page.tsx"), /<label className="flex min-h-11 items-center cursor-pointer/);
    const padre = read("src/app/padre/page.tsx");
    const passwords = padre.match(/<input className="[^"]*" type="password"/g) ?? [];
    assert.equal(passwords.length, 4);
    for (const input of passwords) assert.match(input, /min-h-11/);
  });

  it("B5: se ignoran solo los rechazos de red de prefetch", () => {
    assert.equal(isPrefetchLoadFailure(new TypeError("Load failed")), true);
    assert.equal(isPrefetchLoadFailure(new TypeError("Failed to fetch")), true);
    assert.equal(isPrefetchLoadFailure(new TypeError("otra cosa")), false);
    assert.equal(isPrefetchLoadFailure(new Error("Load failed")), false);
    assert.equal(isPrefetchLoadFailure(undefined), false);
    assert.match(read("src/app/layout.tsx"), /<PrefetchGuard \/>/);
  });
});
