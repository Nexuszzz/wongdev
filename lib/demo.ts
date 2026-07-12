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
