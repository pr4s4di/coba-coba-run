"use client";

import { useState } from "react";

interface FaqItem {
  q: string;
  a: string;
}

const ITEMS: FaqItem[] = [
  {
    q: "Bagaimana cara mengambil Race Pack?",
    a: "Race Pack diambil di Istora Senayan pada 22-24 September 2026 pukul 10.00-20.00 WIB. Bawa E-Ticket, KTP asli, surat pernyataan kesehatan, dan bukti pembayaran.",
  },
  {
    q: "Bolehkah orang lain mengambil race pack saya?",
    a: "Boleh, dengan melampirkan surat kuasa yang ditandatangani peserta serta fotokopi KTP peserta dan KTP pengambil. Staff akan mencocokkan data sebelum menyerahkan race pack.",
  },
  {
    q: "Apa itu cut-off time (COT)?",
    a: "COT adalah batas waktu maksimal peserta melewati titik finis. Peserta yang belum finis saat COT tetap bisa menyelesaikan lari, tetapi tidak masuk catatan waktu resmi dan hasil.",
  },
  {
    q: "Apakah tersedia tempat penitipan barang?",
    a: "Ya. Fasilitas baggage drop tersedia di area start GBK Plaza Timur mulai 2 jam sebelum flag off. Gunakan tas resmi dari race pack dan letakkan label nomor dada.",
  },
  {
    q: "Apakah ada pos medis di lintasan?",
    a: "Ya. Pos medis tersedia setiap 2,5 km dengan petugas dan tim evakuasi. Untuk kategori Full Marathon tersedia medical recovery zone di area finis.",
  },
  {
    q: "Bagaimana kebijakan refund dan transfer kategori?",
    a: "Biaya pendaftaran tidak dapat dikembalikan setelah pembayaran berhasil. Perubahan kategori dapat dilakukan hingga 30 hari sebelum hari-H dengan selisih biaya kategori.",
  },
  {
    q: "Apa yang terjadi jika saya tidak bisa hadir?",
    a: "Anda dapat mengutus orang lain melalui surat kuasa untuk mengambil race pack, tetapi nomor bib tidak dapat dipindahtangankan kepada peserta lain.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {ITEMS.map((item, i) => {
        const open = openIndex === i;
        return (
          <div key={item.q} className="border border-line bg-paper" data-testid={`faq-accordion-${i}`}>
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`faq-panel-${i}`}
                id={`faq-button-${i}`}
                onClick={() => setOpenIndex(open ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-bold transition hover:bg-carbon hover:text-paper"
              >
                <span>{item.q}</span>
                <span className={`text-volt transition-transform ${open ? "rotate-45" : ""}`} aria-hidden="true">
                  +
                </span>
              </button>
            </h3>
            {open && (
              <div
                id={`faq-panel-${i}`}
                role="region"
                aria-labelledby={`faq-button-${i}`}
                className="border-t border-line px-5 py-4 text-sm leading-relaxed text-carbon/80"
              >
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
