import { sql } from "@/lib/db";
import { hashPassword, passwordProblem } from "@/lib/password";
import { configuredOwnerEmail, ensureOwnerAccount, normalizeEmail } from "@/lib/owner";
import { randomCode, randomId } from "@/lib/crypto";

async function storeOwnerPassword(email: string, password: string) {
  if (passwordProblem(password)) return;
  const existing = await sql<{ email: string }>("select email from owner_credentials where email = $1", [email]);
  if (existing[0]) return;
  const passwordHash = await hashPassword(password);
  await sql(
    `insert into owner_credentials (email, password_hash) values ($1, $2) on conflict (email) do nothing`,
    [email, passwordHash],
  );
}

async function ensureFamilyPassword(email: string, password: string, displayName: string) {
  if (passwordProblem(password)) return;
  const normalized = normalizeEmail(email);
  const account = (await sql<{ id: string }>("select id from accounts where email = $1", [normalized]))[0];
  if (!account) {
    await sql("insert into accounts (id, email, display_name, holder_code, is_owner) values ($1,$2,$3,$4,false)", [
      randomId("acc"),
      normalized,
      displayName,
      `AF-${randomCode(6)}`,
    ]);
  }
  const existing = await sql<{ email: string }>("select email from family_credentials where email = $1", [normalized]);
  if (existing[0]) return;
  const passwordHash = await hashPassword(password);
  await sql(
    `insert into family_credentials (email, password_hash) values ($1, $2) on conflict (email) do nothing`,
    [normalized, passwordHash],
  );
}

export async function applyRuntimeSecrets() {
  const ownerEmail = configuredOwnerEmail();
  const ownerPassword = process.env.OWNER_INITIAL_PASSWORD?.trim() ?? "";
  if (ownerEmail && ownerPassword) {
    await ensureOwnerAccount(ownerEmail);
    await storeOwnerPassword(ownerEmail, ownerPassword);
  }

  const qaAdminPassword = process.env.QA_ADMIN_PASSWORD?.trim() ?? "";
  if (qaAdminPassword) {
    const email = "qa-admin@aprendefacil.test";
    await ensureOwnerAccount(email, "QA Administrador");
    await storeOwnerPassword(email, qaAdminPassword);
  }

  const qaFamilyPassword = process.env.QA_FAMILY_PASSWORD?.trim() ?? "";
  if (qaFamilyPassword) {
    await ensureFamilyPassword("qa-familia@aprendefacil.test", qaFamilyPassword, "Familia QA");
  }
}
