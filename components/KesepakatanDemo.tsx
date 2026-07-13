"use client";

import { useState } from "react";
import StampBadge from "./StampBadge";
import { Button, Card, Field, Select, Textarea } from "./ui";

// Demo interaktif: \"Tandai Selesai\" memicu stamp-press secara live,
// lalu form penilaian muncul dan tercatat secara lokal.
export default function KesepakatanDemo({ mulaiSelesai }: { mulaiSelesai: boolean }) {
  const [selesai, setSelesai] = useState(mulaiSelesai);
  const [dinilai, setDinilai] = useState(false);
  const [nilai, setNilai] = useState("5");

  return (
    <>
      <div className="serrated-left ledger-lines relative rounded-r-lg border border-ink/15 bg-white py-6 pl-10 pr-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-sm tracking-wide text-ink/60">JAG-2026-R5TN2C</p>
            <h1 className="mt-1 font-display text-2xl font-bold">Rapikan taman + pangkas pohon</h1>
          </div>
          {selesai ? (
            <StampBadge label="SELESAI · SAH" />
          ) : (
            <span className="border border-stamp-blue px-2 py-0.5 font-mono text-xs text-stamp-blue">
              BERJALAN
            </span>
          )}
        </div>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">Pekerja</dt>
            <dd className="font-medium">Andi Pratama</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">Pemberi kerja</dt>
            <dd className="font-medium">Vila Dago Asri</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">Mulai</dt>
            <dd className="font-mono">12 Jul 2026</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-dashed border-ink/20 pt-3">
            <dt className="text-ink/60">Upah disepakati</dt>
            <dd className="font-mono text-xl font-bold text-upah-gold">Rp 110.000/hari</dd>
          </div>
        </dl>
      </div>

      {!selesai && (
        <Card className="mt-4">
          <p className="text-sm">
            Pekerjaan sudah selesai? Stempel entri ini agar tercatat permanen di buku kerja Andi
            Pratama.
          </p>
          <Button type="button" className="mt-3" onClick={() => setSelesai(true)}>
            Tandai Selesai
          </Button>
        </Card>
      )}

      {selesai && !dinilai && (
        <Card className="mt-4">
          <h2 className="font-display font-semibold">Nilai Vila Dago Asri</h2>
          <form
            className="mt-3 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              setDinilai(true);
            }}
          >
            <Field label="Nilai (1 = buruk, 5 = sangat baik)">
              <Select value={nilai} onChange={(e) => setNilai(e.target.value)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Komentar (opsional)">
              <Textarea name="comment" rows={3} />
            </Field>
            <Button type="submit">Kirim Penilaian</Button>
          </form>
        </Card>
      )}

      {selesai && dinilai && (
        <p className="mt-4 text-sm text-ink/70" role="status">
          Penilaian Anda ({nilai}/5) tercatat untuk kesepakatan ini.
        </p>
      )}
    </>
  );
}
