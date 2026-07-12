import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import { Card } from "@/components/ui";

export default function LandingPage() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />

        <section className="mx-auto max-w-5xl px-4 pb-20">
          <h2 className="font-display text-3xl font-semibold">Cara kerjanya</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Card>
              <p className="font-mono text-sm text-stamp-blue">01</p>
              <h3 className="mt-1 font-display text-xl font-semibold">Sepakati kerja</h3>
              <p className="mt-2 text-sm text-ink/70">
                Pemberi kerja memasang lowongan dengan upah yang lolos Kalkulator Upah Wajar.
                Pekerja melamar, kedua pihak menyepakati upah dan durasi.
              </p>
            </Card>
            <Card>
              <p className="font-mono text-sm text-stamp-blue">02</p>
              <h3 className="mt-1 font-display text-xl font-semibold">Kesepakatan tercatat</h3>
              <p className="mt-2 text-sm text-ink/70">
                Setiap kesepakatan mendapat kode unik (JAG-2026-XXXXXX) yang tersimpan permanen —
                bukti kerja yang tidak bisa hilang.
              </p>
            </Card>
            <Card>
              <p className="font-mono text-sm text-stamp-blue">03</p>
              <h3 className="mt-1 font-display text-xl font-semibold">Distempel selesai</h3>
              <p className="mt-2 text-sm text-ink/70">
                Pekerjaan selesai distempel sah di buku kerja, lengkap dengan penilaian dua arah.
                Jejak kerja Anda tumbuh setiap hari.
              </p>
            </Card>
          </div>
        </section>
      </main>
      <footer className="border-t border-ink/10">
        <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-ink/60">
          JAGA — catatan kerja yang sah untuk pekerja informal Indonesia.
        </div>
      </footer>
    </>
  );
}
