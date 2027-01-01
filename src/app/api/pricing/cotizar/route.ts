import { topicsFor, getTopic } from "@/lib/catalog";
import { isTopicPurchasable, yearFullyApproved } from "@/lib/topic-review";
import { quoteCart } from "@/lib/pricing";
import { readAuth } from "@/lib/session";
import { sql } from "@/lib/db";
import { bad, json, readJson } from "@/lib/http";
import { rateLimit, sameSiteWrite } from "@/lib/rate-limit";
import { resolveAccessWindow } from "@/lib/access-validity";
import { transferReady } from "@/lib/transfer";
import { mpVisible } from "@/lib/mercadopago";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return bad("No se pudo cotizar desde ese origen.", 403);
  const rl = await rateLimit("cotizar:all", 120, 60_000);
  if (!rl.ok) return bad("Demasiadas consultas de precio. Esperá un momento.", 429);

  const body = await readJson<{ subject?: string; canonicalYear?: number; topicIds?: string[] }>(request);
  if (!body?.subject || !body.canonicalYear || !Array.isArray(body.topicIds)) {
    return bad("Faltan materia, año o temas.");
  }

  const available = topicsFor(body.subject, body.canonicalYear);
  const allowed = new Set(available.filter((t) => isTopicPurchasable(t)).map((t) => t.id));
  const topicIds = body.topicIds.filter((id) => allowed.has(id));
  if (topicIds.length !== body.topicIds.length) {
    return bad("Solo se pueden cotizar temas revisados y aprobados de esa materia y año.");
  }
  if (!yearFullyApproved(body.subject, body.canonicalYear) && topicIds.length >= available.length) {
    return bad("Materia completa no está disponible hasta que todos los temas del año estén aprobados.");
  }
  for (const id of topicIds) {
    const topic = getTopic(id);
    if (!topic || topic.subject !== body.subject || topic.canonicalYear !== body.canonicalYear) {
      return bad("Hay un tema que no pertenece a esa materia y año.");
    }
  }

  const auth = await readAuth(request);
  let owned: string[] = [];
  let existingValidUntil: string | null = null;
  if (auth) {
    const rows = await sql<{ topic_id: string }>(
      "select topic_id from entitlements where account_id = $1 and subject = $2 and canonical_year = $3 and valid_until > now()",
      [auth.accountId, body.subject, body.canonicalYear],
    );
    owned = rows.map((r) => r.topic_id);
    const access = (
      await sql<{ valid_until: string }>(
        "select valid_until from subject_access where account_id = $1 and subject = $2 and canonical_year = $3",
        [auth.accountId, body.subject, body.canonicalYear],
      )
    )[0];
    existingValidUntil = access?.valid_until ?? null;
  }

  const quote = quoteCart({
    subject: body.subject,
    canonicalYear: body.canonicalYear,
    topicIds,
    ownedTopicIds: owned,
    subjectTopicCount: available.length,
  });
  const window = resolveAccessWindow({ existingValidUntil });
  return json({
    quote: {
      ...quote,
      validUntil: window.validUntil,
      previasSeason: window.previasSeason,
      accessLabel: window.accessLabel,
    },
    ownedTopicIds: owned,
    topicTitles: topicIds.map((id) => getTopic(id)?.title ?? id),
    transferReady: transferReady(),
    mpReady: mpVisible(request),
  });
}
