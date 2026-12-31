"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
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

  useEffect(() => {
    const raw = localStorage.getItem("af_cart");
    if (!raw) return;
    const cart = JSON.parse(raw) as { subject: string; canonicalYear: number; topicIds: string[] };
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
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              className={`min-h-11 rounded-xl px-3 text-sm ${mode === "login" ? "bg-ink text-white" : "bg-paper"}`}
              onClick={() => setMode("login")}
            >
              Ya tengo cuenta
            </button>
            <button
              type="button"
              className={`min-h-11 rounded-xl px-3 text-sm ${mode === "register" ? "bg-ink text-white" : "bg-paper"}`}
              onClick={() => setMode("register")}
            >
              Crear cuenta
            </button>
          </div>
          <form onSubmit={familySubmit} className="mt-4 space-y-3">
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
