"use client";

import Link from "next/link";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { Skeleton } from "@/components/ui/ui";
import { useParticipants } from "@/lib/hooks";
import { CATEGORIES } from "@/lib/types";
import { formatRupiah } from "@/lib/format";

export default function RegisterPage() {
  const { participants, loading, error } = useParticipants();

  const countFor = (cat: string) =>
    participants.filter((p) => p.category === cat).length;

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-12">
        <p className="text-xs font-black uppercase tracking-widest text-muted">Pendaftaran</p>
        <h1 className="mt-2 font-display text-4xl font-black uppercase tracking-tight">
          Pilih Kategori
        </h1>
        <p className="mt-3 max-w-xl text-muted">
          Kuota terbatas. Pilih jarak, lalu selesaikan formulir pendaftaran dan
          simulasi pembayaran.
        </p>

        {error ? (
          <div className="mt-8 rounded border-2 border-crimson bg-crimson/5 p-6 text-crimson" role="alert">
            {error}
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {loading &&
              CATEGORIES.map((c) => <Skeleton key={c.id} h={168} />)}
            {!loading &&
              CATEGORIES.map((cat) => {
                const count = countFor(cat.id);
                const remaining = Math.max(0, cat.quota - count);
                const pct = Math.min(100, (count / cat.quota) * 100);
                return (
                  <article
                    key={cat.id}
                    data-testid={`reg-cat-card-${cat.id}`}
                    className="flex flex-col gap-4 border-2 border-carbon bg-paper p-5 transition hover:-translate-y-0.5 hover:shadow-lg sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center justify-between sm:w-40 sm:block">
                      <p className="font-display text-3xl font-black uppercase tracking-tight">{cat.label}</p>
                      <p className="text-sm font-semibold text-muted">{cat.distanceKm}</p>
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>
                          <p className="text-xs uppercase text-muted">Flag Off</p>
                          <p className="tnum font-bold">{cat.flagOff}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase text-muted">Cut-Off</p>
                          <p className="tnum font-bold">{cat.cot}</p>
                        </div>
                        <div>
                          <p className="text-xs uppercase text-muted">Harga</p>
                          <p className="font-bold">{formatRupiah(cat.price)}</p>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold" data-testid={`reg-cat-quota-${cat.id}`}>
                            Sisa kuota: {remaining} dari {cat.quota}
                          </span>
                          <span className="text-xs text-muted">{Math.round(pct)}% terisi</span>
                        </div>
                        <div className="mt-1 h-2 w-full rounded bg-asphalt/10">
                          <div
                            className="h-2 rounded bg-volt"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/register/${cat.id}`}
                      className="inline-flex items-center justify-center rounded bg-carbon px-6 py-3 font-bold uppercase tracking-wide text-paper transition hover:bg-crimson"
                    >
                      Daftar
                    </Link>
                  </article>
                );
              })}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
