"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { TransferInstructions } from "@/components/TransferInstructions";
import { MpPaymentOptions } from "@/components/MpPaymentOptions";
import { deviceHeaders } from "@/lib/device";
import { formatArs } from "@/lib/pricing";

type OrderData = {
  status: string;
  provider?: "mp" | "transfer";
  mpPaymentId?: string | null;
  mpStatus?: string | null;
  mpStatusDetail?: string | null;
  mpInitPoint?: string | null;
  mpQr?: string | null;
  mpHasPreference?: boolean;
  amount: number;
  topics: string[];
  transfer: { alias: string; cbu: string; holder: string; bank: string } | null;
  transferReady?: boolean;
};

function OrderPage() {
  const params = useSearchParams();
  const orderId = params.get("orden") ?? "";
  const viewToken = params.get("vista") ?? "";
  const mpHint = params.get("mp") ?? "";
  const [noted, setNoted] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<OrderData | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState("");
  const recovered = useRef("");

  const loadOrder = useCallback(async () => {
    const response = await fetch(
      `/api/checkout/orden?orden=${encodeURIComponent(orderId)}&vista=${encodeURIComponent(viewToken)}`,
      { headers: deviceHeaders(), cache: "no-store" },
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    setOrder((current) => (current?.status === "paid" && data.status !== "paid" ? current : data));
    return data as OrderData;
  }, [orderId, viewToken]);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    let startedAt = Date.now();
    let generation = 0;

    async function poll() {
      const current = ++generation;
      if (timer) clearTimeout(timer);
      try {
        const data = await loadOrder();
        if (!active || current !== generation) return;
        setError("");
        // Dar tiempo a completar el pago desde otro dispositivo (hasta 30 minutos).
        const shouldPoll = data.provider === "mp" && data.status === "pending" && Date.now() - startedAt < 30 * 60_000;
        if (shouldPoll) {
          attempts += 1;
          timer = setTimeout(poll, attempts <= 20 ? 3000 : 5000);
        }
      } catch (e) {
        if (active && current === generation) {
          setError(e instanceof Error ? e.message : "No se pudo consultar la orden.");
          if (attempts > 0 && Date.now() - startedAt < 30 * 60_000) {
            timer = setTimeout(poll, 5000);
          }
        }
      }
    }

    function resume() {
      if (document.visibilityState !== "visible") return;
      startedAt = Date.now();
      attempts = 0;
      void poll();
    }

    poll();
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", onPageShow);
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) resume();
    }
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [loadOrder]);

  const retryMp = useCallback(async (silent = false) => {
    setRetrying(true);
    setRetryError("");
    try {
      const response = await fetch("/api/checkout/preferencia", {
        method: "POST",
        headers: deviceHeaders(),
        body: JSON.stringify({ orderId, viewToken }),
      });
      const data = await response.json();
      if (!response.ok && !silent) setRetryError(data.error ?? "No se pudo recuperar el enlace de pago.");
      await loadOrder();
    } catch {
      if (!silent) setRetryError("No se pudo recuperar el enlace de pago. Intentá de nuevo.");
    } finally {
      setRetrying(false);
    }
  }, [loadOrder, orderId, viewToken]);

  // Las órdenes anteriores a esta versión guardan solo el identificador de la preferencia.
  useEffect(() => {
    if (!order || order.provider !== "mp" || order.status !== "pending") return;
    if (order.mpInitPoint || !order.mpHasPreference) return;
    const key = orderId + ":" + viewToken;
    if (recovered.current === key) return;
    recovered.current = key;
    void retryMp(true);
  }, [order, orderId, viewToken, retryMp]);

  const isMp = order?.provider === "mp";
  const isPaid = order?.status === "paid";
  const isRejected =
    !isPaid &&
    isMp &&
    (order?.status === "rejected" ||
      order?.mpStatus === "rejected" ||
      order?.mpStatus === "cancelled" ||
      mpHint === "failure");
  const isMpPending = !isPaid && !isRejected && isMp;
  const isTransferPending = !isPaid && !isMp && order?.status === "pending";

  const badge = isPaid ? "Orden aprobada" : isRejected ? "Orden rechazada" : "Orden pendiente";
  const heading = isPaid
    ? "Pago aprobado: te mandamos el código a tu correo"
    : isRejected
      ? "Pago rechazado"
      : isMpPending
        ? "Pago pendiente"
        : "Transferencia en espera de aprobación";

  return (
    <Shell>
      <div className={"mx-auto rounded-3xl bg-card p-5 shadow-sm " + (isMpPending ? "max-w-lg md:max-w-3xl" : "max-w-lg")}>
        <p className="text-xs uppercase tracking-[0.16em] text-muted">{badge}</p>
        <h1 className="mt-2 text-2xl">{heading}</h1>
        {order && (
          <section aria-labelledby="orden-temas" className="mt-4 space-y-2 rounded-2xl bg-paper p-3" data-testid="orden-resumen">
            <h2 id="orden-temas" className="text-lg">Temas de esta orden</h2>
            <ul className="list-disc break-words pl-5 text-sm">
              {order.topics.filter((title) => title && !/^[A-Z]{2,4}-\d{2}-/.test(title)).map((title) => (
                <li key={title}>{title}</li>
              ))}
            </ul>
            <p className="text-sm">{isMp ? "Total" : "Total a transferir"}</p>
            <p className="text-2xl font-semibold">{formatArs(order.amount)}</p>
          </section>
        )}

        {isPaid && (
          <div className="mt-4 space-y-2 text-sm">
            <p>El pago ya está confirmado. Revisá tu correo para encontrar el código de acceso y el link directo a tus temas.</p>
            {order?.mpPaymentId && <p className="text-xs text-muted">Comprobante de Mercado Pago #{order.mpPaymentId}</p>}
          </div>
        )}

        {isMpPending && order && (
          <>
            <MpPaymentOptions
              status={order.status}
              initPoint={order.mpInitPoint}
              qr={order.mpQr}
              retrying={retrying}
              onRetry={() => void retryMp()}
              transferReady={order.transferReady !== false}
            />
            {retryError && <p role="alert" className="mt-3 text-sm text-terra">{retryError}</p>}
          </>
        )}

        {isMpPending && (
          <div className="mt-4 space-y-2 text-sm">
            {mpHint === "success" ? (
              <p>Estamos confirmando tu pago con Mercado Pago. En unos segundos se actualiza esta pantalla.</p>
            ) : mpHint === "pending" || order?.mpPaymentId ? (
              <p>
                Tu pago figura como pendiente en Mercado Pago (por ejemplo, si elegiste pagar en efectivo en Pago Fácil o Rapipago, o si el medio de pago está en revisión).
              </p>
            ) : (
              <p>Cuando Mercado Pago confirme el pago, esta pantalla se actualiza sola.</p>
            )}
            <p className="text-muted">Todavía no se habilitaron los temas: apenas Mercado Pago confirme la acreditación, te mandamos el código de acceso por correo.</p>
          </div>
        )}

        {isRejected && (
          <div className="mt-4 space-y-3 text-sm">
            <p>El pago no se aprobó y no se habilitaron temas. Podés intentar de nuevo con otro medio de pago o pagar por transferencia.</p>
            <div className="flex flex-wrap gap-2">
              <Link prefetch={false} href="/checkout" className="inline-flex min-h-11 items-center rounded-xl bg-study px-4 font-semibold text-white">
                Intentar de nuevo
              </Link>
              {order?.transferReady !== false && (
                <Link prefetch={false} href="/checkout" className="inline-flex min-h-11 items-center rounded-xl border border-[#e6e0d4] bg-paper px-4 text-ink">
                  Pagar por transferencia
                </Link>
              )}
            </div>
          </div>
        )}

        {isTransferPending && order?.transfer && (
          <TransferInstructions orderId={orderId} amount={order.amount} transfer={order.transfer} showAmount={false} />
        )}
        {isTransferPending && (
          <button className="mt-4 min-h-11 w-full rounded-xl bg-study text-white" onClick={() => setNoted(true)}>
            Ya transferí
          </button>
        )}
        {noted && <p className="mt-3 text-sm">Cuando confirmemos el pago te llega por mail tu código de acceso.</p>}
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
