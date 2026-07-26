"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

type Notif = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read_at: string | null;
  created_at: string;
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notif[]>([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/jaga/notifications?limit=20", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.items ?? []);
      setUnread(data.unread ?? 0);
    } catch {
      /* backend offline */
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 12000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  async function markAll() {
    await fetch("/api/jaga/notifications/read-all", { method: "POST" });
    setUnread(0);
    setItems((list) => list.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          if (!open) load();
        }}
        className="relative rounded-md p-2 text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
        aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ""}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9" />
        </svg>
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-stamp-red px-1 font-mono text-[10px] text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-lg border border-ink/10 bg-white shadow-[0_8px_24px_rgba(28,43,58,0.16)]">
          <div className="flex items-center justify-between border-b border-ink/10 px-3 py-2">
            <p className="font-mono text-xs tracking-widest text-ink/50">NOTIFIKASI</p>
            {unread > 0 && (
              <button type="button" onClick={markAll} className="font-mono text-[11px] text-stamp-blue hover:underline">
                Tandai dibaca
              </button>
            )}
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {items.map((n) => (
              <li key={n.id} className={!n.read_at ? "bg-stamp-blue/5" : ""}>
                {n.link ? (
                  <Link
                    href={n.link}
                    onClick={() => setOpen(false)}
                    className="block px-3 py-2.5 hover:bg-ink/5"
                  >
                    <p className="text-sm font-medium">{n.title}</p>
                    {n.body && <p className="mt-0.5 text-xs text-ink/60 line-clamp-2">{n.body}</p>}
                  </Link>
                ) : (
                  <div className="px-3 py-2.5">
                    <p className="text-sm font-medium">{n.title}</p>
                    {n.body && <p className="mt-0.5 text-xs text-ink/60">{n.body}</p>}
                  </div>
                )}
              </li>
            ))}
            {!items.length && (
              <li className="px-3 py-8 text-center text-sm text-ink/50">Belum ada notifikasi</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
