"use client";
// Form masuk admin: username atau email admin + password (dari .env), atau Google (email harus ada di ADMIN_EMAIL).
import { useEffect, useRef, useState } from "react";
import { pasangTombolGoogle } from "@/lib/client/google";
import { pesanGalat } from "@/lib/client/api";
import { apiAdmin } from "./api-admin";
import { InputIkon } from "@/components/umum/InputIkon";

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
    <section className="panel mx-auto mt-6 max-w-100px">
      <h1 className="mb-1">Masuk Admin</h1>
      <p className="hint mt-0">
        Khusus penjual Scentara untuk mengelola pesanan dan katalog.
      </p>
      <div
        className={
          adaGoogle ? "mt-4 flex min-h-11 justify-center" : "h-0 overflow-hidden"
        }
      >
        <div ref={tempatGoogle} className="w-full [&>div]:mx-auto" />
      </div>
      {adaGoogle && (
        <p className="my-3 flex items-center gap-3 text-xs text-redup before:h-px before:flex-1 before:bg-garis after:h-px after:flex-1 after:bg-garis">
          atau
        </p>
      )}
      <form
        className={`${adaGoogle ? "" : "mt-4 "}grid gap-3.5`}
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
        <button className="btn w-full" disabled={kirim} suppressHydrationWarning>
          {kirim ? "Memeriksa…" : "Masuk"}
        </button>
      </form>
    </section>
  );
}