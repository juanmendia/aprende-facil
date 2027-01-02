import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import QRCode from "qrcode";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const WIDTHS = [360, 390, 430, 1366];
const OWNER_EMAIL = process.env.OWNER_EMAIL ?? "owner@example.com";
const OWNER_PASSWORD = process.env.OWNER_INITIAL_PASSWORD ?? "clave-dueno-local";
const FAMILY_EMAIL = process.env.OVERFLOW_FAMILY_EMAIL ?? `familia-overflow-${Date.now()}@example.test`;
const FAMILY_PASSWORD = process.env.OVERFLOW_FAMILY_PASSWORD ?? "clave-familia-1";
const TOPIC = process.env.OVERFLOW_TOPIC ?? "MAT-08-U3-T2";
const SHOT_DIR = process.env.OVERFLOW_SHOT_DIR ?? "/opt/cursor/artifacts";

async function waitForServer() {
  for (let i = 0; i < 40; i++) {
    try {
      const response = await fetch(`${BASE}/api/catalog`);
      if (response.ok) return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error(`No hay servidor en ${BASE}`);
}

async function measure(page) {
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }));
}

async function login(page, email, password) {
  await page.goto(`${BASE}/ingresar`, { waitUntil: "networkidle" });
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Código de acceso o contraseña").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/ingresar"), { timeout: 15000 });
}

