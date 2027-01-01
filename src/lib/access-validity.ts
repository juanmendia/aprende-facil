const VALIDITY_DAYS = 15;

export const ARGENTINA_TZ = "America/Argentina/Buenos_Aires";

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

export type AccessWindow = {
  validUntil: string;
  previasSeason: boolean;
  keptExisting: boolean;
  accessLabel: string;
};

function partValue(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes) {
  return parts.find((part) => part.type === type)?.value ?? "";
}

/** Interprets a civil date-time in `timeZone` and returns the matching UTC instant. */
export function zonedDateTime(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string,
): Date {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  let utc = Date.UTC(year, month - 1, day, hour, minute, second);
  for (let i = 0; i < 4; i += 1) {
    const parts = formatter.formatToParts(new Date(utc));
    const asUtc = Date.UTC(
      Number(partValue(parts, "year")),
      Number(partValue(parts, "month")) - 1,
      Number(partValue(parts, "day")),
      Number(partValue(parts, "hour")),
      Number(partValue(parts, "minute")),
      Number(partValue(parts, "second")),
    );
    const desired = Date.UTC(year, month - 1, day, hour, minute, second);
    const delta = desired - asUtc;
    utc += delta;
    if (delta === 0) break;
  }
  return new Date(utc);
}

export function parseCalendarDate(raw: string | undefined | null): { year: number; month: number; day: number } | null {
  const value = raw?.trim() ?? "";
  const match = DATE_ONLY.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    return null;
  }
  return { year, month, day };
}

/** End of the configured Argentine calendar day, or null if the value is missing or invalid. */
export function previasSeasonEnd(
  raw: string | undefined | null = process.env.PREVIAS_ACCESS_UNTIL,
): Date | null {
  const parsed = parseCalendarDate(raw);
  if (!parsed) return null;
  return zonedDateTime(parsed.year, parsed.month, parsed.day, 23, 59, 59, ARGENTINA_TZ);
}

export function isPreviasSeasonActive(
  now: Date = new Date(),
  raw: string | undefined | null = process.env.PREVIAS_ACCESS_UNTIL,
): boolean {
  const end = previasSeasonEnd(raw);
  return Boolean(end && end.getTime() >= now.getTime());
}

export function standardAccessUntil(now: Date = new Date()): Date {
  return new Date(now.getTime() + VALIDITY_DAYS * 24 * 60 * 60 * 1000);
}

/**
 * New purchase or enablement window.
 * Default: now + 15 days.
 * During the previas / Escuela de Verano season: the later of that window and
 * 23:59:59 ART on PREVIAS_ACCESS_UNTIL. Never shortens the 15-day access.
 */
export function computeNewAccessUntil(
  now: Date = new Date(),
  raw: string | undefined | null = process.env.PREVIAS_ACCESS_UNTIL,
): Date {
  const standard = standardAccessUntil(now);
  if (!isPreviasSeasonActive(now, raw)) return standard;
  const seasonEnd = previasSeasonEnd(raw);
  if (!seasonEnd) return standard;
  return seasonEnd.getTime() > standard.getTime() ? seasonEnd : standard;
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

export function accessUntilLabel(validUntil: string | Date, previasSeason: boolean): string {
  if (previasSeason) return accessDateLabel(validUntil);
  return `Vigencia fija: ${VALIDITY_DAYS} días corridos por materia.`;
}

export function resolveAccessWindow(input: {
  now?: Date;
  existingValidUntil?: string | Date | null;
  envValue?: string | null;
} = {}): AccessWindow {
  const now = input.now ?? new Date();
  const envValue = input.envValue === undefined ? process.env.PREVIAS_ACCESS_UNTIL : input.envValue;
  const previasSeason = isPreviasSeasonActive(now, envValue);
  if (isStillValid(input.existingValidUntil, now) && input.existingValidUntil) {
    const validUntil = toIso(input.existingValidUntil);
    return {
      validUntil,
      previasSeason,
      keptExisting: true,
      accessLabel: previasSeason
        ? accessDateLabel(validUntil)
        : `Vigencia fija: ${VALIDITY_DAYS} días corridos por materia.`,
    };
  }
  const validUntil = computeNewAccessUntil(now, envValue).toISOString();
  return {
    validUntil,
    previasSeason,
    keptExisting: false,
    accessLabel: accessUntilLabel(validUntil, previasSeason),
  };
}
