DROP TABLE IF EXISTS berkas, ulasan, pesan, pembayaran, tawaran, rincian_biaya, pesanan_item, pesanan, riwayat_motor, layanan, bengkel, users CASCADE;

CREATE TABLE berkas (
  id         SERIAL PRIMARY KEY,
  tipe       VARCHAR(20) NOT NULL,
  data       BYTEA NOT NULL,
  privat     BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  nama          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  telepon       VARCHAR(20),
  alamat_default VARCHAR(200),
  role          VARCHAR(10)  NOT NULL CHECK (role IN ('pengguna', 'bengkel', 'admin')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE bengkel (
  id                SERIAL PRIMARY KEY,
  user_id           INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  nama_usaha        VARCHAR(120) NOT NULL,
  alamat            VARCHAR(200) NOT NULL,
  kota              VARCHAR(80)  NOT NULL,
  kecamatan         VARCHAR(40),
  deskripsi         TEXT NOT NULL,
  foto_path         VARCHAR(255),
  qris_path         VARCHAR(255),
  status_validasi   VARCHAR(15) NOT NULL DEFAULT 'menunggu'
                    CHECK (status_validasi IN ('menunggu', 'terverifikasi', 'ditolak')),
  catatan_penolakan TEXT,
  ditinjau_at       TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE layanan (
  id        SERIAL PRIMARY KEY,
  bengkel_id INTEGER NOT NULL REFERENCES bengkel(id) ON DELETE CASCADE,
  nama      VARCHAR(100) NOT NULL,
  kategori  VARCHAR(20) NOT NULL
            CHECK (kategori IN ('Servis rutin', 'Servis besar', 'Part aftermarket', 'Part custom')),
  kelas_cc  VARCHAR(15) NOT NULL
            CHECK (kelas_cc IN ('110 - 175 cc', '176 - 300 cc', '301 - 400 cc')),
  harga     INTEGER NOT NULL CHECK (harga >= 0),
  deskripsi VARCHAR(120)
);

CREATE TABLE riwayat_motor (
  id         SERIAL PRIMARY KEY,
  bengkel_id INTEGER NOT NULL REFERENCES bengkel(id) ON DELETE CASCADE,
  motor      VARCHAR(80) NOT NULL,
  jumlah     INTEGER NOT NULL DEFAULT 1 CHECK (jumlah > 0),
  UNIQUE (bengkel_id, motor)
);

CREATE TABLE pesanan (
  id             SERIAL PRIMARY KEY,
  kode           VARCHAR(12) NOT NULL UNIQUE,
  pengguna_id    INTEGER NOT NULL REFERENCES users(id),
  bengkel_id     INTEGER NOT NULL REFERENCES bengkel(id),
  layanan_id     INTEGER REFERENCES layanan(id) ON DELETE SET NULL,
  motor          VARCHAR(80) NOT NULL,
  alamat         VARCHAR(200) NOT NULL,
  status         VARCHAR(12) NOT NULL DEFAULT 'diajukan'
                 CHECK (status IN ('diajukan', 'diterima', 'dikerjakan', 'nego', 'bayar',
                                   'selesai', 'ditolak', 'dibatalkan')),
  harga_sementara INTEGER CHECK (harga_sementara >= 0),
  harga_akhir     NUMERIC(12,1) CHECK (harga_akhir >= 0),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE pesanan_item (
  id         SERIAL PRIMARY KEY,
  pesanan_id INTEGER NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  layanan_id INTEGER REFERENCES layanan(id) ON DELETE SET NULL,
  nama       VARCHAR(100) NOT NULL,
  kelas_cc   VARCHAR(15) NOT NULL,
  harga      INTEGER NOT NULL CHECK (harga >= 0)
);

CREATE TABLE rincian_biaya (
  id         SERIAL PRIMARY KEY,
  pesanan_id INTEGER NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  nama       VARCHAR(100) NOT NULL,
  harga      INTEGER NOT NULL CHECK (harga >= 0)
);

CREATE TABLE tawaran (
  id         SERIAL PRIMARY KEY,
  pesanan_id INTEGER NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  pihak      VARCHAR(10) NOT NULL CHECK (pihak IN ('pengguna', 'bengkel')),
  nominal    INTEGER NOT NULL CHECK (nominal > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE pembayaran (
  id         SERIAL PRIMARY KEY,
  pesanan_id INTEGER NOT NULL REFERENCES pesanan(id) ON DELETE CASCADE,
  bukti_path VARCHAR(255) NOT NULL,
  status     VARCHAR(10) NOT NULL DEFAULT 'menunggu'
             CHECK (status IN ('menunggu', 'diterima', 'ditolak')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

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

CREATE INDEX idx_layanan_bengkel  ON layanan(bengkel_id);
CREATE INDEX idx_pesanan_pengguna ON pesanan(pengguna_id);
CREATE INDEX idx_pesanan_bengkel  ON pesanan(bengkel_id);
CREATE INDEX idx_item_pesanan     ON pesanan_item(pesanan_id);
CREATE INDEX idx_rincian_pesanan  ON rincian_biaya(pesanan_id);
CREATE INDEX idx_tawaran_pesanan  ON tawaran(pesanan_id);
CREATE INDEX idx_pesan_pesanan    ON pesan(pesanan_id);
