// Kalkulator Upah Wajar — harus selaras dengan lib/wage.ts di frontend.
export const KATEGORI = {
  art: { label: "Asisten Rumah Tangga", hariMin: 100000 },
  montir: { label: "Montir", hariMin: 130000 },
  buruh_angkut: { label: "Buruh Angkut", hariMin: 120000 },
  tukang_kebun: { label: "Tukang Kebun", hariMin: 100000 },
  kurir: { label: "Kurir", hariMin: 110000 },
  penjahit: { label: "Penjahit", hariMin: 115000 },
  lainnya: { label: "Lainnya", hariMin: 100000 },
};

export function cekUpah(category, offered) {
  const standar = KATEGORI[category]?.hariMin ?? KATEGORI.lainnya.hariMin;
  return { standar, wajar: offered >= standar };
}
