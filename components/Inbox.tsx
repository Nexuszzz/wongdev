"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import ChatDemo from "./ChatDemo";
import { DEMO_CHATS } from "@/lib/demo";

// Inbox dua panel ala Wellfound: daftar percakapan kiri, thread kanan.
export default function Inbox() {
  const reduce = useReducedMotion();
  const [aktif, setAktif] = useState(DEMO_CHATS[0].id);
  const [dibaca, setDibaca] = useState<string[]>([DEMO_CHATS[0].id]);
  const chat = DEMO_CHATS.find((c) => c.id === aktif)!;

  return (
    <div className="card-elev grid overflow-hidden md:grid-cols-[280px_1fr]" style={{ minHeight: "60vh" }}>
      {/* Daftar percakapan */}
      <div className="border-b border-ink/10 md:border-b-0 md:border-r">
        <p className="border-b border-ink/10 px-4 py-3 font-mono text-xs tracking-widest text-ink/50">
          PERCAKAPAN
        </p>
        <ul>
          {DEMO_CHATS.map((c) => {
            const isAktif = c.id === aktif;
            const belumDibaca = !dibaca.includes(c.id);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    setAktif(c.id);
                    setDibaca((d) => (d.includes(c.id) ? d : [...d, c.id]));
                  }}
                  className={`relative flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                    isAktif ? "" : "hover:bg-ink/5"
                  }`}
                >
                  {isAktif && (
                    <motion.span
                      layoutId="inbox-aktif"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                      className="absolute inset-0 border-l-2 border-stamp-blue bg-stamp-blue/5"
                    />
                  )}
                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-ink font-display text-sm font-bold text-paper">
                    {c.nama.charAt(0)}
                  </span>
                  <span className="relative min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className={`truncate text-sm ${belumDibaca ? "font-bold" : "font-medium"}`}>
                        {c.nama}
                      </span>
                      {belumDibaca && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-stamp-blue" aria-label="Belum dibaca" />
                      )}
                    </span>
                    <span className={`block truncate text-xs ${belumDibaca ? "text-ink" : "text-ink/50"}`}>
                      {c.pesan[c.pesan.length - 1].isi}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Thread */}
      <div className="flex flex-col p-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={chat.id}
            initial={reduce ? {} : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? {} : { opacity: 0, y: -6 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="border-b border-ink/10 pb-3">
              <p className="font-display font-semibold">{chat.nama}</p>
              <p className="font-mono text-xs text-ink/50">Terkait: {chat.terkait}</p>
            </div>
            <ChatDemo awal={chat.pesan} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
