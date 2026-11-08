"use client";

import Link from "next/link";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { Skeleton } from "@/components/ui/ui";
import { useParticipants } from "@/lib/hooks";
import { QrSvg } from "@/lib/qr";
import { CATEGORY_MAP } from "@/lib/types";

export function SuccessTicket({ bib }: { bib: string }) {
  const { participants, loading } = useParticipants();
  const participant = participants.find((p) => p.bib === bib);
  const cat = participant ? CATEGORY_MAP[participant.category] : null;

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-12">
        {loading ? (
          <div className="space-y-4">
            <Skeleton h={360} />
          </div>
        ) : !participant || !cat ? (
          <div className="rounded border-2 border-crimson bg-crimson/5 p-8 text-center text-crimson">
            <p className="font-display text-2xl font-black uppercase">Tiket tidak ditemukan</p>
            <p className="mt-2 text-sm">Pastikan nomor BIB benar. Silakan daftar ulang.</p>
            <div className="mt-6">
              <Link href="/register" className="font-bold uppercase underline">
                Kembali ke pendaftaran
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6 text-center">
              <p className="text-xs font-black uppercase tracking-widest text-muted">Pembayaran Berhasil</p>
              <h1 className="mt-2 font-display text-4xl font-black uppercase tracking-tight">
                E-Ticket Digital
              </h1>
            </div>

            <div className="overflow-hidden rounded-lg border-2 border-carbon bg-paper" data-testid="success-ticket">
              {/* ticket header */}
              <div className="flex items-center justify-between bg-carbon px-6 py-4 text-paper">
                <span className="font-display text-lg font-black uppercase text-volt">
                  Coba Coba <span className="text-crimson">Run</span>
                </span>
                <span className="text-xs uppercase tracking-widest text-muted">25 September 2026</span>
              </div>

              <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-center">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted">Nomor BIB</p>
                    <p className="font-display text-4xl font-black uppercase text-crimson" data-testid="success-bib">
                      {bib}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted">Nama Peserta</p>
                    <p className="text-lg font-bold" data-testid="success-name">{participant.fullName}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted">Kategori</p>
                      <p className="font-bold">{cat.name}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted">Ukuran Jersey</p>
                      <p className="font-bold">{participant.jerseySize}</p>
                    </div>
                  </div>
                </div>

                <div className="justify-self-center sm:justify-self-auto">
                  <QrSvg value={bib} id="success-qr" />
                </div>
              </div>

              <div className="border-t border-line bg-asphalt/5 px-6 py-4 text-sm text-muted">
                <p>
                  <span className="font-semibold text-carbon">Venue:</span> GBK Plaza Timur, Jakarta
                </p>
                <p>
                  <span className="font-semibold text-carbon">Race Pack Collection:</span>{" "}
                  22-24 September 2026, Istora Senayan
                </p>
                <p className="mt-2">
                  Simpan E-Ticket ini dan bawa saat pengambilan Race Pack. Unduh detail tiket
                  dari email Anda.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <Link href="/register" className="font-bold uppercase underline">
                Daftarkan peserta lain
              </Link>
              <Link href="/" className="font-bold uppercase underline">
                Ke halaman utama
              </Link>
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
