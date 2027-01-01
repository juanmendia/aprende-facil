import { safeNext } from "@/lib/safe-next";

export const STUDENT_HOME = "/alumno/mi-tablero";

export function afterLogin(next: string | null, studentOnly: boolean) {
  const destination = safeNext(next);
  if (studentOnly && destination === "/padre") return STUDENT_HOME;
  return destination;
}

export function dashboardTitle(owner: boolean, studentOnly: boolean) {
  if (owner) return "Panel del dueño";
  return studentOnly ? "Tu tablero" : "Tablero de la familia";
}
