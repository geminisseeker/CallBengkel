-- CallBengkel: skema database (PostgreSQL)
-- Jalankan: psql -d callbengkel -f database/schema.sql
-- Tabel sesi login (session) dibuat otomatis oleh connect-pg-simple, tidak perlu ditulis di sini.

DROP TABLE IF EXISTS ulasan, pesan, pembayaran, tawaran, pesanan, riwayat_motor, layanan, bengkel, users CASCADE;

-- Semua akun. Peran: pengguna (pelanggan), bengkel, admin (admin aplikasi).
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  nama          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  telepon       VARCHAR(20),
  role          VARCHAR(10)  NOT NULL CHECK (role IN ('pengguna', 'bengkel', 'admin')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- Data usaha untuk akun berperan bengkel. Satu akun bengkel punya satu bengkel.
CREATE TABLE bengkel (
  id                SERIAL PRIMARY KEY,
  user_id           INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  nama_usaha        VARCHAR(120) NOT NULL,
  alamat            VARCHAR(200) NOT NULL,
  kota              VARCHAR(80)  NOT NULL,
  deskripsi         TEXT NOT NULL,
  foto_path         VARCHAR(255),
  qris_path         VARCHAR(255),
  status_validasi   VARCHAR(15) NOT NULL DEFAULT 'menunggu'
                    CHECK (status_validasi IN ('menunggu', 'terverifikasi', 'ditolak')),
  catatan_penolakan TEXT,
  ditinjau_at       TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Katalog layanan milik bengkel.
CREATE TABLE layanan (
  id        SERIAL PRIMARY KEY,
  bengkel_id INTEGER NOT NULL REFERENCES bengkel(id) ON DELETE CASCADE,
  nama      VARCHAR(100) NOT NULL,
  harga     INTEGER NOT NULL CHECK (harga >= 0),
  deskripsi TEXT
);

-- Motor yang pernah ditangani bengkel (untuk badge "pernah menangani motor").
CREATE TABLE riwayat_motor (
  id         SERIAL PRIMARY KEY,
  bengkel_id INTEGER NOT NULL REFERENCES bengkel(id) ON DELETE CASCADE,
  motor      VARCHAR(80) NOT NULL,
  jumlah     INTEGER NOT NULL DEFAULT 1 CHECK (jumlah > 0),
  UNIQUE (bengkel_id, motor)
);

CREATE TABLE pesanan (
  id             SERIAL PRIMARY KEY,
  kode           VARCHAR(12) NOT NULL UNIQUE,            -- contoh: CB-0142
  pengguna_id    INTEGER NOT NULL REFERENCES users(id),
  bengkel_id     INTEGER NOT NULL REFERENCES bengkel(id),
  layanan_id     INTEGER REFERENCES layanan(id),
  motor          VARCHAR(80) NOT NULL,
  alamat         VARCHAR(200) NOT NULL,
  status         VARCHAR(12) NOT NULL DEFAULT 'diajukan'
                 CHECK (status IN ('diajukan', 'diterima', 'dikerjakan', 'nego', 'bayar',
                                   'selesai', 'ditolak', 'dibatalkan')),
  harga_sementara INTEGER CHECK (harga_sementara >= 0),
  harga_akhir     INTEGER CHECK (harga_akhir >= 0),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Riwayat tawar-menawar. Aturan (dicek di server): tiap pihak maksimal 5 tawaran,
-- nominal harus dalam rentang +/- 25% dari harga_sementara.
CREATE TABLE tawaran (
  id         SERIAL PRIMARY KEY,
  pesanan_id INTEGER NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  pihak      VARCHAR(10) NOT NULL CHECK (pihak IN ('pengguna', 'bengkel')),
  nominal    INTEGER NOT NULL CHECK (nominal > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bukti bayar yang diunggah pengguna. Yang disimpan hanya path filenya.
CREATE TABLE pembayaran (
  id         SERIAL PRIMARY KEY,
  pesanan_id INTEGER NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  bukti_path VARCHAR(255) NOT NULL,
  status     VARCHAR(10) NOT NULL DEFAULT 'menunggu'
             CHECK (status IN ('menunggu', 'diterima', 'ditolak')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Chat di dalam pesanan.
CREATE TABLE pesan (
  id          SERIAL PRIMARY KEY,
  pesanan_id  INTEGER NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  pengirim_id INTEGER NOT NULL REFERENCES users(id),
  isi         TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ulasan (
  id         SERIAL PRIMARY KEY,
  pesanan_id INTEGER NOT NULL UNIQUE REFERENCES pesanan(id) ON DELETE CASCADE,
  rating     SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  komentar   TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pesanan_pengguna ON pesanan(pengguna_id);
CREATE INDEX idx_pesanan_bengkel  ON pesanan(bengkel_id);
CREATE INDEX idx_tawaran_pesanan  ON tawaran(pesanan_id);
CREATE INDEX idx_pesan_pesanan    ON pesan(pesanan_id);
