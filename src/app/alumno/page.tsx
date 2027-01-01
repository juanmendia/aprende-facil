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
      .catch((e) => setError(e.message));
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
          <Link prefetch={false} key={t.id} href={`/alumno/${t.id}`} className="block rounded-2xl bg-card p-4 shadow-sm">
            <p className="font-semibold">{t.title}</p>
            <p className="text-xs text-muted">
              {accessDateLabel(t.validUntil)}
            </p>
          </Link>
        ))}
        {!topics.length && !error && <p className="text-muted">Todavía no hay temas habilitados en este dispositivo.</p>}
      </div>
      {integrated && (
        <Link prefetch={false} href="/alumno/integrador" className="mt-6 inline-block rounded-xl bg-ink px-4 py-3 text-white">
          Rendir simulacro integrador
        </Link>
      )}
    </Shell>
  );
}
