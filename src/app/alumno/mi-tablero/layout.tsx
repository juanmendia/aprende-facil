import { redirect } from "next/navigation";
import { readAuth } from "@/lib/session";
import { isStudentOnlyAccount } from "@/lib/student-account";

export default async function StudentDashboardLayout({ children }: { children: React.ReactNode }) {
  const auth = await readAuth();
  if (!auth) redirect("/ingresar?next=/alumno/mi-tablero");
  if (!(await isStudentOnlyAccount(auth))) redirect(auth.role === "padre" || auth.owner ? "/padre" : "/alumno");
  return children;
}
