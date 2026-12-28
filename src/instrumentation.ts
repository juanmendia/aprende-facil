export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { applyRuntimeSecrets } = await import("@/lib/runtime-secrets");
  await applyRuntimeSecrets().catch(() => undefined);
}
