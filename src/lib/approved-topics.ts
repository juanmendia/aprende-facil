import approvedJson from "@/data/approved-topics.json";
import reviewersJson from "@/data/reviewers.json";
import { getHandwrittenTopic } from "@/content";

export type TopicApproval = {
  id: string;
  revisor: string;
  fecha: string;
  commit: string;
};

export const KNOWN_REVIEWERS = reviewersJson.revisores;

function validIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function topicHasCompleteContent(topicId: string) {
  const topic = getHandwrittenTopic(topicId);
  if (!topic) return false;
  return (
    topic.content.practice.length >= 12 &&
    topic.content.diagnostic.length >= 4 &&
    topic.exams.A.items.length >= 6 &&
    topic.exams.B.items.length >= 6
  );
}

export function asApproval(entry: unknown): TopicApproval | null {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
  const row = entry as Record<string, unknown>;
  if (typeof row.id !== "string" || typeof row.revisor !== "string" || typeof row.fecha !== "string" || typeof row.commit !== "string") {
    return null;
  }
  const id = row.id;
  const revisor = row.revisor;
  const fecha = row.fecha;
  const commit = row.commit.toLowerCase();
  if (!id || id !== id.trim()) return null;
  if (!KNOWN_REVIEWERS.includes(revisor)) return null;
  if (!validIsoDate(fecha)) return null;
  if (!/^[0-9a-f]{7,40}$/.test(commit)) return null;
  if (!topicHasCompleteContent(id)) return null;
  return { id, revisor, fecha, commit };
}

export function approvedTopicRecords(): TopicApproval[] {
  return (approvedJson.revisado_aprobado ?? []).map(asApproval).filter((entry): entry is TopicApproval => Boolean(entry));
}

export function incompleteApprovals() {
  return (approvedJson.revisado_aprobado ?? []).filter((entry) => !asApproval(entry));
}

const approvedIds = new Set(approvedTopicRecords().map((entry) => entry.id));

export function approvedTopicIds() {
  return [...approvedIds];
}

export function isTopicApproved(topicId: string) {
  return approvedIds.has(topicId);
}

export function isTopicPurchasable(topic: string | { id: string }) {
  const id = typeof topic === "string" ? topic : topic.id;
  return isTopicApproved(id);
}

export function assertTopicServable(topicId: string, user: { owner?: boolean }) {
  if (user.owner) return true;
  return isTopicPurchasable(topicId);
}
