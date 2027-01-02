import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { accessDateLabel, accessUntilLabel, formatAccessDate, formatArgentinaDateTime, resolveAccessWindow } from "./access-validity.ts";
import { catalog } from "./catalog.ts";
import { DEFAULT_JURISDICTION, JURISDICTIONS, jurisdictionName } from "./jurisdictions.ts";
import { normalizeStudent } from "./students.ts";
import { afterLogin, dashboardTitle, STUDENT_HOME } from "./student-landing.ts";

const read = (file: string) => readFileSync(file, "utf8");
const EXPIRY = "2027-03-01T02:59:59.000Z";

describe("N1: vencimiento del acceso en hora de Argentina", () => {
  it("muestra solo la fecha del día en Argentina, aunque en UTC ya sea el día siguiente", () => {
    assert.equal(formatAccessDate(EXPIRY), "28/2/2027");
    assert.equal(accessDateLabel(EXPIRY), "Acceso hasta el 28/2/2027");
    assert.equal(accessUntilLabel(), "Vigencia: 14 días corridos desde que se acredita el pago de cada compra.");
    assert.equal(formatAccessDate("2027-03-01T03:00:00.000Z"), "1/3/2027");
    const window = resolveAccessWindow({ now: new Date("2027-01-01T12:00:00Z") });
    assert.equal(window.accessLabel, "Vigencia: 14 días corridos desde que se acredita el pago de cada compra.");
  });

  it("los otros horarios cortos usan formato de 24 horas", () => {
    assert.equal(formatArgentinaDateTime(EXPIRY), "28/2/2027, 23:59");
    assert.equal(formatArgentinaDateTime("2027-03-01T03:05:00.000Z"), "1/3/2027, 00:05");
  });

  it("el correo usa la misma fecha", () => {
    const mail = read("src/lib/access-code.ts");
    assert.match(mail, /accessDateLabel\(input\.validUntil\)/);
    assert.equal(mail.includes("toLocale"), false);
  });

  it("padre, alumno y dueño usan el formato compartido", () => {
    for (const file of ["src/app/padre/page.tsx", "src/app/alumno/page.tsx", "src/app/dueno/page.tsx"]) {
      const source = read(file);
      assert.match(source, /accessDateLabel\(/, file);
      assert.equal(source.includes("toLocaleString("), false, file);
      assert.equal(source.includes("toLocaleDateString("), false, file);
    }
    for (const file of ["src/app/padre/page.tsx", "src/app/checkout/page.tsx", "src/app/checkout/orden/page.tsx", "src/app/alumno/page.tsx", "src/app/dueno/page.tsx"]) {
      assert.equal(/new Date\([^)]*validUntil[^)]*\)\.toLocale/.test(read(file)), false, file);
    }
  });
});

