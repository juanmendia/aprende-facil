"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { TransferInstructions } from "@/components/TransferInstructions";
import { deviceHeaders } from "@/lib/device";

function OrderPage() {
  const params = useSearchParams();
  const orderId = params.get("orden") ?? "";
  const [error, setError] = useState("");
  const [order, setOrder] = useState<{
    status: string;
    amount: number;
    topics: string[];
    transfer: { alias: string; cbu: string; holder: string; bank: string } | null;
  } | null>(null);

  useEffect(() => {
    fetch(`/api/checkout/orden?orden=${encodeURIComponent(orderId)}`, { headers: deviceHeaders() })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        setOrder(data);
      })
      .catch((e) => setError(e.message));
  }, [orderId]);

  return (
    <Shell>
      <div className="mx-auto max-w-lg rounded-3xl bg-card p-5 shadow-sm">
        <p className="text-xs uppercase tracking-[0.16em] text-muted">Orden {order?.status === "paid" ? "aprobada" : "pendiente"}</p>
        <h1 className="mt-2 text-2xl">{order?.status === "paid" ? "Transferencia aprobada" : "Transferencia en espera de aprobación"}</h1>
        {order && <p className="mt-2 text-sm">{order.topics.join(" · ")}</p>}
        {order?.status === "pending" && order.transfer && (
          <TransferInstructions orderId={orderId} amount={order.amount} transfer={order.transfer} />
        )}
        {order?.status === "paid" && <p className="mt-3 text-sm">El acceso ya está habilitado.</p>}
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
        <a href="/padre" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-white">
          Volver al tablero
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
