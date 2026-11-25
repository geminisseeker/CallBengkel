-- Data contoh untuk pengembangan. Jalankan setelah schema.sql:
--   psql -d callbengkel -f database/seed.sql
-- Semua akun contoh memakai kata sandi: password123
-- Hash dibuat dengan pgcrypto (bcrypt), jadi cocok dengan bcryptjs di aplikasi.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (nama, email, password_hash, telepon, role) VALUES
  ('Admin CallBengkel', 'admin@callbengkel.id',  crypt('password123', gen_salt('bf', 10)), NULL,          'admin'),
  ('Jauza Fawwaz',      'jauza@email.com',       crypt('password123', gen_salt('bf', 10)), '081234567890', 'pengguna'),
  ('Agus Pratama',      'agus@email.com',        crypt('password123', gen_salt('bf', 10)), NULL,          'pengguna'),
  ('Hendra Wijaya',     'maju@bengkel.id',       crypt('password123', gen_salt('bf', 10)), '082111111111', 'bengkel'),
  ('Rani Putri',        'cepatrasa@bengkel.id',  crypt('password123', gen_salt('bf', 10)), '082222222222', 'bengkel'),
  ('Budi Santoso',      'anugerah@bengkel.id',   crypt('password123', gen_salt('bf', 10)), '082333333333', 'bengkel'),
  ('Dimas Prakoso',     'dimas@bengkel.id',      crypt('password123', gen_salt('bf', 10)), '082444444444', 'bengkel');

-- Empat bengkel dengan status validasi berbeda, supaya semua tampilan bisa dicoba.
INSERT INTO bengkel (user_id, nama_usaha, alamat, kota, deskripsi, status_validasi, catatan_penolakan, ditinjau_at)
SELECT u.id, v.nama_usaha, v.alamat, v.kota, v.deskripsi, v.status, v.catatan, v.ditinjau
FROM (VALUES
  ('maju@bengkel.id',      'Bengkel Maju Jaya',  'Jl. Soekarno Hatta 8', 'Malang',   'Servis rutin dan servis besar motor matic dan bebek, datang ke lokasi.', 'terverifikasi', NULL, now() - interval '5 days'),
  ('cepatrasa@bengkel.id', 'Montir Cepat Rasa',  'Jl. Ijen 3',           'Surabaya', 'Montir panggilan untuk matic, ganti oli dan kampas rem.',                'menunggu',      NULL, NULL),
  ('anugerah@bengkel.id',  'Garasi Anugerah',    'Jl. Bunga 5',          'Malang',   'Servis ringan dan pasang part aftermarket.',                             'menunggu',      NULL, NULL),
  ('dimas@bengkel.id',     'Bengkel Dimas Motor','Jl. Veteran No. 20',   'Malang',   'Spesialis motor sport 150 cc.',                                          'ditolak',
     'Foto tempat usaha kurang jelas. Alamat tidak sesuai titik lokasi.', now() - interval '1 day')
) AS v(email, nama_usaha, alamat, kota, deskripsi, status, catatan, ditinjau)
JOIN users u ON u.email = v.email;

INSERT INTO layanan (bengkel_id, nama, harga, deskripsi)
SELECT b.id, l.nama, l.harga, l.deskripsi
FROM bengkel b
CROSS JOIN (VALUES
  ('Servis rutin',             75000,  'Ganti oli, cek rem, rantai, dan busi.'),
  ('Servis besar',             150000, 'Turun mesin ringan dan setel ulang.'),
  ('Pasang part aftermarket',  65000,  'Ongkos pasang, part dari pelanggan.')
) AS l(nama, harga, deskripsi)
WHERE b.nama_usaha = 'Bengkel Maju Jaya';

INSERT INTO riwayat_motor (bengkel_id, motor, jumlah)
SELECT b.id, m.motor, m.jumlah
FROM bengkel b
CROSS JOIN (VALUES ('Honda Beat 2019', 14), ('Yamaha NMax 2020', 6), ('Honda Vario 150', 9)) AS m(motor, jumlah)
WHERE b.nama_usaha = 'Bengkel Maju Jaya';

INSERT INTO pesanan (kode, pengguna_id, bengkel_id, layanan_id, motor, alamat, status, harga_sementara, harga_akhir)
SELECT p.kode, pg.id, b.id, l.id, p.motor, p.alamat, p.status, p.hs, p.ha
FROM (VALUES
  ('CB-0142', 'jauza@email.com', 'Servis rutin',  'Honda Beat 2019', 'Jl. Veteran No. 12', 'dikerjakan', 75000,  NULL),
  ('CB-0138', 'jauza@email.com', 'Servis rutin',  'Honda Beat 2019', 'Jl. Veteran No. 12', 'selesai',    150000, 150000),
  ('CB-0131', 'agus@email.com',  'Servis besar',  'Yamaha Mio',      'Jl. Ijen 3',         'selesai',    380000, 380000)
) AS p(kode, email, layanan, motor, alamat, status, hs, ha)
JOIN users pg ON pg.email = p.email
JOIN bengkel b ON b.nama_usaha = 'Bengkel Maju Jaya'
JOIN layanan l ON l.bengkel_id = b.id AND l.nama = p.layanan;
