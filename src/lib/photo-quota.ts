export const PHOTO_MAX_BYTES = 6_000_000;
export const PHOTO_REQUEST_MAX_BYTES = 7_000_000;
export const PHOTO_ACCOUNT_MAX_COUNT = 40;
export const PHOTO_ACCOUNT_MAX_BYTES = 20_000_000;
export const PHOTO_GLOBAL_MAX_COUNT = 500;
export const PHOTO_GLOBAL_MAX_BYTES = 200_000_000;

export function photoQuotaMessage(input: {
  accountCount: number;
  accountBytes: number;
  globalCount: number;
  globalBytes: number;
  incomingBytes: number;
}) {
  if (input.incomingBytes > PHOTO_MAX_BYTES) return "La imagen es demasiado pesada.";
  if (input.accountCount >= PHOTO_ACCOUNT_MAX_COUNT || input.accountBytes + input.incomingBytes > PHOTO_ACCOUNT_MAX_BYTES) {
    return "Esta cuenta alcanzó el tope de fotos guardadas.";
  }
  if (input.globalCount >= PHOTO_GLOBAL_MAX_COUNT || input.globalBytes + input.incomingBytes > PHOTO_GLOBAL_MAX_BYTES) {
    return "El almacenamiento de fotos llegó al tope. No se guardó la imagen.";
  }
  return null;
}
