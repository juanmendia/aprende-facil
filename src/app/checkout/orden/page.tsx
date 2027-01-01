"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { TransferInstructions } from "@/components/TransferInstructions";
import { deviceHeaders } from "@/lib/device";

function OrderPage() {
  const params = useSearchParams();
  const orderId = params.get("orden") ?? "";
  const viewToken = params.get("vista") ?? "";
  const [noted, setNoted] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<{
    status: string;
    amount: number;
    topics: string[];
    transfer: { alias: string; cbu: string; holder: string; bank: string } | null;
  } | null>(null);

  useEffect(() => {
    fetch(`/api/checkout/orden?orden=${encodeURIComponent(orderId)}&vista=${encodeURIComponent(viewToken)}`, { headers: deviceHeaders() })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        setOrder(data);
      })
      .catch((e) => setError(e.message));
  }, [orderId, viewToken]);

  return (
    <Shell>
      <div className="mx-auto max-w-lg rounded-3xl bg-card p-5 shadow-sm">
        <p className="text-xs uppercase tracking-[0.16em] text-muted">Orden {order?.status === "paid" ? "aprobada" : "pendiente"}</p>
        <h1 className="mt-2 text-2xl">{order?.status === "paid" ? "Transferencia aprobada" : "Transferencia en espera de aprobación"}</h1>
        {order && <p className="mt-2 text-sm">{order.topics.join(" · ")}</p>}
        {order?.status === "pending" && order.transfer && (
          <TransferInstructions orderId={orderId} amount={order.amount} transfer={order.transfer} />
        )}
        {order?.status === "pending" && (
          <button className="mt-4 min-h-11 w-full rounded-xl bg-study text-white" onClick={() => setNoted(true)}>
            Ya transferí
          </button>
        )}
        {noted && <p className="mt-3 text-sm">Cuando confirmemos el pago te llega por mail tu código de acceso.</p>}
        {order?.status === "paid" && <p className="mt-3 text-sm">El pago ya está confirmado. Revisá tu correo para el código de acceso.</p>}
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
        <a href="/ingresar" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-white">
          Ir al ingreso
        </a>
      </div>
    </Shell>
  );
}

export default function CheckoutOrderPage() {
  return (
    <Suspense>
      <OrderPage />
    </Suspense>
  );
}
