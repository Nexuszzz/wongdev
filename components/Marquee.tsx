import { KATEGORI } from "@/lib/wage";

// Strip kategori berjalan — padanan \"logo strip\" ala job board, versi JAGA.
export default function Marquee() {
  const items = Object.values(KATEGORI).map((k) => k.label);
  const strip = [...items, ...items];
  return (
    <div className="overflow-hidden border-y border-ink/10 bg-white py-3" aria-hidden="true">
      <div className="marquee-track flex w-max gap-3">
        {[...strip, ...strip].map((label, i) => (
          <span
            key={i}
            className="whitespace-nowrap rounded-full border border-ink/15 px-4 py-1.5 font-mono text-sm text-ink/70"
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
