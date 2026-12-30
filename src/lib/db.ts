import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const cache = globalThis as unknown as {
  dbPool?: pg.Pool;
  dbLocal?: Promise<{ query: <T>(text: string, params?: unknown[]) => Promise<{ rows: T[] }> }>;
};

function isLocalHost(connectionString: string) {
  return /localhost|127\.0\.0\.1|\[::1\]/.test(connectionString);
}

export function pgConfig(connectionString: string): pg.ClientConfig {
  const sslDisabled = /sslmode=disable/i.test(connectionString);
  const remote = !isLocalHost(connectionString);
  return {
    connectionString,
    ssl: remote && !sslDisabled ? { rejectUnauthorized: false } : undefined,
  };
}

function productionRuntime() {
  const building =
    process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
  return !building && (process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL));
}

export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  if (databaseUrl !== "") {
    cache.dbPool ??= new pg.Pool({ ...pgConfig(databaseUrl), max: 5 });
    return (await cache.dbPool.query(text, params)).rows as T[];
  }
  if (productionRuntime()) {
    throw new Error("DATABASE_URL is required in production");
  }
  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  return (await (await cache.dbLocal).query<T>(text, params)).rows;
}

export async function closeLocalDb() {
  const current = cache.dbLocal;
  cache.dbLocal = undefined;
  if (!current) return;
  const db = (await current.catch(() => null)) as { close?: () => Promise<void> } | null;
  await db?.close?.().catch(() => undefined);
}

async function startLocal() {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite(process.env.NODE_ENV === "production" ? undefined : ".pglite");
  try {
    await db.exec("create table if not exists schema_migrations (name text primary key)");
    const done = new Set(
      (await db.query<{ name: string }>("select name from schema_migrations")).rows.map((row) => row.name),
    );
    const files = (await readdir("migrations").catch(() => [])).filter((file) => file.endsWith(".sql")).sort();
    for (const file of files.filter((name) => !done.has(name))) {
      const migration = await readFile(`migrations/${file}`, "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}
