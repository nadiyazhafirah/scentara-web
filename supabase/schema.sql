-- Skema database Scentara untuk Supabase (PostgreSQL)
-- Jalankan sekali di Supabase: SQL Editor → New query → tempel seluruh isi file ini → Run.
-- Setelah itu isi data awal (katalog, bahan, jenis parfum) dengan: npm run db:isi
-- Aman dijalankan ulang (memakai IF NOT EXISTS).

-- Akun pelanggan (login dengan nomor WhatsApp + password)
create table if not exists users (
  id          text primary key,                 -- USR-XXXXXXXXXX
  nama        text not null,
  telepon     text not null default '',         -- format 08xxxxxxxxxx; '' = akun Google yang belum melengkapi
  username    text not null default '',         -- huruf kecil; '' = belum diisi
  email       text not null default '',         -- huruf kecil; '' = belum diisi
  google_id   text not null default '',         -- "sub" akun Google; '' = tidak memakai Google
  password    text not null default '',         -- hash scrypt "salt:hash"; '' = akun Google tanpa password
  alamat      text not null default '',
  favorit     jsonb not null default '[]',      -- daftar id produk favorit
  racikan     jsonb not null default '[]',      -- racikan custom yang disimpan
  versi_sesi  integer not null default 0,       -- naik saat ganti password (keluarkan sesi lama)
  dibuat      timestamptz not null default now()
);

-- Unik bila diisi (nilai kosong boleh lebih dari satu)
create unique index if not exists users_telepon_unik   on users (telepon)   where telepon <> '';
create unique index if not exists users_username_unik  on users (username)  where username <> '';
create unique index if not exists users_email_unik     on users (email)     where email <> '';
create unique index if not exists users_google_id_unik on users (google_id) where google_id <> '';

-- Katalog parfum
create table if not exists products (
  id           text primary key,                -- slug, mis. senja-jakarta
  nama         text not null,
  keluarga     text not null default 'Lainnya', -- keluarga aroma
  gender       text not null default 'unisex' check (gender in ('unisex', 'wanita', 'pria')),
  deskripsi    text not null default '',
  notes        jsonb not null default '{"top":[],"heart":[],"base":[]}',
  konsentrasi  text not null default 'edp',     -- edc / edt / edp / extrait
  botol        jsonb not null default '{}',     -- { bentuk, warna }
  varian       jsonb not null default '[]',     -- [{ ukuran (ml), harga (Rp) }]
  terlaris     boolean not null default false,
  baru         boolean not null default false,
  foto         jsonb not null default '[]',     -- nama file di bucket foto-produk, foto pertama = foto utama
  urutan       integer not null default 0       -- urutan tampil di katalog
);
alter table products add column if not exists foto jsonb not null default '[]';

-- Pesanan
create table if not exists orders (
  id             text primary key,              -- ORD-XXXXXXX
  user_id        text references users(id) on delete set null,
  dibuat         timestamptz not null default now(),
  status         text not null default 'Menunggu konfirmasi'
                 check (status in ('Menunggu konfirmasi', 'Dikonfirmasi', 'Sedang diracik', 'Dikirim', 'Selesai', 'Dibatalkan')),
  pelanggan      jsonb not null,                -- { nama, telepon, alamat, catatan }
  items          jsonb not null,                -- isi keranjang (katalog & custom) dengan harga dari server
  subtotal       integer not null,
  pengiriman     jsonb,                         -- wilayah, kurir, estimasi, berat, ongkir
  total          integer not null,
  pembayaran     jsonb,                         -- metode, DP, sisa, status bayar, bukti
  riwayat        jsonb,                         -- [{ status, waktu }]
  catatan_admin  text
);
create index if not exists orders_user_idx on orders (user_id);
create index if not exists orders_dibuat_idx on orders (dibuat desc);

-- Ulasan pembeli (hanya dari pesanan berstatus Selesai, 1x per produk per pesanan)
create table if not exists reviews (
  id          text primary key,                 -- ULS-XXXXXXXX
  product_id  text not null references products(id) on delete cascade,
  order_id    text not null references orders(id) on delete cascade,
  nama        text not null,                    -- nama disingkat, mis. "Budi S."
  rating      smallint not null check (rating between 1 and 5),
  teks        text not null,
  ukuran      integer,
  dibuat      timestamptz not null default now(),
  tampil      boolean not null default true,    -- admin bisa menyembunyikan
  unique (order_id, product_id)
);
create index if not exists reviews_product_idx on reviews (product_id);

-- Bahan yang bisa dipilih di halaman Racik (diatur admin)
create table if not exists ingredients (
  id       text primary key,                    -- mis. vanila
  nama     text not null,
  lapisan  text not null check (lapisan in ('top', 'heart', 'base')),
  warna    text not null,                       -- warna cairan, mis. #f0d48f
  urutan   integer not null default 0
);

-- Jenis parfum / kadar konsentrasi (diatur admin)
create table if not exists concentrations (
  id         text primary key,                  -- mis. edp
  nama       text not null,                     -- mis. Eau de Parfum (EDP)
  kadar      text not null default '',          -- teks tampilan, mis. 15-20%
  persen     integer not null,                  -- kadar minyak wangi dalam alkohol
  ketahanan  text not null default '',          -- mis. 5-8 jam
  faktor     double precision not null,         -- pengali harga racikan (EDT = 1)
  urutan     integer not null default 0
);

-- Pengaturan toko yang diubah admin (tarif ongkir, rekening). Satu baris dengan id 'toko'.
create table if not exists settings (
  id   text primary key,
  isi  jsonb not null
);

-- Penyimpanan file (Supabase Storage):
--   foto-produk  : foto katalog, PUBLIK (bisa dibuka siapa saja lewat URL)
--   bukti-bayar  : foto bukti transfer, PRIVAT (hanya dibaca server Next.js dengan service role key)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('foto-produk', 'foto-produk', true,  2621440, array['image/jpeg', 'image/png', 'image/webp']),
  ('bukti-bayar', 'bukti-bayar', false, 2621440, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Keamanan: aplikasi Next.js memakai SUPABASE_SERVICE_ROLE_KEY di server saja, jadi tidak terpengaruh RLS.
-- RLS dinyalakan TANPA policy supaya data (password, alamat, pesanan) tidak bisa dibaca
-- lewat API publik Supabase dengan anon key. Browser selalu lewat API route /api/... milik Next.js.
alter table users          enable row level security;
alter table products       enable row level security;
alter table orders         enable row level security;
alter table reviews        enable row level security;
alter table ingredients    enable row level security;
alter table concentrations enable row level security;
alter table settings       enable row level security;

-- Izin untuk service role. Project Supabase baru tidak lagi otomatis memberi akses API ke tabel buatan SQL,
-- jadi tanpa baris ini server mendapat "permission denied". Anon tetap tidak diberi akses.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;

-- Muat ulang daftar tabel di API Supabase supaya tabel baru langsung dikenali
notify pgrst, 'reload schema';
