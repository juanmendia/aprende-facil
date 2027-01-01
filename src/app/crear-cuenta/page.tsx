"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { SchoolSelect } from "@/components/SchoolSelect";
import { JurisdictionOptions } from "@/components/JurisdictionOptions";
import { Shell } from "@/components/Shell";
import { deviceHeaders, getDeviceId } from "@/lib/device";
import { STUDENT_HOME } from "@/lib/student-landing";

export default function CreateAccountPage() {
  const [kind, setKind] = useState<"familia" | "alumno" | "">("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [name, setName] = useState("");
  const [province, setProvince] = useState("LPA");
  const [year, setYear] = useState("7");
  const [orientation, setOrientation] = useState("comun");
  const [school, setSchool] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({
        email,
        password,
        confirm,
        displayName: name,
        deviceId: getDeviceId(),
        accountKind: kind,
        student: { name, jurisdiction: province, canonicalYear: Number(year), orientation, school },
      }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return setError(data.error);
    window.location.href = kind === "alumno" ? STUDENT_HOME : "/padre";
  }

  return (
    <Shell>
      <div className="mx-auto w-full max-w-md overflow-x-hidden rounded-3xl bg-card p-4 shadow-sm sm:p-5">
        <h1 className="text-2xl">Crear cuenta</h1>
        <p className="mt-2 text-sm text-muted">Elegí cómo vas a usar la cuenta. Provincia, año y colegio se cargan para el alumno.</p>
        <div className="mt-4 grid gap-2">
          <button type="button" className={`min-h-11 w-full rounded-xl px-3 text-left text-sm ${kind === "familia" ? "bg-ink text-white" : "bg-paper"}`} onClick={() => setKind("familia")}>
            Soy madre, padre o tutor
          </button>
          <button type="button" className={`min-h-11 w-full rounded-xl px-3 text-left text-sm ${kind === "alumno" ? "bg-ink text-white" : "bg-paper"}`} onClick={() => setKind("alumno")}>
            Soy alumno
          </button>
        </div>
        {kind && (
          <form onSubmit={submit} className="mt-4 space-y-3">
            <label className="block text-sm">
              {kind === "alumno" ? "Tu nombre o apodo" : "Nombre o apodo del alumno"}
              <input className="mt-1 min-h-11 w-full min-w-0 rounded-xl border px-3 py-3" value={name} onChange={(e) => setName(e.target.value)} required />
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
            <label className="block text-sm">
              Correo
              <input className="mt-1 min-h-11 w-full min-w-0 rounded-xl border px-3 py-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="block text-sm">
              Contraseña
              <input className="mt-1 min-h-11 w-full min-w-0 rounded-xl border px-3 py-3" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
            </label>
            <label className="block text-sm">
              Confirmar contraseña
              <input className="mt-1 min-h-11 w-full min-w-0 rounded-xl border px-3 py-3" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={8} required />
            </label>
            <button className="min-h-11 w-full rounded-xl bg-study text-white" disabled={loading}>{loading ? "Creando…" : "Crear cuenta"}</button>
          </form>
        )}
        {error && <p className="mt-3 break-words text-sm text-terra">{error}</p>}
        <p className="mt-4 text-sm"><Link prefetch={false} href="/ingresar" className="underline">Ya tengo cuenta</Link></p>
      </div>
    </Shell>
  );
}
