"use client";

import { useState } from "react";
import { Shell } from "@/components/Shell";
import { MathText } from "@/components/MathText";
import { deviceHeaders } from "@/lib/device";

export default function IntegradorPage() {
  const [exam, setExam] = useState<{ id: string; title: string; items: { id: string; statement: string; choices?: string[] }[] } | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    score: number;
    schoolGrade?: number;
    pointsEarned?: number;
    pointsTotal?: number;
    gradeScale?: { label: string };
  } | null>(null);
  const [error, setError] = useState("");

  async function start() {
    const res = await fetch("/api/alumno/simulacro", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({ action: "start", variant: "I" }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    setExam(data.exam);
  }

  async function submit() {
    if (!exam) return;
    const res = await fetch("/api/alumno/simulacro", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({ action: "submit", examId: exam.id, answers }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    setResult(data);
  }

  return (
    <Shell>
      <div className="study-lock">
        <h1 className="text-3xl">Simulacro integrador</h1>
        {error && <p className="mt-2 text-terra">{error}</p>}
        {!exam && (
          <button onClick={start} className="mt-4 rounded-xl bg-ink px-4 py-3 text-white">
            Empezar
          </button>
        )}
        {exam && !result && (
          <div className="mt-4 space-y-3">
            {exam.items.map((item) => (
              <section key={item.id} className="rounded-2xl bg-card p-4">
                <MathText text={item.statement} />
                <input
                  className="mt-2 w-full rounded-xl border px-3 py-2"
                  onChange={(e) => setAnswers((a) => ({ ...a, [item.id]: e.target.value }))}
                />
              </section>
            ))}
            <button onClick={submit} className="rounded-xl bg-study px-4 py-3 text-white">
              Entregar
            </button>
          </div>
        )}
        {result && (
          <div className="mt-4">
            <p className="text-2xl">
              Puntaje: {result.pointsEarned ?? 0} / {result.pointsTotal ?? 10}
            </p>
            <p className="mt-1 text-lg">
              Nota escolar: {result.schoolGrade ?? result.score} ({result.gradeScale?.label ?? "Escala 0 a 10"})
            </p>
          </div>
        )}
      </div>
    </Shell>
  );
}
