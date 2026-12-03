// Kamus singkat bahan parfum: satu kalimat tentang karakter tiap bahan.
// Dipakai formula lokal (tanpa AI) supaya alasan tiap bahan tidak sama semua.
// Tambahkan bahan baru di sini bila admin menambah bahan racik.

export const KAMUS_BAHAN: Record<string, string> = {
  // ---- Segar & citrus ----
  "bergamot": "Citrus Italia yang segar sedikit pahit, membuka racikan dengan kesan bersih dan cerah.",
  "lemon": "Asam segar yang langsung tercium, memberi kesan ringan dan energik di awal.",
  "jeruk mandarin": "Jeruk manis yang ceria dan juicy, membuat pembukaan terasa hangat dan ramah.",
  "jeruk nipis": "Segar tajam khas jeruk nipis, memberi sentuhan bersih yang membangunkan.",
  "jeruk": "Kulit jeruk segar yang ceria, membuka racikan dengan cerah.",
  "grapefruit": "Citrus segar dengan rasa getir halus, terasa modern dan menyegarkan.",
  "daun mint": "Sejuk dan dingin seperti napas segar, membuat racikan terasa lega.",
  "neroli": "Bunga jeruk yang bersih dan bercahaya, di antara segar dan floral.",
  "pink pepper": "Lada merah muda yang renyah sedikit pedas, memberi percikan di pembukaan.",
  "kapulaga": "Rempah hangat yang harum dan sedikit pedas, memberi kesan pertama yang hidup.",
  "saffron": "Rempah mewah bernuansa kulit dan madu, memberi kedalaman sejak awal.",
  "juniper": "Buah juniper yang segar dan resinous, mengingatkan pada udara pegunungan.",
  "pinus": "Daun pinus yang hijau dan bersih, membawa suasana hutan berkabut.",
  "daun hijau": "Aroma daun yang baru dipetik, memberi kesan alami dan segar.",
  "daun pandan": "Harum pandan yang lembut dan akrab, terasa seperti rumah dan dapur nenek.",
  "ozonic accord": "Aroma udara setelah hujan yang bersih dan dingin, ringan dan lapang.",
  "sea salt": "Asin laut yang bersih, membawa angin pantai ke kulit.",
  "pir": "Buah pir yang juicy dan lembut, menambah kesegaran manis yang halus.",
  "plum": "Buah plum matang yang gelap dan manis, memberi kesan mewah dan sensual.",
  "stroberi": "Stroberi manis yang ceria dan muda, membuat racikan terasa playful.",
  // ---- Bunga & inti ----
  "mawar": "Mawar klasik yang romantis, menjadi jantung racikan yang anggun.",
  "mawar damask": "Mawar Damask yang kaya dan sedikit madu, romantis dan elegan.",
  "mawar hitam": "Mawar gelap yang dalam dan misterius, memberi drama di bagian inti.",
  "melati": "Melati putih yang lembut dan manis, terasa bersih dan feminin.",
  "melati sambac": "Melati sambac yang harum pekat dan creamy, khas taman Indonesia.",
  "cempaka": "Bunga cempaka yang harum manis seperti buah, hangat dan nostalgik.",
  "lavender": "Lavender yang menenangkan, bersih, dan sedikit herbal.",
  "lily of the valley": "Bunga lili kecil yang segar dan bening, ringan seperti embun.",
  "lily": "Lili yang bersih dan lembut, memberi kesan segar di bagian inti.",
  "iris": "Iris yang lembut seperti bedak, memberi kesan halus dan mahal.",
  "geranium": "Daun geranium yang segar mirip mawar, menyeimbangkan sisi bunga dan hijau.",
  "chamomile": "Chamomile yang lembut seperti teh herbal, menenangkan dan hangat.",
  "bunga heliotrope": "Bunga heliotrope beraroma almond dan bedak, manis yang lembut.",
  "heliotrope": "Heliotrope beraroma almond dan bedak, manis yang lembut.",
  "teh hijau": "Teh hijau yang segar dan tenang, memberi kesan bersih dan seimbang.",
  "teh putih": "Teh putih yang sangat halus dan bersih, menenangkan tanpa berlebihan.",
  "daun teh": "Daun teh kering yang hangat dan sedikit smoky, tenang dan membumi.",
  "teh hitam": "Teh hitam yang pekat dan hangat, memberi kedalaman yang tenang.",
  "kopi": "Kopi yang baru diseduh, hangat dan sedikit pahit, menambah karakter.",
  "kopi arabika": "Kopi arabika yang wangi dan sedikit asam buah, hangat dan membangkitkan.",
  "kayu manis": "Kayu manis yang hangat dan manis pedas, membuat racikan terasa nyaman.",
  "kelapa muda": "Kelapa muda yang creamy dan segar, membawa suasana pantai tropis.",
  "praline": "Kacang karamel yang manis gurih, membuat racikan terasa seperti dessert.",
  "petrichor accord": "Aroma tanah basah setelah hujan, teduh dan menenangkan.",
  "labdanum": "Resin yang hangat dan sedikit beraroma kulit, memberi nuansa amber yang dalam.",
  "rosemary": "Rosemary yang herbal dan segar, memberi kesan bersih dan tegas.",
  "cemara": "Kayu cemara yang hijau dan resinous, sejuk seperti hutan pegunungan.",
  // ---- Dasar & jejak akhir ----
  "vanila": "Vanila yang lembut dan creamy, memberi kehangatan manis yang tahan lama.",
  "tonka bean": "Tonka beraroma vanila, almond, dan jerami, hangat dan memeluk.",
  "karamel": "Gula karamel yang hangat dan lengket manis, menambah kesan gourmand.",
  "oud": "Kayu oud yang gelap, smoky, dan mewah, membuat jejak akhir terasa dalam.",
  "kayu cendana": "Cendana yang creamy dan halus, kayu lembut yang menempel lama di kulit.",
  "cendana": "Cendana yang creamy dan halus, kayu lembut yang menempel lama di kulit.",
  "cedarwood": "Kayu cedar yang kering dan bersih, memberi struktur yang rapi.",
  "vetiver": "Akar vetiver yang earthy dan sedikit smoky, membuat racikan terasa membumi.",
  "patchouli": "Patchouli yang earthy, gelap, dan hangat, menambah karakter yang kuat.",
  "amber": "Amber yang hangat, manis resin, dan berkilau, memberi rasa mewah.",
  "ambergris accord": "Aroma laut yang hangat dan asin lembut, menempel halus di kulit.",
  "musk": "Musk yang lembut dan bersih seperti kulit, merekatkan semua aroma.",
  "musk putih": "Musk putih yang bersih seperti kain baru dicuci, lembut dan dekat kulit.",
  "musk lembut": "Musk yang sangat halus dan hangat, seperti kulit setelah mandi.",
  "moss": "Lumut yang hijau dan lembap, memberi kesan hutan yang teduh.",
  "driftwood": "Kayu terbawa ombak yang kering dan asin, tenang dan maskulin.",
  "kemenyan": "Kemenyan yang hangat, smoky, dan sakral, memberi kedalaman nostalgik.",
};

/** Deskripsi satu bahan: cocok persis, lalu cocok sebagian (mis. "Mawar Bulgaria" → "mawar"). */
export function deskripsiBahan(nama: string): string | null {
  const n = nama.trim().toLowerCase();
  if (KAMUS_BAHAN[n]) return KAMUS_BAHAN[n];
  const kunci = Object.keys(KAMUS_BAHAN).filter((k) => n.includes(k) || k.includes(n)).sort((a, b) => b.length - a.length)[0];
  return kunci ? KAMUS_BAHAN[kunci] : null;
}

const PERAN = { top: "kesan pertama", heart: "inti aroma", base: "jejak akhir" } as const;

/** Alasan bahan di formula lokal: deskripsi bahan, atau kalimat cadangan sesuai lapisannya. */
export function alasanBahan(nama: string, lapisan: "top" | "heart" | "base", suasana: string): string {
  return deskripsiBahan(nama) ?? `Dipilih sebagai ${PERAN[lapisan]} yang mendukung nuansa ${suasana}.`;
}
