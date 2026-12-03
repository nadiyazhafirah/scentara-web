-- Hapus jenis parfum "Body Mist" (edc_light) dari project Supabase yang sudah berjalan.
-- Jalankan sekali di Supabase → SQL Editor. Pesanan lama yang memakai Body Mist tetap tersimpan apa adanya.
delete from concentrations where id = 'edc_light';
notify pgrst, 'reload schema';
