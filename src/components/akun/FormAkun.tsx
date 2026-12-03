"use client";
// Isi form akun pelanggan yang dipakai halaman Akun dan jendela "Masuk untuk memesan":
// masuk (username / email / nomor WA + kata sandi), daftar, Masuk dengan Google,
// lalu langkah "lengkapi nomor WhatsApp" untuk akun Google baru.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, pesanGalat } from "@/lib/client/api";
import { setAkun } from "@/lib/client/akun";
import { ambilFavorit } from "@/lib/client/favorit";
import { pasangTombolGoogle } from "@/lib/client/google";
import { toast } from "@/lib/client/toast";
import type { ProfilPublik } from "@/lib/shared/types";
import { InputIkon } from "@/components/umum/InputIkon";

export type ModeAkun = "masuk" | "daftar";

interface Props {
  mode: ModeAkun;
  onMode: (m: ModeAkun) => void;
  onBerhasil: (u: ProfilPublik) => void;
  /** Awalan id isian supaya tidak bentrok bila dua form ada di satu halaman. */
  idAwal?: string;
  /** Tombol pindah masuk/daftar di bawah form (jendela modal); halaman Akun memakai tab. */
  tombolGanti?: boolean;
}

export function FormAkun({
  mode,
  onMode,
  onBerhasil,
  idAwal = "a",
  tombolGanti = false,
}: Props) {
  const [isi, setIsi] = useState({
    identitas: "",
    nama: "",
    username: "",
    email: "",
    telepon: "",
    password: "",
  });
  const [galat, setGalat] = useState("");
  const [kirim, setKirim] = useState(false);
  const [adaGoogle, setAdaGoogle] = useState(false);
  const [lengkapi, setLengkapi] = useState<ProfilPublik | null>(null); // akun Google tanpa nomor WA
  const [teleponBaru, setTeleponBaru] = useState("");
  const tempatGoogle = useRef<HTMLDivElement>(null);
  const daftar = mode === "daftar";
  const id = (n: string) => `${idAwal}${n}`;
  const ubah = (k: keyof typeof isi) => ({
    value: isi[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setIsi({ ...isi, [k]: e.target.value }),
  });

  const selesai = (u: ProfilPublik, pesan: string) => {
    setAkun(u);
    toast(pesan);
    onBerhasil(u);
  };

  // Tombol Google (hanya bila GOOGLE_CLIENT_ID diisi di server)
  useEffect(() => {
    const el = tempatGoogle.current;
    if (!el || lengkapi) return;
    let aktif = true;
    el.innerHTML = "";
    pasangTombolGoogle(
      el,
      async (credential) => {
        setGalat("");
        setKirim(true);
        try {
          const u = await api<ProfilPublik & { baru?: boolean }>(
            "/api/akun/google",
            "POST",
            { credential, favorit: ambilFavorit() },
          );
          if (!u.telepon) {
            setAkun(u);
            setLengkapi(u);
          } else selesai(u, u.baru ? "Akun berhasil dibuat" : "Berhasil masuk");
        } catch (err) {
          setGalat(pesanGalat(err));
        } finally {
          setKirim(false);
        }
      },
      daftar ? "signup_with" : "continue_with",
    ).then((ok) => aktif && setAdaGoogle(ok));
    return () => {
      aktif = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [daftar, lengkapi]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setKirim(true);
    setGalat("");
    try {
      const body = daftar
        ? {
            nama: isi.nama,
            username: isi.username,
            email: isi.email,
            telepon: isi.telepon,
            password: isi.password,
            favorit: ambilFavorit(),
          }
        : { identitas: isi.identitas, password: isi.password };
      const u = await api<ProfilPublik>(
        daftar ? "/api/akun/daftar" : "/api/akun/masuk",
        "POST",
        body,
      );
      setIsi((x) => ({ ...x, password: "" }));
      selesai(u, daftar ? "Akun berhasil dibuat" : "Berhasil masuk");
    } catch (err) {
      setGalat(pesanGalat(err));
    } finally {
      setKirim(false);
    }
  }

  async function simpanTelepon(e: React.FormEvent) {
    e.preventDefault();
    setKirim(true);
    setGalat("");
    try {
      selesai(
        await api<ProfilPublik>("/api/akun", "PATCH", { telepon: teleponBaru }),
        "Akun siap dipakai",
      );
    } catch (err) {
      setGalat(pesanGalat(err));
    } finally {
      setKirim(false);
    }
  }

  if (lengkapi)
    return (
      <form className="grid gap-3.5" onSubmit={simpanTelepon}>
        <div className="rounded-2xl bg-panel px-4 py-3 text-sm">
          Halo <b>{lengkapi.nama}</b>, kamu masuk dengan Google (
          {lengkapi.email}). Satu langkah lagi: isi nomor WhatsApp untuk
          konfirmasi pesanan.
        </div>
        <div>
          <label htmlFor={id("TelBaru")}>Nomor WhatsApp</label>
          <InputIkon
            ikon="telepon"
            id={id("TelBaru")}
            required
            inputMode="tel"
            autoComplete="tel"
            placeholder="08xxxxxxxxxx"
            value={teleponBaru}
            onChange={(e) => setTeleponBaru(e.target.value)}
          />
        </div>
        {galat && (
          <p className="form-err m-0" role="alert">
            {galat}
          </p>
        )}
        <button className="btn w-full" disabled={kirim}>
          {kirim ? "Menyimpan…" : "Simpan & lanjutkan"}
        </button>
        <button
          type="button"
          className="mx-auto text-sm text-redup hover:text-tinta"
          onClick={() => selesai(lengkapi, "Berhasil masuk")}
        >
          Isi nanti saat checkout
        </button>
      </form>
    );

  return (
    <>
      <form className="grid gap-3.5" onSubmit={submit}>
        {daftar ? (
          <>
            <div>
              <label htmlFor={id("Nama")}>Nama</label>
              <InputIkon
                ikon="pengguna"
                id={id("Nama")}
                required
                autoComplete="name"
                maxLength={60}
                placeholder="Nama lengkapmu"
                {...ubah("nama")}
              />
            </div>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor={id("User")}>Username</label>
                <InputIkon
                  ikon="at"
                  id={id("User")}
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  minLength={3}
                  maxLength={20}
                  pattern="[A-Za-z0-9._]{3,20}"
                  title="3-20 karakter: huruf, angka, titik, atau garis bawah"
                  placeholder="masukkan username"
                  {...ubah("username")}
                />
              </div>
              <div>
                <label htmlFor={id("Tel")}>Nomor WhatsApp</label>
                <InputIkon
                  ikon="telepon"
                  id={id("Tel")}
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="08xxxxxxxxxx"
                  {...ubah("telepon")}
                />
              </div>
            </div>
            <div>
              <label htmlFor={id("Email")}>Email</label>
              <InputIkon
                ikon="surat"
                id={id("Email")}
                type="email"
                required
                autoComplete="email"
                maxLength={120}
                placeholder="nama@gmail.com"
                {...ubah("email")}
              />
            </div>
          </>
        ) : (
          <div>
            <label htmlFor={id("Id")}>
              Username, email, atau nomor WhatsApp
            </label>
            <InputIkon
              ikon="pengguna"
              id={id("Id")}
              required
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Masukkan username"
              {...ubah("identitas")}
            />
          </div>
        )}
        <div>
          <label htmlFor={id("Pass")}>Kata sandi</label>
          <InputIkon
            ikon="gembok"
            id={id("Pass")}
            type="password"
            required
            minLength={8}
            placeholder={daftar ? "Minimal 8 karakter" : "Masukkan kata sandi"}
            autoComplete={daftar ? "new-password" : "current-password"}
            {...ubah("password")}
          />
        </div>
        {galat && (
          <p className="form-err m-0" role="alert">
            {galat}
          </p>
        )}
        <button className="btn mt-1 w-full" disabled={kirim}>
          {kirim
            ? "Memproses…"
            : daftar
              ? tombolGanti
                ? "Daftar & lanjutkan"
                : "Buat akun"
              : "Masuk"}
        </button>
        {daftar && (
          <p className="hint m-0 text-center text-xs">
            Dengan mendaftar, kamu menyetujui{" "}
            <Link href="/syarat-ketentuan" target="_blank">
              Syarat & Ketentuan
            </Link>{" "}
            dan{" "}
            <Link href="/kebijakan-privasi" target="_blank">
              Kebijakan Privasi
            </Link>
            .
          </p>
        )}
      </form>

      {(adaGoogle || tombolGanti) && (
        <div
          className="my-5 flex items-center gap-3 text-xs text-redup"
          aria-hidden
        >
          <span className="h-px flex-1 bg-garis" />
          atau
          <span className="h-px flex-1 bg-garis" />
        </div>
      )}
      {/* Tempat tombol resmi Google; tetap dirender (tersembunyi) supaya lebarnya bisa diukur */}
      <div
        className={
          adaGoogle
            ? "mb-3 flex min-h-[44px] justify-center"
            : "h-0 overflow-hidden"
        }
      >
        <div
          ref={tempatGoogle}
          className="w-full max-w-[400px] [&>div]:mx-auto"
        />
      </div>
      {tombolGanti && (
        <button
          type="button"
          className="btn btn-ghost w-full"
          onClick={() => {
            onMode(daftar ? "masuk" : "daftar");
            setGalat("");
          }}
        >
          {daftar ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
        </button>
      )}
    </>
  );
}
