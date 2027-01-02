"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { mpPaymentLink } from "@/lib/mp-payment-link";

export function MpPaymentOptions({
  status,
  initPoint,
  qr,
  retrying = false,
  onRetry,
  transferReady = true,
}: {
  status: string;
  initPoint?: string | null;
  qr?: string | null;
  retrying?: boolean;
  onRetry: () => void;
  transferReady?: boolean;
}) {
  if (status !== "pending") return null;
  const link = mpPaymentLink(initPoint);
  if (!link) {
    return (
      <div role="alert" className="mt-4 space-y-3 rounded-2xl border border-[#e6e0d4] bg-paper p-4 text-sm" data-testid="mp-link-error">
        <p>No pudimos obtener el enlace de pago de Mercado Pago. Reintentá para generar o recuperar el enlace de esta misma orden.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onRetry} disabled={retrying} className="inline-flex min-h-11 items-center rounded-xl bg-study px-4 font-semibold text-white disabled:opacity-40">
            {retrying ? "Reintentando…" : "Reintentar"}
          </button>
          {transferReady && (
            <Link prefetch={false} href="/checkout" className="inline-flex min-h-11 items-center rounded-xl border border-[#e6e0d4] bg-card px-4 text-ink">
              Pagar por transferencia
            </Link>
          )}
        </div>
      </div>
    );
  }

  const qrContent = (
    <div className="flex flex-col items-center gap-2 text-center">
      <p className="text-sm font-semibold text-ink">¿Estás en la compu? Escaneá con tu celular para pagar</p>
      {qr ? (
        <div className="max-w-full rounded-xl bg-white p-2">
          <img src={qr} alt="Código QR para pagar esta orden con Mercado Pago" width={220} height={220} className="block h-auto w-[220px] max-w-full bg-white md:min-h-[200px] md:min-w-[200px]" />
        </div>
      ) : (
        <div className="space-y-2 text-sm">
          <p>No pudimos generar el código QR. Podés usar el botón para pagar o reintentar.</p>
          <button type="button" onClick={onRetry} disabled={retrying} className="min-h-11 rounded-xl border border-[#e6e0d4] px-4">Reintentar</button>
        </div>
      )}
    </div>
  );

  return (
    <section aria-label="Pagar con Mercado Pago" className="mt-5 flex flex-col gap-4 md:flex-row md:items-center md:gap-6" data-testid="mp-payment-options">
      <div className="min-w-0 flex-1 space-y-3">
        <a href={link} className="flex min-h-14 w-full items-center justify-center rounded-xl bg-study px-4 py-4 text-center text-lg font-semibold text-white">
          Pagar con Mercado Pago
        </a>
        <p className="text-sm text-muted">Se abre Mercado Pago para completar el pago con tarjeta, dinero en cuenta u otro medio disponible.</p>
      </div>
      <div className="hidden shrink-0 rounded-2xl border border-[#e6e0d4] p-3 md:block md:w-[276px]" data-testid="mp-qr-desktop">
        {qrContent}
      </div>
      <details className="rounded-2xl border border-[#e6e0d4] px-3 md:hidden" data-testid="mp-qr-mobile">
        <summary className="min-h-11 cursor-pointer py-3 text-sm text-muted">Pagar desde otro dispositivo (QR)</summary>
        <div className="pb-3">{qrContent}</div>
      </details>
    </section>
  );
}
