"use client";

import { useState } from "react";
import { Badge, Button, FieldError, Skeleton } from "@/components/ui/ui";
import { Modal } from "@/components/ui/Modal";
import { useParticipants } from "@/lib/hooks";
import { CATEGORY_MAP, Participant } from "@/lib/types";
import { participantEditSchema, ParticipantEditInput } from "@/lib/schemas";
import { QrSvg } from "@/lib/qr";
import { className, formatDateID } from "@/lib/format";

const JERSEY = ["XS", "S", "M", "L", "XL", "XXL"];
const GENDERS = ["Laki-laki", "Perempuan"] as const;
const BLOOD = ["A", "B", "AB", "O"] as const;

export default function ParticipantsPage() {
  const { participants, loading, error, update } = useParticipants();
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [packFilter, setPackFilter] = useState("all");
  const [viewBib, setViewBib] = useState<string | null>(null);
  const [editBib, setEditBib] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const filtered = participants.filter((p) => {
    if (catFilter !== "all" && p.category !== catFilter) return false;
    if (packFilter !== "all" && p.racePackStatus !== packFilter) return false;
    if (!q) return true;
    return (
      p.fullName.toLowerCase().includes(q) ||
      p.nik.includes(q) ||
      p.bib.toLowerCase().includes(q) ||
      p.phone.replace(/\D/g, "").includes(q.replace(/\D/g, ""))
    );
  });

  const viewParticipant = participants.find((p) => p.bib === viewBib) ?? null;
  const editParticipant = participants.find((p) => p.bib === editBib) ?? null;

  if (error) {
    return <div className="rounded border-2 border-crimson bg-crimson/5 p-6 text-crimson" role="alert">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black uppercase tracking-tight">Peserta</h1>
        <p className="mt-1 text-sm text-muted">Cari, lihat, dan perbarui data peserta.</p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 sm:grid-cols-[1fr_180px_180px]">
        <label className="relative block">
          <span className="sr-only">Cari peserta</span>
          <input
            type="search"
            data-testid="participants-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, BIB, NIK, atau nomor..."
            className="w-full rounded border-2 border-carbon bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt"
          />
        </label>
        <select
          data-testid="participants-filter-category"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded border-2 border-carbon bg-white px-3 py-2 text-sm"
        >
          <option value="all">Semua kategori</option>
          {["5K", "10K", "HM", "FM"].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          data-testid="participants-filter-pack"
          value={packFilter}
          onChange={(e) => setPackFilter(e.target.value)}
          className="rounded border-2 border-carbon bg-white px-3 py-2 text-sm"
        >
          <option value="all">Semua status pack</option>
          <option value="Collected">Sudah diambil</option>
          <option value="Not Collected">Belum diambil</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} h={56} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-line p-10 text-center text-muted" data-testid="participants-empty">
          {participants.length === 0 ? "Belum ada peserta terdaftar." : "Tidak ada peserta yang cocok dengan filter."}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border-2 border-carbon bg-paper">
          <table className="w-full min-w-[720px] text-sm">
            <caption className="sr-only">Daftar peserta terdaftar</caption>
            <thead>
              <tr className="border-b border-line bg-carbon text-left text-paper">
                <th scope="col" className="px-4 py-3 font-bold">BIB</th>
                <th scope="col" className="px-4 py-3 font-bold">Nama</th>
                <th scope="col" className="px-4 py-3 font-bold">Kategori</th>
                <th scope="col" className="px-4 py-3 font-bold">Jersey</th>
                <th scope="col" className="px-4 py-3 font-bold">Race Pack</th>
                <th scope="col" className="px-4 py-3 font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} data-testid={`participant-row-${p.bib}`} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-mono font-bold text-crimson">{p.bib}</td>
                  <td className="px-4 py-3 font-semibold">{p.fullName}</td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="px-4 py-3">{p.jerseySize}</td>
                  <td className="px-4 py-3">
                    <Badge tone={p.racePackStatus === "Collected" ? "volt" : "neutral"}>
                      {p.racePackStatus === "Collected" ? "Sudah diambil" : "Belum diambil"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" data-testid={`participant-view-${p.bib}`} onClick={() => setViewBib(p.bib)}>
                        Lihat
                      </Button>
                      <Button size="sm" variant="dark" data-testid={`participant-edit-${p.bib}`} onClick={() => setEditBib(p.bib)}>
                        Edit
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View / E-Ticket modal */}
      <Modal open={viewParticipant !== null} onClose={() => setViewBib(null)} title="E-Ticket & Detail Peserta" testId="eticket-modal" labelledBy="eticket-title">
        {viewParticipant && (
          <div id="eticket-title" className="sr-only">Detail tiket {viewParticipant.bib}</div>
        )}
        {viewParticipant && (
          <div className="space-y-5">
            <p className="font-display text-3xl font-black uppercase text-crimson" data-testid="eticket-bib">
              {viewParticipant.bib}
            </p>
            <div className="flex justify-center">
              <QrSvg value={viewParticipant.bib} />
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted">Nama</dt><dd className="font-semibold">{viewParticipant.fullName}</dd>
              <dt className="text-muted">Kategori</dt><dd>{CATEGORY_MAP[viewParticipant.category].name}</dd>
              <dt className="text-muted">Jenis Kelamin</dt><dd>{viewParticipant.gender}</dd>
              <dt className="text-muted">Golongan Darah</dt><dd>{viewParticipant.bloodType}</dd>
              <dt className="text-muted">Ukuran Jersey</dt><dd>{viewParticipant.jerseySize}</dd>
              <dt className="text-muted">NIK</dt><dd className="font-mono">{viewParticipant.nik}</dd>
              <dt className="text-muted">WhatsApp</dt><dd className="font-mono">{viewParticipant.phone}</dd>
              <dt className="text-muted">Email</dt><dd className="break-all">{viewParticipant.email}</dd>
              <dt className="text-muted">Alamat</dt><dd>{viewParticipant.address}</dd>
              <dt className="text-muted">Kontak Darurat</dt><dd>{viewParticipant.emergencyName} ({viewParticipant.emergencyRelation}) · {viewParticipant.emergencyPhone}</dd>
              <dt className="text-muted">PAR-Q / kondisi</dt>
              <dd>
                {viewParticipant.medicalAnswers.some(Boolean) ? "Ada kondisi yang dicatat." : "Tidak ada kondisi yang dicatat."}
                {viewParticipant.chronicDetails && <span className="block text-muted">{viewParticipant.chronicDetails}</span>}
              </dd>
              <dt className="text-muted">Status Race Pack</dt><dd>{viewParticipant.racePackStatus === "Collected" ? "Sudah diambil" : "Belum diambil"}</dd>
              {viewParticipant.racePackCollectedAt && (
                <>
                  <dt className="text-muted">Diambil tanggal</dt>
                  <dd>{formatDateID(viewParticipant.racePackCollectedAt)}</dd>
                  <dt className="text-muted">Oleh</dt><dd>{viewParticipant.racePackCollector}</dd>
                </>
              )}
            </dl>
          </div>
        )}
      </Modal>

      {/* Edit modal */}
      <EditModal
        open={editParticipant !== null}
        participant={editParticipant}
        onClose={() => setEditBib(null)}
        onSave={(patch) => {
          if (editParticipant) update(editParticipant.id, patch);
          setEditBib(null);
        }}
      />
    </div>
  );
}

