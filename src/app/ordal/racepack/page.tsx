"use client";

import { useState } from "react";
import { Badge, Button, Skeleton } from "@/components/ui/ui";
import { useParticipants, useSession } from "@/lib/hooks";
import { formatDateID } from "@/lib/format";

export default function RacepackPage() {
  const { participants, loading, error, setRacePack } = useParticipants();
  const { session } = useSession();
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const filtered = participants.filter((p) => {
    if (!q) return true;
    return (
      p.fullName.toLowerCase().includes(q) ||
      p.nik.includes(q) ||
      p.bib.toLowerCase().includes(q)
    );
  });

  if (error) {
    return <div className="rounded border-2 border-crimson bg-crimson/5 p-6 text-crimson" role="alert">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black uppercase tracking-tight">Race Pack</h1>
        <p className="mt-1 text-sm text-muted">
          Counter operasional Istora Senayan. Cari peserta lalu tandai pengambilan.
        </p>
      </div>

      <input
        type="search"
        data-testid="racepack-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari berdasarkan BIB, NIK, atau nama..."
        className="w-full rounded border-2 border-carbon bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-volt"
      />

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} h={64} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-line p-10 text-center text-muted">
          {participants.length === 0 ? "Belum ada peserta." : "Tidak ada peserta yang cocok."}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border-2 border-carbon bg-paper">
          <ul className="divide-y divide-line">
            {filtered.map((p) => {
              const collected = p.racePackStatus === "Collected";
              return (
                <li key={p.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-bold text-crimson">{p.bib}</span>
                    <div>
                      <p className="font-semibold">{p.fullName}</p>
                      <p className="text-xs text-muted">
                        Jersey {p.jerseySize} · {p.category}
                        {collected && p.racePackCollectedAt && (
                          <span className="ml-2">· diambil {formatDateID(p.racePackCollectedAt)} oleh {p.racePackCollector}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span data-testid={`racepack-status-${p.bib}`}>
                      <Badge tone={collected ? "volt" : "neutral"}>
                        {collected ? "Sudah Diambil" : "Belum Diambil"}
                      </Badge>
                    </span>
                    <Button
                      size="sm"
                      variant={collected ? "outline" : "primary"}
                      data-testid={`racepack-toggle-${p.bib}`}
                      onClick={() =>
                        setRacePack(p.id, collected ? "Not Collected" : "Collected", session?.username ?? "staffracepack")
                      }
                    >
                      {collected ? "Batalkan" : "Tandai Diambil"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
