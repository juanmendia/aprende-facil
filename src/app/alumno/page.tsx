"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { deviceHeaders } from "@/lib/device";

type Topic = { id: string; title: string; subject: string; validUntil: string };

export default function StudentHome() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [integrated, setIntegrated] = useState(false);
  const [error, setError] = useState("");
  const [owner, setOwner] = useState(false);

  useEffect(() => {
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
          ? "Acceso dueño: todos los temas publicados de Matemática, Inglés y Lengua están habilitados para probar."
          : "Acá no hay precios ni compras. Solo el material habilitado."}
      </p>
      {error && <p className="mt-3 text-terra">{error}</p>}
      <div className="mt-5 space-y-3">
        {topics.map((t) => (
          <Link key={t.id} href={`/alumno/${t.id}`} className="block rounded-2xl bg-card p-4 shadow-sm">
            <p className="font-semibold">{t.title}</p>
            <p className="text-xs text-muted">
              {t.id} · vigente hasta{" "}
              {new Date(t.validUntil).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" })}
            </p>
          </Link>
        ))}
        {!topics.length && !error && <p className="text-muted">Todavía no hay temas habilitados en este dispositivo.</p>}
      </div>
      {integrated && (
        <Link href="/alumno/integrador" className="mt-6 inline-block rounded-xl bg-ink px-4 py-3 text-white">
          Rendir simulacro integrador
        </Link>
      )}
    </Shell>
  );
}
