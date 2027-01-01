"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Figure } from "@/components/Figure";
import { MathText } from "@/components/MathText";
import { deviceHeaders } from "@/lib/device";

type Item = {
  id: string;
  statement: string;
  answerType: string;
  choices?: string[];
  fields?: { rol: string; label: string }[];
  hints: string[];
  level?: string;
  figure?: string;
  steps?: { id: string; prompt: string; points: number }[];
  selfCheck?: boolean | { prompt: string };
  minWords?: number | null;
};
type Content = {
  summary60s: string;
  microSteps: { title: string; body: string; figure?: string }[];
  workedExamples: { title: string; body: string; figure?: string }[];
  typicalErrors: string[];
  practice: Item[];
  cheatSheet: string;
  miniCheck: Item[];
  diagnostic: Item[];
  readings?: { id: string; title: string; source: string; kind: string; body: string }[];
};
type Exam = {
  id: string;
  title: string;
  suggestedMinutes: number;
  items: {
    id: string;
    statement: string;
    choices?: string[];
    fields?: { rol: string; label: string }[];
    minWords?: number | null;
    selfCheck?: boolean | { prompt: string };
    points?: number | null;
    figure?: string;
    steps?: { id: string; prompt: string; points: number }[];
  }[];
};

const MODES = [
  ["diagnostico", "Diagnóstico"],
  ["explicame", "Explicame paso a paso"],
  ["pistas", "Guiame con pistas"],
  ["practica", "Práctica guiada"],
  ["repaso", "Repaso exprés"],
  ["simulacro", "Simulacro"],
] as const;

