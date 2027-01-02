"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SchoolSelect } from "@/components/SchoolSelect";
import { Shell } from "@/components/Shell";
import { formatArs, UNIT_PRICE, VALIDITY_DAYS } from "@/lib/pricing";

type Jurisdiction = { id: string; name: string; scheme: string; active?: boolean; label?: string };
type Year = { canonicalYear: number; label: string };
type Topic = {
  id: string;
  unitId: string;
  title: string;
  subtopics: string[];
  layerLabel: string;
  highlighted: boolean;
  cefr: string | null;
  reviewStatus?: string;
  saleLabel?: string;
  schoolNote?: string | null;
  selectable: boolean;
  estMinutesMin: number;
  estMinutesMax: number;
};
type Unit = { id: string; title: string };
type Quote = {
  price: number;
  billableCount: number;
  seal: string;
  validityDays: number;
  validUntil?: string;
  accessLabel?: string;
};

export type AvailabilityItem = { subject: string; subjectName?: string; canonicalYear: number; title: string };

export default function HomeClient({ initialAvailability }: { initialAvailability: AvailabilityItem[] }) {
  const [jurisdictions, setJurisdictions] = useState<Jurisdiction[]>([]);
  const [jurisdiction, setJurisdiction] = useState("");
  const [years, setYears] = useState<Year[]>([]);
  const [year, setYear] = useState<number | "">("");
  const [subject, setSubject] = useState("");
  const [orientation, setOrientation] = useState("comun");
  const [orientations, setOrientations] = useState<string[]>([]);
  const [subjects, setSubjects] = useState<{ id: string; name: string; saleLabel?: string }[]>([]);
  const [query, setQuery] = useState("");
  const [provinceMessage, setProvinceMessage] = useState("");
  const [school, setSchool] = useState("");
  const [units, setUnits] = useState<Unit[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [coverage, setCoverage] = useState<{ total: number; published: number; complete: boolean } | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [owned, setOwned] = useState<string[]>([]);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [cefr, setCefr] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [availability, setAvailability] = useState<AvailabilityItem[] | null>(initialAvailability);
  const [catalogLoading, setCatalogLoading] = useState(false);

  function yearName(canonicalYear: number) {
    const labels: Record<number, string> = {
      7: "1.º año",
      8: "2.º año",
      9: "3.º año",
      10: "4.º año",
      11: "5.º año",
      12: "6.º año",
    };
    return labels[canonicalYear] ?? String(canonicalYear);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nextJurisdiction = params.get("jurisdiction");
    const nextYear = Number(params.get("year") ?? "");
    const nextOrientation = params.get("orientation");
    if (nextJurisdiction) setJurisdiction(nextJurisdiction);
    if (nextOrientation) setOrientation(nextOrientation);
    if (nextYear) window.sessionStorage.setItem("af_catalog_year", String(nextYear));
    fetch("/api/catalog")
      .then((r) => {
        if (!r.ok) throw new Error("catalog");
        return r.json();
      })
      .then((d) => {
        setJurisdictions(d.jurisdictions ?? []);
        setAvailability(d.availability ?? []);
        setOrientations(d.orientations ?? []);
      })
      .catch(() => {
        setAvailability(initialAvailability);
      });
  }, [initialAvailability]);

  useEffect(() => {
    if (!jurisdiction) return;
    setYear("");
    setSubject("");
    setTopics([]);
    setProvinceMessage("");
    fetch(`/api/catalog?jurisdiction=${jurisdiction}`)
      .then((r) => r.json())
      .then((d) => {
        setYears(d.years ?? []);
        setOrientations((current) => d.orientations ?? current);
        setProvinceMessage(d.message ?? "");
        const pending = Number(window.sessionStorage.getItem("af_catalog_year") ?? "");
        if (pending && (d.years ?? []).some((item: Year) => item.canonicalYear === pending)) {
          setYear(pending);
          window.sessionStorage.removeItem("af_catalog_year");
        }
      });
  }, [jurisdiction]);

  useEffect(() => {
    if (!jurisdiction || !year) return;
    setSubject("");
    setTopics([]);
    fetch(`/api/catalog?jurisdiction=${jurisdiction}&year=${year}&orientation=${encodeURIComponent(orientation)}`)
      .then((r) => r.json())
      .then((d) => setSubjects(d.subjects ?? []));
  }, [jurisdiction, year, orientation]);

  useEffect(() => {
    if (!jurisdiction || !year || !subject) return;
    setCatalogLoading(true);
    setTopics([]);
    setUnits([]);
    setCoverage(null);
    fetch(`/api/catalog?jurisdiction=${jurisdiction}&year=${year}&subject=${subject}&orientation=${encodeURIComponent(orientation)}&q=${encodeURIComponent(query)}`)
      .then((r) => r.json())
      .then((d) => {
        setUnits(d.units ?? []);
        setTopics(d.topics ?? []);
        setCoverage(d.coverage ?? null);
        setSelected([]);
        setCatalogLoading(false);
      });
    fetch("/api/me", { headers: { "x-device-id": localStorage.getItem("af_device_id") ?? "" } })
      .then((r) => r.json())
      .then((d) => {
        const ids = (d.entitlements ?? [])
          .filter((e: { subject: string; canonical_year: number }) => e.subject === subject && e.canonical_year === year)
          .map((e: { topic_id: string }) => e.topic_id);
        setOwned(ids);
      })
      .catch(() => undefined);
  }, [jurisdiction, year, subject, orientation, query]);

  useEffect(() => {
    if (!subject || !year || selected.length === 0) {
      setQuote(null);
      return;
    }
    let cancelled = false;
    fetch("/api/pricing/cotizar", {
      method: "POST",
      headers: { "content-type": "application/json", "x-device-id": localStorage.getItem("af_device_id") ?? "" },
      body: JSON.stringify({ subject, canonicalYear: year, topicIds: selected }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setQuote(d.quote ?? null);
        setOwned(d.ownedTopicIds ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [selected, subject, year]);

  const visible = useMemo(
    () => topics.filter((t) => !cefr || (t.cefr ?? "").includes(cefr)),
    [topics, cefr],
  );

  function toggle(id: string, selectable: boolean) {
    if (!selectable) return;
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function goCheckout() {
    localStorage.setItem(
      "af_cart",
      JSON.stringify({ subject, canonicalYear: year, topicIds: selected, jurisdiction, school, orientation }),
    );
    window.location.href = "/checkout";
  }

  return (
    <Shell>
      <section className="mb-8 rounded-3xl bg-ink px-5 py-8 text-paper">
        <p className="text-sm uppercase tracking-[0.18em] text-amber">Secundaria de La Pampa</p>
        <h1 className="mt-2 max-w-2xl break-words text-3xl leading-tight sm:text-4xl">
          El temario de secundaria, visible antes de pagar.
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[#d9deea]">
          Hoy está cargado el temario de secundaria de La Pampa. Algunos temas ya se pueden comprar.
          El resto figura como Próximamente, mientras se termina de revisar. Las demás provincias también figuran como Próximamente.
          Cada tema cuesta {formatArs(UNIT_PRICE)} y dura {VALIDITY_DAYS} días desde que se acredita el pago.
          Pagás una sola vez, sin suscripción ni débitos automáticos.
        </p>
      </section>

      <section id="catalogo" className="rounded-3xl bg-card p-4 shadow-sm sm:p-6">
        <h2 className="text-2xl">Armá el temario</h2>
        <p className="mt-1 text-sm text-muted">
          Sin crear cuenta. Solo se pueden tildar temas revisados y aprobados. El resto figura como Próximamente.
        </p>
        {availability != null && (
          <p className="mt-3 text-sm">
            {availability.length
              ? `Ya hay temas disponibles en: ${[...new Set(availability.map((item) => `${item.subjectName ?? item.subject} ${yearName(item.canonicalYear)}`))].join(", ")}.`
              : "Todavía no hay temas disponibles para comprar."}
          </p>
        )}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            Provincia
            <select
              className="mt-1 w-full rounded-xl border border-[#e6e0d4] bg-paper px-3 py-3"
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value)}
            >
              <option value="">Elegí una jurisdicción</option>
              {jurisdictions.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.label ?? j.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Año
            <select
              className="mt-1 w-full rounded-xl border border-[#e6e0d4] bg-paper px-3 py-3"
              value={year}
              onChange={(e) => setYear(e.target.value ? Number(e.target.value) : "")}
              disabled={!years.length}
            >
              <option value="">Elegí el año</option>
              {years.map((y) => (
                <option key={y.canonicalYear} value={y.canonicalYear}>
                  {y.label}
                </option>
              ))}
            </select>
          </label>
          {year !== "" && Number(year) >= 10 && (
            <label className="text-sm">
              Orientación
              <select
                className="mt-1 min-h-11 w-full rounded-xl border border-[#e6e0d4] bg-paper px-3 py-3"
                value={orientation}
                onChange={(e) => setOrientation(e.target.value)}
              >
                <option value="comun">Formación general</option>
                {orientations.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
          )}
          <label className="text-sm">
            Materia
            <select
              className="mt-1 min-h-11 w-full rounded-xl border border-[#e6e0d4] bg-paper px-3 py-3"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={!year}
            >
              <option value="">Elegí la materia</option>
              {subjects.map((item) => (
                <option key={item.id} value={item.id}>{item.saleLabel ? `${item.name} · ${item.saleLabel}` : item.name}</option>
              ))}
            </select>
          </label>
          <label className="text-sm sm:col-span-2">
            Buscar un tema
            <input
              className="mt-1 min-h-11 w-full rounded-xl border border-[#e6e0d4] bg-paper px-3 py-3"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Título o subtema"
              disabled={!subject}
            />
          </label>
          <div className="sm:col-span-2">
            <SchoolSelect province={jurisdiction || "LPA"} value={school} onChange={setSchool} />
          </div>
        </div>

        {subject === "ING" && (
          <div className="mt-4 flex flex-wrap gap-2">
            {["", "A1", "A2", "B1", "B2"].map((level) => (
              <button
                key={level || "all"}
                className={`rounded-full px-3 py-1 text-sm ${cefr === level ? "bg-study text-white" : "bg-paper text-ink"}`}
                onClick={() => setCefr(level)}
              >
                {level || "Todos los niveles"}
              </button>
            ))}
          </div>
        )}

        {provinceMessage && <p className="mt-4 rounded-xl bg-[#fff4df] px-3 py-2 text-sm">{provinceMessage}</p>}
        {catalogLoading && <p className="mt-4 text-sm text-muted">Cargando el temario…</p>}
        {!catalogLoading && coverage && coverage.published === 0 && (
          <p className="mt-4 rounded-xl bg-[#fff4df] px-3 py-2 text-sm text-ink">
            Todavía no hay temas disponibles en esta materia y año. Elegí otra combinación donde ya haya temas aprobados.
          </p>
        )}
        {!catalogLoading && coverage && coverage.published > 0 && (
          <p className="mt-4 rounded-xl bg-[#e8f3ef] px-3 py-2 text-sm text-study">
            Hay {coverage.published} tema{coverage.published === 1 ? "" : "s"} disponible{coverage.published === 1 ? "" : "s"} en esta materia y año.
            {!coverage.complete ? " El resto figura como Próximamente." : ""}
          </p>
        )}

        <div className="mt-5 space-y-5">
          {catalogLoading || (coverage && coverage.published === 0) ? null : units.map((unit) => (
            <div key={unit.id}>
              <h3 className="text-lg">{unit.title}</h3>
              <div className="mt-2 space-y-2">
                {visible
                  .filter((t) => t.unitId === unit.id)
                  .map((topic) => (
                    <article key={topic.id} className="rounded-2xl border border-[#eee7da] p-3">
                      <div className="flex items-start gap-3">
                        {topic.selectable && !owned.includes(topic.id) ? (
                          <label className="flex min-h-11 min-w-11 items-center justify-center">
                            <input
                              type="checkbox"
                              className="h-6 w-6"
                              checked={selected.includes(topic.id)}
                              onChange={() => toggle(topic.id, true)}
                              aria-label={`Elegir ${topic.title}`}
                            />
                          </label>
                        ) : (
                          <span className="mt-1 text-xs text-muted">{owned.includes(topic.id) ? "Ya comprado" : "Próximamente"}</span>
                        )}
                        <div className="min-w-0 flex-1">
                          <button className="min-h-11 w-full text-left" onClick={() => setOpen(open === topic.id ? null : topic.id)}>
                            <p className="break-words font-semibold">{topic.title}</p>
                            <p className="text-xs text-muted">
                              {topic.cefr ? `MCER ${topic.cefr} · ` : ""}
                              {topic.estMinutesMin}–{topic.estMinutesMax} min
                              {owned.includes(topic.id) ? " · Ya comprado" : ""}
                              {` · ${topic.saleLabel ?? (topic.selectable ? "Disponible" : "Próximamente")}`}
                            </p>
                          </button>
                          {topic.schoolNote && (
                            <p className="mt-1 text-xs text-terra">{topic.schoolNote}</p>
                          )}
                          {open === topic.id && (
                            <ul className="mt-2 list-disc pl-5 text-sm text-muted">
                              {topic.subtopics.map((s) => (
                                <li key={s}>{s}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {quote && quote.billableCount > 0 && (
        <div
          data-testid="panel-precio"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e6e0d4] bg-card/95 px-3 py-2 shadow-[0_-8px_24px_rgba(27,42,74,0.08)] backdrop-blur"
        >
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-lg font-semibold leading-tight">{formatArs(quote.price)}</span>
                <span className="text-xs font-semibold text-study">Precio de lanzamiento</span>
              </p>
              <p className="text-xs leading-snug text-muted">
                {quote.billableCount} tema{quote.billableCount === 1 ? "" : "s"} × {formatArs(UNIT_PRICE)} por tema
              </p>
              <p className="text-xs leading-snug text-muted">
                Vigencia {quote.validityDays} días desde la acreditación del pago
              </p>
            </div>
            <button onClick={goCheckout} className="min-h-11 shrink-0 rounded-xl bg-ink px-4 py-2 text-white">
              Avanzar
            </button>
          </div>
        </div>
      )}

      <section id="preguntas-frecuentes" aria-labelledby="faq-titulo" className="mt-8 rounded-3xl bg-card p-5">
        <h2 id="faq-titulo" className="text-xl">Preguntas frecuentes</h2>
        <details className="mt-3 border-b border-[#eee8dc]">
          <summary className="min-h-11 cursor-pointer py-3 font-semibold">¿Cuánto cuesta cada tema?</summary>
          <p className="pb-3 text-sm text-muted">
            Cada tema cuesta {formatArs(UNIT_PRICE)}. El total es la cantidad de temas elegidos multiplicada por {formatArs(UNIT_PRICE)},
            aunque ya hayas comprado otros temas.
          </p>
        </details>
        <details>
          <summary className="min-h-11 cursor-pointer py-3 font-semibold">¿Cuánto dura el acceso?</summary>
          <p className="pb-3 text-sm text-muted">
            Cada compra dura {VALIDITY_DAYS} días corridos desde que se acredita el pago, independientemente de las compras anteriores.
          </p>
        </details>
      </section>

      <p className="mt-8 text-center text-sm text-muted">
        ¿Ya compraste? <Link prefetch={false} href="/ingresar" className="inline-flex min-h-11 items-center text-lg font-semibold text-ink">Ingresá con tu correo</Link> o{" "}
        <Link prefetch={false} href="/vincular">vinculá el dispositivo del alumno</Link>.
      </p>
    </Shell>
  );
}
