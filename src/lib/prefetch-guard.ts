// B5: en WebKit, un prefetch de RSC cancelado al navegar rápido rechaza con «TypeError: Load failed».
// Next.js ya vuelve a pedir la página completa; solo se evita que quede como rechazo no manejado.
export function isPrefetchLoadFailure(reason: unknown) {
  if (!reason || typeof reason !== "object") return false;
  const error = reason as { name?: unknown; message?: unknown };
  if (error.name !== "TypeError" || typeof error.message !== "string") return false;
  return /^(Load failed|Failed to fetch|NetworkError when attempting to fetch resource\.?)$/i.test(error.message.trim());
}

export function isChunkLoadFailure(reason: unknown) {
  if (!reason) return false;
  if (typeof reason === "string") {
    return /ChunkLoadError|Loading chunk .* failed|Failed to load chunk/i.test(reason);
  }
  if (typeof reason !== "object") return false;
  const error = reason as { name?: unknown; message?: unknown };
  const name = typeof error.name === "string" ? error.name : "";
  const message = typeof error.message === "string" ? error.message : "";
  return name === "ChunkLoadError" || /ChunkLoadError|Loading chunk .* failed|Failed to load chunk/i.test(message);
}
