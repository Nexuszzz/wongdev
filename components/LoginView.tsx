"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { masukDemo } from "@/app/demo-actions";
import StampBadge from "./StampBadge";
import { Button, Input } from "./ui";

export function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.6z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-6-2.1-7-5.1l-3.9 3C3.1 21.3 7.2 24 12 24z" />
      <path fill="#FBBC05" d="M5 14.3c-.3-.8-.4-1.5-.4-2.3s.2-1.6.4-2.3L1 6.7C.4 8.3 0 10.1 0 12s.4 3.7 1 5.3l4-3z" />
      <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.2 0 3.1 2.7 1 6.7l4 3c1-3 3.8-5 7-5z" />
    </svg>
  );
}

export function EyeToggle({ show, onToggle }: { show: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={show ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 transition-colors hover:text-ink"
    >
      {show ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path d="M3 3l18 18M10.6 10.6a2.5 2.5 0 0 0 3.5 3.5M6.6 6.7C4.3 8.1 2.7 10.2 2 12c1.5 3.8 5.3 6.5 10 6.5 1.8 0 3.4-.4 4.8-1M9.9 4.8c.7-.2 1.4-.3 2.1-.3 4.7 0 8.5 2.7 10 6.5-.4 1-1 2-1.8 2.8" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path d="M2 12c1.5-3.8 5.3-6.5 10-6.5S20.5 8.2 22 12c-1.5 3.8-5.3 6.5-10 6.5S3.5 15.8 2 12z" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      )}
    </button>
  );
}

