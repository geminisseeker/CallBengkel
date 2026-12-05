CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (nama, email, password_hash, telepon, role) VALUES
  ('Admin CallBengkel', 'admin@callbengkel.id',  crypt('password123', gen_salt('bf', 10)), NULL,          'admin'),
  ('Jauza Fawwaz',      'jauza@email.com',       crypt('password123', gen_salt('bf', 10)), '081234567890', 'pengguna'),
  ('Agus Pratama',      'agus@email.com',        crypt('password123', gen_salt('bf', 10)), NULL,          'pengguna'),
  ('Hendra Wijaya',     'maju@bengkel.id',       crypt('password123', gen_salt('bf', 10)), '082111111111', 'bengkel'),
  ('Rani Putri',        'cepatrasa@bengkel.id',  crypt('password123', gen_salt('bf', 10)), '082222222222', 'bengkel'),
  ('Budi Santoso',      'anugerah@bengkel.id',   crypt('password123', gen_salt('bf', 10)), '082333333333', 'bengkel'),
  ('Dimas Prakoso',     'dimas@bengkel.id',      crypt('password123', gen_salt('bf', 10)), '082444444444', 'bengkel'),
  ('Eko Saputra',       'sinar@bengkel.id',      crypt('password123', gen_salt('bf', 10)), '082555555555', 'bengkel'),
  ('Yusuf Rahman',      'sigap@bengkel.id',      crypt('password123', gen_salt('bf', 10)), '082666666666', 'bengkel');

INSERT INTO bengkel (user_id, nama_usaha, alamat, kota, kecamatan, deskripsi, status_validasi, catatan_penolakan, ditinjau_at)
SELECT u.id, v.nama_usaha, v.alamat, v.kota, v.kecamatan, v.deskripsi, v.status, v.catatan, v.ditinjau
FROM (VALUES
  ('maju@bengkel.id',      'Bengkel Maju Jaya',  'Jl. Kawi No. 27',      'Malang',   'Klojen',    'Servis harian untuk motor bebek dan matic. Montir datang ke rumah, cocok untuk servis rutin dan ganti part.', 'terverifikasi', NULL, now() - interval '5 days'),
  ('cepatrasa@bengkel.id', 'Montir Cepat Rasa',  'Jl. Ijen 3',           'Surabaya', NULL,        'Montir panggilan untuk matic, ganti oli dan kampas rem.',                'menunggu',      NULL, NULL),
  ('anugerah@bengkel.id',  'Garasi Anugerah',    'Jl. Bunga 5',          'Malang',   'Blimbing',  'Servis ringan dan pasang part aftermarket.',                             'menunggu',      NULL, NULL),
  ('dimas@bengkel.id',     'Bengkel Dimas Motor','Jl. Veteran No. 20',   'Malang',   'Lowokwaru', 'Spesialis motor sport 150 cc.',                                          'ditolak',
     'Foto tempat usaha kurang jelas. Alamat tidak sesuai titik lokasi.', now() - interval '1 day'),
  ('sinar@bengkel.id',     'Sinar Motor Klojen', 'Jl. Semeru No. 8',     'Malang',   'Lowokwaru', 'Menangani motor sport dan moge sampai 400 cc. Berpengalaman dengan part aftermarket dan setelan performa.', 'terverifikasi', NULL, now() - interval '4 days'),
  ('sigap@bengkel.id',     'Montir Sigap Sukun', 'Jl. S. Supriadi No. 15','Malang',  'Sukun',     'Spesialis matic dan pembuatan part custom sesuai gambar. Respons cepat untuk area Sukun.', 'terverifikasi', NULL, now() - interval '3 days')
) AS v(email, nama_usaha, alamat, kota, kecamatan, deskripsi, status, catatan, ditinjau)
JOIN users u ON u.email = v.email;

