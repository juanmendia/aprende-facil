"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { deviceHeaders, getDeviceId } from "@/lib/device";
import { afterLogin } from "@/lib/student-landing";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({ email, password, deviceId: getDeviceId() }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return setError(data.error);
    if (data.owner) {
      window.location.href = "/dueno";
      return;
    }
    const next = new URLSearchParams(window.location.search).get("next");
    let studentOnly = false;
    try {
      const me = await fetch("/api/me", { headers: deviceHeaders() }).then((r) => r.json());
      studentOnly = Boolean(me.studentAccount);
    } catch {
      // Si no se puede consultar, /padre redirige a la vista que corresponde.
    }
    window.location.href = afterLogin(next, studentOnly);
  }

  return (
    <Shell>
      <div className="mx-auto w-full max-w-md space-y-5 overflow-x-clip">
        <div className="rounded-3xl bg-card p-4 shadow-sm sm:p-5">
          <h1 className="text-2xl">Ingresar</h1>
          <p className="mt-2 text-sm text-muted">Entrá con tu correo y tu código de acceso o contraseña.</p>
          <form onSubmit={submit} className="mt-4 space-y-3">
            <label className="block text-sm">
              Correo
              <input className="mt-1 min-h-11 w-full min-w-0 rounded-xl border border-[#e6e0d4] px-3 py-3" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
            </label>
            <label className="block text-sm">
              Código de acceso o contraseña
              <input className="mt-1 min-h-11 w-full min-w-0 rounded-xl border border-[#e6e0d4] px-3 py-3" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            </label>
            <button className="min-h-11 w-full rounded-xl bg-study text-white" disabled={loading}>
              {loading ? "Entrando…" : "Entrar"}
            </button>
          </form>
          {error && <p className="mt-3 break-words text-sm text-terra">{error}</p>}
          <p className="mt-3 text-sm">
            <Link prefetch={false} href="/recuperar" className="inline-flex min-h-11 items-center underline">¿Olvidaste tu contraseña?</Link>
          </p>
          <p className="mt-3 text-sm">
            <Link prefetch={false} href="/crear-cuenta" className="inline-flex min-h-11 items-center underline">Crear cuenta</Link>
          </p>
        </div>
        <p className="text-center text-xs text-muted">
          <Link prefetch={false} href="/dueno" className="inline-flex min-h-11 items-center underline-offset-2 hover:underline">Acceso interno</Link>
        </p>
      </div>
    </Shell>
  );
}
