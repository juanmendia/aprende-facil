import { ACTIVE_PROVINCE, catalog, publicTopic, subjectsFor, topicsFor, unitsFor, yearsFor } from "@/lib/catalog";
import { json, bad } from "@/lib/http";
import { yearFullyApproved } from "@/lib/topic-review";
import { isTopicPurchasable } from "@/lib/approved-topics";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const jurisdiction = url.searchParams.get("jurisdiction");
  const year = url.searchParams.get("year");
  const subject = url.searchParams.get("subject");
  const topicId = url.searchParams.get("topic");
  const orientation = url.searchParams.get("orientation") ?? "comun";
  const query = (url.searchParams.get("q") ?? "").trim().toLowerCase();

  if (!jurisdiction) {
    const availability = catalog.topics
      .filter((topic) => isTopicPurchasable(topic.id))
      .map((topic) => ({
        subject: topic.subject,
        subjectName: catalog.subjects.find((item) => item.id === topic.subject)?.name ?? topic.subject,
        canonicalYear: topic.canonicalYear,
        title: topic.title,
      }));
    return json({
      jurisdictions: catalog.jurisdictions.map((item) => ({
        id: item.id,
        name: item.name,
        scheme: item.scheme,
        active: item.id === ACTIVE_PROVINCE,
        label: item.id === ACTIVE_PROVINCE ? item.name : `${item.name} · Próximamente`,
      })),
      subjects: catalog.subjects,
      orientations: catalog.orientations,
      availability,
      topicCount: catalog.topics.length,
    });
  }

  const province = catalog.jurisdictions.find((item) => item.id === jurisdiction);
  if (!province) return bad("Provincia no reconocida.");
  if (province.id !== ACTIVE_PROVINCE) {
    return json({
      years: [],
      proximamente: true,
      message: "Próximamente. Por ahora el temario está disponible para La Pampa.",
    });
  }

  const years = yearsFor(jurisdiction);
  if (!years.length) return bad("Provincia no reconocida.");
  if (!year) return json({ years, orientations: catalog.orientations });

  const canonicalYear = Number(year);
  const mapping = years.find((y) => y.canonicalYear === canonicalYear);
  if (!mapping) return bad("Año no válido para esa provincia.");
  const chosenOrientation = canonicalYear >= 10 ? orientation : "comun";
  if (!subject) return json({ mapping, subjects: subjectsFor(canonicalYear, chosenOrientation), orientations: catalog.orientations });

  if (topicId) {
    const topic = topicsFor(subject, canonicalYear, chosenOrientation).find((t) => t.id === topicId);
    if (!topic) return bad("Tema no encontrado.", 404);
    return json({
      topic: publicTopic(topic, jurisdiction),
      includes: publicTopic(topic, jurisdiction).includes,
    });
  }

  let topics = topicsFor(subject, canonicalYear, chosenOrientation);
  if (query) {
    topics = topics.filter((topic) =>
      `${topic.title} ${topic.subtopics.join(" ")}`.toLowerCase().includes(query),
    );
  }
  const publicTopics = topics.map((t) => publicTopic(t, jurisdiction));
  return json({
    mapping,
    units: unitsFor(subject, canonicalYear, chosenOrientation),
    topics: publicTopics,
    coverage: {
      total: publicTopics.length,
      published: publicTopics.filter((t) => t.selectable).length,
      complete: yearFullyApproved(subject, canonicalYear),
      materiaCompletaAvailable: yearFullyApproved(subject, canonicalYear),
    },
  });
}
