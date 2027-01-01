"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { deviceHeaders } from "@/lib/device";
import { STUDENT_HOME } from "@/lib/student-landing";
import { accessDateLabel } from "@/lib/access-validity";

type Topic = { id: string; title: string; subject: string; validUntil: string };

export default function StudentHome() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [integrated, setIntegrated] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [owner, setOwner] = useState(false);
  const [studentAccount, setStudentAccount] = useState(false);

  useEffect(() => {
    fetch("/api/me", { headers: deviceHeaders() })
      .then((r) => r.json())
      .then((d) => setStudentAccount(Boolean(d.authenticated && d.studentAccount)))
      .catch(() => undefined);
    fetch("/api/alumno/temas", { headers: deviceHeaders() })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setTopics(d.topics ?? []);
        setOwner(Boolean(d.owner));
        setIntegrated(Boolean(d.integratedAvailable));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Shell>
      <h1 className="text-3xl">Tus temas</h1>
      <p className="mt-1 text-sm text-muted">
        {owner
          ? "Acceso dueño: podés abrir los temas aprobados sin pagar."
          : studentAccount
            ? "Estos son los temas que tenés habilitados para estudiar."
            : "Acá no hay precios ni compras. Solo el material habilitado."}
      </p>
      {studentAccount && !owner && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Link prefetch={false} href="/#catalogo" className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-white">Sumar temas</Link>
          <Link prefetch={false} href={STUDENT_HOME} className="inline-flex min-h-11 items-center rounded-xl bg-card px-4 text-ink">Volver a tu tablero</Link>
        </div>
      )}
      {error && <p className="mt-3 text-terra">{error}</p>}
      <div className="mt-5 space-y-3">
        {topics.map((t) => (
          <article key={t.id} className="rounded-2xl bg-card p-4 shadow-sm">
            <p className="text-lg font-semibold">{t.title}</p>
            <p className="mt-1 text-xs text-muted">{accessDateLabel(t.validUntil)}</p>
            <div className="mt-3">
              <Link
                prefetch={false}
                href={`/alumno/${t.id}#explicacion`}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-ink px-5 py-3 text-base font-semibold text-white sm:w-auto"
              >
                Estudiar el tema
              </Link>
            </div>
          </article>
        ))}
        {!loading && !topics.length && !error && (
          <div className="rounded-2xl bg-card p-5 text-center shadow-sm" data-testid="sin-temas">
            <p className="text-lg font-semibold">Todavía no tenés temas. Elegí qué estudiar</p>
            <Link
              prefetch={false}
              href="/#catalogo"
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-ink px-6 py-3 text-base font-semibold text-white sm:w-auto"
            >
              Sumar temas
            </Link>
          </div>
        )}
      </div>
      {integrated && (
        <Link prefetch={false} href="/alumno/integrador" className="mt-6 inline-block rounded-xl bg-ink px-4 py-3 text-white">
          Rendir simulacro integrador
        </Link>
      )}
    </Shell>
  );
}