describe("B6: jurisdicciones compartidas", () => {
  it("son las 24 del catálogo, con La Pampa primera y predeterminada", () => {
    assert.equal(JURISDICTIONS.length, 24);
    assert.equal(new Set(JURISDICTIONS.map((item) => item.id)).size, 24);
    assert.equal(JURISDICTIONS[0].id, "LPA");
    assert.equal(DEFAULT_JURISDICTION, "LPA");
    assert.deepEqual(
      catalog.jurisdictions.map(({ id, name, scheme }) => ({ id, name, scheme })),
      JURISDICTIONS,
    );
    const stored = JSON.parse(read("src/data/catalog.json")) as { jurisdictions: { id: string; name: string; scheme: string }[] };
    const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id);
    assert.deepEqual([...JURISDICTIONS].sort(byId), [...stored.jurisdictions].sort(byId));
    assert.equal(jurisdictionName("SAL"), "Salta");
  });

  it("crear cuenta, alumnos, checkout y pruebas usan las opciones compartidas", () => {
    for (const file of ["src/app/crear-cuenta/page.tsx", "src/components/StudentBoard.tsx", "src/app/checkout/page.tsx", "src/app/pruebas/page.tsx"]) {
      const source = read(file);
      assert.match(source, /<JurisdictionOptions \/>/, file);
      assert.equal(source.includes('<option value="BA">'), false, file);
      assert.equal(source.includes("Buenos Aires · Próximamente"), false, file);
    }
    assert.equal(read("src/components/JurisdictionOptions.tsx").includes("Próximamente"), false);
    assert.match(read("src/components/JurisdictionOptions.tsx"), /JURISDICTIONS\.map/);
    assert.match(read("src/app/api/catalog/route.ts"), /catalog\.jurisdictions/);
    for (const file of ["src/app/crear-cuenta/page.tsx", "src/app/checkout/page.tsx"]) {
      assert.match(read(file), /\[province, setProvince\] = useState\("LPA"\)/, file);
    }
    assert.match(read("src/components/StudentBoard.tsx"), /jurisdiction: "LPA"/);
  });

  it("en otras provincias el colegio es opcional o de texto libre", () => {
    const school = read("src/components/SchoolSelect.tsx");
    assert.equal(school.includes("disabled="), false);
    assert.equal(school.includes("required"), false);
    assert.match(school, /province !== "LPA"\) return \[\]/);
    assert.match(school, /Escribí el nombre del colegio/);
    const empty = normalizeStudent({ name: "Ana", jurisdiction: "SAL", canonicalYear: 8 }, "Alumno");
    assert.equal(empty.jurisdiction, "SAL");
    assert.equal(empty.school, "");
    const free = normalizeStudent({ name: "Ana", jurisdiction: "MZA", canonicalYear: 8, school: "  Colegio del Centro  " }, "Alumno");
    assert.equal(free.school, "Colegio del Centro");
    assert.equal(normalizeStudent({ name: "Ana" }, "Alumno").jurisdiction, "LPA");
  });
});

describe("B7: cuenta de alumno", () => {
  it("lleva al alumno a su propio tablero y conserva los demás destinos", () => {
    assert.equal(STUDENT_HOME, "/alumno/mi-tablero");
    assert.equal(afterLogin(null, true), STUDENT_HOME);
    assert.equal(afterLogin("/padre", true), STUDENT_HOME);
    assert.equal(afterLogin("//externo.test", true), STUDENT_HOME);
    assert.equal(afterLogin("/checkout", true), "/checkout");
    assert.equal(afterLogin(STUDENT_HOME, true), STUDENT_HOME);
    assert.equal(afterLogin(null, false), "/padre");
    assert.equal(afterLogin("/checkout", false), "/checkout");
  });

  it("usa un título adecuado para cada cuenta", () => {
    assert.equal(dashboardTitle(false, true), "Tu tablero");
    assert.equal(dashboardTitle(false, false), "Tablero de la familia");
    assert.equal(dashboardTitle(true, false), "Panel del dueño");
  });

  it("registro, ingreso y /padre dirigen a la vista del alumno, que permite sumar temas", () => {
    assert.match(read("src/app/crear-cuenta/page.tsx"), /kind === "alumno" \? STUDENT_HOME : "\/padre"/);
    assert.match(read("src/app/ingresar/page.tsx"), /afterLogin\(next, studentOnly\)/);
    assert.match(read("src/app/padre/layout.tsx"), /isStudentOnlyAccount\(auth\)\) redirect\(STUDENT_HOME\)/);
    const dashboard = read("src/app/padre/page.tsx");
    assert.match(dashboard, /dashboardTitle\(owner, studentView \|\| studentOnly\)/);
    assert.match(dashboard, /href="\/#catalogo"[^\n]*Sumar más temas/);
    assert.match(read("src/app/alumno/page.tsx"), /href="\/#catalogo"[^\n]*Sumar temas/);
    assert.equal(read("src/components/Shell.tsx").includes('label: "Mi tablero"'), true);
  });
});
