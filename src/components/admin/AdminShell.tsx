"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";
import { Skeleton } from "@/components/ui/ui";
import { useHydrated } from "@/lib/hooks";
import { logout as doLogout, getSession, hasPermission } from "@/lib/auth";
import { Perm } from "@/lib/types";
import { className } from "@/lib/format";

const NAV_ITEMS: Array<{ perm: Perm; href: string; label: string; testId: string }> = [
  { perm: "dashboard", href: "/ordal/dashboard", label: "Dashboard", testId: "admin-nav-dashboard" },
  { perm: "participants", href: "/ordal/participants", label: "Peserta", testId: "admin-nav-participants" },
  { perm: "racepack", href: "/ordal/racepack", label: "Race Pack", testId: "admin-nav-racepack" },
  { perm: "users", href: "/ordal/users", label: "Pengguna", testId: "admin-nav-users" },
];

function permForPath(pathname: string): Perm | null {
  if (pathname.startsWith("/ordal/dashboard")) return "dashboard";
  if (pathname.startsWith("/ordal/participants")) return "participants";
  if (pathname.startsWith("/ordal/racepack")) return "racepack";
  if (pathname.startsWith("/ordal/users")) return "users";
  return null;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const session = hydrated ? getSession() : null;

  // Unauthenticated visitors are bounced to the login page. Runs in an effect
  // so navigation never happens during render.
  useEffect(() => {
    if (hydrated && !session && pathname !== "/ordal/login") {
      router.replace("/ordal/login");
    }
  }, [hydrated, session, pathname, router]);

  // Login route renders standalone.
  if (pathname === "/ordal/login") return <>{children}</>;

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-8">
        <Skeleton h={64} />
        <Skeleton h={320} />
      </div>
    );
  }

  if (!session) return null;

  const required = permForPath(pathname);
  const allowed = required === null || hasPermission(session, required);

  const visibleNav = NAV_ITEMS.filter((item) => hasPermission(session, item.perm));

  return (
    <div className="min-h-screen bg-paper text-carbon">
      <header className="border-b border-line bg-carbon text-paper">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/ordal/dashboard" className="font-display text-lg font-black uppercase tracking-tight text-volt">
            Coba Coba <span className="text-crimson">Run</span> <span className="text-sm text-paper">Admin</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-muted sm:inline">
              {session.name} <span className="uppercase">({session.role})</span>
            </span>
            <button
              type="button"
              data-testid="admin-logout"
              onClick={() => {
                doLogout();
                router.replace("/ordal/login");
              }}
              className="rounded border border-line px-3 py-1.5 text-sm transition hover:border-volt hover:text-volt"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-[220px_1fr]">
        <nav className="space-y-1" aria-label="Navigasi admin">
          {visibleNav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.perm}
                href={item.href}
                data-testid={item.testId}
                aria-current={active ? "page" : undefined}
                className={className(
                  "block rounded border-l-4 px-4 py-2.5 text-sm font-semibold transition",
                  active
                    ? "border-volt bg-carbon text-paper"
                    : "border-transparent text-carbon hover:bg-carbon/5",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="min-w-0">
          {allowed ? (
            children
          ) : (
            <div
              data-testid="restricted-state"
              className="rounded-lg border-2 border-crimson bg-crimson/5 p-10 text-center"
              role="alert"
            >
              <p className="font-display text-2xl font-black uppercase text-crimson">
                Akses Dibatasi
              </p>
              <p className="mt-3 text-sm text-carbon/70">
                Akun Anda tidak memiliki izin untuk membuka halaman ini. Hubungi Super
                Admin jika Anda memerlukan akses.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
