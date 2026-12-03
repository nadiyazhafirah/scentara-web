-- Jalankan SEKALI di Supabase SQL Editor untuk database yang sudah dibuat sebelum fitur
-- login dengan username/email dan "Masuk dengan Google" (project baru cukup memakai schema.sql).
-- Aman dijalankan ulang.

alter table users add column if not exists username  text not null default '';
alter table users add column if not exists email     text not null default '';
alter table users add column if not exists google_id text not null default '';

-- Akun Google boleh belum punya nomor WhatsApp / password
alter table users alter column telepon  set default '';
alter table users alter column password set default '';

-- Ganti unique lama pada telepon dengan unique yang mengabaikan nilai kosong
alter table users drop constraint if exists users_telepon_key;
create unique index if not exists users_telepon_unik   on users (telepon)   where telepon <> '';
create unique index if not exists users_username_unik  on users (username)  where username <> '';
create unique index if not exists users_email_unik     on users (email)     where email <> '';
create unique index if not exists users_google_id_unik on users (google_id) where google_id <> '';

notify pgrst, 'reload schema';
