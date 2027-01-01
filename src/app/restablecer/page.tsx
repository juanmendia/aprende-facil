"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";

export default function ResetPage() {
  const [token, setToken] = useState("");
  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") ?? "");
  }, []);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    const response = await fetch("/api/auth/reset", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, password, confirm }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return setError(data.error);
    setMessage(data.message);
  }

  return (
    <Shell>
      <div className="mx-auto max-w-md rounded-3xl bg-card p-5 shadow-sm">
        <h1 className="text-2xl">Nueva contraseña</h1>
        <p className="mt-2 text-sm text-muted">Tiene que tener al menos 8 caracteres. El link se puede usar una sola vez.</p>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <label className="block text-sm">
            Contraseña nueva
            <input
              className="mt-1 min-h-11 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
          <label className="block text-sm">
            Repetí la contraseña
            <input
              className="mt-1 min-h-11 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
              type="password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
          <button className="min-h-11 w-full rounded-xl bg-ink text-white" disabled={loading || !token}>
            {loading ? "Guardando…" : "Guardar contraseña"}
          </button>
        </form>
        {!token && <p className="mt-3 text-sm text-terra">Falta el link para cambiar la contraseña.</p>}
        {message && <p className="mt-3 text-sm text-study">{message}</p>}
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
        <p className="mt-4 text-sm">
          <Link prefetch={false} href="/ingresar" className="underline">Ir al ingreso</Link>
        </p>
      </div>
    </Shell>
  );
}
