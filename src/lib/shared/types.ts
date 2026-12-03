// Tipe data yang dipakai bersama oleh server (API) dan browser (halaman).

export type Lapisan = "top" | "heart" | "base";
export type Gender = "unisex" | "wanita" | "pria";

/** Bahan aroma yang bisa dipilih di halaman Racik (diatur admin). */
export interface Bahan {
  id: string;
  nama: string;
  lapisan: Lapisan;
  warna: string;
}

/** Jenis parfum / kadar konsentrasi (diatur admin). */
export interface Jenis {
  id: string;
  nama: string;
  kadar: string;
  persen: number;
  ketahanan: string;
  /** Pengali harga lama (tidak dipakai lagi; harga mengikuti persen bibit). */
  faktor: number;
}

export interface BentukBotol {
  id: string;
  nama: string;
  tambahan: number;
}

export interface UkuranBotol {
  ml: number;
  nama: string;
  dasar: number;
}

export interface LevelKadar {
  nama: string;
  sampai: number;
}

export interface Varian {
  ukuran: number;
  harga: number;
}

export interface Notes {
  top: string[];
  heart: string[];
  base: string[];
}

export interface Produk {
  id: string;
  nama: string;
  keluarga: string;
  gender: Gender;
  deskripsi: string;
  notes: Notes;
  konsentrasi: string;
  botol: { bentuk: string; warna: string };
  varian: Varian[];
  terlaris: boolean;
  baru: boolean;
  /** Nama file foto katalog; foto pertama = foto utama. */
  foto: string[];
}

/** Produk yang dikirim ke browser: ditambah rating dari ulasan asli. */
export interface ProdukPublik extends Produk {
  rating: number;
  ulasan: number;
}

/** Satu lapisan cairan berwarna di dalam botol 3D. */
export interface LapisanCairan {
  key: string;
  nama?: string;
  color: string;
  porsi: number;
}

/** Tampilan botol (dipakai gambar 2D, 3D, keranjang, dan pesanan). */
export interface StateBotol {
  bentuk?: string;
  ukuran?: number;
  warna?: string;
  tutup?: string;
  nama?: string;
  namaParfum?: string;
  konsentrasi?: string;
  lapisan?: LapisanCairan[];
  isi?: number;
}

export interface NoteFormula {
  bahan: string;
  persen: number;
  alasan: string;
}

export interface Formula {
  nama_saran: string;
  keluarga_aroma: string;
  deskripsi: string;
  mood: string[];
  top_notes: NoteFormula[];
  heart_notes: NoteFormula[];
  base_notes: NoteFormula[];
  ketahanan: string;
  proyeksi: string;
  cocok_untuk: string[];
  catatan_peracik: string;
  konsentrasi: Jenis;
  /** Penyesuaian pelanggan setelah formula disusun, mis. ["Lebih manis"]. */
  penyesuaian?: string[];
}

export type SumberAI = "claude" | "gemini" | "lokal";

/** Bahan pilihan pelanggan beserta kadarnya. */
export interface BahanDipilih {
  id: string;
  persen: number;
}

export interface ItemKeranjang {
  key?: string;
  tipe: "katalog" | "custom";
  productId?: string;
  nama: string;
  ukuran: number;
  harga: number;
  qty: number;
  botol: StateBotol;
  konsentrasi?: string;
  formula?: Formula;
  cerita?: string;
  bahan?: (BahanDipilih & { nama: string; kadar: string })[];
  /** "sampel" = paket coba 3 botol kecil sebelum memesan botol penuh. */
  paket?: "sampel";
  varian?: { label: string; formula: Formula }[];
}

export interface ItemPesanan extends ItemKeranjang {
  subtotal: number;
  rincian?: RincianHarga[];
}

export interface RincianHarga {
  label: string;
  harga: number;
}

export interface HasilHarga {
  rincian: RincianHarga[];
  total: number;
}

export interface Pelanggan {
  nama: string;
  telepon: string;
  alamat: string;
  catatan?: string;
}

export interface Ekspedisi {
  id: string;
  nama: string;
}

export interface Pengiriman {
  wilayah: string;
  kurir: string;
  estimasi: string;
  berat: number;
  kgTagih: number;
  ongkir: number;
}

export type StatusBayar = "Menunggu DP" | "Verifikasi DP" | "DP diterima" | "Verifikasi pelunasan" | "Lunas";

export interface Pembayaran {
  metode: string;
  nama: string;
  biaya: number;
  dp: number;
  sisa: number;
  status: StatusBayar;
  buktiDp?: string;
  dpDiunggah?: string;
  dpDiterima?: string;
  buktiPelunasan?: string;
  pelunasanDiunggah?: string;
  lunasPada?: string;
  alasanTolak?: string;
  /** Potongan dari paket sampel yang sudah dibeli (kode = nomor pesanan sampel). */
  potongan?: { kode: string; nilai: number };
}

export const STATUS_PESANAN = ["Menunggu konfirmasi", "Dikonfirmasi", "Sedang diracik", "Dikirim", "Selesai", "Dibatalkan"] as const;
export type StatusPesanan = (typeof STATUS_PESANAN)[number];

export interface Riwayat {
  status: StatusPesanan;
  waktu: string;
  /** Keterangan singkat, mis. "Otomatis: lewat batas bayar 24 jam". */
  ket?: string;
}

export interface Pesanan {
  id: string;
  userId?: string | null;
  dibuat: string;
  status: StatusPesanan;
  pelanggan: Pelanggan;
  items: ItemPesanan[];
  subtotal: number;
  pengiriman: Pengiriman | null;
  total: number;
  pembayaran: Pembayaran | null;
  riwayat: Riwayat[];
  catatanAdmin?: string | null;
  /** Hanya di respons admin: tautan invoice bertanda tangan. */
  invoice?: string;
}

