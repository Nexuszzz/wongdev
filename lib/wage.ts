// Kalkulator Upah Wajar — standar minimum harian per kategori (rujukan demo,
// diselaraskan dengan kisaran UMK harian; di produksi diambil dari data daerah).
export const KATEGORI: Record<string, { label: string; hariMin: number }> = {
  art: { label: "Asisten Rumah Tangga", hariMin: 100000 },
  montir: { label: "Montir", hariMin: 130000 },
  buruh_angkut: { label: "Buruh Angkut", hariMin: 120000 },
  tukang_kebun: { label: "Tukang Kebun", hariMin: 100000 },
  kurir: { label: "Kurir", hariMin: 110000 },
  penjahit: { label: "Penjahit", hariMin: 115000 },
  lainnya: { label: "Lainnya", hariMin: 100000 },
};

export function cekUpah(category: string, offered: number) {
  const standar = KATEGORI[category]?.hariMin ?? KATEGORI.lainnya.hariMin;
  return { standar, wajar: offered >= standar };
}
