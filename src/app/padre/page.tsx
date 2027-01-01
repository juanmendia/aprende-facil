"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { MathText } from "@/components/MathText";
import { TransferInstructions } from "@/components/TransferInstructions";
import { StudentBoard } from "@/components/StudentBoard";
import { formatArs } from "@/lib/pricing";
import { deviceHeaders } from "@/lib/device";
import { dashboardTitle, STUDENT_HOME } from "@/lib/student-landing";
import { usePathname } from "next/navigation";
import { accessDateLabel, formatAccessDate, formatArgentinaDateTime } from "@/lib/access-validity";

type Topic = {
  id: string;
  title: string;
  subject?: string;
  canonicalYear?: number;
  lastScore: number | null;
  weak: boolean;
  studyTogether: string;
  validUntil: string;
  expired: boolean;
};
type Device = {
  id: string;
  label: string;
  displayName?: string;
  role: string;
  revoked_at: string | null;
  current?: boolean;
};
type PendingOrder = { id: string; email: string; amount: number; createdAt: string };
type QaAccount = { email: string; displayName: string; owner: boolean };
type LinkInfo = { code: string; qrDataUrl: string; expiresAt: string };

const action = "inline-flex min-h-11 items-center justify-center rounded-xl px-4";

export default function ParentPage() {
  const pathname = usePathname();
  const studentView = pathname === STUDENT_HOME;
  const [topics, setTopics] = useState<Topic[]>([]);
  const [attempts, setAttempts] = useState<{ examId: string; score: number | null }[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [replacementsUsed, setReplacementsUsed] = useState(0);
  const [link, setLink] = useState<LinkInfo | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [replacePassword, setReplacePassword] = useState("");
  const [paid, setPaid] = useState(false);
  const [owner, setOwner] = useState(false);
  const [ownerPassword, setOwnerPassword] = useState("");
  const [ownerConfirm, setOwnerConfirm] = useState("");
  const [qaEmail, setQaEmail] = useState("");
  const [qaPassword, setQaPassword] = useState("");
  const [qaOwner, setQaOwner] = useState(false);
  const [qaAccounts, setQaAccounts] = useState<QaAccount[]>([]);
  const [courtesyEmail, setCourtesyEmail] = useState("");
  const [courtesyTopics, setCourtesyTopics] = useState("");
  const [pending, setPending] = useState<PendingOrder[]>([]);
  const [ownerMsg, setOwnerMsg] = useState("");
  const [access, setAccess] = useState<{ validUntil: string; previasSeason: boolean; accessLabel: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [orders, setOrders] = useState<{
    id: string;
    status: string;
    provider?: "mp" | "transfer";
    mpPaymentId?: string | null;
    mpStatus?: string | null;
    amount: number;
    topics: string[];
    transfer: { alias: string; cbu: string; holder: string; bank: string } | null;
  }[]>([]);
  const [students, setStudents] = useState<{ id: string; name: string }[]>([]);
  const [linkStudentId, setLinkStudentId] = useState("");
  const [studentOnly, setStudentOnly] = useState(false);

  const formatUntil = formatAccessDate;

  async function load() {
    setLoading(true);
    const board = await fetch("/api/padre/tablero", { headers: deviceHeaders() });
    const data = await board.json();
    if (!board.ok) {
      setError(data.error);
      setLoading(false);
      if (board.status === 401) window.location.href = "/ingresar?next=/padre";
      return;
    }
    setTopics(data.topics ?? []);
    setOwner(Boolean(data.owner));
    setAttempts(data.attempts ?? []);
    setAccess(data.access ?? null);
    setOrders(data.orders ?? []);
    const dev = await fetch("/api/devices", { headers: deviceHeaders() });
    const d = await dev.json();
    setDevices(d.devices ?? []);
    setReplacementsUsed(d.replacementsUsed ?? 0);
    if (data.owner) {
      const qa = await fetch("/api/padre/qa", { headers: deviceHeaders() }).then((r) => r.json());
      setQaAccounts(qa.accounts ?? []);
      const orders = await fetch("/api/padre/cortesia", { headers: deviceHeaders() }).then((r) => r.json());
      setPending(orders.orders ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    setPaid(new URLSearchParams(window.location.search).get("pago") === "ok");
    load();
  }, []);

  const activeDevices = devices.filter((device) => !device.revoked_at);
  const slotsFull = !owner && activeDevices.length >= 2;
  const visibleTopics = useMemo(
    () =>
      topics.filter((topic) => {
        if (subjectFilter && topic.subject !== subjectFilter) return false;
        if (yearFilter && String(topic.canonicalYear) !== yearFilter) return false;
        return true;
      }),
    [topics, subjectFilter, yearFilter],
  );

  async function makeLink() {
    setError("");
    setMsg("");
    if (slotsFull) {
      setError("Los 2 lugares ya están ocupados. Para sumar otro equipo, primero reemplazá uno de los actuales.");
      return;
    }
    setBusy("link");
    const res = await fetch("/api/devices/link-code", {
      method: "POST",
      headers: { ...deviceHeaders(), "content-type": "application/json" },
      body: JSON.stringify({ studentId: linkStudentId || students[0]?.id }),
    });
    const data = await res.json();
    setBusy("");
    if (!res.ok) return setError(data.error);
    setLink(data);
  }

  async function revokeLink() {
    setBusy("revoke");
    const res = await fetch("/api/devices/link-code", { method: "DELETE", headers: deviceHeaders() });
    const data = await res.json();
    setBusy("");
    setLink(null);
    setMsg(data.message || data.error);
  }

  async function replace(deviceId: string) {
    setBusy(deviceId);
    const res = await fetch("/api/devices/replace", {
      method: "POST",
      headers: deviceHeaders(),
      body: JSON.stringify({ deviceId, password: replacePassword }),
    });
    const data = await res.json();
    setBusy("");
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
    const topicIds = courtesyTopics.split(",").map((id) => id.trim()).filter(Boolean);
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
      <h1 className="break-words text-3xl">{dashboardTitle(owner, studentView || studentOnly)}</h1>
      {(studentView || studentOnly) && !owner && (
        <p className="mt-2 text-sm text-muted">Desde acá ves tus temas, tus compras y tu cursada, y podés sumar temas para estudiar.</p>
      )}
      {loading && <p className="mt-3 text-sm text-muted" role="status" aria-live="polite">Cargando el tablero…</p>}
      {owner && (
        <p className="mt-2 text-sm text-muted">
          Desde acá podés probar todos los temas publicados y revisar las órdenes pendientes.
        </p>
      )}
      {paid && topics.some((t) => !t.expired) && (
        <p className="mt-3 rounded-xl bg-[#e8f3ef] px-3 py-2 text-sm text-study">
          {access?.previasSeason
            ? `El pago se acreditó. ${accessDateLabel(topics.find((t) => !t.expired)!.validUntil)}.`
            : "El pago se acreditó. Los temas ya están habilitados por 15 días."}
        </p>
      )}
      {error && <p className="mt-3 text-terra">{error}</p>}
      <div className="mt-4 grid gap-2 sm:flex sm:flex-wrap">
        <Link prefetch={false} href="/#catalogo" className={`${action} w-full bg-ink text-white sm:w-auto`}>Sumar más temas</Link>
        <Link prefetch={false} href="/pruebas" className={`${action} w-full bg-study text-white sm:w-auto`}>Subir foto de prueba</Link>
        <Link prefetch={false} href="/alumno" className={`${action} w-full bg-card sm:w-auto`}>{studentView || studentOnly ? "Ir a estudiar" : "Vista alumno"}</Link>
      </div>
      {!owner && <StudentBoard onStudents={(next, kind) => {
        setStudentOnly(kind === "alumno");
        setStudents(next);
        setLinkStudentId((current) => current || next[0]?.id || "");
      }} />}

      {owner && (
        <section className="mt-6 space-y-4">
          <form onSubmit={saveOwnerPassword} className="space-y-3 rounded-2xl bg-card p-4">
            <h2 className="text-2xl">Contraseña del dueño</h2>
            <p className="text-sm text-muted">Definila o cambiala desde esta sesión.</p>
            <label className="block text-sm">
              Nueva contraseña
              <input className="mt-1 min-h-11 w-full rounded-xl border px-3 py-2" type="password" value={ownerPassword} onChange={(e) => setOwnerPassword(e.target.value)} minLength={8} required />
            </label>
            <label className="block text-sm">
              Confirmar contraseña
              <input className="mt-1 min-h-11 w-full rounded-xl border px-3 py-2" type="password" value={ownerConfirm} onChange={(e) => setOwnerConfirm(e.target.value)} minLength={8} required />
            </label>
            <button className={`${action} bg-ink text-white`}>Guardar contraseña</button>
          </form>

          <form onSubmit={saveQa} className="space-y-3 rounded-2xl bg-card p-4">
            <h2 className="text-2xl">Cuentas de prueba</h2>
            <p className="text-sm text-muted">Creá o actualizá una familia de prueba. El correo termina en @aprendefacil.test.</p>
            <label className="block text-sm">
              Correo de la cuenta de prueba
              <input className="mt-1 w-full rounded-xl border px-3 py-2" type="email" value={qaEmail} onChange={(e) => setQaEmail(e.target.value)} required />
            </label>
            <label className="block text-sm">
              Contraseña de la cuenta de prueba
              <input className="mt-1 min-h-11 w-full rounded-xl border px-3 py-2" type="password" value={qaPassword} onChange={(e) => setQaPassword(e.target.value)} minLength={8} required />
            </label>
            <label className="flex min-h-11 items-center cursor-pointer gap-3 text-sm">
              <input type="checkbox" className="h-6 w-6 shrink-0" checked={qaOwner} onChange={(e) => setQaOwner(e.target.checked)} />
              Admin de prueba
            </label>
            <button className={`${action} bg-study text-white`}>Guardar cuenta de prueba</button>
            <ul className="text-sm text-muted">
              {qaAccounts.map((account) => (
                <li key={account.email}>{account.email} · {account.owner ? "admin de prueba" : "familia"}</li>
              ))}
            </ul>
          </form>

          <form onSubmit={grantCourtesy} className="space-y-3 rounded-2xl bg-card p-4">
            <h2 className="text-2xl">Acceso de prueba o cortesía</h2>
            <label className="block text-sm">
              Correo de la familia
              <input className="mt-1 w-full rounded-xl border px-3 py-2" type="email" value={courtesyEmail} onChange={(e) => setCourtesyEmail(e.target.value)} required />
            </label>
            <label className="block text-sm">
              IDs de temas, separados por coma
              <input className="mt-1 w-full rounded-xl border px-3 py-2" value={courtesyTopics} onChange={(e) => setCourtesyTopics(e.target.value)} required />
            </label>
            <button className={`${action} bg-ink text-white`}>Otorgar acceso de prueba</button>
          </form>

          <div className="rounded-2xl bg-card p-4">
            <h2 className="text-2xl">Órdenes pendientes</h2>
            {!pending.length && <p className="mt-2 text-sm text-muted">No hay órdenes pendientes.</p>}
            <ul className="mt-3 space-y-2">
              {pending.map((order) => (
                <li key={order.id} className="rounded-xl bg-paper px-3 py-2 text-sm">
                  <p className="break-all">{order.id} · {order.email} · ${order.amount}</p>
                  <button className={`${action} mt-2 text-study`} onClick={() => approveOrder(order.id)}>Aprobar orden de prueba</button>
                </li>
              ))}
            </ul>
          </div>
          {ownerMsg && <p className="text-sm">{ownerMsg}</p>}
        </section>
      )}

      <section className="mt-6 space-y-3">
        <h2 className="text-2xl">{studentView || studentOnly ? "Tus órdenes" : "Órdenes"}</h2>
        {!orders.length && <p className="text-sm text-muted">Todavía no hay órdenes.</p>}
        {orders.map((order) => (
          <article key={order.id} className="rounded-2xl bg-card p-4">
            <p className="font-semibold">
              {order.status === "paid"
                ? order.provider === "mp"
                  ? "Pagada con Mercado Pago (automático)"
                  : "Aprobada"
                : order.status === "rejected"
                  ? "Rechazada"
                  : "Pendiente"}{" "}
              · {formatArs(order.amount)}
            </p>
            <p className="text-sm text-muted">{order.topics.join(" · ")}</p>
            {order.provider === "mp" && order.mpPaymentId && (
              <p className="mt-1 text-xs text-muted">Comprobante de Mercado Pago #{order.mpPaymentId}</p>
            )}
            {order.status === "pending" && order.provider !== "mp" && order.transfer && (
              <TransferInstructions orderId={order.id} amount={order.amount} transfer={order.transfer} />
            )}
          </article>
        ))}
      </section>

      <section className="mt-6 space-y-3">
        <h2 className="text-2xl">{studentView || studentOnly ? "Tu progreso por tema" : "Progreso por tema"}</h2>
        {owner && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">
              Materia
              <select className="mt-1 min-h-11 w-full rounded-xl border px-3" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
                <option value="">Todas</option>
                <option value="MAT">Matemática</option>
                <option value="ING">Inglés</option>
                <option value="LEN">Lengua y Literatura</option>
              </select>
            </label>
            <label className="text-sm">
              Año
              <select className="mt-1 min-h-11 w-full rounded-xl border px-3" value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
                <option value="">Todos</option>
                {[7, 8, 9, 10, 11, 12].map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </label>
          </div>
        )}
        {!visibleTopics.length && !error && !loading && (
          owner ? (
            <p className="text-sm text-muted">Todavía no hay temas para mostrar con ese filtro.</p>
          ) : (
            <div className="rounded-2xl bg-card p-5 text-center shadow-sm" data-testid="sin-temas">
              <p className="text-lg font-semibold">Todavía no tenés temas. Elegí qué estudiar</p>
              <Link
                prefetch={false}
                href="/#catalogo"
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-ink px-6 py-3 text-base font-semibold text-white sm:w-auto"
              >
                Sumar temas
              </Link>
            </div>
          )
        )}
        {visibleTopics.map((t) => (
          <article key={t.id} className="rounded-2xl bg-card p-4">
            <p className="text-lg font-semibold">{t.title}</p>
            <p className="mt-1 text-sm text-muted">
              {t.expired ? "Vigencia vencida" : accessDateLabel(t.validUntil)}
              {t.lastScore != null ? ` · Último simulacro: ${t.lastScore}` : " · Sin simulacro todavía"}
              {t.weak ? " · Conviene repasar" : ""}
            </p>
            {!t.expired && (
              <div className="mt-3">
                <Link
                  prefetch={false}
                  href={`/alumno/${t.id}#explicacion`}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-ink px-5 py-3 text-base font-semibold text-white sm:w-auto"
                >
                  Estudiar el tema
                </Link>
              </div>
            )}
            {t.studyTogether && (
              <details className="mt-3">
                <summary className="inline-flex min-h-11 cursor-pointer items-center text-xs text-muted">Para repasar juntos</summary>
                <MathText className="mt-1 text-xs text-muted" text={t.studyTogether} />
              </details>
            )}
          </article>
        ))}
      </section>

      <section className="mt-6">
        <h2 className="text-2xl">Simulacros</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {!attempts.length && <li className="text-muted">Todavía no rindieron simulacros.</li>}
          {attempts.map((a) => (
            <li key={a.examId}>{a.examId.includes("-SIM-") ? `Simulacro ${a.examId.split("-SIM-")[1]}` : "Simulacro"}: {a.score ?? "en curso"}</li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-2xl bg-card p-4">
        <h2 className="text-2xl">Dispositivos</h2>
        <p className="text-sm text-muted">
          {owner
            ? "El dueño no tiene límite de equipos. Podés reemplazar cualquiera cuando haga falta."
            : "La cuenta admite 2 equipos: el de quien administra la cuenta y el del alumno. Cerrar sesión no libera un lugar."}
          {owner ? "" : replacementsUsed >= 1 ? " Ya usaste el único reemplazo disponible." : " Hay un solo reemplazo disponible."}
        </p>
        <ul className="mt-3 space-y-2">
          {devices.map((d) => (
            <li key={d.id} className="rounded-xl bg-paper px-3 py-2 text-sm">
              <p>
                {d.displayName ?? d.label}
                {d.current ? " · este equipo" : ""}
                {d.revoked_at ? " · dado de baja" : ""}
              </p>
              {!d.revoked_at && (
                <button className={`${action} mt-2 bg-terra text-white`} onClick={() => replace(d.id)} disabled={busy === d.id}>
                  {busy === d.id ? "Reemplazando…" : "Reemplazar este equipo"}
                </button>
              )}
            </li>
          ))}
        </ul>
        {!owner && (
          <label className="mt-3 block text-sm">
            Contraseña para reemplazar un equipo
            <input className="mt-1 min-h-11 w-full rounded-xl border px-3 py-2" type="password" value={replacePassword} onChange={(e) => setReplacePassword(e.target.value)} />
          </label>
        )}
        <div className="mt-3 space-y-2">
          <p className="text-sm text-muted">
            Para vincular el equipo del alumno: generá un código, abrí Vincular en ese equipo y escribilo o escaneá el QR. El código vence a los 15 minutos.
          </p>
          {slotsFull && (
            <p className="text-sm text-terra">
              Los 2 lugares ya están ocupados. Para sumar otro equipo, primero reemplazá uno de los actuales.
            </p>
          )}
          {students.length > 0 && (
            <label className="block text-sm">
              Alumno de este equipo
              <select className="mt-1 min-h-11 w-full rounded-xl border px-3" value={linkStudentId} onChange={(e) => setLinkStudentId(e.target.value)}>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>{student.name}</option>
                ))}
              </select>
            </label>
          )}
          <div className="flex flex-wrap gap-2">
            <button onClick={makeLink} className={`${action} bg-ink text-white`} disabled={busy === "link" || slotsFull}>
              {busy === "link" ? "Generando código…" : "Generar código para el alumno"}
            </button>
            {link && (
              <button onClick={revokeLink} className={`${action} bg-card`} disabled={busy === "revoke"}>
                {busy === "revoke" ? "Revocando…" : "Revocar este código"}
              </button>
            )}
          </div>
        </div>
        {link && (
          <div className="mt-3">
            <p className="font-semibold tracking-[0.2em]">{link.code}</p>
            <p className="text-sm text-muted">Vence el {formatArgentinaDateTime(link.expiresAt)}.</p>
            <ol className="mt-2 list-decimal pl-5 text-sm">
              <li>En el equipo del alumno, abrí Aprende Fácil.</li>
              <li>Entrá a Vincular el dispositivo del alumno.</li>
              <li>Escribí el código o escaneá el QR antes de que venza.</li>
            </ol>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={link.qrDataUrl} alt="QR de vinculación" className="mt-2 h-40 w-40" />
          </div>
        )}
        {msg && <p className="mt-2 text-sm">{msg}</p>}
      </section>
    </Shell>
  );
}
