"use client";
// Form masuk admin: username atau email admin + password (dari .env), atau Google (email harus ada di ADMIN_EMAIL).
import { useEffect, useRef, useState } from "react";
import { pasangTombolGoogle } from "@/lib/client/google";
import { pesanGalat } from "@/lib/client/api";
import { apiAdmin } from "./api-admin";
import { InputIkon } from "@/components/umum/InputIkon";
import { Logo } from "@/components/umum/Logo";

export function LoginAdmin({ onMasuk }: { onMasuk: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [galat, setGalat] = useState("");
  const [kirim, setKirim] = useState(false);
  const [adaGoogle, setAdaGoogle] = useState(false);

  const tempatGoogle = useRef<HTMLDivElement>(null);
  const onMasukRef = useRef(onMasuk);
  onMasukRef.current = onMasuk;

  // Tombol Google hanya muncul bila GOOGLE_CLIENT_ID dan ADMIN_EMAIL diisi di server
  useEffect(() => {
    const el = tempatGoogle.current;
    if (!el) return;

    let hidup = true;
    let sedangMemuat = false;

    async function muatGoogle() {
      if (sedangMemuat || !el) return;
      sedangMemuat = true;

      try {
        const res = await fetch("/api/admin/google");
        const data = await res.json();
        if (!data?.aktif || !hidup) return;

        el.innerHTML = "";
        const ok = await pasangTombolGoogle(
          el,
          async (credential) => {
            if (!hidup) return;
            setGalat("");
            setKirim(true);
            try {
              await apiAdmin("/api/admin/google", "POST", { credential });
              if (hidup) onMasukRef.current();
            } catch (err) {
              if (hidup) setGalat(pesanGalat(err));
            } finally {
              if (hidup) setKirim(false);
            }
          },
          "signin_with"
        );

        if (hidup) {
          setAdaGoogle(Boolean(ok));
        }
      } catch {
        if (hidup) setAdaGoogle(false);
      } finally {
        sedangMemuat = false;
      }
    }

    void muatGoogle();

    return () => {
      hidup = false;
      if (el) el.innerHTML = "";
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setGalat("");
    setKirim(true);
    try {
      await apiAdmin("/api/admin/login", "POST", { username, password });
      setPassword("");
      onMasukRef.current();
    } catch (err) {
      setGalat(pesanGalat(err));
    } finally {
      setKirim(false);
    }
  }

  return (
    <div className="grid min-h-[calc(100svh-62px-5rem)] place-items-center md:min-h-[calc(100svh-72px-5rem)]">
    <section className="panel w-full max-w-[420px] animate-naik px-6 py-8 sm:px-8 sm:py-9" aria-labelledby="judulLoginAdmin">
      <div className="mb-6 grid justify-items-center text-center">
        <span className="mb-4 grid size-16 place-items-center rounded-full bg-panel shadow-[inset_0_0_0_1px_var(--color-garis)]">
          <Logo ukuran={38} />
        </span>
        <span className="mb-2 rounded-full bg-tinta px-2.5 py-0.5 text-[0.65rem] font-medium tracking-[0.08em] text-white uppercase">
          Panel Admin
        </span>
        <h1 id="judulLoginAdmin" className="m-0 font-serif text-[1.75rem] leading-tight">
          Masuk Admin
        </h1>
        <p className="hint mx-auto mt-1.5 mb-0 max-w-[30ch]">
          Khusus penjual Scentara untuk mengelola pesanan dan katalog.
        </p>
      </div>

      <form
        className="grid gap-4"
        onSubmit={submit}
        suppressHydrationWarning
      >
        <div>
          <label htmlFor="user">Username atau email</label>
          <InputIkon
            ikon="pengguna"
            id="user"
            autoFocus
            autoComplete="username"
            required
            placeholder="Username atau email admin"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="pass">Password</label>
          <InputIkon
            ikon="gembok"
            id="pass"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Password admin"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        {galat && (
          <p className="form-err m-0" role="alert">
            {galat}
          </p>
        )}
        <button className="btn mt-1 w-full" disabled={kirim} suppressHydrationWarning>
          {kirim ? "Memeriksa…" : "Masuk"}
        </button>
      </form>

      {/* Tombol Google di bawah form; tetap dirender (tersembunyi) supaya lebarnya bisa diukur */}
      {adaGoogle && (
        <p className="my-5 flex items-center gap-3 text-xs text-redup before:h-px before:flex-1 before:bg-garis after:h-px after:flex-1 after:bg-garis">
          atau
        </p>
      )}
      <div className={adaGoogle ? "flex min-h-11 justify-center" : "h-0 overflow-hidden"}>
        <div ref={tempatGoogle} className="w-full [&>div]:mx-auto" />
      </div>

      <p className="mt-6 mb-0 border-t border-dashed border-garis pt-4 text-center text-xs text-redup">
        Bukan admin?{" "}
        <a href="/" className="font-medium text-tinta">
          Kembali ke toko
        </a>
      </p>
    </section>
    </div>
  );
}