"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button, FieldError } from "@/components/ui/ui";
import { useSession } from "@/lib/hooks";

const DEMOS = [
  { id: "superadmin", username: "superadmin", password: "superadmin123", label: "Super Admin", testId: "admin-login-demo-superadmin" },
  { id: "staff", username: "staffracepack", password: "staffracepack123", label: "Staff Racepack", testId: "admin-login-demo-staff" },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = login(username, password);
    if (res.ok) {
      router.replace("/ordal/dashboard");
    } else {
      setError(res.error ?? "Gagal masuk.");
      setSubmitting(false);
    }
  }

  function fillDemo(u: string, p: string) {
    setUsername(u);
    setPassword(p);
    setError(null);
  }

  const inputCls =
    "w-full rounded border-2 border-carbon bg-white px-3 py-2 text-sm text-carbon placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-volt";

  return (
    <main className="flex min-h-screen items-center justify-center bg-carbon px-4 py-12 text-paper">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 block text-center font-display text-2xl font-black uppercase tracking-tight text-volt">
          Coba Coba <span className="text-crimson">Run</span>
        </Link>
        <div className="rounded-lg border border-line bg-asphalt p-8">
          <h1 className="font-display text-2xl font-black uppercase tracking-tight">Login Admin</h1>
          <p className="mt-1 text-sm text-muted">Masuk untuk mengelola peserta dan race pack.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1">
              <label htmlFor="username" className="text-sm font-semibold">Username</label>
              <input id="username" data-testid="admin-login-username" className={inputCls} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
            </div>
            <div className="space-y-1">
              <label htmlFor="password" className="text-sm font-semibold">Kata Sandi</label>
              <input id="password" type="password" data-testid="admin-login-password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </div>
            <FieldError message={error} />
            <Button type="submit" size="lg" className="w-full" data-testid="admin-login-submit" disabled={submitting}>
              {submitting ? "Memproses..." : "Masuk"}
            </Button>
          </form>

          <div className="mt-6 rounded border border-line bg-carbon/40 p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-muted">Akun Demo</p>
            <div className="mt-3 space-y-2">
              {DEMOS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  data-testid={d.testId}
                  onClick={() => fillDemo(d.username, d.password)}
                  className="flex w-full items-center justify-between rounded border border-line px-3 py-2 text-left text-sm transition hover:border-volt hover:text-volt"
                >
                  <span className="font-semibold">{d.label}</span>
                  <span className="text-muted">{d.username} / {d.password}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
