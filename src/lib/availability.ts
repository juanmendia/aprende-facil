import { catalog } from "@/lib/catalog";
import { isTopicPurchasable } from "@/lib/approved-topics";

export type AvailabilityItem = {
  subject: string;
  subjectName: string;
  canonicalYear: number;
  title: string;
};

export function approvedAvailability(): AvailabilityItem[] {
  return catalog.topics
    .filter((topic) => isTopicPurchasable(topic.id))
    .map((topic) => ({
      subject: topic.subject,
      subjectName: catalog.subjects.find((item) => item.id === topic.subject)?.name ?? topic.subject,
      canonicalYear: topic.canonicalYear,
      title: topic.title,
    }));
}
