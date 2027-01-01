"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { deviceHeaders } from "@/lib/device";

const navItem = "inline-flex min-h-11 items-center px-2 text-sm text-muted";

export function Shell({
  children,
  right,
}: {
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  const [role, setRole] = useState<string | null>(null);
  const [owner, setOwner] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    fetch("/api/me", { headers: deviceHeaders() })
      .then((r) => r.json())
      .then((d) => {
        setRole(d.authenticated ? d.role : null);
        setOwner(Boolean(d.owner));
        setName(d.authenticated ? d.displayName ?? "" : "");
      })
      .catch(() => {
        setRole(null);
        setOwner(false);
        setName("");
      });
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", headers: deviceHeaders() });
    window.location.href = "/ingresar";
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-[#e6e0d4] bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <Link href={role === "alumno" && !owner ? "/alumno" : "/"} className="serif text-2xl font-semibold tracking-tight sm:text-3xl">
              Aprende Fácil
            </Link>
            {name && <p className="break-words text-xs text-muted">{name}</p>}
          </div>
          <nav className="flex flex-wrap items-center justify-start gap-1 text-sm sm:justify-end">
            {owner ? (
              <>
                <Link href="/#catalogo" className={navItem}>Temario</Link>
                <Link href="/padre" className={navItem}>Vista padre</Link>
                <Link href="/alumno" className={navItem}>Vista alumno</Link>
                <Link href="/pruebas" className={navItem}>Pruebas</Link>
                <button onClick={logout} className={navItem}>Salir</button>
              </>
            ) : role === "alumno" ? (
              <>
                <Link href="/alumno" className={navItem}>Mis temas</Link>
                <button onClick={logout} className={navItem}>Salir</button>
              </>
            ) : role === "padre" ? (
              <>
                <Link href="/#catalogo" className={navItem}>Temario</Link>
                <Link href="/padre" className={navItem}>Familia</Link>
                <button onClick={logout} className={navItem}>Salir</button>
              </>
            ) : (
              <>
                <Link href="/#catalogo" className={navItem}>Temario</Link>
                <Link href="/ingresar" className={navItem}>Ingresar</Link>
                <Link href="/padre" className={navItem}>Familia</Link>
              </>
            )}
            {right}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 pb-40">{children}</main>
    </div>
  );
}
