"use client";
// Pemanggil API dari browser: kirim JSON, lempar Error berisi pesan dari server bila gagal.

export class GalatApi extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

type Metode = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export async function api<T = unknown>(url: string, metode: Metode = "GET", body?: unknown): Promise<T> {
  const r = await fetch(url, {
    method: metode,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "same-origin",
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new GalatApi(r.status, (data as { error?: string }).error || "Terjadi kesalahan. Coba lagi.");
  return data as T;
}

export const pesanGalat = (e: unknown, cadangan = "Terjadi kesalahan. Coba lagi.") => (e instanceof Error && e.message) || cadangan;
