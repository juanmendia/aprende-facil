"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { deviceHeaders, getDeviceId } from "@/lib/device";
import { accessDateLabel, formatArgentinaDateTime } from "@/lib/access-validity";

type ResetRequest = { id: string; email: string; url: string | null; owner: boolean; kind?: string; expiresAt: string };
type PendingOrder = { id: string; email: string; amount: number; topics: string[]; warning?: string | null };
type MpOrder = { id: string; email: string; amount: number; status: string; mpPaymentId: string | null; mpStatus: string | null; topics: string[] };
type AccessRow = { accountId: string; email: string; code: string | null; validUntil: string | null; mailStatus: string | null; topics: string[]; whatsapp: string; text: string };
type FamilyDevice = { id: string; name: string; createdAt: string; lastSeenAt: string; revoked: boolean };
type FamilyLookup = {
  email: string;
  displayName: string;
  owner: boolean;
  canReset: boolean;
  warning: string | null;
  replacementsUsed: number;
  devices: FamilyDevice[];
};

export default function OwnerLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [owner, setOwner] = useState(false);
  const [requests, setRequests] = useState<ResetRequest[]>([]);
  const [copied, setCopied] = useState("");
  const [resendMsg, setResendMsg] = useState("");
  const [familyEmail, setFamilyEmail] = useState("");
  const [family, setFamily] = useState<FamilyLookup | null>(null);
  const [familyError, setFamilyError] = useState("");
  const [familyMsg, setFamilyMsg] = useState("");
  const [familyBusy, setFamilyBusy] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [familyReleased, setFamilyReleased] = useState(false);
  const [pendingOrders, setPendingOrders] = useState<PendingOrder[]>([]);
  const [mpOrders, setMpOrders] = useState<MpOrder[]>([]);
  const [codes, setCodes] = useState<AccessRow[]>([]);

  useEffect(() => {
    fetch("/api/me", { headers: deviceHeaders() })
      .then((response) => response.json())
      .then((data) => {
        if (data.authenticated && data.owner) {
          setOwner(true);
          return Promise.all([
            fetch("/api/padre/password-requests", { headers: deviceHeaders() }).then((response) => response.json()),
            fetch("/api/padre/access-codes", { headers: deviceHeaders() }).then((response) => response.json()),
          ]);
        }
        return null;
      })
      .then((data) => {
        if (!data) return;
        setRequests(data[0]?.requests ?? []);
        setPendingOrders(data[1]?.pending ?? []);
        setMpOrders(data[1]?.mpOrders ?? []);
        setCodes(data[1]?.codes ?? []);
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

  const formatWhen = formatArgentinaDateTime;

  async function searchFamily(event: FormEvent) {
    event.preventDefault();
    setFamilyError("");
    setFamilyMsg("");
    setConfirmReset(false);
    setFamilyReleased(false);
    setFamilyBusy("search");
    const response = await fetch(`/api/padre/family-devices?email=${encodeURIComponent(familyEmail)}`, {
      headers: deviceHeaders(),
    });
    const data = await response.json();
    setFamilyBusy("");
    if (!response.ok) {
      setFamily(null);
      setFamilyError(data.error ?? "No se pudo buscar esa cuenta.");
      return;
    }
    setFamily(data);
  }

  async function resetFamilyDevices() {
    if (!family) return;
    setFamilyError("");
    setFamilyMsg("");
    setFamilyBusy("reset");
    const response = await fetch("/api/padre/family-devices", {
      method: "POST",
      headers: { ...deviceHeaders(), "content-type": "application/json" },
      body: JSON.stringify({ email: family.email, confirm: true }),
    });
    const data = await response.json();
    setFamilyBusy("");
    setConfirmReset(false);
    if (!response.ok) {
      setFamilyError(data.error ?? "No se pudieron liberar los dispositivos.");
      return;
    }
    setFamilyMsg(data.message);
    // Se limpia la lista en pantalla: los equipos liberados ya no figuran y el botón queda oculto hasta la próxima búsqueda.
    setFamily((current) => (current ? { ...current, devices: [] } : current));
    setFamilyReleased(true);
    try {
      const refreshed = await fetch(`/api/padre/family-devices?email=${encodeURIComponent(family.email)}`, {
        headers: deviceHeaders(),
        cache: "no-store",
      });
      const next = await refreshed.json();
      if (refreshed.ok) setFamily({ ...next, devices: [] });
    } catch {
      // La lista ya quedó vacía en pantalla.
    }
  }

  async function approve(orderId: string) {
    setResendMsg("");
    const response = await fetch("/api/padre/cortesia", {
      method: "POST",
      headers: { ...deviceHeaders(), "content-type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    const data = await response.json();
    if (!response.ok) return setResendMsg(data.error ?? "No se pudo aprobar la orden.");
    setPendingOrders((current) => current.filter((order) => order.id !== orderId));
    const refreshed = await fetch("/api/padre/access-codes", { headers: deviceHeaders() }).then((item) => item.json());
    setCodes(refreshed.codes ?? []);
    setResendMsg(
      data.warning
        ? data.warning
        : data.emailed
          ? "Orden aprobada y código enviado."
          : "Orden aprobada. El mail no salió: el código quedó visible.",
    );
  }

  async function codeAction(accountId: string, action: "resend" | "regenerate") {
    setResendMsg("");
    const response = await fetch("/api/padre/access-codes", {
      method: "POST",
      headers: { ...deviceHeaders(), "content-type": "application/json" },
      body: JSON.stringify({ accountId, action }),
    });
    const data = await response.json();
    setResendMsg(data.message ?? data.error ?? "");
    const refreshed = await fetch("/api/padre/access-codes", { headers: deviceHeaders() }).then((item) => item.json());
    setCodes(refreshed.codes ?? []);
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
                <p className="break-all font-semibold">{item.email}</p>
                {item.url && <p className="mt-1 whitespace-pre-wrap break-words text-muted">{item.url}</p>}
                {item.kind === "code" && <p className="mt-1 text-muted">Pedido del código de acceso. Si el mail no salió, copiá el texto y mandalo.</p>}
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
          <section className="space-y-3 rounded-2xl bg-card p-4">
            <h2 className="text-2xl">Dispositivos de una familia</h2>
            <p className="text-sm text-muted">
              Buscá por el correo exacto para ver los equipos y liberar los lugares. No se toca la cuenta, la contraseña, las compras ni los accesos.
            </p>
            <form onSubmit={searchFamily} className="space-y-3">
              <label className="block text-sm">
                Correo de la familia
                <input
                  className="mt-1 w-full rounded-xl border border-[#e6e0d4] px-3 py-3"
                  type="email"
                  value={familyEmail}
                  onChange={(event) => setFamilyEmail(event.target.value)}
                  required
                />
              </label>
              <button className="min-h-11 rounded-xl bg-ink px-4 text-white" disabled={familyBusy === "search"}>
                {familyBusy === "search" ? "Buscando…" : "Buscar dispositivos"}
              </button>
            </form>
            {familyError && <p className="text-sm text-terra">{familyError}</p>}
            {familyMsg && <p className="text-sm text-study">{familyMsg}</p>}
            {family && (
              <div className="space-y-3">
                <p className="break-words text-sm">
                  {family.displayName} · {family.email}
                </p>
                {family.warning && <p className="text-sm text-terra">{family.warning}</p>}
                {!family.devices.filter((device) => !device.revoked).length && (
                  <p className="text-sm text-muted">Esta familia no tiene dispositivos activos.</p>
                )}
                <ul className="space-y-2">
                  {family.devices.filter((device) => !device.revoked).map((device) => (
                    <li key={device.id} className="rounded-xl bg-paper px-3 py-2 text-sm">
                      <p className="font-semibold">{device.name}</p>
                      <p className="text-muted">Alta: {formatWhen(device.createdAt)}</p>
                      {device.revoked && <p className="text-muted">Dado de baja</p>}
                    </li>
                  ))}
                </ul>
                {family.canReset && !familyReleased && !confirmReset && family.devices.some((device) => !device.revoked) && (
                  <button
                    className="min-h-11 rounded-xl bg-terra px-4 text-white"
                    onClick={() => setConfirmReset(true)}
                    disabled={familyBusy === "reset"}
                  >
                    Liberar todos los dispositivos
                  </button>
                )}
                {family.canReset && !familyReleased && confirmReset && (
                  <div className="space-y-2 rounded-xl bg-paper p-3">
                    <p className="text-sm">
                      Vas a borrar todos los dispositivos y las sesiones de {family.email}. La familia va a tener que volver a entrar. ¿Confirmás?
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        className="min-h-11 rounded-xl bg-terra px-4 text-white"
                        onClick={resetFamilyDevices}
                        disabled={familyBusy === "reset"}
                      >
                        {familyBusy === "reset" ? "Liberando…" : "Confirmar liberación"}
                      </button>
                      <button className="min-h-11 rounded-xl bg-card px-4" onClick={() => setConfirmReset(false)}>
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
          <section className="space-y-3">
            <h2 className="text-2xl">Órdenes con Mercado Pago</h2>
            {!mpOrders.length && <p className="text-sm text-muted">Todavía no hay órdenes con Mercado Pago.</p>}
            {mpOrders.map((order) => (
              <article key={order.id} className="rounded-2xl bg-card p-4 text-sm">
                <p className="break-words font-semibold">{order.email} · ${order.amount}</p>
                <p className="break-words text-muted">{order.topics.join(" · ")}</p>
                <p className="mt-1 text-study">
                  {order.status === "paid"
                    ? "Pagada con Mercado Pago (automático)"
                    : order.status === "rejected"
                      ? "Rechazada en Mercado Pago"
                      : "Pendiente en Mercado Pago"}
                  {order.mpPaymentId ? ` · Pago #${order.mpPaymentId}` : ""}
                </p>
              </article>
            ))}
          </section>
          <section className="space-y-3">
            <h2 className="text-2xl">Órdenes pendientes (transferencia)</h2>
            {!pendingOrders.length && <p className="text-sm text-muted">No hay órdenes pendientes.</p>}
            {pendingOrders.map((order) => (
              <article key={order.id} className="rounded-2xl bg-card p-4 text-sm">
                <p className="break-words font-semibold">{order.email} · ${order.amount}</p>
                <p className="break-words text-muted">{order.topics.join(" · ")}</p>
                {order.warning && <p className="mt-1 text-sm text-terra">{order.warning}</p>}
                <button className="mt-3 min-h-11 rounded-xl bg-ink px-4 text-white" onClick={() => approve(order.id)}>Aprobar orden</button>
              </article>
            ))}
          </section>
          <section className="space-y-3">
            <h2 className="text-2xl">Códigos de acceso</h2>
            {!codes.length && <p className="text-sm text-muted">Todavía no hay códigos.</p>}
            {codes.map((item) => (
              <article key={item.accountId} className="rounded-2xl bg-card p-4 text-sm">
                <p className="break-all font-semibold">{item.email}</p>
                <p className="mt-1 text-lg font-semibold">{item.code ?? "El código ya no está visible. Regeneralo si hace falta reenviarlo."}</p>
                <p className="break-words text-muted">{item.topics.join(" · ")}</p>
                {item.validUntil && <p className="text-muted">{accessDateLabel(item.validUntil)}</p>}
                <p className="text-muted">{item.mailStatus === "sent" ? "Mail enviado" : "Mail pendiente"}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className="min-h-11 rounded-xl bg-study px-4 text-white" onClick={() => codeAction(item.accountId, "resend")}>Reenviar mail</button>
                  <a className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-white" href={item.whatsapp} target="_blank" rel="noreferrer">Enviar por WhatsApp</a>
                  <button className="min-h-11 rounded-xl bg-paper px-4" onClick={() => copyLink(item.text)}>Copiar</button>
                  <button className="min-h-11 rounded-xl bg-paper px-4" onClick={() => codeAction(item.accountId, "regenerate")}>Regenerar código</button>
                </div>
              </article>
            ))}
          </section>
          <Link prefetch={false} href="/padre" className="inline-block text-sm underline">Ir a órdenes y panel completo</Link>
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
          <Link prefetch={false} href="/recuperar" className="inline-flex min-h-11 items-center underline">¿Olvidaste tu contraseña?</Link>
        </p>
      </div>
    </Shell>
  );
}
