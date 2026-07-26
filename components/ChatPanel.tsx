"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Input } from "./ui";

type Msg = {
  id?: string;
  sender_id: string;
  content: string;
  created_at?: string;
};

export default function ChatPanel({
  conversationId,
  meId,
  initial,
}: {
  conversationId: string;
  meId: string;
  initial: Msg[];
}) {
  const [pesan, setPesan] = useState(initial);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const poll = useCallback(async () => {
    try {
      const res = await fetch(`/api/jaga/conversations/${conversationId}/messages`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as Msg[];
      setPesan(data);
    } catch {
      /* ignore */
    }
  }, [conversationId]);

  useEffect(() => {
    const t = setInterval(poll, 4000);
    return () => clearInterval(t);
  }, [poll]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [pesan.length]);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    const content = draft.trim();
    if (!content || pending) return;
    setPending(true);
    setErr("");
    setDraft("");
    setPesan((p) => [
      ...p,
      { sender_id: meId, content, created_at: new Date().toISOString(), id: `tmp-${Date.now()}` },
    ]);
    try {
      const res = await fetch(`/api/jaga/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Gagal kirim");
      }
      await poll();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="mt-4 flex-1 space-y-2 overflow-y-auto rounded-lg border border-ink/15 bg-white p-4">
        {pesan.length === 0 && (
          <p className="text-center text-sm text-ink/50">Belum ada pesan. Mulai percakapan.</p>
        )}
        {pesan.map((m, i) => (
          <div
            key={m.id ?? i}
            className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
              m.sender_id === meId
                ? "ml-auto bg-stamp-blue text-white"
                : "border border-ink/15 bg-paper"
            }`}
          >
            {m.content}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      {err && (
        <p className="mt-2 text-xs text-alert" role="alert">
          {err}
        </p>
      )}
      <form className="mt-3 flex gap-2" onSubmit={kirim}>
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Tulis pesan…"
          autoComplete="off"
        />
        <Button type="submit" disabled={pending}>
          Kirim
        </Button>
      </form>
      <p className="mt-1 font-mono text-[10px] text-ink/40">Pesan diperbarui otomatis tiap 4 detik</p>
    </>
  );
}
