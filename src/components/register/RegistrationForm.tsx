"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Navbar } from "@/components/public/Navbar";
import { Footer } from "@/components/public/Footer";
import { Button, FieldError, Skeleton } from "@/components/ui/ui";
import { Modal } from "@/components/ui/Modal";
import { useParticipants } from "@/lib/hooks";
import { CATEGORY_MAP, Participant } from "@/lib/types";
import { registrationSchema, RegistrationInput } from "@/lib/schemas";
import { formatRupiah } from "@/lib/format";

const PARQ = [
  "Apakah dokter pernah menyatakan Anda memiliki kondisi jantung dan menyarankan aktivitas fisik hanya atas arahan dokter?",
  "Apakah Anda merasakan nyeri dada saat melakukan aktivitas fisik?",
  "Dalam sebulan terakhir, pernahkah Anda merasa pusing, kehilangan keseimbangan, atau tidak sadarkan diri saat beraktivitas?",
  "Apakah Anda memiliki alergi atau penyakit kronis (misalnya asma) yang memengaruhi olahraga?",
  "Apakah Anda sedang mengonsumsi obat resep (misalnya obat tekanan darah atau jantung)?",
];

const JERSEY = ["XS", "S", "M", "L", "XL", "XXL"];
const JERSEY_LABEL: Record<string, string> = {
  XS: "Lebar dada 44 cm, panjang 62 cm",
  S: "Lebar dada 47 cm, panjang 65 cm",
  M: "Lebar dada 50 cm, panjang 68 cm",
  L: "Lebar dada 53 cm, panjang 71 cm",
  XL: "Lebar dada 56 cm, panjang 74 cm",
  XXL: "Lebar dada 60 cm, tersedia terbatas",
};

type FormState = {
  fullName: string;
  nik: string;
  gender: "Laki-laki" | "Perempuan" | "";
  email: string;
  phone: string;
  address: string;
  bloodType: string;
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string;
  jerseySize: string;
  medicalAnswers: boolean[];
  chronicDetails: string;
  waiverAccepted: boolean;
};

const EMPTY: FormState = {
  fullName: "",
  nik: "",
  gender: "",
  email: "",
  phone: "",
  address: "",
  bloodType: "",
  emergencyName: "",
  emergencyRelation: "",
  emergencyPhone: "",
  jerseySize: "",
  medicalAnswers: [false, false, false, false, false],
  chronicDetails: "",
  waiverAccepted: false,
};

