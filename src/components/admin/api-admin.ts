"use client";
// Pemanggil API admin: bila sesi habis (401), halaman admin kembali ke form login.
import { api, GalatApi } from "@/lib/client/api";

export const EVENT_SESI_HABIS = "aromakita-admin-401";

export async function apiAdmin<T = unknown>(...args: Parameters<typeof api>): Promise<T> {
  try {
    return await api<T>(...args);
  } catch (e) {
    if (e instanceof GalatApi && e.status === 401 && !args[0].endsWith("/login")) window.dispatchEvent(new Event(EVENT_SESI_HABIS));
    throw e;
  }
}