INSERT INTO layanan (bengkel_id, nama, kategori, kelas_cc, harga, deskripsi)
SELECT b.id, l.nama, l.kategori, l.kelas_cc, l.harga, l.deskripsi
FROM (VALUES
  ('Bengkel Maju Jaya', 'Servis rutin',            'Servis rutin',     '110 - 175 cc', 45000,  'Cek mesin, rem, rantai'),
  ('Bengkel Maju Jaya', 'Servis rutin',            'Servis rutin',     '176 - 300 cc', 65000,  'Cek mesin, rem, rantai'),
  ('Bengkel Maju Jaya', 'Servis besar',            'Servis besar',     '110 - 175 cc', 350000, 'Turun mesin, overhaul'),
  ('Bengkel Maju Jaya', 'Servis besar',            'Servis besar',     '176 - 300 cc', 450000, 'Turun mesin, overhaul'),
  ('Bengkel Maju Jaya', 'Pasang part aftermarket', 'Part aftermarket', '110 - 175 cc', 30000,  'Jasa pasang part aftermarket'),
  ('Bengkel Maju Jaya', 'Bikin part custom',       'Part custom',      '110 - 175 cc', 100000, 'Dibuat sesuai gambar atau contoh'),
  ('Sinar Motor Klojen','Servis rutin',            'Servis rutin',     '110 - 175 cc', 60000,  'Cek mesin, rem, rantai'),
  ('Sinar Motor Klojen','Servis rutin',            'Servis rutin',     '301 - 400 cc', 120000, 'Cek mesin, rem, rantai'),
  ('Sinar Motor Klojen','Servis besar',            'Servis besar',     '176 - 300 cc', 400000, 'Turun mesin, overhaul'),
  ('Sinar Motor Klojen','Pasang part aftermarket', 'Part aftermarket', '176 - 300 cc', 40000,  'Jasa pasang part aftermarket'),
  ('Montir Sigap Sukun','Servis rutin',            'Servis rutin',     '110 - 175 cc', 50000,  'Cek mesin, rem, rantai'),
  ('Montir Sigap Sukun','Pasang part aftermarket', 'Part aftermarket', '110 - 175 cc', 35000,  'Jasa pasang part aftermarket'),
  ('Montir Sigap Sukun','Bikin part custom',       'Part custom',      '110 - 175 cc', 150000, 'Dibuat sesuai gambar atau contoh')
) AS l(bengkel, nama, kategori, kelas_cc, harga, deskripsi)
JOIN bengkel b ON b.nama_usaha = l.bengkel;

INSERT INTO riwayat_motor (bengkel_id, motor, jumlah)
SELECT b.id, m.motor, m.jumlah
FROM bengkel b
CROSS JOIN (VALUES ('Honda Beat 2019', 14), ('Yamaha NMax 2020', 6), ('Honda Vario 150', 9), ('BMW S1000RR', 1)) AS m(motor, jumlah)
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
JOIN layanan l ON l.bengkel_id = b.id AND l.nama = p.layanan AND l.kelas_cc = '110 - 175 cc';

INSERT INTO pesanan_item (pesanan_id, layanan_id, nama, kelas_cc, harga)
SELECT p.id, l.id, l.nama, l.kelas_cc, l.harga
FROM pesanan p
JOIN layanan l ON l.id = p.layanan_id;

UPDATE pesanan p
SET harga_sementara = t.total,
    harga_akhir = CASE WHEN p.status = 'selesai' THEN t.total END
FROM (SELECT pesanan_id, SUM(harga)::int AS total FROM pesanan_item GROUP BY pesanan_id) t
WHERE t.pesanan_id = p.id;

INSERT INTO ulasan (pesanan_id, rating, komentar)
SELECT p.id, v.rating, v.komentar
FROM (VALUES
  ('CB-0138', 5, 'Montir cepat dan jelas menjelaskan. Harga sesuai.'),
  ('CB-0131', 5, 'Datang tepat waktu, motor langsung normal.')
) AS v(kode, rating, komentar)
JOIN pesanan p ON p.kode = v.kode;
