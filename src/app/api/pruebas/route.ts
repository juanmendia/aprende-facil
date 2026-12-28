import { requireAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { randomId } from "@/lib/crypto";
import { stripJpegExif } from "@/lib/exif";
import { bad, json } from "@/lib/http";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { supabaseStorageConfigured, uploadExamPhoto } from "@/lib/photo-storage";
import {
  PHOTO_ACCOUNT_MAX_BYTES,
  PHOTO_ACCOUNT_MAX_COUNT,
  PHOTO_GLOBAL_MAX_BYTES,
  PHOTO_GLOBAL_MAX_COUNT,
  PHOTO_MAX_BYTES,
  PHOTO_REQUEST_MAX_BYTES,
  photoQuotaMessage,
} from "@/lib/photo-quota";

type Usage = { n: number | string; bytes: number | string };

async function photoUsage(accountId?: string) {
  const usageSql = `select count(*)::int as n,
      coalesce(sum(case when image_bytes > 0 then image_bytes else coalesce(octet_length(image_anon), 0) end), 0) as bytes
     from exam_photos`;
  const rows = accountId
    ? await sql<Usage>(`${usageSql} where account_id = $1`, [accountId])
    : await sql<Usage>(usageSql);
  return {
    count: Number(rows[0]?.n ?? 0),
    bytes: Number(rows[0]?.bytes ?? 0),
  };
}

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo subir la foto desde ese origen.", 403);
  const gate = await requireAuth(request, "padre");
  if ("error" in gate && gate.error) return gate.error;
  const auth = gate.auth!;
  const uploads = await rateLimit(`foto:${auth.accountId}`, 8, 10 * 60_000);
  if (!uploads.ok) return bad("Subiste demasiadas fotos seguidas.", 429);

  const lengthHeader = request.headers.get("content-length");
  const length = Number(lengthHeader);
  if (!lengthHeader || !Number.isFinite(length) || length <= 0) return bad("No se pudo leer el tamaño de la foto.", 411);
  if (length > PHOTO_REQUEST_MAX_BYTES) return bad("La imagen es demasiado pesada.", 413);

  const globalBefore = await photoUsage();
  const accountBefore = await photoUsage(auth.accountId);
  if (globalBefore.count >= PHOTO_GLOBAL_MAX_COUNT || globalBefore.bytes >= PHOTO_GLOBAL_MAX_BYTES) {
    return bad("El almacenamiento de fotos llegó al tope. No se guardó la imagen.", 413);
  }
  if (accountBefore.count >= PHOTO_ACCOUNT_MAX_COUNT || accountBefore.bytes >= PHOTO_ACCOUNT_MAX_BYTES) {
    return bad("Esta cuenta alcanzó el tope de fotos guardadas.", 413);
  }

  const form = await request.formData();
  const consent = String(form.get("consent") ?? "") === "true";
  const covered = String(form.get("covered") ?? "") === "true";
  if (!consent || !covered) return bad("Hace falta el aviso de tapar nombre y firma, y el consentimiento del adulto.");

  const jurisdiction = String(form.get("jurisdiction") ?? "").trim();
  const locality = String(form.get("locality") ?? "").trim();
  const school = String(form.get("school") ?? "").trim();
  const year = Number(form.get("year"));
  const subject = String(form.get("subject") ?? "").trim();
  const instance = String(form.get("instance") ?? "").trim();
  const file = form.get("image");
  if (!jurisdiction || !locality || !school || !year || !subject || !instance) {
    return bad("Completá provincia, localidad, colegio, año, materia e instancia.");
  }
  if (!(file instanceof File)) return bad("Falta la foto de la prueba.");
  if (file.size > PHOTO_MAX_BYTES) return bad("La imagen es demasiado pesada.");

  const raw = Buffer.from(await file.arrayBuffer());
  const mime = file.type || "image/jpeg";
  const cleaned = mime.includes("jpeg") || mime.includes("jpg") ? stripJpegExif(raw) : raw;

  const globalNow = await photoUsage();
  const accountNow = await photoUsage(auth.accountId);
  const quota = photoQuotaMessage({
    accountCount: accountNow.count,
    accountBytes: accountNow.bytes,
    globalCount: globalNow.count,
    globalBytes: globalNow.bytes,
    incomingBytes: cleaned.length,
  });
  if (quota) return bad(quota, 413);

  const photoId = randomId("foto");
  let storagePath: string | null = null;
  let imageAnon: Buffer | null = cleaned;
  if (supabaseStorageConfigured()) {
    try {
      storagePath = await uploadExamPhoto(`${auth.accountId}/${photoId}.jpg`, cleaned, mime.includes("png") ? "image/png" : "image/jpeg");
      imageAnon = null;
    } catch {
      return bad("No se pudo guardar la foto.", 502);
    }
  }

  await sql(
    `insert into exam_photos
      (id, account_id, jurisdiction, locality, school, canonical_year, subject, instance, image_anon, mime, consent_adult, storage_path, image_bytes)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
    [
      photoId,
      auth.accountId,
      jurisdiction,
      locality,
      school,
      year,
      subject,
      instance,
      imageAnon,
      mime,
      true,
      storagePath,
      cleaned.length,
    ],
  );

  return json({
    ok: true,
    message: "La prueba quedó registrada de forma interna y anonimizada. No es visible para otras familias.",
  });
}
