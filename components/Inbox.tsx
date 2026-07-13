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
      {/* Daftar percakapan: chips horizontal di ponsel, kolom di desktop */}
      <div className="border-b border-ink/10 md:border-b-0 md:border-r">
        <p className="hidden border-b border-ink/10 px-4 py-3 font-mono text-xs tracking-widest text-ink/50 md:block">
          PERCAKAPAN
        </p>
        <ul className="flex overflow-x-auto md:block">
          {DEMO_CHATS.map((c) => {
            const isAktif = c.id === aktif;
            const belumDibaca = !dibaca.includes(c.id);
            return (
              <li key={c.id} className="shrink-0 md:shrink">
                <button
                  type="button"
                  onClick={() => {
                    setAktif(c.id);
                    setDibaca((d) => (d.includes(c.id) ? d : [...d, c.id]));
                  }}
                  className={`relative flex w-auto flex-col items-center gap-1 px-3 py-2 text-left transition-colors md:w-full md:flex-row md:items-start md:gap-3 md:px-4 md:py-3.5 ${
                    isAktif ? "" : "hover:bg-ink/5"
                  }`}
                >
                  {isAktif && (
                    <motion.span
                      layoutId="inbox-aktif"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                      className="absolute inset-0 border-b-2 border-stamp-blue bg-stamp-blue/5 md:border-b-0 md:border-l-2"
                    />
                  )}
                  <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-ink font-display text-sm font-bold text-paper">
                    {c.nama.charAt(0)}
                    {belumDibaca && (
                      <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-stamp-blue md:hidden" aria-label="Belum dibaca" />
                    )}
                  </span>
                  <span className="relative min-w-0 md:flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={`max-w-[76px] truncate text-xs md:max-w-none md:text-sm ${
                          belumDibaca ? "font-bold" : "font-medium"
                        }`}
                      >
                        {c.nama}
                      </span>
                      {belumDibaca && (
                        <span className="hidden h-2 w-2 shrink-0 rounded-full bg-stamp-blue md:inline-block" aria-label="Belum dibaca" />
                      )}
                    </span>
                    <span className={`hidden truncate text-xs md:block ${belumDibaca ? "text-ink" : "text-ink/50"}`}>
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
