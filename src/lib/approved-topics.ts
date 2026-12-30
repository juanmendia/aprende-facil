import approvedJson from "@/data/approved-topics.json";

export type TopicApproval = {
  id: string;
  revisor: string;
  fecha: string;
  commit: string;
};

function asApproval(entry: unknown): TopicApproval | null {
  if (!entry || typeof entry !== "object") return null;
  const row = entry as Record<string, unknown>;
  const id = String(row.id ?? "").trim();
  const revisor = String(row.revisor ?? "").trim();
  const fecha = String(row.fecha ?? "").trim();
  const commit = String(row.commit ?? "").trim();
  if (!id || !revisor || !fecha || !commit) return null;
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
