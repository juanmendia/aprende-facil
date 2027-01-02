export const VALIDITY_DAYS = 14;

export const ARGENTINA_TZ = "America/Argentina/Buenos_Aires";

export type AccessWindow = {
  validUntil: string;
  previasSeason: boolean;
  keptExisting: boolean;
  accessLabel: string;
};

export function standardAccessUntil(now: Date = new Date()): Date {
  return new Date(now.getTime() + VALIDITY_DAYS * 24 * 60 * 60 * 1000);
}

/** New purchase or enablement: 14 days from crediting. */
export function computeNewAccessUntil(now: Date = new Date()): Date {
  return standardAccessUntil(now);
}

export function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export function isStillValid(validUntil: string | Date | null | undefined, now: Date = new Date()): boolean {
  if (!validUntil) return false;
  return new Date(validUntil).getTime() > now.getTime();
}

export function formatAccessDate(value: string | Date): string {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: ARGENTINA_TZ,
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function accessDateLabel(value: string | Date): string {
  return `Acceso hasta el ${formatAccessDate(value)}`;
}

export function formatArgentinaDateTime(value: string | Date): string {
  const parts = new Intl.DateTimeFormat("es-AR", {
    timeZone: ARGENTINA_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(value));
  const hour = (parts.find((part) => part.type === "hour")?.value ?? "00").replace("24", "00");
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return formatAccessDate(value) + ", " + hour + ":" + minute;
}

export function accessUntilLabel(): string {
  return `Vigencia: ${VALIDITY_DAYS} días corridos desde que se acredita el pago de cada compra.`;
}

export function resolveAccessWindow(input: { now?: Date } = {}): AccessWindow {
  const now = input.now ?? new Date();
  return {
    validUntil: computeNewAccessUntil(now).toISOString(),
    previasSeason: false,
    keptExisting: false,
    accessLabel: accessUntilLabel(),
  };
}
