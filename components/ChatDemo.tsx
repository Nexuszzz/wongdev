"use client";

import { useState } from "react";
import { Button, Input } from "./ui";

type Pesan = { dari: string; isi: string };

// Demo chat: kirim pesan tersimpan di state lokal, tanpa backend.
export default function ChatDemo({ awal }: { awal: Pesan[] }) {
  const [pesan, setPesan] = useState<Pesan[]>(awal);
  const [draft, setDraft] = useState("");

  return (
    <>
      <div className="mt-4 flex-1 space-y-2 rounded-lg border border-ink/15 bg-white p-4">
        {pesan.map((m, i) => (
          <div
            key={i}
            className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
              m.dari === "saya"
                ? "ml-auto bg-stamp-blue text-white"
                : "border border-ink/15 bg-paper"
            }`}
          >
            {m.isi}
          </div>
        ))}
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const isi = draft.trim();
          if (!isi) return;
          setPesan((p) => [...p, { dari: "saya", isi }]);
          setDraft("");
        }}
      >
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Tulis pesan…"
          autoComplete="off"
        />
        <Button type="submit">Kirim</Button>
      </form>
    </>
  );
}
