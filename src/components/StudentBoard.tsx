"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SchoolSelect } from "@/components/SchoolSelect";
import { deviceHeaders } from "@/lib/device";

type Student = {
  id: string;
  name: string;
  jurisdiction: string;
  canonical_year: number;
  orientation: string;
  school: string;
};

const YEARS = [
  [7, "1.º año"],
  [8, "2.º año"],
  [9, "3.º año"],
  [10, "4.º año"],
  [11, "5.º año"],
  [12, "6.º año"],
] as const;

function yearLabel(year: number) {
  return YEARS.find(([value]) => value === year)?.[1] ?? String(year);
}

function provinceLabel(id: string) {
  return id === "BA" ? "Buenos Aires" : "La Pampa";
}

const emptyForm = { name: "", jurisdiction: "LPA", canonicalYear: 7, orientation: "comun", school: "" };

export function StudentBoard({
  onStudents,
}: {
  onStudents?: (students: Student[], accountKind: string) => void;
}) {
  const [students, setStudents] = useState<Student[]>([]);
  const [accountKind, setAccountKind] = useState("familia");
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [catalog, setCatalog] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const onStudentsRef = useRef(onStudents);
  onStudentsRef.current = onStudents;

  const load = useCallback(async () => {
    const response = await fetch("/api/alumnos", { headers: deviceHeaders() });
    const data = await response.json();
    if (!response.ok) return;
    const next = (data.students ?? []) as Student[];
    setStudents(next);
    setAccountKind(data.accountKind ?? "familia");
    onStudentsRef.current?.(next, data.accountKind ?? "familia");
    const notes: Record<string, string> = {};
    for (const student of next) {
      const catalogResponse = await fetch(
        `/api/catalog?jurisdiction=${encodeURIComponent(student.jurisdiction)}&year=${student.canonical_year}&orientation=${encodeURIComponent(student.orientation)}`,
      );
      const catalogData = await catalogResponse.json();
      notes[student.id] = catalogData.proximamente
        ? catalogData.message
        : `${(catalogData.subjects ?? []).map((item: { name: string }) => item.name).join(", ") || "Sin materias para este año"}`;
    }
    setCatalog(notes);
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  function startEdit(student?: Student) {
    setError("");
    if (!student) {
      setForm(emptyForm);
      setEditing("new");
      return;
    }
    setForm({
      name: student.name,
      jurisdiction: student.jurisdiction,
      canonicalYear: student.canonical_year,
      orientation: student.orientation,
      school: student.school,
    });
    setEditing(student.id);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/alumnos", {
      method: editing === "new" ? "POST" : "PATCH",
      headers: { ...deviceHeaders(), "content-type": "application/json" },
      body: JSON.stringify(editing === "new" ? form : { id: editing, ...form }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) return setError(data.error);
    setEditing(null);
    await load();
  }

  async function remove(id: string) {
    setBusy(true);
    const response = await fetch(`/api/alumnos?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: deviceHeaders(),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) return setError(data.error);
    await load();
  }

  const family = accountKind !== "alumno";

  return (
    <section className="mt-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl">{family ? "Alumnos" : "Tu cursada"}</h2>
        {family && (
          <button type="button" className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-sm text-white" onClick={() => startEdit()}>
            Agregar hijo/alumno
          </button>
        )}
      </div>
      {error && <p className="text-sm text-terra">{error}</p>}
      {students.map((student) => (
        <article key={student.id} className="rounded-2xl bg-card p-4">
          <p className="break-words font-semibold">{student.name}</p>
          <p className="mt-1 break-words text-sm text-muted">
            {provinceLabel(student.jurisdiction)} · {yearLabel(student.canonical_year)}
            {student.canonical_year >= 10 ? ` · ${student.orientation === "comun" ? "Formación general" : student.orientation}` : ""}
            {student.school ? ` · ${student.school}` : ""}
          </p>
          <p className="mt-2 break-words text-sm">{catalog[student.id] ?? "Cargando el temario…"}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href={`/?jurisdiction=${student.jurisdiction}&year=${student.canonical_year}&orientation=${encodeURIComponent(student.orientation)}#catalogo`}
              className="inline-flex min-h-11 items-center rounded-xl bg-paper px-3 text-sm"
            >
              Ver temario
            </Link>
            <button type="button" className="inline-flex min-h-11 items-center rounded-xl bg-paper px-3 text-sm" onClick={() => startEdit(student)}>
              Editar
            </button>
            {family && students.length > 1 && (
              <button type="button" className="inline-flex min-h-11 items-center rounded-xl bg-paper px-3 text-sm" onClick={() => remove(student.id)} disabled={busy}>
                Quitar
              </button>
            )}
          </div>
        </article>
      ))}
      {editing && (
        <form onSubmit={save} className="space-y-3 rounded-2xl bg-card p-4">
          <h3 className="text-xl">{editing === "new" ? "Nuevo alumno" : "Editar alumno"}</h3>
          <label className="block text-sm">
            Nombre o apodo
            <input className="mt-1 min-h-11 w-full rounded-xl border px-3 py-3" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label className="block text-sm">
            Provincia
            <select className="mt-1 min-h-11 w-full rounded-xl border px-3 py-3" value={form.jurisdiction} onChange={(e) => setForm({ ...form, jurisdiction: e.target.value })}>
              <option value="LPA">La Pampa</option>
              <option value="BA">Buenos Aires · Próximamente</option>
            </select>
          </label>
          <label className="block text-sm">
            Año
            <select className="mt-1 min-h-11 w-full rounded-xl border px-3 py-3" value={form.canonicalYear} onChange={(e) => setForm({ ...form, canonicalYear: Number(e.target.value), orientation: Number(e.target.value) >= 10 ? form.orientation : "comun" })}>
              {YEARS.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          {form.canonicalYear >= 10 && (
            <label className="block text-sm">
              Orientación
              <select className="mt-1 min-h-11 w-full rounded-xl border px-3 py-3" value={form.orientation} onChange={(e) => setForm({ ...form, orientation: e.target.value })}>
                <option value="comun">Formación general</option>
                <option value="Ciencias Naturales">Ciencias Naturales</option>
                <option value="Informática">Informática</option>
              </select>
            </label>
          )}
          <SchoolSelect province={form.jurisdiction} value={form.school} onChange={(school) => setForm({ ...form, school })} />
          <div className="flex flex-wrap gap-2">
            <button className="inline-flex min-h-11 items-center rounded-xl bg-study px-4 text-white" disabled={busy}>Guardar</button>
            <button type="button" className="inline-flex min-h-11 items-center rounded-xl bg-paper px-4" onClick={() => setEditing(null)}>Cancelar</button>
          </div>
        </form>
      )}
    </section>
  );
}
