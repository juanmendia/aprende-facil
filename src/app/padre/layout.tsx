import { redirect } from "next/navigation";
import { readAuth } from "@/lib/session";
import { isStudentOnlyAccount } from "@/lib/student-account";
import { STUDENT_HOME } from "@/lib/student-landing";

export default async function PadreLayout({ children }: { children: React.ReactNode }) {
  const auth = await readAuth();
  if (!auth) redirect("/ingresar?next=/padre");
  if (auth.role !== "padre" && !auth.owner) redirect("/alumno");
  if (await isStudentOnlyAccount(auth)) redirect(STUDENT_HOME);
  return children;
}
