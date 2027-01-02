import QRCode from "qrcode";
import { mpPaymentLink } from "./mp-payment-link";

const cache = new Map<string, string>();

export async function mpQrDataUrl(initPoint: string): Promise<string | null> {
  const link = mpPaymentLink(initPoint);
  if (!link) return null;
  const cached = cache.get(link);
  if (cached) return cached;
  const svg = await QRCode.toString(link, {
    type: "svg",
    errorCorrectionLevel: "Q",
    margin: 4,
    color: { dark: "#000000", light: "#ffffff" },
  });
  const dataUrl = "data:image/svg+xml;base64," + Buffer.from(svg, "utf8").toString("base64");
  if (cache.size >= 200) {
    const first = cache.keys().next().value;
    if (first !== undefined) cache.delete(first);
  }
  cache.set(link, dataUrl);
  return dataUrl;
}
