"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { daftarDemo } from "@/app/demo-actions";
import { EyeToggle, GoogleIcon } from "./LoginView";
import { Button, Input } from "./ui";

const MANFAAT = [
  "Gratis selamanya untuk pekerja",
  "Upah dijaga Kalkulator Upah Wajar",
  "Kesepakatan berkode, tercatat permanen",
];

function kekuatan(pw: string) {
  let skor = 0;
  if (pw.length >= 8) skor++;
  if (pw.length >= 12) skor++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) skor++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) skor++;
  if (skor <= 1) return { label: "Lemah", persen: 33, warna: "var(--alert)" };
  if (skor <= 2) return { label: "Cukup", persen: 66, warna: "var(--upah-gold)" };
  return { label: "Kuat", persen: 100, warna: "var(--stamp-blue)" };
}

export default function SignupView() {
  const reduce = useReducedMotion();
  const [role, setRole] = useState("worker");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const kuat = useMemo(() => kekuatan(pw), [pw]);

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
            Mulai bangun jejak kerja yang sah.
          </h2>
          <ul className="mt-8 space-y-4">
            {MANFAAT.map((m, i) => (
              <motion.li
                key={m}
                initial={reduce ? {} : { opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.3 + i * 0.12, ease: "easeOut" }}
                className="flex items-center gap-3"
              >
                <motion.span
                  initial={reduce ? {} : { scale: 1.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.15, delay: 0.45 + i * 0.12, ease: [0.34, 1.56, 0.64, 1] }}
                  className="flex h-6 w-6 shrink-0 -rotate-6 items-center justify-center border-2 border-stamp-red font-mono text-xs font-bold text-stamp-red"
                >
                  ✓
                </motion.span>
                <span className="text-paper/90">{m}</span>
              </motion.li>
            ))}
          </ul>
          <figure className="mt-10 border-l-2 border-upah-gold pl-4">
            <blockquote className="text-sm leading-relaxed text-paper/85">
              “Kode kesepakatan bikin tenang. Upah, tanggal, semuanya tercatat — tidak ada lagi
              ‘katanya’.”
            </blockquote>
            <figcaption className="mt-2 font-mono text-xs text-paper/60">
              Ujang · 51 entri tercatat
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
            Sudah punya akun?{" "}
            <Link href="/masuk" className="nav-link font-medium text-stamp-blue">
              Masuk
            </Link>
          </p>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <motion.h1 {...item(0)} className="font-display text-3xl font-bold">
              Buat akun JAGA
            </motion.h1>
            <motion.p {...item(1)} className="mt-2 text-sm text-ink/60">
              Satu menit mendaftar, jejak kerja tercatat selamanya.
            </motion.p>

            <motion.div {...item(2)} className="mt-7">
              {/* OAuth sungguhan: role yang dipilih ikut terkirim sebagai state */}
              <a
                href={`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/auth/google?role=${role}`}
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

            <motion.form {...item(4)} action={daftarDemo} className="space-y-4">
              <input type="hidden" name="role" value={role} />

              {/* Kartu pilihan peran */}
              <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Daftar sebagai">
                {[
                  { val: "worker", judul: "Pekerja", desc: "Cari kerja & bangun buku kerja" },
                  { val: "employer", judul: "Pemberi Kerja", desc: "Pasang lowongan & rekrut" },
                ].map((r) => (
                  <motion.button
                    key={r.val}
                    type="button"
                    role="radio"
                    aria-checked={role === r.val}
                    onClick={() => setRole(r.val)}
                    whileTap={reduce ? {} : { scale: 0.97 }}
                    className={`rounded-lg border-2 p-4 text-left transition-colors duration-150 ${
                      role === r.val
                        ? "border-stamp-blue bg-blue-50"
                        : "border-ink/15 bg-white hover:border-ink/30"
                    }`}
                  >
                    <span className="block font-display text-sm font-semibold">{r.judul}</span>
                    <span className="mt-1 block text-xs text-ink/60">{r.desc}</span>
                  </motion.button>
                ))}
              </div>

              <label className="block">
                <span className="mb-1 block text-sm font-medium">Nama lengkap</span>
                <Input name="full_name" autoComplete="name" placeholder="Nama sesuai KTP" required className="py-2.5" />
              </label>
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
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={pw}
                    onChange={(e) => setPw(e.target.value)}
                    className="py-2.5 pr-11"
                  />
                  <EyeToggle show={show} onToggle={() => setShow((s) => !s)} />
                </span>
                {pw && (
                  <span className="mt-2 block">
                    <span className="flex items-center justify-between text-xs">
                      <span className="text-ink/50">Kekuatan sandi</span>
                      <span className="font-mono font-bold" style={{ color: kuat.warna }}>
                        {kuat.label}
                      </span>
                    </span>
                    <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-ink/10">
                      <motion.span
                        className="block h-full rounded-full"
                        animate={{ width: `${kuat.persen}%`, backgroundColor: kuat.warna }}
                        transition={{ duration: 0.25, ease: "easeOut" }}
                      />
                    </span>
                  </span>
                )}
              </label>

              <Button type="submit" className="w-full py-2.5">
                Buat Akun
              </Button>
              <p className="text-center text-xs text-ink/50">
                Dengan mendaftar Anda menyetujui{" "}
                <Link href="/" className="underline">Ketentuan Layanan</Link> dan{" "}
                <Link href="/" className="underline">Kebijakan Privasi</Link> JAGA.
              </p>
            </motion.form>
          </div>
        </div>
      </div>
    </div>
  );
}
