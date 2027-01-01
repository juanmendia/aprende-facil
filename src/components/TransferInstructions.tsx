"use client";

import { useState } from "react";
import { formatArs } from "@/lib/pricing";

type Details = { alias: string; cbu: string; holder: string; bank: string };

export function TransferInstructions({
  orderId,
  amount,
  transfer,
  showAmount = true,
}: {
  orderId: string;
  amount: number;
  transfer: Details;
  showAmount?: boolean;
}) {
  const [copied, setCopied] = useState("");

  async function copy(label: string, value: string) {
    await navigator.clipboard.writeText(value);
    setCopied(label);
  }

  return (
    <div className="mt-4 space-y-3 text-sm">
      {showAmount && <p className="text-lg font-semibold">{formatArs(amount)}</p>}
      <p className="break-all">Poné este número en el concepto: <span className="font-semibold">{orderId}</span></p>
      {transfer.alias && (
        <p className="flex flex-wrap items-center gap-2">
          Alias: <span className="break-all font-semibold">{transfer.alias}</span>
          <button type="button" className="min-h-11 rounded-xl bg-paper px-3" onClick={() => copy("alias", transfer.alias)}>
            Copiar
          </button>
        </p>
      )}
      {transfer.cbu && (
        <p className="flex flex-wrap items-center gap-2">
          CBU/CVU: <span className="break-all font-semibold">{transfer.cbu}</span>
          <button type="button" className="min-h-11 rounded-xl bg-paper px-3" onClick={() => copy("cbu", transfer.cbu)}>
            Copiar
          </button>
        </p>
      )}
      {transfer.holder && <p>Titular: {transfer.holder}</p>}
      {transfer.bank && <p>Banco o billetera: {transfer.bank}</p>}
      {copied && <p className="text-study">Copiado.</p>}
      <ol className="list-decimal space-y-1 pl-5">
        <li>Transferí el monto exacto.</li>
        <li>Cuando confirmemos el pago te llega por mail tu código de acceso.</li>
      </ol>
    </div>
  );
}
