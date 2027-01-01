"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { formatArs } from "@/lib/pricing";
import { deviceHeaders } from "@/lib/device";
import { SchoolSelect } from "@/components/SchoolSelect";
import { JurisdictionOptions } from "@/components/JurisdictionOptions";

const INTERNAL_CODE = /^[A-Z]{2,4}-\d{2}-/;

export default function CheckoutPage() {
  const [quote, setQuote] = useState<{
    price: number;
    comboName: string;
    topicTitles?: string[];
    seal: string;
    previasSeason?: boolean;
    accessLabel?: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [cart, setCart] = useState<{ subject: string; canonicalYear: number; topicIds: string[] } | null>(null);
  const [transferReady, setTransferReady] = useState(true);
  const [mpReady, setMpReady] = useState(false);
  const [busyMethod, setBusyMethod] = useState<"" | "mp" | "transfer">("");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [students, setStudents] = useState<{ id: string; name: string }[]>([]);
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [province, setProvince] = useState("LPA");
  const [year, setYear] = useState("7");
  const [orientation, setOrientation] = useState("comun");
  const [school, setSchool] = useState("");
  const [cartChecked, setCartChecked] = useState(false);
  const [quoteFailed, setQuoteFailed] = useState(false);

  useEffect(() => {
    try {
      const mode = new URLSearchParams(window.location.search).get("mp");
      if (mode === "prueba") document.cookie = "af_mp_prueba=1; path=/; max-age=86400; samesite=lax; secure";
      if (mode === "off") document.cookie = "af_mp_prueba=; path=/; max-age=0";
    } catch {
      // sin cookies: se sigue con transferencia
    }
    let parsed: { subject: string; canonicalYear: number; topicIds: string[]; jurisdiction?: string; orientation?: string; school?: string } | null = null;
    try {
      const raw = localStorage.getItem("af_cart");
      const candidate = raw ? JSON.parse(raw) : null;
      if (candidate && Array.isArray(candidate.topicIds) && candidate.topicIds.length > 0) parsed = candidate;
    } catch {
      parsed = null;
    }
    setCartChecked(true);
    if (!parsed) return;
    setCart(parsed);
    if (parsed.canonicalYear) setYear(String(parsed.canonicalYear));
    if (parsed.jurisdiction) setProvince(parsed.jurisdiction);
    if (parsed.orientation) setOrientation(parsed.orientation);
    if (parsed.school) setSchool(parsed.school);
    fetch("/api/pricing/cotizar", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify(parsed),
    })
      .then((r) => r.json())
      .then((d) => {
        setQuote(d.quote ? { ...d.quote, topicTitles: d.topicTitles } : null);
        setQuoteFailed(!d.quote);
        setTransferReady(d.transferReady !== false);
        setMpReady(Boolean(d.mpReady));
      })
      .catch(() => setQuoteFailed(true));
    fetch("/api/me", { headers: deviceHeaders() })
      .then((r) => r.json())
      .then((me) => {
        if (me.email) setEmail(me.email);
        if (!me.authenticated) return null;
        return fetch("/api/alumnos", { headers: deviceHeaders() }).then((r) => r.json());
      })
      .then((data) => {
        if (data?.students) {
          setStudents(data.students);
          if (data.students[0]) setStudentId(data.students[0].id);
        }
      })
      .catch(() => undefined);
  }, []);

  const topicTitles = (quote?.topicTitles ?? []).filter((title) => title && !INTERNAL_CODE.test(title));
  const hasTopics = Boolean(cart && Array.isArray(cart.topicIds) && cart.topicIds.length > 0);
  const canPay = hasTopics && Boolean(quote) && transferReady;
  const canPayMp = hasTopics && Boolean(quote) && mpReady;

  async function pay(method: "mp" | "transfer") {
    if (!cart || busyMethod) return;
    if (method === "mp" && !canPayMp) return;
    if (method === "transfer" && !canPay) return;
    setError("");
    setBusyMethod(method);
    try {
      const created = await fetch("/api/checkout/create", {
        method: "POST",
        headers: deviceHeaders(),
        body: JSON.stringify({
          ...cart,
          method,
          email,
          displayName,
          studentId: studentId || undefined,
          student: studentId ? undefined : { name: studentName, jurisdiction: province, canonicalYear: Number(year), orientation, school },
        }),
      });
      const data = await created.json();
      setBusyMethod("");
      if (!created.ok) return setError(data.error ?? "No se pudo crear la orden.");
      if (method === "mp") {
        const initPoint = String(data.initPoint ?? data.checkoutUrl ?? "");
        if (/^https?:\/\//.test(initPoint)) {
          window.location.href = initPoint;
          return;
        }
        setError("No se pudo abrir Mercado Pago.");
        return;
      }
      const next = String(data.checkoutUrl ?? "");
      if (next.startsWith("/checkout/orden?")) window.location.href = next;
      else setError("No se pudo abrir la orden de transferencia.");
    } catch {
      setBusyMethod("");
      setError("No se pudo iniciar el pago. Intentá de nuevo.");
    }
  }

  return (
    <Shell>
      <div className="mx-auto w-full max-w-lg overflow-x-clip rounded-3xl bg-card p-4 shadow-sm sm:p-5">
        <h1 className="text-2xl">Pago único</h1>
        <p className="mt-2 text-sm text-muted">
          {mpReady
            ? "Pagás con Mercado Pago y el acceso se habilita automáticamente, o podés elegir transferencia con aprobación manual."
            : "Cuando confirmemos el pago te llega por mail tu código de acceso."}
        </p>
        <label className="mt-4 block text-sm">
          Correo de la cuenta
          <input className="mt-1 min-h-11 w-full min-w-0 rounded-xl border px-3 py-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="mt-3 block text-sm">
          Nombre para mostrar (opcional)
          <input className="mt-1 min-h-11 w-full min-w-0 rounded-xl border px-3 py-3" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </label>
        <fieldset className="mt-4 space-y-2">
          <legend className="text-sm font-semibold">¿Para qué alumno es?</legend>
          {students.map((student) => (
            <label key={student.id} className="flex min-h-11 items-center gap-2 text-sm">
              <input type="radio" name="student" checked={studentId === student.id} onChange={() => setStudentId(student.id)} />
              {student.name}
            </label>
          ))}
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="radio" name="student" checked={!studentId} onChange={() => setStudentId("")} />
            {students.length ? "Agregar otro alumno" : "Cargar alumno"}
          </label>
        </fieldset>
        {!studentId && (
          <div className="mt-3 space-y-3">
            <label className="block text-sm">
              Nombre o apodo
              <input className="mt-1 min-h-11 w-full min-w-0 rounded-xl border px-3 py-3" value={studentName} onChange={(e) => setStudentName(e.target.value)} required />
            </label>
            <label className="block text-sm">
              Provincia
              <select className="mt-1 min-h-11 w-full min-w-0 rounded-xl border px-3 py-3" value={province} onChange={(e) => setProvince(e.target.value)}>
                <JurisdictionOptions />
              </select>
            </label>
            <label className="block text-sm">
              Año
              <select className="mt-1 min-h-11 w-full min-w-0 rounded-xl border px-3 py-3" value={year} onChange={(e) => setYear(e.target.value)}>
                <option value="7">1.º año</option>
                <option value="8">2.º año</option>
                <option value="9">3.º año</option>
                <option value="10">4.º año</option>
                <option value="11">5.º año</option>
                <option value="12">6.º año</option>
              </select>
            </label>
            {Number(year) >= 10 && (
              <label className="block text-sm">
                Orientación
                <select className="mt-1 min-h-11 w-full min-w-0 rounded-xl border px-3 py-3" value={orientation} onChange={(e) => setOrientation(e.target.value)}>
                  <option value="comun">Formación general</option>
                  <option value="Ciencias Naturales">Ciencias Naturales</option>
                  <option value="Informática">Informática</option>
                </select>
              </label>
            )}
            <SchoolSelect province={province} value={school} onChange={setSchool} />
          </div>
        )}
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
        {!mpReady && !transferReady && <p className="mt-3 text-sm text-terra">Pronto vas a poder pagar por transferencia.</p>}
        <section aria-labelledby="resumen-compra" className="mt-5 rounded-2xl border border-[#e6e0d4] bg-paper p-3" data-testid="resumen-compra">
          <h2 id="resumen-compra" className="text-lg">Resumen de tu compra</h2>
          {!cartChecked ? (
            <p className="mt-2 text-sm text-muted">Cargando los temas y el monto…</p>
          ) : !hasTopics ? (
            <div className="mt-2 space-y-2 text-sm">
              <p>Todavía no elegiste ningún tema. Elegí los temas que querés estudiar en el temario.</p>
              <Link prefetch={false} href="/#catalogo" className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-white">
                Ir al temario
              </Link>
            </div>
          ) : quote ? (
            <div className="mt-2 space-y-2">
              <p className="text-sm font-semibold">Temas elegidos</p>
              <ul className="list-disc break-words pl-5 text-sm">
                {topicTitles.map((title) => (
                  <li key={title}>{title}</li>
                ))}
              </ul>
              {quote.comboName && <p className="text-sm text-muted">{quote.comboName}</p>}
              <p className="text-sm font-semibold text-study">Precio de lanzamiento</p>
              <p className="text-sm">{mpReady ? "Total a pagar" : "Total a transferir"}</p>
              <p className="text-3xl font-semibold">{formatArs(quote.price)}</p>
              <p className="text-xs text-muted">Valores de referencia, pueden cambiar.</p>
              <p className="text-sm font-semibold text-study">{quote.seal}</p>
              <p className="text-sm text-muted">
                {quote.previasSeason && quote.accessLabel
                  ? `${quote.accessLabel}. Temporada de materias pendientes / Escuela de Verano.`
                  : "Vigencia fija: 15 días corridos por materia."}
              </p>
            </div>
          ) : quoteFailed ? (
            <div className="mt-2 space-y-2 text-sm">
              <p>No pudimos calcular el monto de los temas elegidos. Volvé al temario y elegilos de nuevo.</p>
              <Link prefetch={false} href="/#catalogo" className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-white">
                Ir al temario
              </Link>
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted">Cargando los temas y el monto…</p>
          )}
        </section>
        {mpReady ? (
          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => pay("mp")}
              disabled={!canPayMp || Boolean(busyMethod)}
              className="min-h-11 w-full rounded-xl bg-study px-4 py-3 font-semibold text-white disabled:opacity-40"
            >
              {busyMethod === "mp" ? "Abriendo Mercado Pago…" : "Pagar con Mercado Pago"}
            </button>
            {transferReady && (
              <button
                type="button"
                onClick={() => pay("transfer")}
                disabled={!canPay || Boolean(busyMethod)}
                className="min-h-11 w-full rounded-xl border border-[#e6e0d4] bg-paper px-4 py-3 text-sm font-semibold text-ink disabled:opacity-40"
              >
                {busyMethod === "transfer" ? "Creando orden…" : "Pagar por transferencia (aprobación manual)"}
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => pay("transfer")}
            disabled={!canPay || Boolean(busyMethod)}
            className="mt-5 min-h-11 w-full rounded-xl bg-ink text-white disabled:opacity-40"
          >
            {busyMethod === "transfer" ? "Creando orden…" : "Avanzar"}
          </button>
        )}
      </div>
    </Shell>
  );
}