export interface Ulasan {
  id: string;
  productId: string;
  orderId: string;
  nama: string;
  rating: number;
  teks: string;
  ukuran: number | null;
  dibuat: string;
  tampil: boolean;
}

export interface RacikanTersimpan {
  id: string;
  disimpan: string;
  item: ItemKeranjang;
}

export interface Pengguna {
  id: string;
  nama: string;
  /** Nomor WhatsApp 08xxxxxxxxxx; kosong ("") untuk akun Google yang belum melengkapinya. */
  telepon: string;
  /** Huruf kecil, 3-20 karakter (a-z, 0-9, titik, garis bawah); "" bila belum diisi. */
  username: string;
  /** Huruf kecil; "" bila belum diisi. */
  email: string;
  /** "sub" akun Google yang terhubung; "" bila tidak memakai Google. */
  googleId: string;
  /** Hash scrypt "salt:hash", bukan password asli. "" untuk akun Google tanpa password. */
  password: string;
  alamat: string;
  favorit: string[];
  racikan: RacikanTersimpan[];
  versiSesi: number;
  dibuat: string;
}

export type ProfilPublik = Omit<Pengguna, "password" | "versiSesi" | "googleId"> & { pakaiGoogle: boolean; punyaPassword: boolean };

export interface Wilayah {
  id: string;
  nama: string;
  cod: boolean;
}

export interface MetodeBayar {
  id: string;
  nama: string;
  ket: string;
  biaya?: number;
}

export interface Rekening {
  bank: string;
  nomor: string;
  atasNama: string;
}

/** Tarif satu layanan kirim; tarif & estimasi berurutan sama dengan daftar wilayah. */
export interface LayananKirim {
  id: string;
  nama: string;
  /** Rupiah per kg untuk tiap wilayah. */
  tarif: number[];
  /** Estimasi hari untuk tiap wilayah, mis. "2-3". */
  estimasi: string[];
}

export interface TarifKirim {
  wilayah: Wilayah[];
  kurir: LayananKirim[];
}

/** Pengaturan toko yang bisa diubah admin (tabel settings). */
export interface PengaturanToko {
  tarif: TarifKirim;
  rekening: Rekening[];
  hargaRacik: HargaRacik;
}

/** Komponen harga racikan custom (diatur admin). Harga sama untuk semua bahan. */
export interface HargaRacik {
  /** Harga jual bibit parfum per ml. */
  bibitPerMl: number;
  /** Harga alkohol/pelarut per ml. */
  alkoholPerMl: number;
  /** Jasa meracik per botol. */
  jasaRacik: number;
  /** Harga terendah satu botol racikan; bila hitungan lebih murah, jasa racik dinaikkan sampai batas ini. */
  hargaMinimal: number;
  /** Biaya label nama custom. */
  labelNama: number;
}

/** Baris tabel settings: satu baris "toko" berisi PengaturanToko. */
export interface BarisPengaturan {
  id: string;
  isi: PengaturanToko;
}

/** Isi GET /api/options. */
export interface Opsi {
  concentrations: Jenis[];
  shapes: BentukBotol[];
  sizes: UkuranBotol[];
  bahan: Bahan[];
  levels: LevelKadar[];
  batasTotal: number;
  wilayah: Wilayah[];
  tarif: TarifKirim;
  ekspedisi: Ekspedisi[];
  metodeBayar: MetodeBayar[];
  rekening: Rekening[];
  hargaRacik: HargaRacik;
  asalKirim: string;
  waAdmin: string;
  persenDp: number;
  aiMode: SumberAI;
}

export interface PilihanOngkir {
  id: string;
  nama: string;
  ongkir: number;
  estimasi: string;
}

export interface HasilOngkir {
  berat: number;
  kgTagih: number;
  pilihan: PilihanOngkir[];
}

/** Ulasan ringkas untuk testimoni beranda. */
export interface UlasanSingkat {
  nama: string;
  rating: number;
  teks: string;
  produk: string;
}

/** Isi GET /api/products/:id/ulasan. */
export interface RingkasanUlasan {
  rata: number;
  jumlah: number;
  sebaran: { bintang: number; jumlah: number }[];
  ulasan: { nama: string; rating: number; teks: string; dibuat: string; ukuran: number | null }[];
}

/** Isi POST /api/orders/lacak (data pesanan yang aman dilihat pembeli). */
export interface HasilLacak {
  id: string;
  dibuat: string;
  status: StatusPesanan;
  total: number;
  subtotal: number;
  pengiriman: Pengiriman | null;
  pembayaran:
    | (Pick<Pembayaran, "metode" | "nama" | "biaya" | "dp" | "sisa" | "status" | "alasanTolak" | "potongan"> & { tahap: "dp" | "pelunasan" | null })
    | null;
  nama: string;
  riwayat: Riwayat[];
  items: (Pick<ItemPesanan, "tipe" | "paket" | "nama" | "ukuran" | "qty" | "subtotal" | "botol" | "productId"> & { sudahDiulas: boolean })[];
  bisaDiulas: boolean;
  /** Tautan invoice bertanda tangan, mis. "/invoice/ORD-XXX?t=...". */
  invoice: string;
}

/** Ringkasan pesanan di halaman akun. */
export interface PesananAkun {
  id: string;
  dibuat: string;
  status: StatusPesanan;
  total: number;
  pembayaran?: StatusBayar;
  jumlah: number;
  items: Pick<ItemPesanan, "nama" | "botol" | "tipe">[];
}

/** Isi GET /api/akun. */
export interface AkunLengkap extends ProfilPublik {
  pesanan: PesananAkun[];
}
