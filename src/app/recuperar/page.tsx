"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";

export default function RecoverPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    const response = await fetch("/api/auth/forgot", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return setError(data.error);
    setMessage(data.message);
  }

  return (
    <Shell>
      <div className="mx-auto max-w-md rounded-3xl bg-card p-5 shadow-sm">
        <h1 className="text-2xl">Olvidé mi contraseña</h1>
        <p className="mt-2 text-sm text-muted">Escribí el correo de la cuenta. Si está registrado, vas a recibir un link para cambiarla.</p>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <label className="block text-sm">
            Correo
            <input
              className="mt-1 min-h-11 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </label>
          <button className="min-h-11 w-full rounded-xl bg-ink text-white" disabled={loading}>
            {loading ? "Enviando…" : "Pedir el link"}
          </button>
        </form>
        {message && <p className="mt-3 text-sm text-study">{message}</p>}
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
        <p className="mt-4 text-sm">
          <Link prefetch={false} href="/ingresar" className="underline">Volver al ingreso</Link>
        </p>
      </div>
    </Shell>
  );
}
