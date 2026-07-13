import Link from "next/link";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import Marquee from "@/components/Marquee";
import Reveal from "@/components/Reveal";
import StampOnView from "@/components/StampOnView";
import { Card } from "@/components/ui";
import { TESTIMONI } from "@/lib/demo";

export default function LandingPage() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <Marquee />

        {/* Cara kerja */}
        <section id="cara-kerja" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
          <Reveal>
            <p className="font-mono text-sm tracking-widest text-stamp-blue">CARA KERJA</p>
            <h2 className="mt-2 max-w-lg font-display text-3xl font-semibold md:text-4xl">
              Tiga langkah menuju jejak kerja yang sah
            </h2>
          </Reveal>
          <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
            {[
              ["01", "Sepakati kerja", "Pemberi kerja memasang lowongan yang lolos Kalkulator Upah Wajar. Pekerja melamar, kedua pihak menyepakati upah dan durasi."],
              ["02", "Kesepakatan tercatat", "Setiap kesepakatan mendapat kode unik JAG-2026-XXXXXX yang tersimpan permanen — bukti kerja yang tidak bisa hilang."],
              ["03", "Distempel selesai", "Pekerjaan selesai distempel sah di buku kerja, lengkap dengan penilaian dua arah. Jejak kerja Anda tumbuh setiap hari."],
            ].map(([no, judul, isi], i) => (
              <Reveal key={no} delay={i * 0.1} className="min-w-[270px] shrink-0 snap-start md:min-w-0">
                <Card className="h-full transition-transform duration-150 hover:-translate-y-1">
                  <p className="font-mono text-sm text-stamp-blue">{no}</p>
                  <h3 className="mt-1 font-display text-xl font-semibold">{judul}</h3>
                  <p className="mt-2 text-sm text-ink/70">{isi}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Dua audiens — split ala job board */}
        <section id="pemberi-kerja" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20">
          <div className="grid gap-4 md:grid-cols-2">
            <Reveal>
            <div className="grain h-full rounded-lg bg-ink p-8 text-paper md:p-10">
              <p className="font-mono text-sm tracking-widest text-upah-gold">UNTUK PEKERJA</p>
              <h3 className="mt-3 font-display text-2xl font-semibold md:text-3xl">
                CV Anda adalah kerja Anda
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-paper/85">
                <li>— Buku kerja permanen, entri baru setiap pekerjaan selesai</li>
                <li>— Upah dijaga Kalkulator Upah Wajar, tidak ada tawaran di bawah standar</li>
                <li>— Penilaian dua arah membangun reputasi yang bisa dibuktikan</li>
              </ul>
              <Link
                href="/daftar"
                className="mt-7 inline-block rounded-md bg-paper px-5 py-2.5 text-sm font-medium text-ink transition-transform duration-150 hover:-translate-y-0.5"
              >
                Daftar sebagai Pekerja
              </Link>
            </div>
            </Reveal>
            <Reveal delay={0.12}>
            <div className="h-full rounded-lg border border-ink/15 bg-white p-8 md:p-10">
              <p className="font-mono text-sm tracking-widest text-stamp-blue">UNTUK PEMBERI KERJA</p>
              <h3 className="mt-3 font-display text-2xl font-semibold md:text-3xl">
                Rekrut dengan bukti, bukan tebakan
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-ink/70">
                <li>— Lihat riwayat kerja dan penilaian sebelum menyepakati</li>
                <li>— Kesepakatan berkode — upah dan lingkup kerja jelas sejak awal</li>
                <li>— Pasang lowongan dalam hitungan menit, tanpa perantara</li>
              </ul>
              <Link
                href="/daftar"
                className="mt-7 inline-block rounded-md bg-stamp-blue px-5 py-2.5 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
              >
                Pasang Lowongan
              </Link>
            </div>
            </Reveal>
          </div>
        </section>

        {/* Testimoni */}
        <section className="border-y border-ink/10 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-20">
            <Reveal>
              <p className="font-mono text-sm tracking-widest text-stamp-blue">SUARA PENGGUNA</p>
              <h2 className="mt-2 font-display text-3xl font-semibold md:text-4xl">
                Dipercaya dua sisi
              </h2>
            </Reveal>
            <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
              {TESTIMONI.map((t, i) => (
                <Reveal key={t.name} delay={i * 0.1} className="min-w-[280px] shrink-0 snap-start md:min-w-0">
                  <figure className="flex h-full flex-col justify-between rounded-lg border border-ink/15 bg-paper p-6 transition-transform duration-150 hover:-translate-y-1">
                    <blockquote className="text-sm leading-relaxed">“{t.quote}”</blockquote>
                    <figcaption className="mt-5 border-t border-dashed border-ink/20 pt-4">
                      <p className="font-mono text-upah-gold" aria-label="nilai 5 dari 5">
                        ★★★★★
                      </p>
                      <p className="mt-1 font-display font-semibold">{t.name}</p>
                      <p className="text-xs text-ink/60">{t.role}</p>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA akhir */}
        <section className="grain bg-ink">
          <div className="mx-auto max-w-6xl px-4 py-20 text-center">
            <Reveal>
              <StampOnView label="TERCATAT · SAH" className="border-stamp-red text-stamp-red" />
              <h2 className="mx-auto mt-5 max-w-2xl font-display text-3xl font-bold text-paper md:text-5xl">
                Mulai catat kerja Anda hari ini.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-paper/70">
                Gratis untuk pekerja. Entri pertama buku kerja Anda hanya satu kesepakatan lagi.
              </p>
              <Link
                href="/daftar"
                className="mt-8 inline-block rounded-md bg-paper px-8 py-3 font-medium text-ink transition-transform duration-150 hover:-translate-y-0.5"
              >
                Buat Akun Gratis
              </Link>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink/10">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <p className="font-display text-lg font-bold text-stamp-blue">JAGA</p>
            <p className="mt-2 text-sm text-ink/60">
              Catatan kerja yang sah untuk pekerja informal Indonesia.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs tracking-widest text-ink/50">PRODUK</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/lowongan" className="hover:underline">Cari Pekerjaan</Link></li>
              <li><Link href="/daftar" className="hover:underline">Pasang Lowongan</Link></li>
              <li><Link href="/#cara-kerja" className="hover:underline">Cara Kerja</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-mono text-xs tracking-widest text-ink/50">UNTUK ANDA</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/daftar" className="hover:underline">Daftar Pekerja</Link></li>
              <li><Link href="/#pemberi-kerja" className="hover:underline">Untuk Pemberi Kerja</Link></li>
              <li><Link href="/masuk" className="hover:underline">Masuk</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-mono text-xs tracking-widest text-ink/50">KONTAK</p>
            <ul className="mt-3 space-y-2 text-sm text-ink/70">
              <li>halo@jaga.id</li>
              <li>Bandung, Indonesia</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-ink/10">
          <p className="mx-auto max-w-6xl px-4 py-4 font-mono text-xs text-ink/50">
            © 2026 JAGA — setiap kerja layak tercatat.
          </p>
        </div>
      </footer>
    </>
  );
}
