import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import CountUp from "@/components/CountUp";
import { PassbookEntry } from "@/components/PassbookEntry";
import Reveal from "@/components/Reveal";
import { apiFetch, getMe, inisialDariNama, type Agreement } from "@/lib/api";
import { rupiah, tanggal } from "@/lib/format";

export const metadata = { title: "Buku Kerja — JAGA" };

export default async function BukuKerjaPage() {
  const me = await getMe();
  if (!me) redirect("/masuk");
  if (me.role === "employer") redirect("/pemberi");

  const res = await apiFetch<Agreement[]>("/api/agreements");
  const all = res.ok ? res.data.filter((a) => a.worker_id === me.id) : [];
  const ongoing = all.filter((a) => a.status === "ongoing");
  const selesai = all.filter((a) => a.status === "completed");
  const totalUpah = selesai.reduce((s, a) => s + (a.agreed_wage || 0), 0);
  const nama = me.full_name ?? "Pekerja";

  return (
    <AppShell
      peran="pekerja"
      profil={{
        inisial: inisialDariNama(nama),
        nama,
        sub: `${selesai.length} entri tercatat`,
      }}
    >
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">BUKU KERJA</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Buku Kerja {nama}</h1>
          <p className="mt-1 text-ink/70">
            Setiap pekerjaan selesai tercatat permanen di sini — bukti kerja Anda yang sah.
          </p>
        </Reveal>

        <div className="mt-6 grid grid-cols-3 gap-4">
          {[
            { to: selesai.length, label: "entri selesai", decimals: 0 },
            { to: ongoing.length, label: "sedang berjalan", decimals: 0 },
            {
              to: totalUpah / 1_000_000,
              label: "juta upah tercatat",
              decimals: 1,
              suffix: " jt",
            },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className="card-elev p-4 text-center">
                <p className="font-mono text-xl font-bold text-upah-gold sm:text-2xl">
                  <CountUp
                    to={s.to}
                    suffix={"suffix" in s ? s.suffix : ""}
                    decimals={s.decimals}
                    duration={1}
                  />
                </p>
                <p className="mt-1 text-xs text-ink/60">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <h2 className="mt-8 font-display text-lg font-semibold">Berjalan</h2>
          <div className="mt-3 space-y-3">
            {ongoing.map((e) => (
              <Link key={e.id} href={`/kesepakatan/${e.id}`} className="block">
                <PassbookEntry
                  code={e.agreement_code}
                  title={e.job_title}
                  party={e.employer_name}
                  date={tanggal(e.start_date)}
                  wage={rupiah(e.agreed_wage)}
                  status="ongoing"
                />
              </Link>
            ))}
            {!ongoing.length && (
              <p className="text-sm text-ink/60">Tidak ada kesepakatan yang sedang berjalan.</p>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <h2 className="mt-8 font-display text-lg font-semibold">Selesai &amp; Distempel</h2>
          <div className="mt-3 space-y-3">
            {selesai.map((e) => (
              <Link key={e.id} href={`/kesepakatan/${e.id}`} className="block">
                <PassbookEntry
                  code={e.agreement_code}
                  title={e.job_title}
                  party={e.employer_name}
                  date={tanggal(e.start_date)}
                  wage={rupiah(e.agreed_wage)}
                  status="completed"
                />
              </Link>
            ))}
            {!selesai.length && (
              <p className="text-sm text-ink/60">
                Entri pertama muncul setelah pekerjaan distempel selesai.
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </AppShell>
  );
}
