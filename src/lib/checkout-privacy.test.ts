import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createHmac } from "node:crypto";
import { describe, it } from "node:test";
import { closeLocalDb, sql } from "./db.ts";
import { randomId, sha256 } from "./crypto.ts";

const PORT = 3472;
const BASE = `http://127.0.0.1:${PORT}`;
const RUN = Date.now();
const OWNER_EMAIL = `owner-privacy-${RUN}@example.test`;
const OWNER_PASSWORD = "clave-dueno-1";
const FAMILY = `familia-privacy-${RUN}@example.test`;
const FRESH = `nueva-privacy-${RUN}@example.test`;
const PASSWORD = "clave-familia-1";
const TOPIC = "MAT-08-U3-T2";
const OTHER = "MAT-08-U1-T2";

function sign(token: string) {
  return `${token}.${createHmac("sha256", "privacy-secret").update(token).digest("base64url")}`;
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

function stop(server: ChildProcess) {
  if (!server.pid) return;
  try {
    process.kill(-server.pid, "SIGTERM");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
  }
}

describe("checkout privacy", () => {
  it("does not change an existing account without its session and still credits courtesy", async () => {
    const ownerAccount = randomId("acc");
    const ownerDevice = randomId("dev");
    const ownerToken = randomId("tok");
    await sql("insert into accounts (id, email, display_name, holder_code, is_owner) values ($1,$2,$3,$4,true)", [
      ownerAccount,
      OWNER_EMAIL,
      "Dueño",
      `AF-P${String(RUN).slice(-5)}`,
    ]);
    await sql("insert into devices (id, account_id, label, role, fingerprint) values ($1,$2,$3,$4,$5)", [
      ownerDevice,
      ownerAccount,
      "Dueño",
      "padre",
      "owner-privacy-device",
    ]);
    await sql(
      "insert into sessions (id, account_id, device_id, role, token_hash, expires_at) values ($1,$2,$3,$4,$5,$6)",
      [randomId("ses"), ownerAccount, ownerDevice, "padre", sha256(ownerToken), new Date(Date.now() + 86400000).toISOString()],
    );
    await closeLocalDb();

    const server = spawn("npx", ["next", "dev", "--turbopack", "-p", String(PORT)], {
      env: {
        ...process.env,
        SESSION_SECRET: "privacy-secret",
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
    const ownerCookie = `af_session=${sign(ownerToken)}; af_device=owner-privacy-device`;

    try {
      await waitForServer();
      const registered = await fetch(`${BASE}/api/auth/register`, {
        method: "POST",
        headers: headers("familia-privacy"),
        body: JSON.stringify({
          email: FAMILY,
          password: PASSWORD,
          confirm: PASSWORD,
          displayName: "Nombre original",
          deviceId: "familia-privacy",
          student: { name: "Ana", jurisdiction: "LPA", canonicalYear: 8, orientation: "comun" },
        }),
      });
      assert.equal(registered.status, 200);
      const familyCookie = cookieHeader(registered);

      const first = await fetch(`${BASE}/api/checkout/create`, {
        method: "POST",
        headers: headers("familia-privacy", familyCookie),
        body: JSON.stringify({ subject: "MAT", canonicalYear: 8, topicIds: [TOPIC], email: FAMILY }),
      });
      const firstOrder = await first.json();
      assert.equal(first.status, 200);
      const approvedFirst = await fetch(`${BASE}/api/padre/cortesia`, {
        method: "POST",
        headers: headers("owner-privacy-device", ownerCookie),
        body: JSON.stringify({ orderId: firstOrder.orderId }),
      });
      assert.equal(approvedFirst.status, 200);

      const attack = await fetch(`${BASE}/api/checkout/create`, {
        method: "POST",
        headers: headers("atacante"),
        body: JSON.stringify({
          subject: "MAT",
          canonicalYear: 8,
          topicIds: [TOPIC],
          email: FAMILY,
          displayName: "Nombre cambiado",
          studentId: "stu_ajeno",
          student: { name: "Intruso", jurisdiction: "LPA", canonicalYear: 8 },
        }),
      });
      const attackBody = await attack.json();
      const fresh = await fetch(`${BASE}/api/checkout/create`, {
        method: "POST",
        headers: headers("correo-nuevo"),
        body: JSON.stringify({
          subject: "MAT",
          canonicalYear: 8,
          topicIds: [TOPIC],
          email: FRESH,
          displayName: "Nombre cambiado",
          student: { name: "Intruso", jurisdiction: "LPA", canonicalYear: 8 },
        }),
      });
      const freshBody = await fresh.json();
      assert.equal(attack.status, 200);
      assert.equal(fresh.status, 200);
      assert.deepEqual(Object.keys(attackBody).sort(), Object.keys(freshBody).sort());
      assert.equal(attackBody.method, freshBody.method);
      assert.equal(attackBody.message, freshBody.message);
      assert.equal(String(attackBody.error ?? ""), "");
      assert.equal(JSON.stringify(attackBody).includes("habilitados"), false);

      const approvedAttack = await fetch(`${BASE}/api/padre/cortesia`, {
        method: "POST",
        headers: headers("owner-privacy-device", ownerCookie),
        body: JSON.stringify({ orderId: attackBody.orderId }),
      });
      assert.equal(approvedAttack.status, 200);

      const repeat = await fetch(`${BASE}/api/checkout/create`, {
        method: "POST",
        headers: headers("repetido"),
        body: JSON.stringify({
          subject: "MAT",
          canonicalYear: 8,
          topicIds: [TOPIC],
          email: FAMILY,
          student: { name: "Ana", jurisdiction: "LPA", canonicalYear: 8 },
        }),
      });
      const repeatBody = await repeat.json();
      assert.equal(repeat.status, 200);
      const approvedRepeat = await fetch(`${BASE}/api/padre/cortesia`, {
        method: "POST",
        headers: headers("owner-privacy-device", ownerCookie),
        body: JSON.stringify({ orderId: repeatBody.orderId }),
      });
      const approvedRepeatBody = await approvedRepeat.json();
      assert.equal(approvedRepeat.status, 200);
      assert.match(String(approvedRepeatBody.warning ?? ""), /ya estaban vigentes/);

      const reuseOrder = await fetch(`${BASE}/api/checkout/create`, {
        method: "POST",
        headers: headers("reuso"),
        body: JSON.stringify({
          subject: "MAT",
          canonicalYear: 8,
          topicIds: [OTHER],
          email: FAMILY,
          student: { name: " ana ", jurisdiction: "LPA", canonicalYear: 8 },
        }),
      });
      const reuseBody = await reuseOrder.json();
      assert.equal(reuseOrder.status, 200);
      const approvedReuse = await fetch(`${BASE}/api/padre/cortesia`, {
        method: "POST",
        headers: headers("owner-privacy-device", ownerCookie),
        body: JSON.stringify({ orderId: reuseBody.orderId }),
      });
      assert.equal(approvedReuse.status, 200);

      const owned = await fetch(`${BASE}/api/checkout/create`, {
        method: "POST",
        headers: headers("familia-privacy", familyCookie),
        body: JSON.stringify({ subject: "MAT", canonicalYear: 8, topicIds: [TOPIC], email: FAMILY }),
      });
      assert.equal(owned.status, 400);
      assert.match(String((await owned.json()).error), /habilitados/);

      const familyCodes = await fetch(`${BASE}/api/padre/access-codes`, { headers: headers("familia-privacy", familyCookie) });
      assert.equal(familyCodes.status, 403);

      const courtesy = await fetch(`${BASE}/api/padre/cortesia`, {
        method: "POST",
        headers: headers("owner-privacy-device", ownerCookie),
        body: JSON.stringify({ email: FAMILY, topicIds: [OTHER] }),
      });
      assert.equal(courtesy.status, 200);
      const courtesyAgain = await fetch(`${BASE}/api/padre/cortesia`, {
        method: "POST",
        headers: headers("owner-privacy-device", ownerCookie),
        body: JSON.stringify({ email: FAMILY, topicIds: [OTHER] }),
      });
      assert.equal(courtesyAgain.status, 200);

      stop(server);
      await closeLocalDb();
      const after = await sql<{ display_name: string }>("select display_name from accounts where email = $1", [FAMILY]);
      assert.equal(after[0].display_name, "Nombre original");
      const pending = await sql<{ student_id: string | null; quote_json: string }>("select student_id, quote_json from orders where id = $1", [attackBody.orderId]);
      assert.match(pending[0].quote_json, /Intruso/);
      const studentsApproved = await sql<{ name: string }>("select name from students where account_id in (select id from accounts where email = $1)", [FAMILY]);
      assert.equal(studentsApproved.some((student) => student.name === "Intruso"), true);
      const entitlements = await sql<{ id: string }>(
        "select e.id from entitlements e join students s on s.id = e.student_id where e.topic_id = $1 and s.name = 'Ana' and e.account_id in (select id from accounts where email = $2)",
        [TOPIC, FAMILY],
      );
      assert.equal(entitlements.length, 1);
      const ana = await sql<{ id: string }>(
        "select id from students where name = 'Ana' and account_id in (select id from accounts where email = $1)",
        [FAMILY],
      );
      const reused = await sql<{ student_id: string }>("select student_id from orders where id = $1", [reuseBody.orderId]);
      assert.equal(reused[0].student_id, ana[0].id);
      const account = (await sql<{ id: string }>("select id from accounts where email = $1", [FAMILY]))[0];
      await sql(
        `insert into entitlements (id, account_id, topic_id, subject, canonical_year, valid_until, order_id, student_id)
         values ($1,$2,$3,'MAT',8,$4,'legado',null)`,
        [randomId("ent"), account.id, "MAT-09-U2-T2", new Date(Date.now() + 86400000).toISOString()],
      );
      const legacyAccess = await sql<{ valid_until: string }>(
        "select valid_until from entitlements where account_id = $1 and topic_id = $2 and student_id is null",
        [account.id, "MAT-09-U2-T2"],
      );
      assert.equal(legacyAccess.length, 1);
      assert.equal(new Date(legacyAccess[0].valid_until).getTime() > Date.now(), true);

      await sql(
        "update accounts set access_code_plain = 'CODIGO123', access_code_until = $2, access_mail_status = 'sent', access_code_mailed_at = $3 where email = $1",
        [FAMILY, new Date(Date.now() + 86400000).toISOString(), new Date(Date.now() - 8 * 86400000).toISOString()],
      );
      await sql(`
        update accounts
           set access_code_plain = null
         where access_code_plain is not null
           and (
             access_code_until is null
             or access_code_until <= now()
             or (
               access_mail_status = 'sent'
               and access_code_mailed_at is not null
               and access_code_mailed_at <= now() - interval '7 days'
             )
           )
      `);
      const purged = await sql<{ access_code_plain: string | null }>("select access_code_plain from accounts where email = $1", [FAMILY]);
      assert.equal(purged[0].access_code_plain, null);

      const legacyId = randomId("acc");
      await sql("insert into accounts (id, email, display_name, holder_code) values ($1,$2,$3,$4)", [
        legacyId,
        `legado-${RUN}@example.test`,
        "Legado",
        `AF-L${String(RUN).slice(-5)}`,
      ]);
      await sql(
        `insert into entitlements (id, account_id, topic_id, subject, canonical_year, valid_until, order_id)
         values ($1,$2,$3,'MAT',10,$4,'legado')`,
        [randomId("ent"), legacyId, "MAT-10-U2-T1", new Date(Date.now() + 86400000).toISOString()],
      );
      await sql(
        `insert into students (id, account_id, name, jurisdiction, canonical_year, orientation, school)
         values ($1,$2,'Legado','LPA',7,'comun','')`,
        [`stu_${legacyId}`, legacyId],
      );
      await sql(`
        update students s
           set canonical_year = picked.canonical_year
          from (
            select account_id, canonical_year
              from (
                select account_id, canonical_year,
                       row_number() over (partition by account_id order by count(*) desc, canonical_year) as rn
                  from entitlements
                 group by account_id, canonical_year
              ) ranked
             where rn = 1
          ) picked
         where s.account_id = picked.account_id
           and s.id = 'stu_' || s.account_id
           and s.canonical_year = 7
           and picked.canonical_year <> 7
      `);
      const migrated = await sql<{ canonical_year: number }>("select canonical_year from students where id = $1", [`stu_${legacyId}`]);
      assert.equal(migrated[0].canonical_year, 10);
    } finally {
      stop(server);
      await closeLocalDb();
    }
  });
});
