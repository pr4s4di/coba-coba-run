"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { buttonClasses } from "@/lib/format";
import { className } from "@/lib/format";
const NAV_LINKS = [
  { href: "/#kategori", label: "Kategori" },
  { href: "/#rpc", label: "Race Pack" },
  { href: "/faq", label: "FAQ", testId: "nav-faq" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-carbon text-paper">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" data-testid="nav-brand" className="font-display text-lg font-black uppercase tracking-tight text-volt">
          Coba Coba&nbsp;<span className="text-crimson">Run</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Navigasi utama">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              data-testid={l.testId}
              className={className(
                "text-sm font-medium transition hover:text-volt",
                pathname === l.href && "text-volt",
              )}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/register"
            data-testid="nav-register-cta"
            className={buttonClasses("primary", "sm")}
          >
            Daftar Sekarang
          </Link>
        </nav>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded text-paper md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "✕" : "☰"}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" className="border-t border-line px-4 py-4 md:hidden" aria-label="Menu seluler">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="py-1 text-sm font-medium"
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className={buttonClasses("primary", "sm")}
            >
              Daftar Sekarang
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
