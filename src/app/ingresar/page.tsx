"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { SchoolSelect } from "@/components/SchoolSelect";
import { Shell } from "@/components/Shell";
import { deviceHeaders, getDeviceId } from "@/lib/device";
import { safeNext } from "@/lib/safe-next";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selection, setSelection] = useState<{ titles: string[]; total: string } | null>(null);
  const [province, setProvince] = useState("LPA");
  const [year, setYear] = useState("7");
  const [orientation, setOrientation] = useState("comun");
  const [school, setSchool] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem("af_cart");
    if (!raw) return;
    const cart = JSON.parse(raw) as { subject: string; canonicalYear: number; topicIds: string[]; jurisdiction?: string; orientation?: string; school?: string };
    if (cart.jurisdiction) setProvince(cart.jurisdiction);
    if (cart.canonicalYear) setYear(String(cart.canonicalYear));
    if (cart.orientation) setOrientation(cart.orientation);
    if (cart.school) setSchool(cart.school);
    if (!cart.topicIds?.length) return;
    fetch("/api/pricing/cotizar", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify(cart),
    })
      .then((r) => r.json())
      .then((d) => {
        if (!d.quote) return;
        setSelection({
          titles: d.topicTitles ?? [],
          total: new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(d.quote.price),
        });
      })
      .catch(() => undefined);
  }, []);

  function goNext() {
    const next = new URLSearchParams(window.location.search).get("next");
    window.location.href = safeNext(next);
  }

  async function familySubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (mode === "register" && province !== "LPA") {
      setError("Por ahora el ingreso está disponible para La Pampa. Las demás provincias figuran como Próximamente.");
      return;
    }
    const raw = localStorage.getItem("af_cart");
    if (raw) {
      const cart = JSON.parse(raw) as Record<string, unknown>;
      localStorage.setItem("af_cart", JSON.stringify({ ...cart, jurisdiction: province, canonicalYear: Number(year), orientation, school }));
    }
    setLoading(true);
    const res = await fetch(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({
        email,
        password,
        confirm,
        displayName: name,
        deviceId: getDeviceId(),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);
    if (data.owner) {
      window.location.href = "/dueno";
      return;
    }
    goNext();
  }

  return (
    <Shell>
      <div className="mx-auto max-w-md space-y-5">
        <div className="rounded-3xl bg-card p-5 shadow-sm">
          <h1 className="text-2xl">Ingreso del adulto</h1>
          {selection && (
            <div className="mt-3 rounded-xl bg-paper px-3 py-2 text-sm">
              <p className="font-semibold">Tu selección</p>
              <ul className="mt-1 list-disc pl-5">
                {selection.titles.map((title) => (
                  <li key={title}>{title}</li>
                ))}
              </ul>
              <p className="mt-1">Total: {selection.total}</p>
            </div>
          )}
          <p className="mt-2 text-sm text-muted">
            Entrá con tu correo y contraseña. La contraseña tiene al menos 8 caracteres.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={`min-h-11 min-w-0 flex-1 rounded-xl px-3 text-sm ${mode === "login" ? "bg-ink text-white" : "bg-paper"}`}
              onClick={() => setMode("login")}
            >
              Ya tengo cuenta
            </button>
            <button
              type="button"
              className={`min-h-11 min-w-0 flex-1 rounded-xl px-3 text-sm ${mode === "register" ? "bg-ink text-white" : "bg-paper"}`}
              onClick={() => setMode("register")}
            >
              Crear cuenta
            </button>
          </div>
          <form onSubmit={familySubmit} className="mt-4 space-y-3">
            <label className="block text-sm">
              Provincia
              <select className="mt-1 min-h-11 w-full rounded-xl border border-[#e6e0d4] px-3 py-3" value={province} onChange={(e) => setProvince(e.target.value)}>
                <option value="LPA">La Pampa</option>
                <option value="BA">Buenos Aires · Próximamente</option>
                <option value="CABA">Ciudad Autónoma de Buenos Aires · Próximamente</option>
              </select>
            </label>
            <label className="block text-sm">
              Año
              <select className="mt-1 min-h-11 w-full rounded-xl border border-[#e6e0d4] px-3 py-3" value={year} onChange={(e) => setYear(e.target.value)}>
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
                <select className="mt-1 min-h-11 w-full rounded-xl border border-[#e6e0d4] px-3 py-3" value={orientation} onChange={(e) => setOrientation(e.target.value)}>
                  <option value="comun">Formación general</option>
                  <option value="Ciencias Naturales">Ciencias Naturales</option>
                  <option value="Economía y Administración">Economía y Administración</option>
                  <option value="Ciencias Sociales y Humanidades">Ciencias Sociales y Humanidades</option>
                  <option value="Comunicación">Comunicación</option>
                  <option value="Informática">Informática</option>
                  <option value="Agrario">Agrario</option>
                  <option value="Turismo">Turismo</option>
                  <option value="Educación Física">Educación Física</option>
                  <option value="Lenguas">Lenguas</option>
                  <option value="Arte - Artes Visuales">Arte - Artes Visuales</option>
                  <option value="Arte - Teatro">Arte - Teatro</option>
                  <option value="Arte - Danza">Arte - Danza</option>
                  <option value="Arte - Música">Arte - Música</option>
                </select>
              </label>
            )}
            <SchoolSelect province={province} value={school} onChange={setSchool} />
            {mode === "register" && (
              <label className="block text-sm">
                Tu nombre
                <input
                  className="mt-1 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            )}
            <label className="block text-sm">
              Correo
              <input
                className="mt-1 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </label>
            <label className="block text-sm">
              Contraseña
              <input
                className="mt-1 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                minLength={8}
                required
              />
            </label>
            {mode === "register" && (
              <label className="block text-sm">
                Confirmar contraseña
                <input
                  className="mt-1 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </label>
            )}
            <button className="min-h-11 w-full rounded-xl bg-study text-white" disabled={loading}>
              {loading ? "Entrando…" : mode === "register" ? "Crear cuenta y entrar" : "Entrar"}
            </button>
          </form>
          {error && <p className="mt-3 text-sm text-terra">{error}</p>}
          {mode === "login" && (
            <p className="mt-3 text-sm">
              <Link href="/recuperar" className="underline">¿Olvidaste tu contraseña?</Link>
            </p>
          )}
        </div>
        <p className="text-center text-xs text-muted">
          <Link href="/dueno" className="underline-offset-2 hover:underline">
            Acceso interno
          </Link>
        </p>
      </div>
    </Shell>
  );
}
