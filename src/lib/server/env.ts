// Pengaturan dari file .env (hanya dibaca di server).
import "server-only";
import { nomorWa } from "@/lib/shared/pesan-wa";

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  anthropicKey: process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || "",
  claudeModel: process.env.CLAUDE_MODEL || "claude-opus-5-5",
  geminiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  /** "claude" atau "gemini"; kosong = otomatis (Claude bila ada key-nya, lalu Gemini). */
  aiProvider: (process.env.AI_PROVIDER || "").toLowerCase(),
  sessionSecret: process.env.SESSION_SECRET ?? "",
  adminUsername: process.env.ADMIN_USERNAME || "admin",
  adminPassword: process.env.ADMIN_PASSWORD || "aromakita123",
  /** Email admin (boleh lebih dari satu, pisahkan koma): bisa dipakai untuk masuk admin dengan password atau Google. */
  adminEmail: (process.env.ADMIN_EMAIL || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean),
  /** Nomor WhatsApp admin toko; pembeli diarahkan ke sini setelah membuat pesanan. */
  waAdmin: nomorWa(process.env.ADMIN_WHATSAPP || "083185503914"),
  asalKirim: process.env.ASAL_KIRIM || "Padang, Sumatera Barat",
  /** OAuth Client ID (Web) dari Google Cloud Console untuk "Masuk dengan Google"; kosong = tombol Google disembunyikan. */
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
};

/** true bila Supabase sudah diisi di .env; selain itu data disimpan di file JSON (folder data/). */
export const pakaiSupabase = Boolean(env.supabaseUrl && env.supabaseServiceKey);
/** Penyedia AI yang dipakai untuk racikan & kuis; null = mode lokal tanpa AI. */
export const penyediaAI: "claude" | "gemini" | null =
  env.aiProvider === "gemini" && env.geminiKey ? "gemini"
  : env.aiProvider === "claude" && env.anthropicKey ? "claude"
  : env.anthropicKey ? "claude"
  : env.geminiKey ? "gemini"
  : null;
export const pakaiAI = penyediaAI !== null;