async function ensureFamily(page) {
  await page.goto(`${BASE}/crear-cuenta`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Soy madre, padre o tutor" }).click();
  await page.getByLabel("Nombre o apodo del alumno").fill("Familia overflow");
  await page.getByLabel("Correo").fill(FAMILY_EMAIL);
  await page.getByLabel("Contraseña", { exact: true }).fill(FAMILY_PASSWORD);
  await page.getByLabel("Confirmar contraseña").fill(FAMILY_PASSWORD);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  try {
    await page.waitForURL((url) => !url.pathname.startsWith("/crear-cuenta"), { timeout: 8000 });
  } catch {
    await login(page, FAMILY_EMAIL, FAMILY_PASSWORD);
  }
}

async function openCatalog(page) {
  await page.goto(`${BASE}/#catalogo`, { waitUntil: "networkidle" });
  await page.getByLabel("Provincia").selectOption("LPA");
  await page.getByLabel("Año").selectOption("8");
  await page.getByLabel("Materia").selectOption("MAT");
  await page.getByText("Cargando el temario…").waitFor({ state: "hidden", timeout: 15000 }).catch(() => undefined);
  await page.waitForTimeout(400);
}

async function prepareCheckout(page) {
  await page.evaluate(() => {
    localStorage.setItem(
      "af_cart",
      JSON.stringify({
        subject: "MAT",
        canonicalYear: 8,
        topicIds: ["MAT-08-U3-T2"],
        jurisdiction: "LPA",
        orientation: "comun",
      }),
    );
  });
  await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
}

const failures = [];

async function checkScreen(page, name, width, action) {
  await page.setViewportSize({ width, height: 844 });
  await action();
  await page.waitForTimeout(250);
  const metrics = await measure(page);
  const shot = `${SHOT_DIR}/${name}-${width}.png`;
  await page.screenshot({ path: shot, fullPage: false });
  if (metrics.overflow) {
    failures.push(`${name} @ ${width}px: scrollWidth ${metrics.scrollWidth} > innerWidth ${metrics.innerWidth}`);
  }
  const header = page.locator("header");
  if (await header.count()) {
    const box = await header.boundingBox();
    if (box && box.height > 120 && width <= 430) {
      failures.push(`${name} @ ${width}px: el encabezado mide ${Math.round(box.height)}px y parece cortado o en dos bloques`);
    }
    const salir = page.getByRole("button", { name: "Salir" });
    if ((await salir.count()) && (await salir.first().isVisible()) && width <= 430) {
      const menuButton = page.getByRole("button", { name: /menú/i });
      if (await menuButton.count()) {
        const expanded = await menuButton.getAttribute("aria-expanded");
        if (expanded !== "true") {
          failures.push(`${name} @ ${width}px: «Salir» quedó visible fuera del menú hamburguesa`);
        }
      }
    }
  }
  console.log(`${metrics.overflow ? "FAIL" : "OK"} ${name} ${width}px ${metrics.scrollWidth}/${metrics.innerWidth} -> ${shot}`);
}

await waitForServer();
await mkdir(SHOT_DIR, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem("af_device_id", "overflow-owner-device");
    const hide = () => document.querySelectorAll("nextjs-portal").forEach((node) => node.remove());
    hide();
    new MutationObserver(hide).observe(document.documentElement, { childList: true, subtree: true });
  });

  for (const width of WIDTHS) {
    await checkScreen(page, "portada", width, async () => {
      await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    });
    await checkScreen(page, "catalogo", width, async () => {
      await openCatalog(page);
    });
    await checkScreen(page, "ingresar", width, async () => {
      await page.goto(`${BASE}/ingresar`, { waitUntil: "networkidle" });
    });
    await checkScreen(page, "crear-cuenta", width, async () => {
      await page.goto(`${BASE}/crear-cuenta`, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Soy madre, padre o tutor" }).click();
    });
    await checkScreen(page, "pruebas", width, async () => {
      await page.goto(`${BASE}/pruebas`, { waitUntil: "networkidle" });
    });
  }

  const familyContext = await browser.newContext();
  const familyPage = await familyContext.newPage();
  await familyPage.addInitScript(() => {
    localStorage.setItem("af_device_id", "overflow-family-device");
    const hide = () => document.querySelectorAll("nextjs-portal").forEach((node) => node.remove());
    hide();
    new MutationObserver(hide).observe(document.documentElement, { childList: true, subtree: true });
  });
  await familyPage.setViewportSize({ width: 390, height: 844 });
  await ensureFamily(familyPage);
  for (const width of WIDTHS) {
    await checkScreen(familyPage, "padre-familia", width, async () => {
      await familyPage.goto(`${BASE}/padre`, { waitUntil: "networkidle" });
    });
  }
  await familyContext.close();

  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, OWNER_EMAIL, OWNER_PASSWORD);
  if (!page.url().includes("/dueno")) {
    failures.push(`El dueño no fue a /dueno después de Ingresar: ${page.url()}`);
  }

  for (const width of WIDTHS) {
    await checkScreen(page, "dueno", width, async () => {
      await page.goto(`${BASE}/dueno`, { waitUntil: "networkidle" });
      await page.getByRole("heading", { name: "Dispositivos de una familia" }).waitFor({ timeout: 15000 });
      if (width === 390) {
        await page.getByLabel("Correo de la familia").fill(FAMILY_EMAIL);
        await page.getByRole("button", { name: "Buscar dispositivos" }).click();
        await page.getByRole("button", { name: "Liberar todos los dispositivos" }).waitFor({ timeout: 10000 });
      }
    });
    await checkScreen(page, "padre", width, async () => {
      await page.goto(`${BASE}/padre`, { waitUntil: "networkidle" });
    });
    await checkScreen(page, "alumno", width, async () => {
      await page.goto(`${BASE}/alumno`, { waitUntil: "networkidle" });
    });
    await checkScreen(page, "tema", width, async () => {
      await page.goto(`${BASE}/alumno/${TOPIC}`, { waitUntil: "networkidle" });
    });
    await checkScreen(page, "checkout", width, async () => {
      await prepareCheckout(page);
    });
  }

  // Pantalla de pago con Mercado Pago simulada: no crea preferencias reales.
  const mpContext = await browser.newContext({ serviceWorkers: "block" });
  const mpPage = await mpContext.newPage();
  await mpPage.addInitScript(() => {
    const hide = () => document.querySelectorAll("nextjs-portal").forEach((node) => node.remove());
    hide();
    new MutationObserver(hide).observe(document.documentElement, { childList: true, subtree: true });
  });
  const mpLink = "https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=preferencia-simulada";
  const mpSvg = await QRCode.toString(mpLink, { type: "svg", errorCorrectionLevel: "Q", margin: 4 });
  const mpQr = "data:image/svg+xml;base64," + Buffer.from(mpSvg).toString("base64");
  await mpPage.route("**/api/checkout/orden?**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        orderId: "orden-simulada",
        status: "pending",
        provider: "mp",
        mpPaymentId: null,
        mpStatus: "pending",
        mpStatusDetail: null,
        mpInitPoint: mpLink,
        mpQr,
        mpHasPreference: true,
        amount: 5000,
        topics: ["Función lineal"],
        transfer: null,
        transferReady: true,
      }),
    }),
  );
  for (const width of WIDTHS) {
    await checkScreen(mpPage, "orden-mp", width, async () => {
      await mpPage.goto(BASE + "/checkout/orden?orden=orden-simulada&vista=simulada", { waitUntil: "networkidle" });
      const button = mpPage.getByRole("link", { name: "Pagar con Mercado Pago", exact: true });
      await button.waitFor({ timeout: 15000 });
      if ((await button.getAttribute("href")) !== mpLink) failures.push("orden-mp @ " + width + "px: el botón no usa init_point");
      if (width >= 768) {
        const qr = mpPage.getByTestId("mp-qr-desktop").locator("img");
        const box = await qr.boundingBox();
        if (!box || box.width < 200 || box.height < 200) failures.push("orden-mp @ " + width + "px: el QR de escritorio debe medir al menos 200 px");
      } else {
        const details = mpPage.getByTestId("mp-qr-mobile");
        if (await details.evaluate((el) => el.open)) failures.push("orden-mp @ " + width + "px: el QR móvil debe empezar cerrado");
        await details.locator("summary").click();
      }
    });
  }
  await mpContext.close();

  await context.close();
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("Sin desborde horizontal en 360, 390, 430 y 1366 px.");
