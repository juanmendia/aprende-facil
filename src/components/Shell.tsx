"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { deviceHeaders } from "@/lib/device";
import { STUDENT_HOME } from "@/lib/student-landing";

const navItem = "inline-flex min-h-11 items-center px-2 text-sm text-muted";
const menuItem = "flex min-h-11 w-full items-center rounded-xl px-3 text-base text-ink";

type NavLink = { href: string; label: string };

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [studentAccount, setStudentAccount] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/me", { headers: deviceHeaders() })
      .then((r) => r.json())
      .then((d) => {
        setRole(d.authenticated ? d.role : null);
        setOwner(Boolean(d.owner));
        setStudentAccount(Boolean(d.authenticated && d.studentAccount));
        setName(d.authenticated ? d.displayName ?? "" : "");
      })
      .catch(() => {
        setRole(null);
        setOwner(false);
        setName("");
      });
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const first = panelRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  async function logout() {
    setMenuOpen(false);
    await fetch("/api/auth/logout", { method: "POST", headers: deviceHeaders() });
    window.location.href = "/ingresar";
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  const links: NavLink[] = owner
    ? [
        { href: "/#catalogo", label: "Temario" },
        { href: "/padre", label: "Vista padre" },
        { href: "/alumno", label: "Vista alumno" },
        { href: "/pruebas", label: "Pruebas" },
      ]
    : role === "alumno"
      ? [{ href: "/alumno", label: "Mis temas" }]
      : role === "padre" && studentAccount
        ? [
            { href: "/#catalogo", label: "Temario" },
            { href: STUDENT_HOME, label: "Mi tablero" },
            { href: "/alumno", label: "Mis temas" },
          ]
      : role === "padre"
        ? [
            { href: "/#catalogo", label: "Temario" },
            { href: "/padre", label: "Familia" },
          ]
        : [
            { href: "/#catalogo", label: "Temario" },
            { href: "/ingresar", label: "Ingresar" },
            { href: "/padre", label: "Familia" },
          ];
  const showLogout = Boolean(owner || role === "alumno" || role === "padre");

  return (
    <div className="min-h-screen max-w-full overflow-x-clip bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-[#5B3DF5]/20 bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <Link prefetch={false} href={role === "alumno" && !owner ? "/alumno" : "/"} className="inline-flex min-h-11 max-w-full items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-horizontal.svg"
                alt="Aprende Fácil"
                width={190}
                height={50}
                className="h-10 w-auto max-w-[min(100%,210px)] sm:h-12 sm:max-w-[240px]"
              />
            </Link>
            {name && <p className="truncate text-xs text-muted">{name}</p>}
          </div>
          <nav className="hidden items-center justify-end gap-1 text-sm md:flex">
            {links.map((item) => (
              <Link prefetch={false} key={item.href + item.label} href={item.href} className={navItem}>
                {item.label}
              </Link>
            ))}
            {showLogout && (
              <button onClick={logout} className={navItem}>
                Salir
              </button>
            )}
            {right}
          </nav>
          <button
            ref={buttonRef}
            type="button"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-[#5B3DF5]/25 bg-card text-ink md:hidden"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="sr-only">{menuOpen ? "Cerrar menú" : "Abrir menú"}</span>
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
              {menuOpen ? (
                <path d="M5 5l12 12M17 5L5 17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              ) : (
                <path d="M4 6h14M4 11h14M4 16h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
        {menuOpen && (
          <div id={menuId} ref={panelRef} className="border-t border-[#5B3DF5]/15 bg-card px-4 py-3 md:hidden">
            <nav className="mx-auto flex max-w-5xl flex-col gap-1">
              {links.map((item) => (
                <Link prefetch={false} key={item.href + item.label} href={item.href} className={menuItem} onClick={closeMenu}>
                  {item.label}
                </Link>
              ))}
              {showLogout && (
                <button onClick={logout} className={`${menuItem} text-left`}>
                  Salir
                </button>
              )}
              {right}
            </nav>
          </div>
        )}
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 py-6 pb-40">{children}</main>
    </div>
  );
}
