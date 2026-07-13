import StampBadge from "./StampBadge";

// Entri buku kerja bergaya passbook: dua kolom tetap — info kiri,
// upah + status bertumpuk di kanan. Tidak melipat di layar sempit.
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
    <div className="serrated-left ledger-lines relative flex items-center gap-3 rounded-r-lg border border-ink/15 bg-white py-4 pl-8 pr-4 transition-transform duration-150 hover:-translate-y-0.5">
      <div className="min-w-0 flex-1">
        <p className="truncate font-mono text-xs text-ink/60">
          {code} · {date}
        </p>
        <p className="truncate font-display font-semibold">{title}</p>
        <p className="truncate text-sm text-ink/70">{party}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <p className="whitespace-nowrap font-mono text-base font-bold text-upah-gold sm:text-lg">
          {wage}
        </p>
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
    </div>
  );
}
