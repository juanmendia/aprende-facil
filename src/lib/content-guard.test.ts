import assert from "node:assert/strict";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const PORT = 3464;
const BASE = `http://127.0.0.1:${PORT}`;
const TOPIC = "MAT-08-U3-T2";
const HINT = "La clasificación por lados mira cuántos lados miden lo mismo.";
const EXPLANATION = "Tiene exactamente dos lados iguales, así que es isósceles.";
const PREVIEW = "en un triángulo rectángulo de catetos $3$ y $4$, la hipotenusa mide $5$";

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

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

describe("content guard", () => {
  it("keeps explanations and hints off the public catalog, the anonymous session, and the client bundle", async () => {
    const server: ChildProcess = spawn("npx", ["next", "dev", "--turbopack", "-p", String(PORT)], {
      env: { ...process.env, SESSION_SECRET: "content-guard-secret", NODE_ENV: "development" },
      stdio: "ignore",
      detached: true,
    });
    try {
      await waitForServer();
      const publicTopic = await fetch(`${BASE}/api/catalog?jurisdiction=BA&year=8&subject=MAT&topic=${TOPIC}`);
      const publicBody = await publicTopic.text();
      assert.equal(publicBody.includes(HINT), false);
      assert.equal(publicBody.includes(EXPLANATION), false);
      assert.equal(publicBody.includes(PREVIEW), false);
      assert.equal(publicBody.includes("summaryHint"), false);

      const page = await fetch(`${BASE}/alumno/${TOPIC}`, { redirect: "manual" });
      assert.ok(page.status === 307 || page.status === 302 || page.status === 303);
      assert.match(page.headers.get("location") ?? "", /\/ingresar/);
      assert.equal((await page.text()).includes(HINT), false);

      const anonymous = await fetch(`${BASE}/api/alumno/tema/${TOPIC}`, {
        headers: { origin: BASE, "x-device-id": "anon" },
      });
      assert.equal(anonymous.status, 401);
      assert.equal((await anonymous.text()).includes(HINT), false);

      const device = `guard-${Date.now()}`;
      const registered = await fetch(`${BASE}/api/auth/register`, {
        method: "POST",
        headers: { "content-type": "application/json", origin: BASE, "x-device-id": device },
        body: JSON.stringify({
          email: `${device}@example.test`,
          password: "clave-prueba-1",
          confirm: "clave-prueba-1",
          displayName: "Familia sin pago",
          deviceId: device,
        }),
      });
      assert.equal(registered.status, 200);
      const unpaid = await fetch(`${BASE}/api/alumno/tema/${TOPIC}`, {
        headers: { cookie: cookieHeader(registered), origin: BASE, "x-device-id": device },
      });
      assert.equal(unpaid.status, 403);
      assert.equal((await unpaid.text()).includes(HINT), false);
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

  it("fails if a known explanation or hint is present in the client bundle", () => {
    const staticDir = path.join(process.cwd(), ".next/static");
    try {
      statSync(staticDir);
    } catch {
      const built = spawnSync("npx", ["next", "build", "--turbopack"], { encoding: "utf8", env: process.env });
      assert.equal(built.status, 0, built.stderr || built.stdout);
    }
    const files = walk(staticDir).filter((file) => /\.(js|css|html|txt)$/.test(file));
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      assert.equal(text.includes(HINT), false, file);
      assert.equal(text.includes(EXPLANATION), false, file);
      assert.equal(text.includes(PREVIEW), false, file);
    }
  });
});
