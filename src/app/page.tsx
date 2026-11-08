import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { buttonClasses } from "@/lib/format";
import { CATEGORIES, CategoryMeta } from "@/lib/types";
import { formatRupiah } from "@/lib/format";

const RPC_DATES = "22-24 September 2026";
const RPC_VENUE = "Istora Senayan, Jakarta";
const RPC_DOCS = [
  "E-Ticket yang diunduh dari email",
  "Kartu Identitas (KTP) asli",
  "Surat pernyataan kesehatan yang sudah ditandatangani",
  "Bukti pembayaran",
];

function CategoryCard({ cat, featured = false }: { cat: CategoryMeta; featured?: boolean }) {
  return (
    <article
      data-testid={`cat-card-${cat.id}`}
      className="group relative flex flex-col overflow-hidden border-2 border-carbon bg-paper transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className={`flex items-center justify-between px-5 py-3 ${featured ? "bg-crimson text-paper" : "bg-carbon text-paper"}`}>
        <h3 className="font-display text-2xl font-black uppercase tracking-tight">{cat.label}</h3>
        <span className="tnum text-sm font-bold">{cat.distanceKm}</span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Flag Off</p>
            <p className="tnum font-bold" data-testid={featured ? `cat-${cat.id}-flag` : undefined}>
              {cat.flagOff}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Cut-Off</p>
            <p className="tnum font-bold" data-testid={featured ? `cat-${cat.id}-cot` : undefined}>
              {cat.cot}
            </p>
          </div>
        </div>

        <p className="text-sm leading-relaxed">{cat.routeNote}</p>

        <ul className="space-y-1 text-sm">
          {cat.entitlement.slice(0, 3).map((e) => (
            <li key={e} className="flex items-start gap-2">
              <span className="mt-0.5 text-volt">◆</span>
              <span data-testid={featured ? `cat-${cat.id}-entitlement` : undefined}>{e}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-display text-xl font-black" data-testid={featured ? `cat-${cat.id}-price` : undefined}>
            {formatRupiah(cat.price)}
          </span>
          <Link
            href="/register"
            className={buttonClasses("dark", "sm")}
            aria-label={`Daftar kategori ${cat.name}`}
          >
            Daftar →
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function Home() {

  return (
    <>
      <Navbar />
      <main>
        {/* HERO */}
        <section className="relative bg-carbon text-paper">
          <div className="mx-auto grid max-w-6xl gap-0 px-4 py-8 md:grid-cols-2 md:items-center md:py-14">
            <div className="md:pr-8">
              <p className="mb-3 inline-block bg-volt px-3 py-1 text-xs font-black uppercase tracking-widest text-carbon">
                Jakarta · 25 September 2026
              </p>
              <h1
                className="font-display text-5xl font-black uppercase leading-[0.95] tracking-tight sm:text-6xl md:text-7xl"
                data-testid="hero-title"
              >
                Coba Coba<br />
                <span className="text-crimson">Run</span>
              </h1>
              <p className="mt-5 max-w-md text-base text-muted">
                Empat kategori lari dari 5K sampai Full Marathon di GBK Plaza Timur.
                Ambil nomor dada, kumpulkan, dan finis.
              </p>
              <div className="mt-6 flex flex-wrap gap-4 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted">Tanggal</p>
                  <p className="font-bold" data-testid="hero-date">25 September 2026</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted">Venue</p>
                  <p className="font-bold" data-testid="hero-venue">GBK Plaza Timur, Jakarta</p>
                </div>
              </div>
              <div className="mt-8">
                <Link
                  href="/register"
                  className={buttonClasses("primary", "lg")}
                  data-testid="hero-cta"
                >
                  Daftar Sekarang
                </Link>
              </div>
            </div>

            <div className="mt-8 md:mt-0">
              <Image
                src="/images/hero-track.svg"
                alt="Ilustrasi lintasan lari Coba Coba Run"
                width={1200}
                height={620}
                priority
                fetchPriority="high"
                data-testid="hero-track"
                className="h-auto w-full"
              />
            </div>
          </div>
        </section>

        {/* RPC */}
        <section id="rpc" className="border-y-2 border-carbon bg-volt py-12">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 md:grid-cols-2">
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-carbon/60">Race Pack Collection</p>
              <h2 className="mt-2 font-display text-3xl font-black uppercase leading-tight text-carbon" data-testid="rpc-title">
                Ambil Race Pack-mu
              </h2>
              <p className="mt-3 max-w-md text-carbon/80">
                Ambil nomor dada, jersey, dan goodie bag sebelum hari-H. Bawa dokumen
                yang diperlukan agar proses lebih cepat.
              </p>
            </div>
            <div className="rounded bg-carbon p-6 text-paper">
              <p className="text-xs uppercase tracking-wide text-muted">Jadwal & Tempat</p>
              <p className="mt-1 font-display text-2xl font-black uppercase" data-testid="rpc-dates">
                {RPC_DATES}
              </p>
              <p className="mt-1 font-bold" data-testid="rpc-venue">{RPC_VENUE}</p>
              <p className="mt-4 text-xs uppercase tracking-wide text-muted">Dokumen wajib</p>
              <ul className="mt-2 space-y-1 text-sm" data-testid="rpc-docs">
                {RPC_DOCS.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <span className="mt-0.5 text-volt">◆</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CATEGORIES */}
        <section id="kategori" className="bg-paper py-14">
          <div className="mx-auto max-w-6xl px-4">
            <p className="text-xs font-black uppercase tracking-widest text-muted">Kategori</p>
            <h2 className="mt-2 font-display text-4xl font-black uppercase tracking-tight">
              Pilih Jarakmu
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CATEGORIES.map((cat) => (
                <CategoryCard key={cat.id} cat={cat} featured={cat.id === "FM"} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
