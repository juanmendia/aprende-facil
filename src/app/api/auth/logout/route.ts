import { cookies } from "next/headers";
import { sql } from "@/lib/db";
import { sha256 } from "@/lib/crypto";
import { bad, json } from "@/lib/http";
import { sameSiteWrite } from "@/lib/rate-limit";
import { readSignedSessionToken, SESSION_COOKIE } from "@/lib/session";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo cerrar la sesión desde ese origen.", 403);
  const jar = await cookies();
  const signed = jar.get(SESSION_COOKIE)?.value;
  const token = signed ? readSignedSessionToken(signed) : null;
  if (token) {
    await sql("delete from sessions where token_hash = $1", [sha256(token)]);
  }
  jar.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: new Date(0), maxAge: 0 });
  return json({ ok: true });
}
