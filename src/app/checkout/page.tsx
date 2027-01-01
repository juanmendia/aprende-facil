"use client";

import { useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { formatArs } from "@/lib/pricing";
import { deviceHeaders } from "@/lib/device";
import { SchoolSelect } from "@/components/SchoolSelect";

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
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [students, setStudents] = useState<{ id: string; name: string }[]>([]);
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [province, setProvince] = useState("LPA");
  const [year, setYear] = useState("7");
  const [orientation, setOrientation] = useState("comun");
  const [school, setSchool] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem("af_cart");
    if (!raw) return;
    const parsed = JSON.parse(raw);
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
        setTransferReady(d.transferReady !== false);
      });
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

  async function pay() {
    if (!cart) return;
    const created = await fetch("/api/checkout/create", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({
        ...cart,
        email,
        displayName,
        studentId: studentId || undefined,
        student: studentId ? undefined : { name: studentName, jurisdiction: province, canonicalYear: Number(year), orientation, school },
      }),
    });
    const data = await created.json();
    if (!created.ok) return setError(data.error);
    const next = String(data.checkoutUrl ?? "");
    if (next.startsWith("/checkout/orden?")) window.location.href = next;
    else setError("No se pudo abrir la orden de transferencia.");
  }

  return (
    <Shell>
      <div className="mx-auto w-full max-w-lg overflow-x-clip rounded-3xl bg-card p-4 shadow-sm sm:p-5">
        <h1 className="text-2xl">Pago único</h1>
        <p className="mt-2 text-sm text-muted">
          Cuando confirmemos el pago te llega por mail tu código de acceso.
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
                <option value="LPA">La Pampa</option>
                <option value="BA">Buenos Aires · Próximamente</option>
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
        {quote && (
          <div className="mt-4 space-y-2">
            <p>{quote.comboName}</p>
            <ul className="list-disc break-words pl-5 text-sm">
              {(quote.topicTitles ?? []).map((title) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
            <p className="text-sm font-semibold text-study">Precio de lanzamiento</p>
            <p className="text-3xl font-semibold">{formatArs(quote.price)}</p>
            <p className="text-xs text-muted">Valores de referencia, pueden cambiar.</p>
            <p className="text-sm font-semibold text-study">{quote.seal}</p>
            <p className="text-sm text-muted">
              {quote.previasSeason && quote.accessLabel
                ? `${quote.accessLabel}. Temporada de materias pendientes / Escuela de Verano.`
                : "Vigencia fija: 15 días corridos por materia."}
            </p>
          </div>
        )}
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
        {!transferReady && <p className="mt-3 text-sm text-terra">Pronto vas a poder pagar por transferencia.</p>}
        <button onClick={pay} disabled={!transferReady} className="mt-5 min-h-11 w-full rounded-xl bg-ink text-white disabled:opacity-40">
          Avanzar
        </button>
      </div>
    </Shell>
  );
}
