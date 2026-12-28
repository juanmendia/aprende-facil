"use client";

import { FormEvent, useState } from "react";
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
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [ownerError, setOwnerError] = useState("");

  function goNext() {
    const next = new URLSearchParams(window.location.search).get("next");
    window.location.href = safeNext(next);
  }

  async function familySubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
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
    if (!res.ok) return setError(data.error);
    goNext();
  }

  async function ownerSubmit(e: FormEvent) {
    e.preventDefault();
    setOwnerError("");
    const res = await fetch("/api/auth/owner/login", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({
        email: ownerEmail,
        password: ownerPassword,
        deviceId: getDeviceId(),
        deviceLabel: "Equipo del dueño",
      }),
    });
    const data = await res.json();
    if (!res.ok) return setOwnerError(data.error);
    window.location.href = "/padre";
  }

  return (
    <Shell>
      <div className="mx-auto max-w-md space-y-5">
        <div className="rounded-3xl bg-card p-5 shadow-sm">
          <h1 className="text-2xl">Ingreso del adulto</h1>
          <p className="mt-2 text-sm text-muted">
            Entrá con tu correo y contraseña. La contraseña tiene al menos 8 caracteres.
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              className={`rounded-xl px-3 py-2 text-sm ${mode === "login" ? "bg-ink text-white" : "bg-paper"}`}
              onClick={() => setMode("login")}
            >
              Ya tengo cuenta
            </button>
            <button
              type="button"
              className={`rounded-xl px-3 py-2 text-sm ${mode === "register" ? "bg-ink text-white" : "bg-paper"}`}
              onClick={() => setMode("register")}
            >
              Crear cuenta
            </button>
          </div>
          <form onSubmit={familySubmit} className="mt-4 space-y-3">
            {mode === "register" && (
              <input
                className="w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                placeholder="Tu nombre"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            )}
            <input
              className="w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
              placeholder="Correo"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
            <input
              className="w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
              placeholder="Contraseña"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              minLength={8}
              required
            />
            {mode === "register" && (
              <input
                className="w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                placeholder="Confirmar contraseña"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            )}
            <button className="w-full rounded-xl bg-study py-3 text-white">
              {mode === "register" ? "Crear cuenta y entrar" : "Entrar"}
            </button>
          </form>
          {error && <p className="mt-3 text-sm text-terra">{error}</p>}
        </div>

        <div className="rounded-3xl bg-card p-5 shadow-sm">
          <h2 className="text-2xl">Acceso Dueño</h2>
          <p className="mt-2 text-sm text-muted">
            El dueño entra con su correo y contraseña. Después puede cambiar la contraseña desde el panel.
          </p>
          <form onSubmit={ownerSubmit} className="mt-4 space-y-3">
            <input
              className="w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
              placeholder="Correo del dueño"
              type="email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              autoComplete="username"
              required
            />
            <input
              className="w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
              placeholder="Contraseña"
              type="password"
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button className="w-full rounded-xl bg-ink py-3 text-white">Entrar como dueño</button>
          </form>
          {ownerError && <p className="mt-3 text-sm text-terra">{ownerError}</p>}
        </div>
      </div>
    </Shell>
  );
}
