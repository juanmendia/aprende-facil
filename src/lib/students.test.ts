import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createHmac } from "node:crypto";
import { describe, it } from "node:test";
import { closeLocalDb, sql } from "./db.ts";
import { randomId, sha256 } from "./crypto.ts";
import { hashPassword } from "./password.ts";

const PORT = 3469;
const BASE = `http://127.0.0.1:${PORT}`;
const RUN = Date.now();
const OWNER_EMAIL = `owner-students-${RUN}@example.test`;
const OWNER_PASSWORD = "clave-dueno-1";
const FAMILY = `familia-alumnos-${RUN}@example.test`;
const STUDENT = `alumno-solo-${RUN}@example.test`;
const LEGACY = `cuenta-vieja-${RUN}@example.test`;
const PASSWORD = "clave-familia-1";
const APPROVED = "MAT-08-U3-T2";

function sign(token: string) {
  return `${token}.${createHmac("sha256", "students-secret").update(token).digest("base64url")}`;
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

describe("students", () => {
  it("keeps login clean, splits students by province, and lets a student account study alone", async () => {
    await sql("delete from rate_events where bucket like $1 or bucket like $2 or bucket like $3", ["register%", "family-login%", "order-%"]);
    const legacyId = randomId("acc");
    await sql("insert into accounts (id, email, display_name, holder_code) values ($1,$2,$3,$4)", [
      legacyId,
      LEGACY,
      "Cuenta vieja",
      `AF-${legacyId.slice(-6)}`,
    ]);
    await sql("insert into family_credentials (email, password_hash) values ($1,$2)", [LEGACY, await hashPassword(PASSWORD)]);
    await closeLocalDb();

    const ownerAccount = randomId("acc");
    const ownerDevice = randomId("dev");
    const ownerToken = randomId("tok");
    await sql("insert into accounts (id, email, display_name, holder_code, is_owner) values ($1,$2,$3,$4,true)", [
      ownerAccount,
      OWNER_EMAIL,
      "Dueño",
      `AF-S${String(RUN).slice(-5)}`,
    ]);
    await sql("insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,$3,$4,$5)", [
      ownerDevice,
      ownerAccount,
      "Dueño",
      "padre",
      "owner-students-device",
    ]);
    await sql(
      "insert into sessions (id, account_id, device_id, role, token_hash, expires_at) values ($1,$2,$3,$4,$5,$6)",
      [randomId("ses"), ownerAccount, ownerDevice, "padre", sha256(ownerToken), new Date(Date.now() + 86400000).toISOString()],
    );
    await closeLocalDb();

    const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(PORT)], {
      env: {
        ...process.env,
        SESSION_SECRET: "students-secret",
        OWNER_EMAIL,
        OWNER_INITIAL_PASSWORD: OWNER_PASSWORD,
        NODE_ENV: "development",
        TRANSFER_ALIAS: "alias.prueba",
        TRANSFER_CBU: "0000000000000000000001",
        TRANSFER_HOLDER: "Titular de prueba",
        TRANSFER_BANK: "Brubank",
      },
      stdio: "ignore",
      detached: true,
    });
    const ownerCookie = `af_session=${sign(ownerToken)}; af_device=owner-students-device`;

    try {
      await waitForServer();

      const loginHtml = await (await fetch(`${BASE}/ingresar`)).text();
      assert.match(loginHtml, /Ingresar/);
      assert.doesNotMatch(loginHtml, /Ingreso del adulto/);
      assert.doesNotMatch(loginHtml, /Provincia/);
      assert.doesNotMatch(loginHtml, /Colegio/);
      assert.doesNotMatch(loginHtml, /7\.º año|7°/);

      const createHtml = await (await fetch(`${BASE}/crear-cuenta`)).text();
      assert.match(createHtml, /Soy madre, padre o tutor/);
      assert.match(createHtml, /Soy alumno/);

      const family = await fetch(`${BASE}/api/auth/register`, {
        method: "POST",
        headers: headers("familia-alumnos"),
        body: JSON.stringify({
          email: FAMILY,
          password: PASSWORD,
          confirm: PASSWORD,
          displayName: "Ana",
          deviceId: "familia-alumnos",
          accountKind: "familia",
          student: { name: "Ana", jurisdiction: "LPA", canonicalYear: 8, orientation: "comun", school: "" },
        }),
      });
      assert.equal(family.status, 200);
      const familyCookie = cookieHeader(family);

      const second = await fetch(`${BASE}/api/alumnos`, {
        method: "POST",
        headers: headers("familia-alumnos", familyCookie),
        body: JSON.stringify({ name: "Luis", jurisdiction: "BA", canonicalYear: 10, orientation: "Informática", school: "" }),
      });
      assert.equal(second.status, 200);
      const listed = await fetch(`${BASE}/api/alumnos`, { headers: headers("familia-alumnos", familyCookie) });
      const listedBody = await listed.json();
      assert.equal(listedBody.students.length, 2);
      const ana = listedBody.students.find((item: { name: string }) => item.name === "Ana");
      const luis = listedBody.students.find((item: { name: string }) => item.name === "Luis");
      assert.equal(ana.jurisdiction, "LPA");
      assert.equal(luis.jurisdiction, "BA");

      const anaCatalog = await fetch(`${BASE}/api/catalog?jurisdiction=LPA&year=8&orientation=comun`);
      const luisCatalog = await fetch(`${BASE}/api/catalog?jurisdiction=BA&year=10&orientation=Informatica`);
      assert.equal(anaCatalog.status, 200);
      assert.ok(((await anaCatalog.json()).subjects ?? []).length > 0);
      assert.equal((await luisCatalog.json()).proximamente, true);

      const blockedAdd = await fetch(`${BASE}/api/auth/register`, {
        method: "POST",
        headers: headers("alumno-solo"),
        body: JSON.stringify({
          email: STUDENT,
          password: PASSWORD,
          confirm: PASSWORD,
          displayName: "Mora",
          deviceId: "alumno-solo",
          accountKind: "alumno",
          student: { name: "Mora", jurisdiction: "LPA", canonicalYear: 8, orientation: "comun" },
        }),
      });
      assert.equal(blockedAdd.status, 200);
      const studentCookie = cookieHeader(blockedAdd);
      const extra = await fetch(`${BASE}/api/alumnos`, {
        method: "POST",
        headers: headers("alumno-solo", studentCookie),
        body: JSON.stringify({ name: "Otro", jurisdiction: "LPA", canonicalYear: 7 }),
      });
      assert.equal(extra.status, 400);

      const created = await fetch(`${BASE}/api/checkout/create`, {
        method: "POST",
        headers: headers("alumno-solo", studentCookie),
        body: JSON.stringify({ subject: "MAT", canonicalYear: 8, topicIds: [APPROVED], email: STUDENT }),
      });
      const order = await created.json();
      assert.equal(created.status, 200);
      const approved = await fetch(`${BASE}/api/padre/cortesia`, {
        method: "POST",
        headers: headers("owner-students-device", ownerCookie),
        body: JSON.stringify({ orderId: order.orderId }),
      });
      assert.equal(approved.status, 200);
      const opened = await fetch(`${BASE}/api/alumno/tema/${APPROVED}`, { headers: headers("alumno-solo", studentCookie) });
      assert.equal(opened.status, 200);

      const legacyLogin = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers("legacy-device"),
        body: JSON.stringify({ email: LEGACY, password: PASSWORD, deviceId: "legacy-device" }),
      });
      assert.equal(legacyLogin.status, 200);
      const legacyStudents = await fetch(`${BASE}/api/alumnos`, { headers: headers("legacy-device", cookieHeader(legacyLogin)) });
      assert.equal(((await legacyStudents.json()).students ?? []).length, 1);

      const familyMe = await (await fetch(BASE + "/api/me", { headers: headers("familia-alumnos", familyCookie) })).json();
      assert.equal(familyMe.studentAccount, false);
      const studentMe = await (await fetch(BASE + "/api/me", { headers: headers("alumno-solo", studentCookie) })).json();
      assert.equal(studentMe.studentAccount, true);

      const studentPadre = await fetch(BASE + "/padre", { headers: headers("alumno-solo", studentCookie), redirect: "manual" });
      assert.ok([302, 303, 307, 308].includes(studentPadre.status), "status " + studentPadre.status);
      assert.match(studentPadre.headers.get("location") ?? "", /\/alumno\/mi-tablero$/);
      const studentDashboard = await fetch(BASE + "/alumno/mi-tablero", { headers: headers("alumno-solo", studentCookie), redirect: "manual" });
      assert.equal(studentDashboard.status, 200);
      const studentHtml = await studentDashboard.text();
      assert.match(studentHtml, /<h1[^>]*>Tu tablero<\/h1>/);
      assert.equal(studentHtml.includes("Tablero de la familia"), false);
      assert.match(studentHtml, /Sumar más temas/);

      const familyPadre = await fetch(BASE + "/padre", { headers: headers("familia-alumnos", familyCookie), redirect: "manual" });
      assert.equal(familyPadre.status, 200);
      assert.match(await familyPadre.text(), /<h1[^>]*>Tablero de la familia<\/h1>/);

      const otherProvince = await fetch(BASE + "/api/alumnos", {
        method: "POST",
        headers: headers("familia-alumnos", familyCookie),
        body: JSON.stringify({ name: "Sofi", jurisdiction: "SAL", canonicalYear: 8, school: "Colegio escrito a mano" }),
      });
      assert.equal(otherProvince.status, 200);
      const otherList = await (await fetch(BASE + "/api/alumnos", { headers: headers("familia-alumnos", familyCookie) })).json();
      const sofi = otherList.students.find((item: { name: string }) => item.name === "Sofi");
      assert.equal(sofi.jurisdiction, "SAL");
      assert.equal(sofi.school, "Colegio escrito a mano");

      const studentBoard = await (await fetch(BASE + "/api/padre/tablero", { headers: headers("alumno-solo", studentCookie) })).json();
      assert.equal(studentBoard.topics.length, 1);
      assert.equal(typeof studentBoard.topics[0].validUntil, "string");

      const ownerLogin = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: headers("owner-students-device"),
        body: JSON.stringify({ email: OWNER_EMAIL, password: OWNER_PASSWORD, deviceId: "owner-students-device" }),
      });
      assert.equal(ownerLogin.status, 200);
      assert.equal((await ownerLogin.json()).owner, true);

      await closeLocalDb();
      const migrated = await sql<{ name: string }>("select name from students where account_id = $1", [legacyId]);
      assert.equal(migrated[0]?.name, "Cuenta vieja");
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
});