export function RegistrationForm({ category }: { category: string }) {
  const router = useRouter();
  const { participants, loading, add } = useParticipants();
  const cat = CATEGORY_MAP[category as keyof typeof CATEGORY_MAP] ?? null;

  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof RegistrationInput, string>>>({});
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [showPay, setShowPay] = useState(false);
  const [payMethod, setPayMethod] = useState<"qris" | "bca" | "mandiri" | "gopay">("qris");
  const [payError, setPayError] = useState<string | null>(null);

  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));

  const setMedical = (i: number, value: boolean) =>
    setForm((f) => {
      const next = [...f.medicalAnswers];
      next[i] = value;
      return { ...f, medicalAnswers: next };
    });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!cat) return;
    const parsed = registrationSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof RegistrationInput;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setPayError(null);
    setShowPay(true);
  }

  function confirmPayment() {
    if (!cat) return;
    const count = participants.filter((p) => p.category === cat.id).length;
    const bib = `${cat.bibPrefix}-${cat.bibStart + count}`;
    const participant: Participant = {
      id: crypto.randomUUID ? crypto.randomUUID() : `p-${Date.now()}`,
      bib,
      category: cat.id,
      fullName: form.fullName.trim(),
      nik: form.nik,
      gender: form.gender as Participant["gender"],
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      bloodType: form.bloodType as Participant["bloodType"],
      emergencyName: form.emergencyName.trim(),
      emergencyRelation: form.emergencyRelation.trim(),
      emergencyPhone: form.emergencyPhone.trim(),
      jerseySize: form.jerseySize as Participant["jerseySize"],
      medicalAnswers: form.medicalAnswers,
      chronicDetails: form.chronicDetails.trim(),
      waiverAccepted: true,
      paymentStatus: "paid",
      racePackStatus: "Not Collected",
      racePackCollectedAt: null,
      racePackCollector: null,
      createdAt: new Date().toISOString(),
    };
    add(participant);
    router.push(`/register/success/${bib}`);
  }

  const inputCls =
    "w-full rounded border-2 border-carbon bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt";
  const groupCls = "space-y-1";

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10">
        {loading ? (
          <div className="space-y-4">
            <Skeleton h={48} />
            <Skeleton h={400} />
            <Skeleton h={48} />
          </div>
        ) : !cat ? (
          <div className="rounded border-2 border-crimson bg-crimson/5 p-8 text-center text-crimson">
            <p className="font-display text-2xl font-black uppercase">Kategori tidak ditemukan</p>
            <p className="mt-2 text-sm">Kategori yang Anda pilih tidak tersedia.</p>
          </div>
        ) : (
          <>
            <p className="text-xs font-black uppercase tracking-widest text-muted">Pendaftaran</p>
            <h1 className="mt-1 font-display text-4xl font-black uppercase tracking-tight">
              {cat.name}
            </h1>
            <p className="mt-2 flex flex-wrap gap-4 text-sm text-muted">
              <span><span className="font-bold text-carbon">Flag Off:</span> {cat.flagOff}</span>
              <span><span className="font-bold text-carbon">Cut-Off:</span> {cat.cot}</span>
              <span><span className="font-bold text-carbon">Biaya:</span> {formatRupiah(cat.price)}</span>
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
              {/* Personal */}
              <section>
                <h2 className="mb-4 font-display text-xl font-black uppercase">Data Diri</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className={groupCls}>
                    <label htmlFor="name" className="text-sm font-semibold">Nama Lengkap</label>
                    <input id="name" data-testid="reg-form-name" className={inputCls} value={form.fullName} onChange={(e) => set({ fullName: e.target.value })} placeholder="Nama sesuai KTP" />
                    <FieldError message={errors.fullName} />
                  </div>
                  <div className={groupCls}>
                    <label htmlFor="nik" className="text-sm font-semibold">NIK (16 digit)</label>
                    <input id="nik" data-testid="reg-form-nik" className={inputCls} inputMode="numeric" maxLength={16} value={form.nik} onChange={(e) => set({ nik: e.target.value.replace(/\D/g, "") })} placeholder="3171..." />
                    <FieldError message={errors.nik} />
                  </div>
                  <div className={groupCls}>
                    <span className="text-sm font-semibold">Jenis Kelamin</span>
                    <div className="flex gap-3">
                      {(["Laki-laki", "Perempuan"] as const).map((g) => (
                        <label key={g} className="flex items-center gap-2 text-sm">
                          <input type="radio" name="gender" data-testid={`reg-form-gender-${g === "Laki-laki" ? "laki" : "perempuan"}`} checked={form.gender === g} onChange={() => set({ gender: g })} className="h-4 w-4 accent-carbon" />
                          {g}
                        </label>
                      ))}
                    </div>
                    <FieldError message={errors.gender} />
                  </div>
                  <div className={groupCls}>
                    <label htmlFor="email" className="text-sm font-semibold">Email</label>
                    <input id="email" type="email" data-testid="reg-form-email" className={inputCls} value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="nama@email.com" />
                    <FieldError message={errors.email} />
                  </div>
                  <div className={groupCls}>
                    <label htmlFor="phone" className="text-sm font-semibold">No. WhatsApp</label>
                    <input id="phone" data-testid="reg-form-phone" className={inputCls} value={form.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="+62812..." />
                    <FieldError message={errors.phone} />
                  </div>
                  <div className={groupCls}>
                    <label htmlFor="blood" className="text-sm font-semibold">Golongan Darah</label>
                    <select id="blood" data-testid={`reg-form-blood-select`} className={inputCls} value={form.bloodType} onChange={(e) => set({ bloodType: e.target.value })}>
                      <option value="">Pilih golongan darah</option>
                      <option value="A" data-testid="reg-form-blood-A">A</option>
                      <option value="B" data-testid="reg-form-blood-B">B</option>
                      <option value="AB" data-testid="reg-form-blood-AB">AB</option>
                      <option value="O" data-testid="reg-form-blood-O">O</option>
                    </select>
                    <FieldError message={errors.bloodType} />
                  </div>
                  <div className={`${groupCls} md:col-span-2`}>
                    <label htmlFor="address" className="text-sm font-semibold">Alamat Lengkap</label>
                    <textarea id="address" data-testid="reg-form-address" rows={2} className={inputCls} value={form.address} onChange={(e) => set({ address: e.target.value })} placeholder="Jalan, kelurahan, kecamatan, kota" />
                    <FieldError message={errors.address} />
                  </div>
                </div>
              </section>

              {/* Emergency */}
              <section>
                <h2 className="mb-4 font-display text-xl font-black uppercase">Kontak Darurat</h2>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className={groupCls}>
                    <label htmlFor="emergency-name" className="text-sm font-semibold">Nama Kontak Darurat</label>
                    <input id="emergency-name" data-testid="reg-form-emergency-name" className={inputCls} value={form.emergencyName} onChange={(e) => set({ emergencyName: e.target.value })} />
                    <FieldError message={errors.emergencyName} />
                  </div>
                  <div className={groupCls}>
                    <label htmlFor="emergency-relation" className="text-sm font-semibold">Hubungan</label>
                    <input id="emergency-relation" data-testid="reg-form-emergency-relation" className={inputCls} value={form.emergencyRelation} onChange={(e) => set({ emergencyRelation: e.target.value })} placeholder="Orang tua, pasangan, dsb." />
                    <FieldError message={errors.emergencyRelation} />
                  </div>
                  <div className={groupCls}>
                    <label htmlFor="emergency-phone" className="text-sm font-semibold">No. Telepon Darurat</label>
                    <input id="emergency-phone" data-testid="reg-form-emergency-phone" className={inputCls} value={form.emergencyPhone} onChange={(e) => set({ emergencyPhone: e.target.value })} placeholder="+62812..." />
                    <FieldError message={errors.emergencyPhone} />
                  </div>
                </div>
              </section>

              {/* Apparel */}
              <section>
                <h2 className="mb-4 font-display text-xl font-black uppercase">Jersey</h2>
                <div className="flex flex-wrap items-center gap-3">
                  {JERSEY.map((s) => (
                    <button
                      key={s}
                      type="button"
                      data-testid={`reg-form-jersey-${s}`}
                      aria-pressed={form.jerseySize === s}
                      onClick={() => set({ jerseySize: s })}
                      className={`h-12 w-12 rounded border-2 font-bold transition ${form.jerseySize === s ? "border-carbon bg-carbon text-paper" : "border-carbon bg-white hover:bg-carbon/5"}`}
                    >
                      {s}
                    </button>
                  ))}
                  <Button type="button" variant="outline" size="sm" data-testid="reg-open-sizechart" onClick={() => setShowSizeChart(true)}>
                    Lihat Size Chart
                  </Button>
                </div>
                {form.jerseySize && (
                  <p className="mt-2 text-sm text-muted">{JERSEY_LABEL[form.jerseySize]}</p>
                )}
                <FieldError message={errors.jerseySize} />
              </section>

              {/* Medical */}
              <section>
                <h2 className="mb-4 font-display text-xl font-black uppercase">Skrining Kesehatan (PAR-Q)</h2>
                <div className="space-y-4">
                  {PARQ.map((q, i) => (
                    <div key={q} className="rounded border border-line p-4">
                      <p className="text-sm font-semibold">
                        <span className="text-muted">{i + 1}. </span>
                        {q}
                      </p>
                      <div className="mt-2 flex gap-4">
                        <label className="flex items-center gap-2 text-sm">
                          <input type="radio" name={`parq-${i}`} data-testid={`reg-med-${i}-ya`} checked={form.medicalAnswers[i] === true} onChange={() => setMedical(i, true)} className="h-4 w-4 accent-carbon" />
                          Ya
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                          <input type="radio" name={`parq-${i}`} data-testid={`reg-med-${i}-tidak`} checked={form.medicalAnswers[i] === false} onChange={() => setMedical(i, false)} className="h-4 w-4 accent-carbon" />
                          Tidak
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
                <div className={`${groupCls} mt-4`}>
                  <label htmlFor="chronic" className="text-sm font-semibold">Detail alergi / penyakit kronis / obat yang dikonsumsi (opsional)</label>
                  <textarea id="chronic" data-testid="reg-form-chronic" rows={2} className={inputCls} value={form.chronicDetails} onChange={(e) => set({ chronicDetails: e.target.value })} placeholder="Contoh: asma ringan, minum obat hipertensi" />
                </div>
              </section>

              {/* Waiver */}
              <section>
                <label className="flex items-start gap-3 rounded border border-line p-4">
                  <input type="checkbox" data-testid="reg-form-waiver" checked={form.waiverAccepted} onChange={(e) => set({ waiverAccepted: e.target.checked })} className="mt-1 h-4 w-4 accent-carbon" />
                  <span className="text-sm leading-relaxed">
                    Saya menyatakan data yang saya isi benar. Saya memahami risiko lari dan
                    membebaskan penyelenggara dari tuntutan atas cedera atau hal lain di luar
                    kendali penyelenggara. Saya menyetujui <strong>Pernyataan Kesehatan dan
                    Pembebasan Tanggung Jawab</strong>.
                  </span>
                </label>
                <FieldError message={errors.waiverAccepted} />
              </section>

              <Button type="submit" size="lg" className="w-full" data-testid="reg-form-submit">
                Lanjut ke Pembayaran
              </Button>
            </form>
          </>
        )}

        {/* Size chart modal */}
        <Modal open={showSizeChart} onClose={() => setShowSizeChart(false)} title="Panduan Ukuran Jersey" testId="sizechart-modal">
          <div id="sizechart-title" className="sr-only">Panduan ukuran jersey</div>
          <Image
            src="/images/jersey-sizechart.svg"
            alt="Tabel ukuran jersey dalam sentimeter"
            width={640}
            height={360}
            className="h-auto w-full rounded"
          />
          <Button variant="dark" className="mt-4 w-full" onClick={() => setShowSizeChart(false)}>
            Tutup
          </Button>
        </Modal>

        {/* Midtrans mock modal */}
        <Modal open={showPay} onClose={() => setShowPay(false)} title="Pembayaran Simulasi" testId="pay-modal">
          <div id="pay-title" className="sr-only">Simulasi pembayaran Midtrans</div>
          {cat && (
            <div className="mb-4 rounded bg-carbon p-4 text-paper">
              <div className="flex items-center justify-between text-sm">
                <span>Biaya pendaftaran</span>
                <span className="font-bold">{formatRupiah(cat.price)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-sm">
                <span>Kategori</span>
                <span className="font-bold">{cat.name}</span>
              </div>
            </div>
          )}
          <div role="tablist" aria-label="Metode pembayaran" className="mb-4 grid grid-cols-2 gap-2">
            {([
              ["qris", "QRIS"],
              ["bca", "VA BCA"],
              ["mandiri", "VA Mandiri"],
              ["gopay", "GoPay"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={payMethod === id}
                data-testid={`pay-tab-${id}`}
                onClick={() => setPayMethod(id)}
                className={`rounded border-2 px-3 py-2 text-sm font-bold uppercase transition ${payMethod === id ? "border-carbon bg-carbon text-paper" : "border-carbon bg-white hover:bg-carbon/5"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="rounded border border-line p-4 text-sm">
            {payMethod === "qris" && <p>Scan kode QRIS di aplikasi e-wallet atau m-banking Anda.</p>}
            {payMethod === "bca" && <p>Virtual Account BCA: 7001 2345 6789 0001</p>}
            {payMethod === "mandiri" && <p>Virtual Account Mandiri: 8950 1234 5678 0002</p>}
            {payMethod === "gopay" && <p>Bayar dengan saldo GoPay Anda.</p>}
          </div>
          {payError && <p className="mt-3 text-sm text-crimson">{payError}</p>}
          <div className="mt-5 flex gap-3">
            <Button variant="outline" className="flex-1" data-testid="pay-cancel" onClick={() => setShowPay(false)}>
              Batal
            </Button>
            <Button className="flex-1" data-testid="pay-confirm" onClick={confirmPayment}>
              Simulasi Bayar Berhasil
            </Button>
          </div>
        </Modal>
      </main>
      <Footer />
    </>
  );
}