export function RoleSwitch({
  role,
  onChange,
}: {
  role: string;
  onChange: (r: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-md border border-ink/15 bg-white p-1">
      {[
        ["worker", "Pekerja"],
        ["employer", "Pemberi Kerja"],
      ].map(([val, label]) => (
        <button
          key={val}
          type="button"
          onClick={() => onChange(val)}
          aria-pressed={role === val}
          className={`relative rounded px-3 py-2 text-sm font-medium transition-colors ${
            role === val ? "text-white" : "text-ink/60 hover:text-ink"
          }`}
        >
          {role === val && (
            <motion.span
              layoutId="role-pill"
              transition={{ type: "spring", stiffness: 500, damping: 40 }}
              className="absolute inset-0 rounded bg-stamp-blue"
            />
          )}
          <span className="relative">{label}</span>
        </button>
      ))}
    </div>
  );
}

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export default function LoginView({ error }: { error?: string }) {
  const reduce = useReducedMotion();
  const [role, setRole] = useState("worker");
  const [show, setShow] = useState(false);

  const item = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.3, delay: 0.08 * i, ease: "easeOut" as const },
        };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panel brand */}
      <aside className="grain relative hidden flex-col justify-between bg-ink p-12 text-paper lg:flex">
        <Link href="/" className="group flex items-center gap-2 font-display text-xl font-bold">
          <span className="inline-block -rotate-6 border-2 border-stamp-red px-1 font-mono text-xs font-bold text-stamp-red transition-transform duration-150 group-hover:rotate-0">
            JG
          </span>
          JAGA
        </Link>

        <div className="max-w-md">
          <h2 className="font-display text-4xl font-bold leading-[1.15]">
            Catatan kerja Anda menunggu.
          </h2>
          <div className="serrated-left ledger-lines relative mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-r-lg border border-white/10 bg-white py-4 pl-8 pr-4 text-ink">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs text-ink/60">JAG-2026-K7M2QD · 12 Jul 2026</p>
              <p className="font-display font-semibold">Perbaikan atap — 2 hari</p>
              <p className="text-sm text-ink/70">Ibu Sari, Kec. Coblong</p>
            </div>
            <p className="whitespace-nowrap font-mono text-lg font-bold text-upah-gold">Rp 300.000</p>
            <StampBadge label="SELESAI · SAH" delay={reduce ? 0 : 0.6} />
          </div>
          <figure className="mt-8 border-l-2 border-upah-gold pl-4">
            <blockquote className="text-sm leading-relaxed text-paper/85">
              “Dulu susah buktikan saya sudah 8 tahun jadi ART. Sekarang tinggal tunjukkan buku
              kerja — langsung dipercaya.”
            </blockquote>
            <figcaption className="mt-2 font-mono text-xs text-paper/60">
              Yanti · 34 entri tercatat
            </figcaption>
          </figure>
        </div>

        <dl className="flex gap-8 font-mono text-sm text-paper/70">
          <div><dt className="text-lg font-bold text-upah-gold">12.400+</dt><dd>pekerjaan tercatat</dd></div>
          <div><dt className="text-lg font-bold text-upah-gold">Rp 2,1 M</dt><dd>upah tersepakati</dd></div>
          <div><dt className="text-lg font-bold text-upah-gold">4,9/5</dt><dd>penilaian</dd></div>
        </dl>
      </aside>

      {/* Form */}
      <div className="flex flex-col p-6 sm:p-10">
        <div className="flex items-center justify-between lg:justify-end">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-stamp-blue lg:hidden">
            <span className="inline-block -rotate-6 border-2 border-stamp-red px-1 font-mono text-[10px] font-bold text-stamp-red">JG</span>
            JAGA
          </Link>
          <p className="text-sm text-ink/60">
            Belum punya akun?{" "}
            <Link href="/daftar" className="nav-link font-medium text-stamp-blue">
              Daftar gratis
            </Link>
          </p>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <motion.h1 {...item(0)} className="font-display text-3xl font-bold">
              Selamat datang kembali
            </motion.h1>
            <motion.p {...item(1)} className="mt-2 text-sm text-ink/60">
              Masuk untuk melanjutkan ke buku kerja Anda.
            </motion.p>

            {error && (
              <p role="alert" className="mt-4 rounded-md border border-alert/40 bg-orange-50 px-3 py-2 text-sm text-alert">
                {error}
              </p>
            )}

            <motion.div {...item(2)} className="mt-7">
              {/* OAuth sungguhan: diarahkan ke consent Google via backend Express */}
              <a
                href={`${API}/api/auth/google?role=${role}`}
                className="flex w-full items-center justify-center gap-3 rounded-md border border-ink/20 bg-white px-4 py-2.5 text-sm font-medium transition-all duration-150 hover:-translate-y-0.5 hover:border-ink/40 active:translate-y-0 active:scale-[0.98]"
              >
                <GoogleIcon />
                Lanjutkan dengan Google
              </a>
            </motion.div>

            <motion.div {...item(3)} className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-ink/10" />
              <span className="font-mono text-xs text-ink/40">ATAU</span>
              <span className="h-px flex-1 bg-ink/10" />
            </motion.div>

            <motion.form {...item(4)} action={masukDemo} className="space-y-4">
              <input type="hidden" name="role" value={role} />
              <RoleSwitch role={role} onChange={setRole} />
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Email</span>
                <Input name="email" type="email" autoComplete="email" placeholder="nama@email.com" required className="py-2.5" />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Kata sandi</span>
                <span className="relative block">
                  <Input
                    name="password"
                    type={show ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    className="py-2.5 pr-11"
                  />
                  <EyeToggle show={show} onToggle={() => setShow((s) => !s)} />
                </span>
              </label>
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-ink/70">
                  <input type="checkbox" name="ingat" className="h-4 w-4 accent-[#1B3F73]" />
                  Ingat saya
                </label>
                <Link href="/masuk" className="nav-link font-medium text-stamp-blue">
                  Lupa kata sandi?
                </Link>
              </div>
              <Button type="submit" className="w-full py-2.5">
                Masuk
              </Button>
            </motion.form>

            <motion.p {...item(5)} className="mt-6 text-center font-mono text-xs text-ink/40">
              Dilindungi enkripsi · data Anda milik Anda
            </motion.p>
          </div>
        </div>
      </div>
    </div>
  );
}
