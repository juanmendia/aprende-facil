import { catalog, publicTopic, topicsFor, unitsFor, yearsFor } from "@/lib/catalog";
import { getPublicPreview } from "@/lib/pedagogy";
import { json, bad } from "@/lib/http";
import { yearFullyApproved } from "@/lib/topic-review";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const jurisdiction = url.searchParams.get("jurisdiction");
  const year = url.searchParams.get("year");
  const subject = url.searchParams.get("subject");
  const topicId = url.searchParams.get("topic");

  if (!jurisdiction) {
    return json({
      jurisdictions: catalog.jurisdictions,
      subjects: catalog.subjects,
    });
  }

  const years = yearsFor(jurisdiction);
  if (!years.length) return bad("Provincia no reconocida.");
  if (!year) return json({ years });

  const canonicalYear = Number(year);
  const mapping = years.find((y) => y.canonicalYear === canonicalYear);
  if (!mapping) return bad("Año no válido para esa provincia.");
  if (!subject) return json({ mapping, subjects: catalog.subjects });

  if (topicId) {
    const preview = getPublicPreview(topicId);
    const topic = topicsFor(subject, canonicalYear).find((t) => t.id === topicId);
    if (!topic || !preview) return bad("Tema no encontrado.", 404);
    return json({ topic: publicTopic(topic, jurisdiction), preview });
  }

  const topics = topicsFor(subject, canonicalYear).map((t) => publicTopic(t, jurisdiction));
  return json({
    mapping,
    units: unitsFor(subject, canonicalYear),
    topics,
    coverage: {
      total: topics.length,
      published: topics.filter((t) => t.selectable).length,
      complete: yearFullyApproved(subject, canonicalYear),
      materiaCompletaAvailable: yearFullyApproved(subject, canonicalYear),
    },
  });
}
