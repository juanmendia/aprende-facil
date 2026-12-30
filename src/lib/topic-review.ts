import { catalog, topicsFor, type Topic } from "@/lib/catalog";
import {
  approvedTopicIds,
  approvedTopicRecords,
  incompleteApprovals,
  isTopicApproved,
  isTopicPurchasable,
} from "@/lib/approved-topics";

export type ReviewStatus = "revisado_aprobado" | "proximamente";

export { approvedTopicIds, approvedTopicRecords, incompleteApprovals, isTopicApproved, isTopicPurchasable };

export function reviewStatusOf(topicId: string): ReviewStatus {
  return isTopicPurchasable(topicId) ? "revisado_aprobado" : "proximamente";
}

export function purchasableTopicsFor(subject: string, canonicalYear: number) {
  return topicsFor(subject, canonicalYear).filter((topic) => isTopicPurchasable(topic));
}

export function yearFullyApproved(subject: string, canonicalYear: number) {
  const topics = topicsFor(subject, canonicalYear);
  return topics.length > 0 && topics.every((topic) => isTopicPurchasable(topic));
}

export function unknownApprovedIds() {
  const known = new Set(catalog.topics.map((topic) => topic.id));
  return approvedTopicIds().filter((id) => !known.has(id));
}

export type { Topic };
