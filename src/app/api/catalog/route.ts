import { catalog, publicTopic, topicsFor, unitsFor, yearsFor } from "@/lib/catalog";
import { json, bad } from "@/lib/http";
import { yearFullyApproved } from "@/lib/topic-review";
import { isTopicPurchasable } from "@/lib/approved-topics";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const jurisdiction = url.searchParams.get("jurisdiction");
  const year = url.searchParams.get("year");
  const subject = url.searchParams.get("subject");
  const topicId = url.searchParams.get("topic");

  if (!jurisdiction) {
    const availability = catalog.topics
      .filter((topic) => isTopicPurchasable(topic.id))
      .map((topic) => ({ subject: topic.subject, canonicalYear: topic.canonicalYear, title: topic.title }));
    return json({
      jurisdictions: catalog.jurisdictions,
      subjects: catalog.subjects,
      availability,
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
    const topic = topicsFor(subject, canonicalYear).find((t) => t.id === topicId);
    if (!topic) return bad("Tema no encontrado.", 404);
    return json({
      topic: publicTopic(topic, jurisdiction),
      includes: publicTopic(topic, jurisdiction).includes,
    });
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