function SelfCheckPanel({ topicId, itemId, prompt }: { topicId: string; itemId: string; prompt: string }) {
  const [text, setText] = useState("");
  const [rubric, setRubric] = useState<string[] | null>(null);
  const [model, setModel] = useState("");
  const [marks, setMarks] = useState<Record<number, boolean>>({});
  return (
    <section className="mt-4 rounded-xl border border-[#e6e0d4] bg-paper p-3">
      <p className="text-sm font-semibold">Justificación escrita · autoevaluación</p>
      <MathText className="mt-2 text-sm" text={prompt} />
      <textarea
        className="mt-2 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
        rows={4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Escribí tu justificación"
      />
      <button
        className="mt-2 rounded-xl bg-ink px-4 py-2 text-white disabled:opacity-50"
        disabled={!text.trim()}
        onClick={async () => {
          const res = await fetch("/api/alumno/practica", {
            method: "POST",
            headers: deviceHeaders(),
            body: JSON.stringify({ topicId, itemId, revealSelfCheck: true }),
          });
          const data = await res.json();
          setRubric(data.rubric ?? []);
          setModel("");
        }}
      >
        Ver rúbrica y respuesta modelo
      </button>
      {rubric && (
        <div className="mt-3 text-sm">
          <p className="text-muted">Esta autoevaluación no suma puntos a la nota automática.</p>
          {rubric.map((line, index) => (
            <label key={line} className="mt-2 flex gap-2">
              <input
                type="checkbox"
                checked={Boolean(marks[index])}
                onChange={(e) => setMarks((prev) => ({ ...prev, [index]: e.target.checked }))}
              />
              <MathText text={line} />
            </label>
          ))}
          <MathText className="mt-3" text={model} />
        </div>
      )}
    </section>
  );
}

export function TopicStudy({ catalogTitle }: { catalogTitle: string }) {
  const params = useParams<{ id: string }>();
  const [mode, setMode] = useState<(typeof MODES)[number][0]>("diagnostico");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState<Content | null>(null);
  const [watermark, setWatermark] = useState("");
  const [exams, setExams] = useState<{ A: { done: boolean }; B: { done: boolean } } | null>(null);
  const [error, setError] = useState("");
  const [hintLevel, setHintLevel] = useState(0);
  const [hint, setHint] = useState("");
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [level, setLevel] = useState("base");
  const [itemIndex, setItemIndex] = useState(0);
  const [exam, setExam] = useState<Exam | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [clock, setClock] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [stepAnswers, setStepAnswers] = useState<Record<string, string>>({});
  const [checkAnswers, setCheckAnswers] = useState<Record<string, string>>({});
  const [checkFeedback, setCheckFeedback] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    score: number;
    schoolGrade?: number | { value: number; scale: string; label: string };
    schoolGradeDetail?: { value: number; scale: string; label: string };
    pointsEarned?: number;
    pointsTotal?: number;
    gradeScale?: { label: string; requireMinimumOne: boolean };
    correct: number;
    total: number;
    diagnosis: Record<string, number>;
    detail: {
      id: string;
      ok: boolean;
      explanation: string;
      selfCheck?: boolean;
      rubric?: { criteria: { name: string; description: string }[]; modelAnswer: string; fragment?: string; minWords: number } | null;
    }[];
  } | null>(null);
  const [rubricChecks, setRubricChecks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch(`/api/alumno/tema/${params.id}`, { headers: deviceHeaders() })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) {
          setError(d.error || "Este tema no está habilitado.");
          return;
        }
        setTitle(d.topic.title);
        setContent(d.content);
        setWatermark(d.watermark);
        setExams(d.exams);
      })
      .catch((e) => setError(e.message));
  }, [params.id]);

  useEffect(() => {
    if (!content) return;
    if (window.location.hash === "#explicacion") {
      document.getElementById("explicacion")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [content]);

  useEffect(() => {
    if (!clock || !exam || result) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [clock, exam, result]);

  const practiceItems = useMemo(() => {
    if (!content) return [];
    return content.practice.filter((p) => p.level === level);
  }, [content, level]);
  const practiceItem = practiceItems[itemIndex] ?? practiceItems[0] ?? null;

  async function askHint() {
    if (!practiceItem) return;
    const next = Math.min(4, hintLevel + 1);
    const res = await fetch("/api/alumno/practica", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({ topicId: params.id, itemId: practiceItem.id, hintLevel: next }),
    });
    const data = await res.json();
    setHintLevel(next);
    setHint(data.hint ?? "");
  }

  async function check() {
    if (!practiceItem) return;
    const res = await fetch("/api/alumno/practica", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({
        topicId: params.id,
        itemId: practiceItem.id,
        answer,
        stepAnswers: Object.fromEntries((practiceItem.steps ?? []).map((step) => [step.id, stepAnswers[step.id] ?? ""])),
      }),
    });
    const data = await res.json();
    setFeedback(data.ok ? `Bien. ${data.explanation}` : data.explanation);
    if (data.rubric) {
      setFeedback(
        `${data.explanation} Rúbrica: ${data.rubric.criteria.map((c: { name: string; description: string }) => `${c.name}: ${c.description}`).join(" ")} Modelo: ${data.rubric.modelAnswer}`,
      );
    }
  }

  async function startExam(variant: "A" | "B") {
    const res = await fetch("/api/alumno/simulacro", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({ action: "start", topicId: params.id, variant }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    setExam(data.exam);
    setResult(null);
    setSeconds(0);
  }

  async function submitExam() {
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
      <div className="study-lock max-w-full overflow-x-clip">
        {!error && watermark && <div className="watermark" />}
        {!error && watermark && (
          <p className="break-words text-xs text-muted">Material de uso personal · cuenta {watermark}</p>
        )}
        <h1 className="break-words text-3xl">{title || catalogTitle || "Tema no encontrado"}</h1>
        {error && (
          <div className="mt-4 rounded-2xl bg-card p-4">
            <p className="text-terra">Este tema todavía no está habilitado en tu cuenta. Para ver el contenido, compralo desde el catálogo.</p>
            <Link prefetch={false} href="/#catalogo" className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-white">
              Comprar este tema
            </Link>
          </div>
        )}
        {content && content.practice.length === 0 && (
          <p className="mt-4 rounded-2xl bg-card p-4 text-sm text-muted">
            Este tema está en revisión pedagógica. Todavía no hay explicación, práctica ni simulacros aprobados.
          </p>
        )}

        {content && (
          <section id="explicacion" aria-labelledby="explicacion-tema" className="mt-5 space-y-4">
            <h2 id="explicacion-tema" className="text-2xl">Explicación del tema</h2>
            <section className="rounded-2xl bg-card p-4">
              <h3 className="text-xl">Resumen de 60 segundos</h3>
              <MathText className="mt-2" text={content.summary60s} />
            </section>
            {content.readings?.map((reading) => (
              <section key={reading.id} className="rounded-2xl bg-card p-4">
                <h3 className="text-lg">{reading.title}</h3>
                <p className="text-xs text-muted">{reading.source}</p>
                <MathText className="mt-2 whitespace-pre-wrap" text={reading.body} />
              </section>
            ))}
            {content.microSteps.map((s) => (
              <section key={s.title} className="rounded-2xl bg-card p-4">
                <h3 className="text-lg">{s.title}</h3>
                <MathText className="mt-2" text={s.body} />
                <Figure svg={s.figure} />
              </section>
            ))}
            {content.workedExamples.map((s) => (
              <section key={s.title} className="rounded-2xl bg-card p-4">
                <h3 className="text-lg">{s.title}</h3>
                <MathText className="mt-2" text={s.body} />
                <Figure svg={s.figure} />
              </section>
            ))}
            <section className="rounded-2xl bg-card p-4">
              <h3 className="text-lg">Ojo con esto en la prueba</h3>
              <ul className="mt-2 list-disc pl-5">
                {content.typicalErrors.map((e) => (
                  <li key={e}>
                    <MathText text={e} />
                  </li>
                ))}
              </ul>
            </section>
            <section className="rounded-2xl border border-amber bg-[#fff8ea] p-4">
              <h3 className="text-lg">Machete legal</h3>
              <p className="text-xs text-muted">Solo visible en la app. No se descarga ni se imprime.</p>
              <MathText className="mt-2" text={content.cheatSheet} />
            </section>
          </section>
        )}

        {!error && (
          <section id="practica" aria-labelledby="practica-tema" className="mt-8">
            <h2 id="practica-tema" className="text-2xl">Practicá</h2>
            <div className="mt-3 flex max-w-full flex-wrap gap-2 pb-2">
              {MODES.map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => {
                    if (id === "explicame") {
                      document.getElementById("explicacion")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                    setMode(id);
                  }}
                  className={`inline-flex min-h-11 items-center rounded-full px-3 py-2 text-sm ${mode === id ? "bg-ink text-white" : "bg-card"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
        )}

        {content && mode === "diagnostico" && (
          <div className="mt-4 space-y-3">
            {content.diagnostic.length === 0 && <p className="text-sm text-muted">Este tema todavía no tiene diagnóstico.</p>}
            {content.diagnostic.map((item, index) => (
              <section key={item.id} className="rounded-2xl bg-card p-4">
                <p className="mb-1 text-xs text-muted">Ítem {index + 1} de {content.diagnostic.length}</p>
                <MathText text={item.statement} />
                <Figure svg={item.figure} />
                <input
                  className="mt-3 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                  value={checkAnswers[item.id] ?? ""}
                  onChange={(e) => setCheckAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))}
                  placeholder="Tu respuesta"
                />
                <button
                  className="mt-3 rounded-xl bg-ink px-4 py-2 text-white"
                  onClick={async () => {
                    const res = await fetch("/api/alumno/practica", {
                      method: "POST",
                      headers: deviceHeaders(),
                      body: JSON.stringify({ topicId: params.id, itemId: item.id, answer: checkAnswers[item.id] ?? "" }),
                    });
                    const data = await res.json();
                    setCheckFeedback((prev) => ({
                      ...prev,
                      [item.id]: data.ok ? `Bien. ${data.explanation}` : data.explanation,
                    }));
                  }}
                >
                  Comprobar
                </button>
                {checkFeedback[item.id] && <MathText className="mt-2 text-sm" text={checkFeedback[item.id]} />}
              </section>
            ))}
          </div>
        )}



        {content && (mode === "pistas" || mode === "practica") && practiceItem && (
          <div className="mt-4 rounded-2xl bg-card p-4">
            {mode === "practica" && (
              <div className="mb-3 flex gap-2">
                    {[
                      ["base", "Base"],
                      ["estandar", "Estándar"],
                      ["desafio", "Desafío"],
                    ].map(([lv, label]) => (
                  <button
                    key={lv}
                    className={`rounded-full px-3 py-1 text-sm ${level === lv ? "bg-study text-white" : "bg-paper"}`}
                    onClick={() => {
                      setLevel(lv);
                      setItemIndex(0);
                      setHint("");
                      setHintLevel(0);
                      setFeedback("");
                      setAnswer("");
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <p className="mb-2 text-xs text-muted">
              Ejercicio {Math.min(itemIndex + 1, practiceItems.length)} de {practiceItems.length} en este nivel
            </p>
            <MathText text={practiceItem.statement} />
            <Figure svg={practiceItem.figure} />
            {practiceItem.steps?.length ? (
              practiceItem.steps.map((step) => (
                <label key={step.id} className="mt-3 block text-sm">
                  <MathText text={step.prompt} />
                  <input
                    className="mt-1 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                    value={stepAnswers[step.id] ?? ""}
                    onChange={(e) => setStepAnswers((prev) => ({ ...prev, [step.id]: e.target.value }))}
                  />
                </label>
              ))
            ) : practiceItem.choices ? (
              <div className="mt-3 space-y-2">
                {practiceItem.choices.map((c) => (
                  <button
                    key={c}
                    onClick={() => setAnswer(c)}
                    className={`block w-full rounded-xl border px-3 py-2 text-left ${answer === c ? "border-study" : "border-[#eee7da]"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            ) : practiceItem.fields?.length ? (
              <div className="mt-3 space-y-2">
                {practiceItem.fields.map((field) => (
                  <label key={field.rol} className="block text-sm">
                    {field.label}
                    <input
                      className="mt-1 w-full rounded-xl border border-[#e6e0d4] px-3 py-2"
                      value={(() => {
                        try {
                          return (JSON.parse(answer || "{}") as Record<string, string>)[field.rol] ?? "";
                        } catch {
                          return "";
                        }
                      })()}
                      onChange={(e) => {
                        let current: Record<string, string> = {};
                        try {
                          current = JSON.parse(answer || "{}") as Record<string, string>;
                        } catch {
                          current = {};
                        }
                        setAnswer(JSON.stringify({ ...current, [field.rol]: e.target.value }));
                      }}
                    />
                  </label>
                ))}
              </div>
            ) : practiceItem.selfCheck || (practiceItem.minWords ?? 0) > 20 ? (
              <textarea
                className="mt-3 min-h-40 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder={practiceItem.minWords ? `Escribí al menos ${practiceItem.minWords} palabras` : "Tu respuesta"}
              />
            ) : (
              <input
                className="mt-3 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Tu respuesta"
              />
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={askHint} disabled={hintLevel >= 4} className="min-h-11 rounded-xl bg-paper px-4 py-2 disabled:opacity-50">
                {hintLevel >= 4 ? "Ya viste las 4 pistas" : `Pedir pista ${hintLevel + 1}/4`}
              </button>
              <button onClick={check} className="min-h-11 rounded-xl bg-ink px-4 py-2 text-white">
                Comprobar
              </button>
            </div>
            {hint && <MathText className="mt-3 text-sm text-muted" text={hint} />}
            {feedback && <MathText className="mt-2 text-sm" text={feedback} />}
            {practiceItem.selfCheck && typeof practiceItem.selfCheck === "object" && (
              <SelfCheckPanel topicId={params.id} itemId={practiceItem.id} prompt={practiceItem.selfCheck.prompt} />
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                className="min-h-11 rounded-xl bg-paper px-4 py-2 disabled:opacity-50"
                disabled={itemIndex <= 0}
                onClick={() => {
                  setItemIndex((n) => Math.max(0, n - 1));
                  setHint("");
                  setHintLevel(0);
                  setFeedback("");
                  setAnswer("");
                }}
              >
                Anterior
              </button>
              <button
                className="min-h-11 rounded-xl bg-paper px-4 py-2 disabled:opacity-50"
                disabled={itemIndex >= practiceItems.length - 1}
                onClick={() => {
                  setItemIndex((n) => Math.min(practiceItems.length - 1, n + 1));
                  setHint("");
                  setHintLevel(0);
                  setFeedback("");
                  setAnswer("");
                }}
              >
                Siguiente
              </button>
            </div>
          </div>
        )}

        {content && mode === "repaso" && (
          <div className="mt-4 space-y-3">
            <section className="rounded-2xl bg-card p-4">
              <MathText text={content.cheatSheet} />
            </section>
            {content.miniCheck.map((item) => (
              <section key={item.id} className="rounded-2xl bg-card p-4">
                <MathText text={item.statement} />
                <Figure svg={item.figure} />
                {item.steps?.length ? (
                  item.steps.map((step) => (
                    <label key={step.id} className="mt-3 block text-sm">
                      <MathText text={step.prompt} />
                      <input
                        className="mt-1 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                        value={checkAnswers[`${item.id}::${step.id}`] ?? ""}
                        onChange={(e) =>
                          setCheckAnswers((prev) => ({ ...prev, [`${item.id}::${step.id}`]: e.target.value }))
                        }
                      />
                    </label>
                  ))
                ) : (
                  <input
                    className="mt-3 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                    value={checkAnswers[item.id] ?? ""}
                    onChange={(e) => setCheckAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="Tu respuesta"
                  />
                )}
                <button
                  className="mt-3 rounded-xl bg-ink px-4 py-2 text-white"
                  onClick={async () => {
                    const res = await fetch("/api/alumno/practica", {
                      method: "POST",
                      headers: deviceHeaders(),
                      body: JSON.stringify({
                        topicId: params.id,
                        itemId: item.id,
                        answer: checkAnswers[item.id] ?? "",
                        stepAnswers: Object.fromEntries(
                          (item.steps ?? []).map((step) => [step.id, checkAnswers[`${item.id}::${step.id}`] ?? ""]),
                        ),
                      }),
                    });
                    const data = await res.json();
                    setCheckFeedback((prev) => ({
                      ...prev,
                      [item.id]: data.ok ? `Bien. ${data.explanation}` : data.explanation,
                    }));
                  }}
                >
                  Comprobar
                </button>
                {checkFeedback[item.id] && <MathText className="mt-2 text-sm" text={checkFeedback[item.id]} />}
              </section>
            ))}
          </div>
        )}

        {!error && mode === "simulacro" && (
          <div className="mt-4 space-y-3">
            {!exam && (
              <div className="rounded-2xl bg-card p-4">
                <p className="text-sm text-muted">Cada tema incluye 2 simulacros. No se pueden reiniciar.</p>
                <label className="mt-3 flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={clock} onChange={(e) => setClock(e.target.checked)} />
                  Usar reloj
                </label>
                <div className="mt-3 flex gap-2">
                  <button
                    disabled={exams?.A.done}
                    onClick={() => startExam("A")}
                    className="rounded-xl bg-ink px-4 py-2 text-white disabled:opacity-40"
                  >
                    Simulacro A
                  </button>
                  <button
                    disabled={exams?.B.done}
                    onClick={() => startExam("B")}
                    className="rounded-xl bg-study px-4 py-2 text-white disabled:opacity-40"
                  >
                    Simulacro B
                  </button>
                </div>
              </div>
            )}
            {exam && !result && (
              <div className="space-y-3">
                {clock && <p className="text-sm">Tiempo: {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</p>}
                <p className="text-sm font-semibold">{exam.title}</p>
                {exam.items.map((item, index) => (
                  <section key={item.id} className="rounded-2xl bg-card p-4">
                    <p className="mb-1 text-xs text-muted">
                      Pregunta {index + 1} de {exam.items.length}
                      {item.points != null ? ` · ${item.points} punto${item.points === 1 ? "" : "s"}` : ""}
                    </p>
                    <MathText text={item.statement} />
                    <Figure svg={item.figure} />
                    {item.steps?.length ? (
                      item.steps.map((step) => (
                        <label key={step.id} className="mt-2 block text-sm">
                          <MathText text={step.prompt} /> · {String(step.points).replace(".", ",")} punto{step.points === 1 ? "" : "s"}
                          <input
                            className="mt-1 w-full rounded-xl border px-3 py-2"
                            onChange={(e) => setAnswers((a) => ({ ...a, [`${item.id}::${step.id}`]: e.target.value }))}
                          />
                        </label>
                      ))
                    ) : item.choices ? (
                      <div className="mt-2 space-y-1">
                        {item.choices.map((c) => (
                          <label key={c} className="flex gap-2 text-sm">
                            <input
                              type="radio"
                              name={item.id}
                              onChange={() => setAnswers((a) => ({ ...a, [item.id]: c }))}
                            />
                            {c}
                          </label>
                        ))}
                      </div>
                    ) : item.fields?.length ? (
                      <div className="mt-2 space-y-2">
                        {item.fields.map((field) => (
                          <label key={field.rol} className="block text-sm">
                            {field.label}
                            <input
                              className="mt-1 w-full rounded-xl border px-3 py-2"
                              onChange={(e) =>
                                setAnswers((prev) => {
                                  let current: Record<string, string> = {};
                                  try {
                                    current = JSON.parse(prev[item.id] || "{}") as Record<string, string>;
                                  } catch {
                                    current = {};
                                  }
                                  return { ...prev, [item.id]: JSON.stringify({ ...current, [field.rol]: e.target.value }) };
                                })
                              }
                            />
                          </label>
                        ))}
                      </div>
                    ) : (
                      <textarea
                        className="mt-2 min-h-28 w-full rounded-xl border px-3 py-2"
                        placeholder={item.minWords ? `Mínimo ${item.minWords} palabras` : "Tu respuesta"}
                        onChange={(e) => setAnswers((a) => ({ ...a, [item.id]: e.target.value }))}
                      />
                    )}
                  </section>
                ))}
                <button onClick={submitExam} className="rounded-xl bg-ink px-4 py-3 text-white">
                  Entregar simulacro
                </button>
              </div>
            )}
            {result && (
              <div className="rounded-2xl bg-card p-4">
                <p className="text-2xl">
                  {result.pointsTotal != null ? `Puntaje: ${result.pointsEarned} / ${result.pointsTotal}` : `Nota automática: ${result.score} / 10`}
                </p>
                <p className="mt-1 text-lg">
                  Nota escolar: {typeof result.schoolGrade === "number" ? result.schoolGrade : result.schoolGrade?.value ?? result.score} ({result.gradeScale?.label ?? result.schoolGradeDetail?.scale ?? "Escala 0 a 10"})
                </p>
                <p className="mt-1 text-sm">
                  La nota automática se calcula sobre las consignas corregibles. La producción escrita se autoevalúa con la rúbrica y no se suma a esa nota. En la prueba real, esa parte la corrige el docente.
                </p>
                <p className="mt-2 text-sm text-muted">
                  Errores por tipo: conceptual {result.diagnosis.conceptual}, procedimiento {result.diagnosis.procedimiento},
                  cálculo {result.diagnosis.calculo}, justificación {result.diagnosis.justificacion}
                  {result.diagnosis.normativa ? `, normativa ${result.diagnosis.normativa}` : ""}.
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {result.detail.map((d, i) => (
                    <li key={d.id}>
                  {i + 1}. {d.selfCheck ? "Autoevaluación" : d.ok ? "Bien" : "A revisar"} · <MathText className="inline" text={d.explanation} />
                  {d.rubric && (
                    <div className="mt-2 rounded-xl bg-paper p-3">
                      <p className="font-semibold">Rúbrica</p>
                      <ul className="mt-1 space-y-1">
                        {d.rubric.criteria.map((criterion) => {
                          const key = `${d.id}-${criterion.name}`;
                          return (
                            <li key={criterion.name}>
                              <label className="flex items-start gap-2">
                                <input
                                  type="checkbox"
                                  checked={Boolean(rubricChecks[key])}
                                  onChange={(e) => setRubricChecks((prev) => ({ ...prev, [key]: e.target.checked }))}
                                />
                                <span>
                                  {criterion.name}: {criterion.description}
                                </span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                      <p className="mt-2 text-sm">
                        Tu autoevaluación: {d.rubric.criteria.filter((criterion) => rubricChecks[`${d.id}-${criterion.name}`]).length}/4 criterios
                      </p>
                      <p className="mt-2 font-semibold">Respuesta modelo</p>
                      <MathText text={d.rubric.modelAnswer} />
                      {d.rubric.fragment && (
                        <>
                          <p className="mt-2 font-semibold">Fragmento modelo</p>
                          <MathText text={d.rubric.fragment} />
                        </>
                      )}
                    </div>
                  )}
                </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </Shell>
  );
}
