import { redirect } from "next/navigation";
import { readAuth } from "@/lib/session";

export default async function AlumnoLayout({ children }: { children: React.ReactNode }) {
  const auth = await readAuth();
  if (!auth) redirect("/ingresar?next=/alumno");
  return children;
}
