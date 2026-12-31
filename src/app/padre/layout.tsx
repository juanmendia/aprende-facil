import { redirect } from "next/navigation";
import { readAuth } from "@/lib/session";

export default async function PadreLayout({ children }: { children: React.ReactNode }) {
  const auth = await readAuth();
  if (!auth) redirect("/ingresar?next=/padre");
  if (auth.role !== "padre" && !auth.owner) redirect("/alumno");
  return children;
}
