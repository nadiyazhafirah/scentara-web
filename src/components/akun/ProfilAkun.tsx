"use client";
// Ubah nama, username, email, nomor WhatsApp, alamat utama, serta ganti / buat password.
import { useState } from "react";
import { api, pesanGalat } from "@/lib/client/api";
import { toast } from "@/lib/client/toast";
import type { ProfilPublik } from "@/lib/shared/types";

export function ProfilAkun({ akun, onUbah }: { akun: ProfilPublik; onUbah: (u: ProfilPublik) => void }) {
  const [nama, setNama] = useState(akun.nama);
  const [alamat, setAlamat] = useState(akun.alamat ?? "");
  const [username, setUsername] = useState(akun.username ?? "");
  const [email, setEmail] = useState(akun.email ?? "");
  const [telepon, setTelepon] = useState(akun.telepon ?? "");
  const [lama, setLama] = useState("");
  const [baru, setBaru] = useState("");
  const [sibuk, setSibuk] = useState(false);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setSibuk(true);
    try {
      onUbah(await api<ProfilPublik>("/api/akun", "PATCH", { nama, alamat, username, telepon, ...(akun.pakaiGoogle ? {} : { email }) }));
      toast("Data diri disimpan");
    } catch (err) {
      toast(pesanGalat(err));
    } finally {
      setSibuk(false);
    }
  }
  async function gantiPassword() {
    if (baru.length < 8) return toast("Password baru minimal 8 karakter");
    setSibuk(true);
    try {
      const u = await api<ProfilPublik>("/api/akun", "PATCH", { passwordLama: lama, passwordBaru: baru });
      setLama("");
      setBaru("");
      onUbah(u);
      toast(akun.punyaPassword ? "Password diganti. Perangkat lain otomatis keluar." : "Kata sandi dibuat. Sekarang kamu juga bisa masuk tanpa Google.");
    } catch (err) {
      toast(pesanGalat(err));
    } finally {
      setSibuk(false);
    }
  }

  return (
    <form className="panel grid max-w-[520px] gap-3.5" onSubmit={simpan}>
      <div><label htmlFor="pNama">Nama</label><input id="pNama" className="w-full" required maxLength={60} value={nama} onChange={(e) => setNama(e.target.value)} /></div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="pUser">Username</label>
          <input id="pUser" className="w-full" autoCapitalize="none" spellCheck={false} maxLength={20} pattern="[A-Za-z0-9._]{3,20}"
            title="3-20 karakter: huruf, angka, titik, atau garis bawah" placeholder="Masukkan username" value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div>
          <label htmlFor="pTel">Nomor WhatsApp</label>
          <input id="pTel" className="w-full" inputMode="tel" required placeholder="08xxxxxxxxxx" value={telepon} onChange={(e) => setTelepon(e.target.value)} />
        </div>
      </div>
      <div>
        <label htmlFor="pEmail">Email {akun.pakaiGoogle && <span className="hint">(terhubung dengan Google)</span>}</label>
        <input id="pEmail" className="w-full" type="email" maxLength={120} disabled={akun.pakaiGoogle} placeholder="nama@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label htmlFor="pAlamat">Alamat pengiriman utama</label>
        <textarea id="pAlamat" className="min-h-20 w-full" maxLength={300} placeholder="Dipakai otomatis saat checkout" value={alamat} onChange={(e) => setAlamat(e.target.value)} />
      </div>
      <div><button className="btn btn-kecil" disabled={sibuk}>Simpan data diri</button></div>

      <h3 className="mb-0">{akun.punyaPassword ? "Ganti password" : "Buat kata sandi"}</h3>
      {!akun.punyaPassword && <p className="hint m-0">Akunmu dibuat dengan Google. Buat kata sandi kalau ingin juga bisa masuk dengan username, email, atau nomor WhatsApp.</p>}
      {akun.punyaPassword && <div><label htmlFor="pLama">Password lama</label><input id="pLama" className="w-full" type="password" autoComplete="current-password" value={lama} onChange={(e) => setLama(e.target.value)} /></div>}
      <div><label htmlFor="pBaru">Password baru</label><input id="pBaru" className="w-full" type="password" autoComplete="new-password" minLength={8} value={baru} onChange={(e) => setBaru(e.target.value)} /></div>
      <div><button type="button" className="btn btn-ghost btn-kecil" disabled={sibuk || (akun.punyaPassword && !lama) || !baru} onClick={gantiPassword}>{akun.punyaPassword ? "Ganti password" : "Buat kata sandi"}</button></div>
    </form>
  );
}
