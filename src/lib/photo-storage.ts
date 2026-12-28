export function supabaseStorageConfigured() {
  return Boolean(process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

export function storageBucket() {
  return process.env.SUPABASE_STORAGE_BUCKET?.trim() || "exam-photos";
}

export async function uploadExamPhoto(path: string, bytes: Buffer, mime: string) {
  const base = process.env.SUPABASE_URL?.trim().replace(/\/$/, "") ?? "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  if (!base || !key) throw new Error("Supabase Storage is not configured");
  const bucket = storageBucket();
  const response = await fetch(`${base}/storage/v1/object/${bucket}/${path}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      apikey: key,
      "content-type": mime || "image/jpeg",
      "x-upsert": "false",
    },
    body: new Uint8Array(bytes),
  });
  if (!response.ok) {
    throw new Error("No se pudo guardar la foto en el almacenamiento.");
  }
  return `${bucket}/${path}`;
}
