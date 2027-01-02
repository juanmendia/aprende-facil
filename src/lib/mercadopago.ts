import { createHmac, timingSafeEqual } from "node:crypto";
import { UNIT_PRICE } from "@/lib/pricing";

export const MP_SIGNATURE_TOLERANCE_SECONDS = 300;

export function mpAccessToken() {
  return process.env.MP_ACCESS_TOKEN?.trim() ?? "";
}

export function mpWebhookSecret() {
  return process.env.MP_WEBHOOK_SECRET?.trim() ?? "";
}

export function mpReady() {
  return Boolean(mpAccessToken());
}

/**
 * Mercado Pago se muestra al público solo con MP_PUBLIC_CHECKOUT="true".
 * Mientras tanto, Auditoría puede probarlo en producción abriendo /checkout?mp=prueba
 * (deja la cookie af_mp_prueba=1). El webhook funciona siempre que haya credenciales.
 */
export function mpVisible(request: Request) {
  if (!mpReady()) return false;
  if (process.env.MP_PUBLIC_CHECKOUT?.trim() === "true") return true;
  const cookie = request.headers.get("cookie") ?? "";
  return /(?:^|;\s*)af_mp_prueba=1(?:;|$)/.test(cookie);
}

export function mpApiBase() {
  return (process.env.MP_API_BASE_URL?.trim() || "https://api.mercadopago.com").replace(/\/+$/, "");
}

export function appOrigin(request: Request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  return new URL(request.url).origin;
}

export function parseMpSignature(header: string | null) {
  if (!header) return null;
  let ts = "";
  let v1 = "";
  for (const part of header.split(",")) {
    const [rawKey, ...rest] = part.split("=");
    const key = rawKey?.trim();
    const value = rest.join("=").trim();
    if (key === "ts") ts = value;
    if (key === "v1") v1 = value;
  }
  if (!ts || !v1) return null;
  return { ts, v1 };
}

export function verifyMpSignature(input: {
  signatureHeader: string | null;
  requestId: string | null;
  dataId: string;
  secret: string;
  nowMs?: number;
  toleranceSeconds?: number;
}): { ok: boolean; reason?: string } {
  const secret = input.secret.trim();
  if (!secret) return { ok: false, reason: "missing_secret" };
  const parsed = parseMpSignature(input.signatureHeader);
  if (!parsed) return { ok: false, reason: "missing_signature" };
  const requestId = input.requestId?.trim() ?? "";
  const dataId = input.dataId.trim();
  if (!requestId || !dataId) return { ok: false, reason: "missing_metadata" };

  if (!/^\d+$/.test(parsed.ts)) return { ok: false, reason: "invalid_ts" };
  const tsNum = Number(parsed.ts);
  const tsMs = tsNum > 1e12 ? tsNum : tsNum * 1000;
  const nowMs = input.nowMs ?? Date.now();
  const toleranceMs = (input.toleranceSeconds ?? MP_SIGNATURE_TOLERANCE_SECONDS) * 1000;
  if (Math.abs(nowMs - tsMs) > toleranceMs) return { ok: false, reason: "expired_ts" };

  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${parsed.ts};`;
  const expected = createHmac("sha256", secret).update(manifest).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(parsed.v1.toLowerCase(), "utf8");
  if (expectedBuf.length !== receivedBuf.length) return { ok: false, reason: "mismatch" };
  if (!timingSafeEqual(expectedBuf, receivedBuf)) return { ok: false, reason: "mismatch" };
  return { ok: true };
}

export type MpPreferenceResult = {
  id: string;
  initPoint: string;
};

export async function createMpPreference(input: {
  orderId: string;
  viewToken: string;
  topicTitles: string[];
  topicIds?: string[];
  amountArs: number;
  payerEmail: string;
  origin: string;
}): Promise<MpPreferenceResult> {
  const token = mpAccessToken();
  if (!token) throw new Error("MP_ACCESS_TOKEN no configurado.");

  const titles = input.topicTitles.filter(Boolean);
  const description = `Aprende Fácil: ${titles.join(", ")}`.slice(0, 250);
  // Las órdenes anteriores conservan el monto con el que fueron creadas.
  const items =
    input.topicTitles.length > 0 && input.amountArs === input.topicTitles.length * UNIT_PRICE
      ? input.topicTitles.map((title, index) => ({
          id: input.topicIds?.[index] ?? input.orderId,
          title: `Aprende Fácil – ${title}`.slice(0, 250),
          description,
          quantity: 1,
          currency_id: "ARS",
          unit_price: UNIT_PRICE,
        }))
      : [
          {
            id: input.orderId,
            title: `Aprende Fácil – ${titles.join(" · ") || "Temas"}`.slice(0, 250),
            description,
            quantity: 1,
            currency_id: "ARS",
            unit_price: input.amountArs,
          },
        ];

  const orderBase = `${input.origin}/checkout/orden?orden=${encodeURIComponent(input.orderId)}&vista=${encodeURIComponent(input.viewToken)}`;

  const response = await fetch(`${mpApiBase()}/checkout/preferences`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      statement_descriptor: "APRENDEFACIL",
      items,
      payer: { email: input.payerEmail },
      external_reference: input.orderId,
      notification_url: `${input.origin}/api/mp/webhook`,
      back_urls: {
        success: `${orderBase}&mp=success`,
        pending: `${orderBase}&mp=pending`,
        failure: `${orderBase}&mp=failure`,
      },
      auto_return: "approved",
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Error creando preferencia de Mercado Pago (${response.status}): ${detail.slice(0, 200)}`);
  }
  const data = (await response.json()) as { id?: string; init_point?: string; sandbox_init_point?: string };
  const initPoint = data.init_point || data.sandbox_init_point || "";
  if (!data.id) throw new Error("Respuesta incompleta de Mercado Pago.");
  return { id: data.id, initPoint };
}

export type MpPayment = {
  id: string;
  status: string;
  statusDetail: string;
  externalReference: string;
  currencyId: string;
  transactionAmount: number;
};

export async function fetchMpPayment(paymentId: string): Promise<MpPayment | null> {
  const token = mpAccessToken();
  if (!token) return null;
  const response = await fetch(`${mpApiBase()}/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Error consultando pago ${paymentId} en Mercado Pago (${response.status})`);
  }
  const data = (await response.json()) as {
    id?: string | number;
    status?: string;
    status_detail?: string;
    external_reference?: string;
    currency_id?: string;
    transaction_amount?: number;
  };
  return {
    id: data.id != null ? String(data.id) : paymentId,
    status: String(data.status ?? ""),
    statusDetail: String(data.status_detail ?? ""),
    externalReference: String(data.external_reference ?? ""),
    currencyId: String(data.currency_id ?? ""),
    transactionAmount: Number(data.transaction_amount ?? NaN),
  };
}

export async function fetchMpPreference(preferenceId: string, orderId: string): Promise<MpPreferenceResult | null> {
  const token = mpAccessToken();
  if (!token) throw new Error("MP_ACCESS_TOKEN no configurado.");
  const response = await fetch(`${mpApiBase()}/checkout/preferences/${encodeURIComponent(preferenceId)}`, {
    headers: { authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Error consultando preferencia de Mercado Pago (${response.status})`);
  const data = (await response.json()) as {
    id?: string;
    init_point?: string;
    sandbox_init_point?: string;
    external_reference?: string;
  };
  if (data.external_reference && data.external_reference !== orderId) {
    throw new Error("La preferencia no corresponde a esta orden.");
  }
  return { id: preferenceId, initPoint: data.init_point || data.sandbox_init_point || "" };
}
