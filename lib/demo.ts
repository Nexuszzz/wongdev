// Data demo — frontend berjalan penuh tanpa backend.
export type DemoJob = {
  id: string;
  title: string;
  category: string;
  employer: string;
  location: string;
  wage: number;
  postedAt: string;
};

export const DEMO_JOBS: DemoJob[] = [
  { id: "1", title: "Bersih-bersih rumah 2 lantai", category: "art", employer: "Ibu Sari", location: "Coblong, Bandung", wage: 120000, postedAt: "Hari ini" },
  { id: "2", title: "Servis motor matic + ganti oli", category: "montir", employer: "Bengkel Pak Dedi", location: "Antapani, Bandung", wage: 150000, postedAt: "Hari ini" },
  { id: "3", title: "Angkut barang pindahan kontrakan", category: "buruh_angkut", employer: "Bpk. Rahmat", location: "Buahbatu, Bandung", wage: 130000, postedAt: "Kemarin" },
  { id: "4", title: "Rapikan taman + pangkas pohon", category: "tukang_kebun", employer: "Vila Dago Asri", location: "Dago, Bandung", wage: 110000, postedAt: "Kemarin" },
  { id: "5", title: "Antar paket area kota, 30 titik", category: "kurir", employer: "Toko Berkah Jaya", location: "Cicendo, Bandung", wage: 125000, postedAt: "2 hari lalu" },
  { id: "6", title: "Permak 12 seragam sekolah", category: "penjahit", employer: "Ibu Ratna", location: "Lengkong, Bandung", wage: 115000, postedAt: "3 hari lalu" },
];

export const DEMO_ENTRIES = [
  { code: "JAG-2026-K7M2QD", title: "Perbaikan atap — 2 hari", party: "Ibu Sari, Kec. Coblong", date: "12 Jul 2026", wage: "Rp\u00a0300.000" },
  { code: "JAG-2026-P3XW8A", title: "Servis 4 motor operasional", party: "CV Maju Motor", date: "08 Jul 2026", wage: "Rp\u00a0480.000" },
  { code: "JAG-2026-M9QT4B", title: "Angkut pindahan gudang", party: "Toko Berkah Jaya", date: "03 Jul 2026", wage: "Rp\u00a0260.000" },
];

export const DEMO_PEKERJA = [
  {
    id: "w1", nama: "Andi Pratama", inisial: "AP", kategori: ["tukang_kebun", "buruh_angkut"],
    rating: "4,9", entri: 34, lokasi: "Coblong", jarak: 1.2, verified: true, tarif: 110000,
    jejak: [
      { code: "JAG-2026-K7M2QD", title: "Perbaikan atap — 2 hari", date: "12 Jul 2026", wage: "Rp 300.000" },
      { code: "JAG-2026-H2WQ9T", title: "Rapikan taman vila", date: "28 Jun 2026", wage: "Rp 110.000" },
    ],
  },
  {
    id: "w2", nama: "Ujang Supriadi", inisial: "US", kategori: ["buruh_angkut"],
    rating: "4,8", entri: 51, lokasi: "Buahbatu", jarak: 3.5, verified: true, tarif: 120000,
    jejak: [
      { code: "JAG-2026-M9QT4B", title: "Angkut pindahan gudang", date: "03 Jul 2026", wage: "Rp 260.000" },
      { code: "JAG-2026-F6RD1K", title: "Bongkar muat toko bangunan", date: "22 Jun 2026", wage: "Rp 130.000" },
    ],
  },
  {
    id: "w3", nama: "Yanti Rahayu", inisial: "YR", kategori: ["art"],
    rating: "5,0", entri: 34, lokasi: "Lengkong", jarak: 4.8, verified: true, tarif: 100000,
    jejak: [
      { code: "JAG-2026-C4NB7X", title: "Bersih-bersih rumah mingguan", date: "10 Jul 2026", wage: "Rp 100.000" },
      { code: "JAG-2026-Z8KP3M", title: "Bantu acara keluarga 2 hari", date: "29 Jun 2026", wage: "Rp 240.000" },
    ],
  },
  {
    id: "w4", nama: "Dedi Kurnia", inisial: "DK", kategori: ["montir", "kurir"],
    rating: "4,7", entri: 19, lokasi: "Antapani", jarak: 6.1, verified: false, tarif: 135000,
    jejak: [
      { code: "JAG-2026-Q1VL5S", title: "Servis 3 motor operasional", date: "08 Jul 2026", wage: "Rp 405.000" },
    ],
  },
  {
    id: "w5", nama: "Ratna Dewi", inisial: "RD", kategori: ["penjahit"],
    rating: "4,9", entri: 27, lokasi: "Cicendo", jarak: 7.4, verified: true, tarif: 115000,
    jejak: [
      { code: "JAG-2026-T7GX2W", title: "Permak 12 seragam sekolah", date: "06 Jul 2026", wage: "Rp 115.000" },
    ],
  },
];

export const DEMO_LAMARAN = [
  { id: "a1", jobId: "2", title: "Servis motor matic + ganti oli", employer: "Bengkel Pak Dedi", status: "Menunggu jawaban" },
  { id: "a2", jobId: "5", title: "Antar paket area kota, 30 titik", employer: "Toko Berkah Jaya", status: "Dihubungi" },
];

export const DEMO_CHATS = [
  {
    id: "c1",
    nama: "Ibu Sari",
    terkait: "Bersih-bersih rumah 2 lantai",
    pesan: [
      { dari: "mereka", isi: "Halo, bisa mulai hari Sabtu pagi?" },
      { dari: "saya", isi: "Bisa, Bu. Saya datang jam 8 ya." },
      { dari: "mereka", isi: "Siap. Alamat sudah saya kirim di detail lowongan." },
    ],
  },
  {
    id: "c2",
    nama: "Bengkel Pak Dedi",
    terkait: "Servis motor matic + ganti oli",
    pesan: [
      { dari: "mereka", isi: "Pengalaman servis matic berapa lama, Kang?" },
      { dari: "saya", isi: "6 tahun, Pak. Riwayat saya bisa dilihat di buku kerja." },
    ],
  },
];

export const TESTIMONI = [
  { quote: "Dulu susah buktikan saya sudah 8 tahun jadi ART. Sekarang tinggal tunjukkan buku kerja — langsung dipercaya.", name: "Yanti", role: "Asisten Rumah Tangga, 34 entri tercatat" },
  { quote: "Cari montir panggilan itu untung-untungan. Di JAGA saya lihat riwayat dan penilaiannya dulu, baru sepakat.", name: "Pak Hendra", role: "Pemilik bengkel, pemberi kerja" },
  { quote: "Kode kesepakatan bikin tenang. Upah, tanggal, semuanya tercatat — tidak ada lagi ‘katanya’.", name: "Ujang", role: "Buruh angkut, 51 entri tercatat" },
];
