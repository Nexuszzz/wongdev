"use client";

import {
  tandaiSelesai,
  kirimPenilaian,
  tandaiSengketa,
  laporkanUser,
} from "@/app/actions";
import StampBadge from "./StampBadge";
import { Button, Card, Field, Note, Select, Textarea } from "./ui";
import { rupiah, tanggal } from "@/lib/format";

export type KesepakatanData = {
  id: string;
  agreement_code: string;
  agreed_wage: number;
  start_date: string | null;
  status: string;
  job_title: string;
  worker_name: string;
  employer_name: string;
  worker_id: string;
  employer_id: string;
};

export default function KesepakatanView({
  data,
  peran,
  meId,
  sukses,
  error,
}: {
  data: KesepakatanData;
  peran: "pekerja" | "pemberi";
  meId: string;
  sukses?: string;
  error?: string;
}) {
  const selesai = data.status === "completed";
  const sengketa = data.status === "disputed";
  const lawan = peran === "pekerja" ? data.employer_name : data.worker_name;
  const lawanId = peran === "pekerja" ? data.employer_id : data.worker_id;

  return (
    <>
      <Note message={error} />
      <Note message={sukses} tone="success" />

      <div className="serrated-left ledger-lines relative rounded-r-lg border border-ink/15 bg-white py-6 pl-10 pr-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-sm tracking-wide text-ink/60">{data.agreement_code}</p>
            <h1 className="mt-1 font-display text-2xl font-bold">{data.job_title}</h1>
          </div>
          {selesai ? (
            <StampBadge label="SELESAI · SAH" />
          ) : sengketa ? (
            <span className="border border-alert px-2 py-0.5 font-mono text-xs text-alert">
              SENGKETA
            </span>
          ) : (
            <span className="border border-stamp-blue px-2 py-0.5 font-mono text-xs text-stamp-blue">
              BERJALAN
            </span>
          )}
        </div>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">Pekerja</dt>
            <dd className="font-medium">{data.worker_name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">Pemberi kerja</dt>
            <dd className="font-medium">{data.employer_name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink/60">Mulai</dt>
            <dd className="font-mono">{tanggal(data.start_date)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-dashed border-ink/20 pt-3">
            <dt className="text-ink/60">Upah disepakati</dt>
            <dd className="font-mono text-xl font-bold text-upah-gold">
              {rupiah(data.agreed_wage)}/hari
            </dd>
          </div>
        </dl>
      </div>

      {!selesai && !sengketa && (
        <Card className="mt-4 space-y-3">
          <p className="text-sm">
            Pekerjaan selesai? Stempel agar tercatat di buku kerja. Jika ada masalah, tandai sengketa.
          </p>
          <div className="flex flex-wrap gap-2">
            <form action={tandaiSelesai}>
              <input type="hidden" name="agreement_id" value={data.id} />
              <input type="hidden" name="peran" value={peran} />
              <Button type="submit">Tandai Selesai</Button>
            </form>
            <form action={tandaiSengketa}>
              <input type="hidden" name="agreement_id" value={data.id} />
              <input type="hidden" name="peran" value={peran} />
              <Button type="submit" variant="danger">
                Tandai Sengketa
              </Button>
            </form>
          </div>
        </Card>
      )}

      {selesai && (
        <Card className="mt-4">
          <h2 className="font-display font-semibold">Nilai {lawan}</h2>
          <form action={kirimPenilaian} className="mt-3 space-y-3">
            <input type="hidden" name="agreement_id" value={data.id} />
            <input type="hidden" name="peran" value={peran} />
            <Field label="Nilai (1 = buruk, 5 = sangat baik)">
              <Select name="score" defaultValue="5">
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

      <Card className="mt-4">
        <h2 className="font-display font-semibold">Laporkan {lawan}</h2>
        <p className="mt-1 text-xs text-ink/60">
          Laporan disimpan untuk ditinjau. Gunakan untuk penipuan, pelecehan, atau pelanggaran.
        </p>
        <form action={laporkanUser} className="mt-3 space-y-3">
          <input type="hidden" name="reported_profile_id" value={lawanId} />
          <input type="hidden" name="agreement_id" value={data.id} />
          <input
            type="hidden"
            name="back"
            value={`/kesepakatan/${data.id}?peran=${peran}`}
          />
          <Field label="Alasan">
            <Textarea name="reason" rows={3} required placeholder="Jelaskan singkat masalahnya…" />
          </Field>
          <Button type="submit" variant="outline">
            Kirim laporan
          </Button>
        </form>
        <p className="mt-2 font-mono text-[10px] text-ink/40">ID Anda: {meId.slice(0, 8)}…</p>
      </Card>
    </>
  );
}
