import { sql } from "@/lib/db";
import { randomId } from "@/lib/crypto";

export async function rateLimit(bucket: string, limit: number, windowMs: number) {
  const since = new Date(Date.now() - windowMs).toISOString();
  const inserted = await sql<{ id: string }>(
    `insert into rate_events (id, bucket)
     select $1, $2
     where (
       select count(*) from rate_events
       where bucket = $2 and created_at > $3
     ) < $4
     returning id`,
    [randomId("rl"), bucket, since, limit],
  );
  if (!inserted[0]) return { ok: false as const, remaining: 0 };
  await sql("delete from rate_events where created_at < $1", [
    new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  ]);
  return { ok: true as const, remaining: limit - 1 };
}

export function sameSiteWrite(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  return Boolean(origin && origin !== "null");
}