function EditModal({
  open,
  participant,
  onClose,
  onSave,
}: {
  open: boolean;
  participant: Participant | null;
  onClose: () => void;
  onSave: (patch: Partial<Participant>) => void;
}) {
  const [form, setForm] = useState<ParticipantEditInput | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof ParticipantEditInput, string>>>({});

  // Sync form when a participant is opened.
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  if (participant && participant.id !== lastSynced) {
    setLastSynced(participant.id);
    setForm({
      fullName: participant.fullName,
      gender: participant.gender,
      bloodType: participant.bloodType,
      phone: participant.phone,
      address: participant.address,
      emergencyName: participant.emergencyName,
      emergencyRelation: participant.emergencyRelation,
      emergencyPhone: participant.emergencyPhone,
      jerseySize: participant.jerseySize,
      racePackStatus: participant.racePackStatus,
    });
    setErrors({});
  }
  if (!participant && lastSynced) setLastSynced(null);

  const inputCls =
    "w-full rounded border-2 border-carbon bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt";

  function handleSave() {
    if (!form) return;
    const parsed = participantEditSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ParticipantEditInput;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }
    onSave({ ...parsed.data });
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit Data Peserta" testId="edit-modal" labelledBy="edit-title">
      <div id="edit-title" className="sr-only">Edit data peserta</div>
      {participant && (
        <p className="mb-3 text-sm text-muted">Mengedit <span className="font-bold text-carbon">{participant.bib}</span> · {participant.fullName}</p>
      )}
      {form && (
        <div className="space-y-4">
          <div>
            <label htmlFor="edit-name" className="text-sm font-semibold">Nama Lengkap</label>
            <input id="edit-name" className={inputCls} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <FieldError message={errors.fullName} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-sm font-semibold">Jenis Kelamin</span>
              <div className="mt-1 flex gap-3">
                {GENDERS.map((g) => (
                  <label key={g} className="flex items-center gap-1.5 text-sm">
                    <input type="radio" name="edit-gender" checked={form.gender === g} onChange={() => setForm({ ...form, gender: g })} className="accent-carbon" />
                    {g}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="edit-blood" className="text-sm font-semibold">Golongan Darah</label>
              <select id="edit-blood" className={inputCls} value={form.bloodType} onChange={(e) => setForm({ ...form, bloodType: e.target.value as (typeof BLOOD)[number] })}>
                {BLOOD.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="edit-phone" className="text-sm font-semibold">No. WhatsApp</label>
              <input id="edit-phone" className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <FieldError message={errors.phone} />
            </div>
            <div>
              <span className="text-sm font-semibold">Ukuran Jersey</span>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {JERSEY.map((s) => (
                  <button
                    key={s}
                    type="button"
                    data-testid={`edit-form-jersey-${s}`}
                    aria-pressed={form.jerseySize === s}
                    onClick={() => setForm({ ...form, jerseySize: s as Participant["jerseySize"] })}
                    className={className(
                      "h-9 w-9 rounded border-2 text-sm font-bold transition",
                      form.jerseySize === s ? "border-carbon bg-carbon text-paper" : "border-carbon bg-white",
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="edit-address" className="text-sm font-semibold">Alamat</label>
            <textarea id="edit-address" rows={2} className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <FieldError message={errors.address} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="edit-em-name" className="text-sm font-semibold">Kontak Darurat</label>
              <input id="edit-em-name" className={inputCls} value={form.emergencyName} onChange={(e) => setForm({ ...form, emergencyName: e.target.value })} />
              <FieldError message={errors.emergencyName} />
            </div>
            <div>
              <label htmlFor="edit-em-relation" className="text-sm font-semibold">Hubungan</label>
              <input id="edit-em-relation" className={inputCls} value={form.emergencyRelation} onChange={(e) => setForm({ ...form, emergencyRelation: e.target.value })} />
            </div>
            <div>
              <label htmlFor="edit-em-phone" className="text-sm font-semibold">No. Darurat</label>
              <input id="edit-em-phone" className={inputCls} value={form.emergencyPhone} onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })} />
              <FieldError message={errors.emergencyPhone} />
            </div>
          </div>

          <div>
            <span className="text-sm font-semibold">Status Race Pack</span>
            <div className="mt-1 flex gap-4">
              {(["Not Collected", "Collected"] as const).map((s) => (
                <label key={s} className="flex items-center gap-1.5 text-sm">
                  <input type="radio" name="edit-pack" checked={form.racePackStatus === s} onChange={() => setForm({ ...form, racePackStatus: s })} className="accent-carbon" />
                  {s === "Collected" ? "Sudah diambil" : "Belum diambil"}
                </label>
              ))}
            </div>
          </div>

          {Object.keys(errors).length > 0 && (
            <p className="text-sm text-crimson" data-testid="edit-form-error" role="alert">
              Perbaiki data yang ditandai sebelum menyimpan.
            </p>
          )}

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" data-testid="edit-modal-close" onClick={onClose}>
              Batal
            </Button>
            <Button className="flex-1" data-testid="edit-form-submit" onClick={handleSave}>
              Simpan
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
