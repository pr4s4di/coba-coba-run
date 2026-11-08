"use client";

import { Skeleton } from "@/components/ui/ui";
import { useParticipants } from "@/lib/hooks";
import { CATEGORIES } from "@/lib/types";

export default function DashboardPage() {
  const { participants, loading, error } = useParticipants();

  const total = participants.length;
  const laki = participants.filter((p) => p.gender === "Laki-laki").length;
  const perempuan = total - laki;
  const countByCat = (id: string) => participants.filter((p) => p.category === id).length;
  const collected = participants.filter((p) => p.racePackStatus === "Collected").length;
  const notCollected = total - collected;

  const gridPct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const packPct = total ? Math.round((collected / total) * 100) : 0;

  if (error) {
    return <div className="rounded border-2 border-crimson bg-crimson/5 p-6 text-crimson" role="alert">{error}</div>;
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton h={32} />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} h={96} />)}
        </div>
      </div>
    );
  }

  const summary = [
    { label: "Total Terdaftar", value: total, testId: "dashboard-total" },
    { label: "Laki-laki", value: laki, testId: "dashboard-gender-laki" },
    { label: "Perempuan", value: perempuan, testId: "dashboard-gender-perempuan" },
    { label: "Race Pack Diambil", value: collected, testId: "dashboard-pack-collected" },
    { label: "Belum Diambil", value: notCollected, testId: "dashboard-pack-not" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-black uppercase tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">Ringkasan pendaftaran Coba Coba Run 2026.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {summary.map((s) => (
          <div key={s.testId} className="rounded-lg border-2 border-carbon bg-paper p-4">
            <p className="text-xs uppercase tracking-wide text-muted">{s.label}</p>
            <p className="mt-1 font-display text-3xl font-black" data-testid={s.testId}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {total === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-line p-10 text-center text-muted">
          Belum ada peserta terdaftar.
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Category distribution */}
          <section className="rounded-lg border-2 border-carbon bg-paper p-5">
            <h2 className="font-display text-lg font-black uppercase">Distribusi Kategori</h2>
            <div className="mt-4 space-y-3">
              {CATEGORIES.map((cat) => {
                const n = countByCat(cat.id);
                return (
                  <div key={cat.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">{cat.label}</span>
                      <span className="font-bold" data-testid={`dashboard-cat-${cat.id}`}>{n}</span>
                    </div>
                    <div className="mt-1 h-2.5 w-full rounded bg-asphalt/10">
                      <div className="h-2.5 rounded bg-carbon" style={{ width: `${gridPct(n)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Gender + pack */}
          <div className="space-y-6">
            <section className="rounded-lg border-2 border-carbon bg-paper p-5">
              <h2 className="font-display text-lg font-black uppercase">Jenis Kelamin</h2>
              <div className="mt-4">
                <div className="flex h-6 w-full overflow-hidden rounded">
                  <div className="bg-carbon" style={{ width: `${gridPct(laki)}%` }} />
                  <div className="bg-crimson" style={{ width: `${gridPct(perempuan)}%` }} />
                </div>
                <div className="mt-3 flex justify-between text-sm">
                  <span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-carbon" /> Laki-laki {laki}</span>
                  <span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-crimson" /> Perempuan {perempuan}</span>
                </div>
              </div>
            </section>

            <section className="rounded-lg border-2 border-carbon bg-paper p-5">
              <h2 className="font-display text-lg font-black uppercase">Progres Race Pack</h2>
              <div className="mt-4">
                <div className="flex h-6 w-full overflow-hidden rounded bg-asphalt/10">
                  <div className="bg-volt" style={{ width: `${packPct}%` }} />
                </div>
                <p className="mt-3 text-sm">
                  <span className="font-bold">{collected}</span> dari <span className="font-bold">{total}</span> peserta sudah mengambil race pack ({packPct}%).
                </p>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
