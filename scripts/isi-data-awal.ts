// Isi data awal ke Supabase: katalog (data/products.json), bahan racik, dan jenis parfum.
// Jalankan SETELAH supabase/schema.sql:  npm run db:isi
// Tabel yang sudah berisi tidak diubah, jadi aman dijalankan ulang.
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { BAHAN_BAWAAN, JENIS_BAWAAN } from "../src/lib/shared/opsi";
import type { Produk } from "../src/lib/shared/types";

for (const f of [".env.local", ".env"]) if (fs.existsSync(f)) process.loadEnvFile(f);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const kunci = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !kunci) {
  console.error("Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di file .env.local dulu.");
  process.exit(1);
}
const db = createClient(url, kunci, { auth: { persistSession: false } });

async function isiBila(tabel: string, baris: Record<string, unknown>[]) {
  const { count, error, status } = await db.from(tabel).select("id", { count: "exact" }).limit(1);
  if (error) {
    const sebab =
      status === 401 || status === 403
        ? "kunci SUPABASE_SERVICE_ROLE_KEY ditolak. Pastikan yang disalin kunci service_role/secret, bukan anon/publishable."
        : status === 404 || error.code === "PGRST205" || error.code === "42P01"
          ? "tabel belum ada. Jalankan isi supabase/schema.sql di SQL Editor project yang sama dengan URL di .env.local."
          : "periksa NEXT_PUBLIC_SUPABASE_URL dan koneksi internet.";
    throw new Error(`${tabel}: ${error.message || "(tanpa pesan)"} [status ${status}${error.code ? `, kode ${error.code}` : ""}]\n  Kemungkinan: ${sebab}`);
  }
  if (count) return console.log(`- ${tabel}: sudah berisi ${count} baris, dilewati`);
  const { error: e2 } = await db.from(tabel).insert(baris.map((b, i) => ({ ...b, urutan: i })));
  if (e2) throw new Error(`${tabel}: ${e2.message}`);
  console.log(`- ${tabel}: ${baris.length} baris ditambahkan`);
}

const produk: Produk[] = JSON.parse(fs.readFileSync(path.join("data", "products.json"), "utf8"));
async function utama() {
  await isiBila("concentrations", JENIS_BAWAAN as unknown as Record<string, unknown>[]);
  await isiBila("ingredients", BAHAN_BAWAAN as unknown as Record<string, unknown>[]);
  await isiBila("products", produk.map((p) => ({ ...p, foto: p.foto ?? [] })) as unknown as Record<string, unknown>[]);
  console.log("Selesai. Jalankan: npm run dev");
}
utama().catch((e) => {
  console.error("Gagal:", e.message);
  process.exit(1);
});
