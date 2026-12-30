"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { MathText } from "@/components/MathText";
import { deviceHeaders } from "@/lib/device";

type Topic = {
  id: string;
  title: string;
  lastScore: number | null;
  weak: boolean;
  studyTogether: string;
  validUntil: string;
  expired: boolean;
};
type Device = { id: string; label: string; role: string; revoked_at: string | null };
type PendingOrder = { id: string; email: string; amount: number; createdAt: string };
type QaAccount = { email: string; displayName: string; owner: boolean };

export default function ParentPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [attempts, setAttempts] = useState<{ examId: string; score: number | null }[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [link, setLink] = useState<{ code: string; qrDataUrl: string } | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [replacePassword, setReplacePassword] = useState("");
  const [paid, setPaid] = useState(false);
  const [owner, setOwner] = useState(false);
  const [ownerPassword, setOwnerPassword] = useState("");
  const [ownerConfirm, setOwnerConfirm] = useState("");
  const [qaEmail, setQaEmail] = useState("qa-familia@aprendefacil.test");
  const [qaPassword, setQaPassword] = useState("");
  const [qaOwner, setQaOwner] = useState(false);
  const [qaAccounts, setQaAccounts] = useState<QaAccount[]>([]);
  const [courtesyEmail, setCourtesyEmail] = useState("");
  const [courtesyTopics, setCourtesyTopics] = useState("MAT-07-U1-T1");
  const [pending, setPending] = useState<PendingOrder[]>([]);
  const [ownerMsg, setOwnerMsg] = useState("");
  const [access, setAccess] = useState<{ validUntil: string; previasSeason: boolean; accessLabel: string } | null>(null);

  function formatUntil(iso: string) {
    return new Date(iso).toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" });
  }

  async function load() {
    const board = await fetch("/api/padre/tablero", { headers: deviceHeaders() });
    const data = await board.json();
    if (!board.ok) {
      setError(data.error);
      return;
    }
    setTopics(data.topics ?? []);
    setOwner(Boolean(data.owner));
    setAttempts(data.attempts ?? []);
    setAccess(data.access ?? null);
    const dev = await fetch("/api/devices", { headers: deviceHeaders() });
    const d = await dev.json();
    setDevices(d.devices ?? []);
    if (data.owner) {
      const qa = await fetch("/api/padre/qa", { headers: deviceHeaders() }).then((r) => r.json());
      setQaAccounts(qa.accounts ?? []);
      const orders = await fetch("/api/padre/cortesia", { headers: deviceHeaders() }).then((r) => r.json());
      setPending(orders.orders ?? []);
    }
  }

  useEffect(() => {
    setPaid(new URLSearchParams(window.location.search).get("pago") === "ok");
    load();
  }, []);

  async function makeLink() {
    const res = await fetch("/api/devices/link-code", { method: "POST", headers: deviceHeaders() });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    setLink(data);
  }

  async function simulateThird() {
    const res = await fetch("/api/devices/simulate-third", { method: "POST", headers: deviceHeaders() });
    const data = await res.json();
    setMsg(data.message || data.error);
    load();
  }

  async function replace(deviceId: string) {
    const res = await fetch("/api/devices/replace", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({ deviceId, password: replacePassword }),
    });
    const data = await res.json();
    setMsg(data.message || data.error);
    load();
  }

  async function saveOwnerPassword(e: FormEvent) {
    e.preventDefault();
    setOwnerMsg("");
    const res = await fetch("/api/auth/owner/password", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({ password: ownerPassword, confirm: ownerConfirm }),
    });
    const data = await res.json();
    setOwnerMsg(res.ok ? "La contraseña del dueño quedó guardada." : data.error);
  }

  async function saveQa(e: FormEvent) {
    e.preventDefault();
    setOwnerMsg("");
    const res = await fetch("/api/padre/qa", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({
        email: qaEmail,
        password: qaPassword,
        displayName: qaOwner ? "QA Administrador" : "Familia QA",
        owner: qaOwner,
      }),
    });
    const data = await res.json();
    setOwnerMsg(res.ok ? `Cuenta de prueba lista: ${data.email}` : data.error);
    setQaPassword("");
    load();
  }

  async function grantCourtesy(e: FormEvent) {
    e.preventDefault();
    setOwnerMsg("");
    const topicIds = courtesyTopics
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    const res = await fetch("/api/padre/cortesia", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({ email: courtesyEmail, topicIds }),
    });
    const data = await res.json();
    setOwnerMsg(
      res.ok
        ? data.validUntil
          ? `Acceso de prueba otorgado hasta el ${formatUntil(data.validUntil)}: ${(data.credited ?? []).join(", ")}`
          : `Acceso de prueba otorgado: ${(data.credited ?? []).join(", ")}`
        : data.error,
    );
  }

  async function approveOrder(orderId: string) {
    setOwnerMsg("");
    const res = await fetch("/api/padre/cortesia", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({ orderId }),
    });
    const data = await res.json();
    setOwnerMsg(
      res.ok
        ? data.validUntil
          ? `La orden de prueba quedó aprobada. Acceso hasta el ${formatUntil(data.validUntil)}.`
          : "La orden de prueba quedó aprobada y los temas se habilitaron."
        : data.error,
    );
    load();
  }

  return (
    <Shell>
      <h1 className="text-3xl">{owner ? "Panel del dueño" : "Tablero de la familia"}</h1>
      {owner && (
        <p className="mt-2 text-sm text-muted">
          Acceso total: todos los temas publicados están habilitados para probar. El catálogo y las órdenes pendientes siguen
          disponibles para simular combos.
        </p>
      )}
      {paid && (
        <p className="mt-3 rounded-xl bg-[#e8f3ef] px-3 py-2 text-sm text-study">
          {access?.previasSeason
            ? `El pago se acreditó. Acceso hasta el ${formatUntil(topics.find((t) => !t.expired)?.validUntil ?? access.validUntil)} (materias pendientes / Escuela de Verano).`
            : "El pago se acreditó. Los temas ya están habilitados por 15 días."}
        </p>
      )}
      {error && (
        <p className="mt-3 text-terra">
          {error} <Link href="/ingresar">Ingresar</Link>
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/#catalogo" className="rounded-xl bg-ink px-4 py-2 text-white">
          Sumar más temas
        </Link>
        <Link href="/pruebas" className="rounded-xl bg-study px-4 py-2 text-white">
          Subir foto de prueba
        </Link>
        <Link href="/alumno" className="rounded-xl bg-card px-4 py-2">
          Vista alumno
        </Link>
      </div>

      {owner && (
        <section className="mt-6 space-y-4">
          <form onSubmit={saveOwnerPassword} className="rounded-2xl bg-card p-4 space-y-3">
            <h2 className="text-2xl">Contraseña del dueño</h2>
            <p className="text-sm text-muted">Definila o cambiala desde esta sesión autenticada.</p>
            <input
              className="w-full rounded-xl border px-3 py-2"
              type="password"
              placeholder="Nueva contraseña"
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              minLength={8}
              required
            />
            <input
              className="w-full rounded-xl border px-3 py-2"
              type="password"
              placeholder="Confirmar contraseña"
              value={ownerConfirm}
              onChange={(e) => setOwnerConfirm(e.target.value)}
              minLength={8}
              required
            />
            <button className="rounded-xl bg-ink px-4 py-2 text-white">Guardar contraseña</button>
          </form>

          <form onSubmit={saveQa} className="rounded-2xl bg-card p-4 space-y-3">
            <h2 className="text-2xl">Cuentas de prueba</h2>
            <p className="text-sm text-muted">Creá o actualizá una familia común o un admin de prueba. El correo termina en @aprendefacil.test.</p>
            <input
              className="w-full rounded-xl border px-3 py-2"
              type="email"
              value={qaEmail}
              onChange={(e) => setQaEmail(e.target.value)}
              required
            />
            <input
              className="w-full rounded-xl border px-3 py-2"
              type="password"
              placeholder="Contraseña de la cuenta de prueba"
              value={qaPassword}
              onChange={(e) => setQaPassword(e.target.value)}
              minLength={8}
              required
            />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={qaOwner} onChange={(e) => setQaOwner(e.target.checked)} />
              Admin de prueba
            </label>
            <button className="rounded-xl bg-study px-4 py-2 text-white">Guardar cuenta de prueba</button>
            <ul className="text-sm text-muted">
              {qaAccounts.map((account) => (
                <li key={account.email}>
                  {account.email} · {account.owner ? "admin de prueba" : "familia"}
                </li>
              ))}
            </ul>
          </form>

          <form onSubmit={grantCourtesy} className="rounded-2xl bg-card p-4 space-y-3">
            <h2 className="text-2xl">Acceso de prueba o cortesía</h2>
            <p className="text-sm text-muted">
              {access?.previasSeason
                ? `Otorgá temas a una cuenta familiar. ${access.accessLabel} · materias pendientes / Escuela de Verano.`
                : "Otorgá temas a una cuenta familiar por la ventana fija de 15 días."}
            </p>
            <input
              className="w-full rounded-xl border px-3 py-2"
              type="email"
              placeholder="Correo de la familia"
              value={courtesyEmail}
              onChange={(e) => setCourtesyEmail(e.target.value)}
              required
            />
            <input
              className="w-full rounded-xl border px-3 py-2"
              placeholder="IDs de temas, separados por coma"
              value={courtesyTopics}
              onChange={(e) => setCourtesyTopics(e.target.value)}
              required
            />
            <button className="rounded-xl bg-ink px-4 py-2 text-white">Otorgar acceso de prueba</button>
          </form>

          <div className="rounded-2xl bg-card p-4">
            <h2 className="text-2xl">Órdenes pendientes</h2>
            {!pending.length && <p className="mt-2 text-sm text-muted">No hay órdenes pendientes.</p>}
            <ul className="mt-3 space-y-2">
              {pending.map((order) => (
                <li key={order.id} className="rounded-xl bg-paper px-3 py-2 text-sm">
                  {order.id} · {order.email} · ${order.amount}
                  <button className="ml-2 text-study" onClick={() => approveOrder(order.id)}>
                    Aprobar orden de prueba
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {ownerMsg && <p className="text-sm">{ownerMsg}</p>}
        </section>
      )}

      <section className="mt-6 space-y-3">
        <h2 className="text-2xl">Progreso por tema</h2>
        {!topics.length && !error && <p className="text-sm text-muted">Todavía no hay temas comprados.</p>}
        {topics.map((t) => (
          <article key={t.id} className="rounded-2xl bg-card p-4">
            <p className="font-semibold">{t.title}</p>
            <p className="text-sm text-muted">
              {t.id} · {t.expired ? "Vigencia vencida" : `Hasta ${formatUntil(t.validUntil)}`}
              {t.lastScore != null ? ` · Último simulacro: ${t.lastScore}` : " · Sin simulacro todavía"}
              {t.weak ? " · Tema flojo" : ""}
            </p>
            <details className="mt-2">
              <summary className="cursor-pointer text-sm text-study">Estudiar juntos · 2 minutos</summary>
              <MathText className="mt-2 text-sm" text={t.studyTogether} />
            </details>
          </article>
        ))}
      </section>

      <section className="mt-6">
        <h2 className="text-2xl">Simulacros</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {!attempts.length && <li className="text-muted">Todavía no rindieron simulacros.</li>}
          {attempts.map((a) => (
            <li key={a.examId}>
              {a.examId.replace("-SIM-", " · simulacro ")}: {a.score ?? "en curso"}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-2xl bg-card p-4">
        <h2 className="text-2xl">Dispositivos</h2>
        <p className="text-sm text-muted">Tope duro: 2 equipos. Cerrar sesión no libera el lugar. Hay un solo reemplazo.</p>
        <ul className="mt-3 space-y-2">
          {devices.map((d) => (
            <li key={d.id} className="rounded-xl bg-paper px-3 py-2 text-sm">
              {d.label.startsWith("Mozilla") ? (d.role === "padre" ? "Equipo del adulto" : "Equipo del alumno") : d.label} ·{" "}
              {d.role === "padre" ? "adulto" : "alumno"} {d.revoked_at ? "· revocado" : ""}
              {!d.revoked_at && (
                <button className="ml-2 text-terra" onClick={() => replace(d.id)}>
                  Reemplazar
                </button>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={makeLink} className="rounded-xl bg-ink px-3 py-2 text-white">
            Generar código / QR
          </button>
          <button onClick={simulateThird} className="rounded-xl bg-terra px-3 py-2 text-white">
            Probar bloqueo del 3.º dispositivo
          </button>
        </div>
        {!owner && (
          <input
            className="mt-2 w-full rounded-xl border px-3 py-2"
            type="password"
            placeholder="Contraseña para reemplazar un equipo"
            value={replacePassword}
            onChange={(e) => setReplacePassword(e.target.value)}
          />
        )}
        {link && (
          <div className="mt-3">
            <p className="font-semibold tracking-[0.2em]">{link.code}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={link.qrDataUrl} alt="QR de vinculación" className="mt-2 h-40 w-40" />
          </div>
        )}
        {msg && <p className="mt-2 text-sm">{msg}</p>}
      </section>
    </Shell>
  );
}
