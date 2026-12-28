"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Shell } from "@/components/Shell";
import { deviceHeaders } from "@/lib/device";

function PendingCheckout() {
  const params = useSearchParams();
  const orderId = params.get("orden") ?? "";
  const [error, setError] = useState("");
  const [message, setMessage] = useState("La orden quedó pendiente. Los temas se habilitan cuando el pago se confirma en el servidor.");

  async function checkPayment() {
    setError("");
    const res = await fetch("/api/checkout/pay", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({ orderId }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    window.location.href = "/padre?pago=ok";
  }

  return (
    <Shell>
      <div className="mx-auto max-w-lg rounded-3xl bg-card p-5 shadow-sm">
        <p className="text-xs uppercase tracking-[0.16em] text-muted">Orden pendiente</p>
        <h1 className="mt-2 text-2xl">Pago en espera de confirmación</h1>
        <p className="mt-2 text-sm text-muted">
          Orden {orderId}. El navegador no puede marcar el pago como aprobado. Los temas se acreditan solo si Mercado
          Pago confirma el cobro, o si el dueño otorga un acceso de prueba.
        </p>
        <p className="mt-3 text-sm">{message}</p>
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
        <button onClick={checkPayment} className="mt-5 w-full rounded-xl bg-ink py-3 text-white">
          Consultar confirmación del pago
        </button>
        <button
          onClick={() => {
            setMessage("La orden sigue pendiente. Podés volver al tablero de la familia.");
            window.location.href = "/padre";
          }}
          className="mt-3 w-full rounded-xl bg-paper py-3"
        >
          Volver al tablero
        </button>
      </div>
    </Shell>
  );
}

export default function MpPage() {
  return (
    <Suspense>
      <PendingCheckout />
    </Suspense>
  );
}
