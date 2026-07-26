import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import BackButton from "@/components/BackButton";
import KesepakatanView from "@/components/KesepakatanDemo";
import { apiFetch, inisialDariNama, type Agreement } from "@/lib/api";
import { requireUser } from "@/lib/require-user";

export const metadata = { title: "Kesepakatan — JAGA" };

export default async function KesepakatanPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { status?: string; peran?: string; sukses?: string; error?: string };
}) {
  const me = await requireUser();

  const res = await apiFetch<Agreement>(`/api/agreements/${params.id}`);
  if (!res.ok) notFound();
  const g = res.data;

  const peran: "pekerja" | "pemberi" =
    searchParams.peran === "pemberi" || me.id === g.employer_id ? "pemberi" : "pekerja";
  const nama = me.full_name ?? (peran === "pemberi" ? "Pemberi Kerja" : "Pekerja");

  return (
    <AppShell
      peran={peran}
      profil={{ inisial: inisialDariNama(nama), nama, sub: g.agreement_code }}
    >
      <div className="mx-auto max-w-2xl px-4 py-8 lg:px-8">
        <BackButton
          fallback={peran === "pemberi" ? "/pemberi" : "/pekerja/buku-kerja"}
          label="Kembali"
        />
        <div className="mt-4">
          <KesepakatanView
            data={{
              id: g.id,
              agreement_code: g.agreement_code,
              agreed_wage: g.agreed_wage,
              start_date: g.start_date,
              status: g.status,
              job_title: g.job_title,
              worker_name: g.worker_name,
              employer_name: g.employer_name,
              worker_id: g.worker_id,
              employer_id: g.employer_id,
            }}
            peran={peran}
            meId={me.id}
            sukses={searchParams.sukses}
            error={searchParams.error}
          />
        </div>
      </div>
    </AppShell>
  );
}
