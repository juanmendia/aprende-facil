"use client";

import { FormEvent, useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { deviceHeaders, getDeviceId } from "@/lib/device";

export default function OwnerLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/me", { headers: deviceHeaders() })
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated && d.owner) window.location.href = "/padre";
      })
      .catch(() => undefined);
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/owner/login", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({
        email,
        password,
        deviceId: getDeviceId(),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);
    window.location.href = "/padre";
  }

  return (
    <Shell>
      <div className="mx-auto max-w-md rounded-3xl bg-card p-5 shadow-sm">
        <h1 className="text-2xl">Ingreso del dueño</h1>
        <p className="mt-2 text-sm text-muted">Esta entrada es solo para la cuenta dueña. La protección es la contraseña.</p>
        <form onSubmit={submit} className="mt-4 space-y-3">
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
              autoComplete="current-password"
              required
            />
          </label>
          <button className="min-h-11 w-full rounded-xl bg-ink text-white" disabled={loading}>
            {loading ? "Entrando…" : "Entrar"}
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
      </div>
    </Shell>
  );
}
