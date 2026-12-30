import approvedJson from "@/data/approved-topics.json";
import { catalog, topicsFor, type Topic } from "@/lib/catalog";

export type ReviewStatus = "revisado_aprobado" | "proximamente";

const approvedIds = new Set(
  (approvedJson.revisado_aprobado ?? []).map((id) => String(id).trim()).filter(Boolean),
);

export function approvedTopicIds() {
  return [...approvedIds];
}

export function isTopicApproved(topicId: string) {
  return approvedIds.has(topicId);
}

export function reviewStatusOf(topicId: string): ReviewStatus {
  return isTopicApproved(topicId) ? "revisado_aprobado" : "proximamente";
}

export function isTopicPurchasable(topic: Topic | string) {
  const id = typeof topic === "string" ? topic : topic.id;
  return isTopicApproved(id);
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
