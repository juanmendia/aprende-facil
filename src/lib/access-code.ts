import { randomBytes } from "node:crypto";
import { sql } from "@/lib/db";
import { getTopic } from "@/lib/catalog";
import { accessDateLabel } from "@/lib/access-validity";
import { hashPassword, verifyPassword } from "@/lib/password";
import { sendMail } from "@/lib/password-reset";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateAccessCode(length = 9) {
  const size = Math.min(10, Math.max(8, length));
  const bytes = randomBytes(size);
  let out = "";
  for (let i = 0; i < size; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export function publicAppUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  return "https://aprende-facil.com.ar";
}

export function topicStudyEmailUrl(topicId: string) {
  const base = publicAppUrl();
  return `${base}/ingresar?next=${encodeURIComponent(`/alumno/${topicId}#explicacion`)}`;
}

export function accessMailText(input: {
  email: string;
  code: string;
  topics: string[];
  topicLinks?: { id: string; title: string; validUntil?: string }[];
  validUntil: string;
  added?: boolean;
}) {
  const base = publicAppUrl();
  const link = `${base}/ingresar`;
  const topicLine = input.topics.length ? input.topics.join(", ") : "los temas de tu compra";
  const intro = input.added
    ? "Se sumaron temas a tu cuenta de Aprende Fácil."
    : "Tu pago de Aprende Fácil quedó confirmado.";
  const directLines = (input.topicLinks ?? [])
    .filter((item) => item.id)
    .map((item) => `- ${item.title}: ${topicStudyEmailUrl(item.id)}${item.validUntil ? " (" + accessDateLabel(item.validUntil) + ")" : ""}`);
  const directBlock = directLines.length
    ? `\n\nEntrá directo a estudiar cada tema:\n${directLines.join("\n")}`
    : "";
  return `${intro}

Correo: ${input.email}
Código de acceso: ${input.code}
Temas: ${topicLine}
${accessDateLabel(input.validUntil)}
Ingreso: ${link}${directBlock}

El código funciona como contraseña.`;
}

export function whatsappHref(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function issueAccessCode(accountId: string, validUntil: string, regenerate: boolean) {
  const current = (
    await sql<{ access_code_hash: string | null; access_code_plain: string | null; access_code_until: string | null }>(
      "select access_code_hash, access_code_plain, access_code_until from accounts where id = $1",
      [accountId],
    )
  )[0];
  const keep = !regenerate && Boolean(current?.access_code_hash && current.access_code_plain);
  const code = keep ? current.access_code_plain! : generateAccessCode();
  const hash = keep ? current.access_code_hash! : await hashPassword(code);
  const until =
    current?.access_code_until && new Date(current.access_code_until).getTime() > new Date(validUntil).getTime()
      ? current.access_code_until
      : validUntil;
  await sql(
    "update accounts set access_code_hash = $2, access_code_plain = $3, access_code_until = $4 where id = $1",
    [accountId, hash, code, until],
  );
  return { code, validUntil: until, created: !keep };
}

export async function verifyAccessCode(email: string, code: string) {
  const row = (
    await sql<{ access_code_hash: string | null; access_code_until: string | null }>(
      "select access_code_hash, access_code_until from accounts where email = $1",
      [email],
    )
  )[0];
  if (!row?.access_code_hash) return { ok: false as const, expired: false };
  const matches = await verifyPassword(code, row.access_code_hash);
  if (!matches) return { ok: false as const, expired: false };
  if (!row.access_code_until || new Date(row.access_code_until).getTime() <= Date.now()) {
    return { ok: false as const, expired: true };
  }
  return { ok: true as const, expired: false };
}

export async function deliverAccessCode(input: {
  accountId: string;
  email: string;
  code: string;
  topicIds: string[];
  validUntil: string;
  topicValidity?: Record<string, string>;
  added?: boolean;
}) {
  const topicLinks = input.topicIds.map((id) => ({
    id,
    title: getTopic(id)?.title ?? id,
    validUntil: input.topicValidity?.[id],
  }));
  const topics = topicLinks.map((item) => item.title);
  const text = accessMailText({
    email: input.email,
    code: input.code,
    topics,
    topicLinks,
    validUntil: input.validUntil,
    added: input.added,
  });
  const emailed = await sendMail(input.email, "Tu código de acceso de Aprende Fácil", text);
  await sql(
    "update accounts set access_mail_status = $2, access_code_mailed_at = case when $2 = 'sent' then now() else access_code_mailed_at end where id = $1",
    [input.accountId, emailed ? "sent" : "failed"],
  );
  await purgeExpiredAccessCodePlain();
  return { emailed, text, topics };
}

export async function purgeExpiredAccessCodePlain() {
  await sql(
    `update accounts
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
        )`,
  );
}
