"use client";

import { useEffect, useState } from "react";
import { Shell } from "@/components/Shell";
import { formatArs } from "@/lib/pricing";
import { deviceHeaders } from "@/lib/device";

export default function CheckoutPage() {
  const [quote, setQuote] = useState<{
    price: number;
    comboName: string;
    topicTitles?: string[];
    seal: string;
    previasSeason?: boolean;
    accessLabel?: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [cart, setCart] = useState<{ subject: string; canonicalYear: number; topicIds: string[] } | null>(null);
  const [transferReady, setTransferReady] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("af_cart");
    if (!raw) return;
    const parsed = JSON.parse(raw);
    setCart(parsed);
    fetch("/api/pricing/cotizar", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify(parsed),
    })
      .then((r) => r.json())
      .then((d) => {
        setQuote(d.quote ? { ...d.quote, topicTitles: d.topicTitles } : null);
        setTransferReady(d.transferReady !== false);
      });
    fetch("/api/me", { headers: deviceHeaders() })
      .then((r) => r.json())
      .then((d) => {
        if (!d.authenticated) window.location.href = "/ingresar?next=/checkout";
        else if (d.role !== "padre" && !d.owner) window.location.href = "/alumno";
      });
  }, []);

  async function pay() {
    if (!cart) return;
    const created = await fetch("/api/checkout/create", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify(cart),
    });
    const data = await created.json();
    if (!created.ok) return setError(data.error);
    const next = String(data.checkoutUrl ?? "");
    if (next.startsWith("/checkout/orden?")) window.location.href = next;
    else setError("No se pudo abrir la orden de transferencia.");
  }

  return (
    <Shell>
      <div className="mx-auto max-w-lg overflow-x-clip rounded-3xl bg-card p-5 shadow-sm">
        <h1 className="text-2xl">Pago único</h1>
        <p className="mt-2 text-sm text-muted">
          Se crea una orden pendiente por transferencia. Los temas se habilitan cuando el dueño aprueba esa orden.
        </p>
        {quote && (
          <div className="mt-4 space-y-2">
            <p>{quote.comboName}</p>
            <ul className="list-disc break-words pl-5 text-sm">
              {(quote.topicTitles ?? []).map((title) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
            <p className="text-sm font-semibold text-study">Precio de lanzamiento</p>
            <p className="text-3xl font-semibold">{formatArs(quote.price)}</p>
            <p className="text-xs text-muted">Valores de referencia, pueden cambiar.</p>
            <p className="text-sm font-semibold text-study">{quote.seal}</p>
            <p className="text-sm text-muted">
              {quote.previasSeason && quote.accessLabel
                ? `${quote.accessLabel}. Temporada de materias pendientes / Escuela de Verano.`
                : "Vigencia fija: 15 días corridos por materia."}
            </p>
          </div>
        )}
        {error && <p className="mt-3 text-sm text-terra">{error}</p>}
        {!transferReady && <p className="mt-3 text-sm text-terra">Pronto vas a poder pagar por transferencia.</p>}
        <button onClick={pay} disabled={!transferReady} className="mt-5 min-h-11 w-full rounded-xl bg-ink text-white disabled:opacity-40">
          Pedir la transferencia
        </button>
      </div>
    </Shell>
  );
}
