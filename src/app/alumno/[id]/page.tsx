import { getTopic } from "@/lib/catalog";
import { TopicStudy } from "./topic-study";

export default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // El título del temario es público: se usa como encabezado aunque el tema esté bloqueado.
  const catalogTitle = getTopic(id)?.title ?? "";
  return <TopicStudy catalogTitle={catalogTitle} />;
}
