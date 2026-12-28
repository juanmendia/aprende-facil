"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { deviceHeaders } from "@/lib/device";

export function Shell({
  children,
  right,
}: {
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  const [role, setRole] = useState<string | null>(null);
  const [owner, setOwner] = useState(false);

  useEffect(() => {
    fetch("/api/me", { headers: deviceHeaders() })
      .then((r) => r.json())
      .then((d) => {
        setRole(d.authenticated ? d.role : null);
        setOwner(Boolean(d.owner));
      })
      .catch(() => {
        setRole(null);
        setOwner(false);
      });
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST", headers: deviceHeaders() });
    window.location.href = "/ingresar";
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-[#e6e0d4] bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href={role === "alumno" && !owner ? "/alumno" : "/"} className="serif text-xl font-semibold tracking-tight">
            Aprende Fácil
          </Link>
          <nav className="flex flex-wrap items-center justify-end gap-3 text-sm">
            {owner ? (
              <>
                <Link href="/#catalogo" className="text-muted">
                  Temario
                </Link>
                <Link href="/padre" className="text-muted">
                  Vista padre
                </Link>
                <Link href="/alumno" className="text-muted">
                  Vista alumno
                </Link>
                <Link href="/pruebas" className="text-muted">
                  Pruebas
                </Link>
                <button onClick={logout} className="text-muted">
                  Salir
                </button>
              </>
            ) : role === "alumno" ? (
              <>
                <Link href="/alumno" className="text-muted">
                  Mis temas
                </Link>
                <button onClick={logout} className="text-muted">
                  Salir
                </button>
              </>
            ) : role === "padre" ? (
              <>
                <Link href="/#catalogo" className="text-muted">
                  Temario
                </Link>
                <Link href="/padre" className="text-muted">
                  Familia
                </Link>
                <button onClick={logout} className="text-muted">
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link href="/#catalogo" className="text-muted">
                  Temario
                </Link>
                <Link href="/ingresar" className="text-muted">
                  Ingresar
                </Link>
                <Link href="/padre" className="text-muted">
                  Familia
                </Link>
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
