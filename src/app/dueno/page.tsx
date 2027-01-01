"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { deviceHeaders, getDeviceId } from "@/lib/device";

type ResetRequest = { id: string; email: string; url: string | null; owner: boolean; expiresAt: string };

export default function OwnerLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [owner, setOwner] = useState(false);
  const [requests, setRequests] = useState<ResetRequest[]>([]);
  const [copied, setCopied] = useState("");
  const [resendMsg, setResendMsg] = useState("");

  useEffect(() => {
    fetch("/api/me", { headers: deviceHeaders() })
      .then((response) => response.json())
      .then((data) => {
        if (data.authenticated && data.owner) {
          setOwner(true);
          return fetch("/api/padre/password-requests", { headers: deviceHeaders() });
        }
        return null;
      })
      .then((response) => (response ? response.json() : null))
      .then((data) => {
        if (data?.requests) setRequests(data.requests);
      })
      .catch(() => undefined);
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const response = await fetch("/api/auth/owner/login", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({
        email,
        password,
        deviceId: getDeviceId(),
      }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return setError(data.error);
    window.location.href = "/dueno";
  }

  async function copyLink(url: string) {
    await navigator.clipboard.writeText(url);
    setCopied(url);
  }

  async function resend(id: string) {
    setResendMsg("");
    const response = await fetch("/api/padre/password-requests", {
      method: "POST",
      headers: { ...deviceHeaders(), "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await response.json();
    if (!response.ok) {
      setResendMsg(data.error ?? "No se pudo reenviar el correo.");
      return;
    }
    setRequests((current) => current.filter((item) => item.id !== id));
    setResendMsg(data.message);
  }

  if (owner) {
    return (
      <Shell>
        <div className="mx-auto max-w-2xl space-y-4">
          <h1 className="text-3xl">Pedidos de contraseña</h1>
          <p className="text-sm text-muted">
            Si el correo no salió, reenviá el pedido. En una familia también podés copiar el link y mandarlo por WhatsApp. El link del dueño no aparece acá.
          </p>
          {resendMsg && <p className="text-sm text-study">{resendMsg}</p>}
          {!requests.length && <p className="text-sm text-muted">No hay pedidos pendientes.</p>}
          <ul className="space-y-3">
            {requests.map((item) => (
              <li key={item.id} className="rounded-2xl bg-card p-4 text-sm">
                <p className="font-semibold">{item.email}</p>
                {item.url && <p className="mt-1 break-all text-muted">{item.url}</p>}
                {item.owner && <p className="mt-1 text-muted">Pedido del dueño. El link solo sale por correo o por el log del servidor.</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className="min-h-11 rounded-xl bg-study px-4 text-white" onClick={() => resend(item.id)}>
                    Reenviar correo
                  </button>
                  {item.url && (
                    <button className="min-h-11 rounded-xl bg-ink px-4 text-white" onClick={() => copyLink(item.url!)}>
                      {copied === item.url ? "Link copiado" : "Copiar link"}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Link href="/padre" className="inline-block text-sm underline">Ir al panel del dueño</Link>
        </div>
      </Shell>
    );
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
              onChange={(event) => setEmail(event.target.value)}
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
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          <button className="min-h-11 w-full rounded-xl bg-ink text-white" disabled={loading}>
            {loading ? "Entrando…" : "Entrar"}
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
        <p className="mt-3 text-sm">
          <Link href="/recuperar" className="underline">¿Olvidaste tu contraseña?</Link>
        </p>
      </div>
    </Shell>
  );
}
