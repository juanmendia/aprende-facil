import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { approvedAvailability } from "./availability.ts";
import { catalog, subjectsFor, yearLabel, yearsFor } from "./catalog.ts";
import { isTopicPurchasable } from "./topic-review.ts";

describe("public availability", () => {
  it("lists only approved topic titles, without explanations or hints", () => {
    const rows = approvedAvailability();
    assert.equal(rows.length, 10);
    assert.equal(rows.every((row) => isTopicPurchasable(catalog.topics.find((topic) => topic.title === row.title && topic.subject === row.subject)?.id ?? "")), true);
    for (const row of rows) {
      assert.deepEqual(Object.keys(row).sort(), ["canonicalYear", "subject", "subjectName", "title"]);
      assert.equal("explanation" in row, false);
      assert.equal("hints" in row, false);
    }
  });

  it("labels secondary years from 1.º to 6.º without primary school wording", () => {
    assert.equal(yearLabel(7), "1.º año");
    assert.deepEqual(yearsFor("LPA").map((year) => year.label), ["1.º año", "2.º año", "3.º año", "4.º año", "5.º año", "6.º año"]);
    const publicFiles = [
      "src/app/page.tsx",
      "src/app/home-client.tsx",
      "src/app/ingresar/page.tsx",
      "src/app/crear-cuenta/page.tsx",
      "src/app/checkout/page.tsx",
      "src/app/pruebas/page.tsx",
      "src/components/SchoolSelect.tsx",
    ];
    for (const file of publicFiles) {
      const source = readFileSync(file, "utf8");
      assert.equal(/primaria|7\.º grado|Piloto|Cargando temas disponibles/.test(source), false, file);
    }
  });

  it("lists every subject of the year and marks the ones still coming soon", () => {
    const subjects = subjectsFor(7, "comun");
    assert.ok(subjects.length > 3);
    assert.ok(subjects.some((subject) => subject.name === "Matemática"));
    assert.ok(subjects.some((subject) => subject.saleLabel === "Próximamente"));
    assert.ok(subjects.some((subject) => subject.saleLabel === "Disponible"));
  });

  it("keeps the school help under the selector and renders availability on the server", () => {
    const help = "Opcional. Si otros chicos de tu colegio ya subieron pruebas, vas a poder verlas para practicar.";
    assert.match(readFileSync("src/components/SchoolSelect.tsx", "utf8"), new RegExp(help.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    for (const file of ["src/app/home-client.tsx", "src/app/crear-cuenta/page.tsx", "src/app/checkout/page.tsx", "src/app/pruebas/page.tsx"]) {
      assert.match(readFileSync(file, "utf8"), /SchoolSelect/);
    }
    assert.equal(readFileSync("src/app/ingresar/page.tsx", "utf8").includes("SchoolSelect"), false);
    const page = readFileSync("src/app/page.tsx", "utf8");
    assert.match(page, /approvedAvailability/);
    assert.equal(page.includes("Cargando temas disponibles"), false);
    const client = readFileSync("src/app/home-client.tsx", "utf8");
    assert.match(client, /initialAvailability/);
    assert.equal(client.includes("Cargando temas disponibles"), false);
  });
});
