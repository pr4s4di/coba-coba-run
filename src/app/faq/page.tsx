import type { Metadata } from "next";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { FaqAccordion } from "@/components/public/FaqAccordion";

export const metadata: Metadata = {
  title: "FAQ | Coba Coba Run",
};

export default function FaqPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-xs font-black uppercase tracking-widest text-muted">Pusat Bantuan</p>
        <h1 className="mt-2 font-display text-4xl font-black uppercase tracking-tight">
          Pertanyaan yang Sering Diajukan
        </h1>
        <p className="mt-3 text-muted">
          Informasi seputar pendaftaran, Race Pack Collection, cut-off time, dan kebijakan acara.
        </p>
        <div className="mt-8">
          <FaqAccordion />
        </div>
      </main>
      <Footer />
    </>
  );
}
