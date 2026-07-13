import StampBadge from "./StampBadge";

// Entri buku kerja bergaya passbook: kartu horizontal, tepi kiri bergerigi,
// nominal monospace gaya struk, cap saat selesai.
export function PassbookEntry({
  code,
  title,
  party,
  date,
  wage,
  status,
}: {
  code: string;
  title: string;
  party: string;
  date: string;
  wage: string;
  status: "ongoing" | "completed" | "disputed";
}) {
  return (
    <div className="serrated-left ledger-lines relative flex flex-wrap items-center gap-x-4 gap-y-2 rounded-r-lg border border-ink/15 bg-white py-4 pl-8 pr-4 transition-transform duration-150 hover:-translate-y-0.5">
      <div className="min-w-0 flex-1">
        <p className="font-mono text-xs text-ink/60">
          {code} · {date}
        </p>
        <p className="font-display font-semibold">{title}</p>
        <p className="text-sm text-ink/70">{party}</p>
      </div>
      <p className="whitespace-nowrap font-mono text-lg font-bold text-upah-gold">{wage}</p>
      {status === "completed" && <StampBadge label="SELESAI · SAH" />}
      {status === "ongoing" && (
        <span className="border border-stamp-blue px-2 py-0.5 font-mono text-xs text-stamp-blue">
          BERJALAN
        </span>
      )}
      {status === "disputed" && (
        <span className="border border-alert px-2 py-0.5 font-mono text-xs text-alert">
          SENGKETA
        </span>
      )}
    </div>
  );
}
