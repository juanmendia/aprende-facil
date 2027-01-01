// B5: en WebKit, un prefetch de RSC cancelado al navegar rápido rechaza con «TypeError: Load failed».
// Next.js ya vuelve a pedir la página completa; solo se evita que quede como rechazo no manejado.
export function isPrefetchLoadFailure(reason: unknown) {
  if (!reason || typeof reason !== "object") return false;
  const error = reason as { name?: unknown; message?: unknown };
  if (error.name !== "TypeError" || typeof error.message !== "string") return false;
  return /^(Load failed|Failed to fetch|NetworkError when attempting to fetch resource\.?)$/i.test(error.message.trim());
}
