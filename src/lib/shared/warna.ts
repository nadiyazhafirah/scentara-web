// Warna cairan untuk nama bahan bebas (dipakai untuk note hasil formula AI).
import type { Lapisan } from "./types";

const WARNA_KATA: [RegExp, string][] = [
  [/vanil|karamel|praline|madu/i, "#f0d48f"],
  [/oud|gaharu/i, "#4a2a22"],
  [/kopi|coffee|cokelat/i, "#6b4226"],
  [/mawar|rose/i, "#e0506f"],
  [/melati|jasmine|cempaka|sambac/i, "#f2e6b8"],
  [/lavender|iris|heliotrope|violet/i, "#a184d9"],
  [/lemon|yuzu/i, "#f4dc3c"],
  [/jeruk|mandarin|orange|neroli|grapefruit|nipis/i, "#f59a2f"],
  [/bergamot/i, "#c8d64a"],
  [/mint|daun|hijau|green|pandan|teh|tea|chamomile/i, "#8dbf5e"],
  [/laut|sea|salt|ozon|aqua|hujan|petrichor|ambergris/i, "#7fb7d9"],
  [/amber|labdanum|saffron/i, "#e08a12"],
  [/cendana|sandal/i, "#c9965f"],
  [/musk/i, "#e6d6e2"],
  [/patchouli|moss/i, "#5c6a35"],
  [/vetiver|cemara|pinus|juniper|cedar|kayu|wood/i, "#8a6a44"],
  [/kayu manis|cinnamon|kapulaga|pepper|lada/i, "#b5612a"],
  [/tonka|kemenyan/i, "#a06a3a"],
  [/stroberi|plum|pir|kelapa|buah|fruit|lily|geranium/i, "#e8708c"],
];
const WARNA_LAPISAN: Record<Lapisan, string> = { top: "#f3d27a", heart: "#e6a1b5", base: "#b07a4f" };

export function warnaAroma(nama: string, lapisan: Lapisan = "heart") {
  const hit = WARNA_KATA.find(([re]) => re.test(nama || ""));
  return hit ? hit[1] : WARNA_LAPISAN[lapisan] ?? "#e6a1b5";
}

/** Warna untuk satu kata bila dikenali (mis. "mawar"), atau null. Dipakai mewarnai botol di beranda dari cerita. */
export function warnaKata(kata: string) {
  return WARNA_KATA.find(([re]) => re.test(kata))?.[1] ?? null;
}
