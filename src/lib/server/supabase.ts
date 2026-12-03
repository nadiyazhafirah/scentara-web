// Klien Supabase khusus server.
// Memakai service role key, jadi melewati RLS. Semua tabel memakai RLS TANPA policy,
// sehingga data (password, alamat, bukti transfer) tidak bisa dibaca dengan anon key dari browser.
// Browser selalu mengakses data lewat API route Next.js di src/app/api.
import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

let klien: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  klien ??= createClient(env.supabaseUrl, env.supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return klien;
}

/** Bucket Supabase Storage (dibuat oleh supabase/schema.sql). */
export const BUCKET = {
  foto: "foto-produk", // publik: foto katalog
  bukti: "bukti-bayar", // privat: bukti transfer, hanya admin
} as const;
