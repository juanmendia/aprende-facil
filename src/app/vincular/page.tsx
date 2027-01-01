"use client";

import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Shell } from "@/components/Shell";
import { getDeviceId } from "@/lib/device";

function LinkForm() {
  const params = useSearchParams();
  const [code, setCode] = useState(params.get("codigo") ?? "");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/devices/link", {
      method: "POST",
      headers: { "content-type": "application/json", "x-device-id": getDeviceId() },
      body: JSON.stringify({
        code,
        deviceId: getDeviceId(),
        deviceLabel: "Celular o computadora del alumno",
      }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    window.location.href = "/alumno";
  }

  return (
    <Shell>
      <div className="mx-auto max-w-md rounded-3xl bg-card p-5 shadow-sm">
        <h1 className="text-2xl">Vincular el dispositivo del alumno</h1>
        <p className="mt-2 text-sm text-muted">El código es de un solo uso. Pedíselo a quien administra la cuenta.</p>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <label className="block text-sm">
            Código
            <input
              className="mt-1 w-full rounded-xl border border-[#e6e0d4] px-3 py-3 uppercase tracking-[0.2em]"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </label>
          <button className="min-h-11 w-full rounded-xl bg-study text-white">Vincular</button>
        </form>
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
      </div>
    </Shell>
  );
}

export default function VincularPage() {
  return (
    <Suspense>
      <LinkForm />
    </Suspense>
  );
}
