const pool = require('../config/db');

async function buat({ userId, namaUsaha, alamat, kota, deskripsi, fotoPath, qrisPath }, db = pool) {
  const { rows } = await db.query(
    `INSERT INTO bengkel (user_id, nama_usaha, alamat, kota, deskripsi, foto_path, qris_path)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [userId, namaUsaha, alamat, kota, deskripsi, fotoPath, qrisPath]
  );
  return rows[0];
}

async function cariByUserId(userId, db = pool) {
  const { rows } = await db.query('SELECT * FROM bengkel WHERE user_id = $1', [userId]);
  return rows[0] || null;
}

const RATING = `COALESCE((SELECT ROUND(AVG(u.rating), 1) FROM ulasan u JOIN pesanan p ON p.id = u.pesanan_id WHERE p.bengkel_id = b.id), 0)::float`;
const JUMLAH_ULASAN = `(SELECT COUNT(*) FROM ulasan u JOIN pesanan p ON p.id = u.pesanan_id WHERE p.bengkel_id = b.id)::int`;

const polaLike = (kata) => '%' + kata.replace(/[\\%_]/g, '\\$&') + '%';

async function cari({ q = '', kategori = null, kecamatan = null } = {}) {
  const kata = q.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 5);
  const params = [kategori, kecamatan];
  const syarat = [];

  kata.forEach((k) => {
    params.push(polaLike(k));
    const n = params.length;
    syarat.push(`(
      concat_ws(' ', b.nama_usaha, b.kecamatan, b.kota, b.alamat, b.deskripsi) ILIKE $${n}
      OR EXISTS (SELECT 1 FROM layanan l WHERE l.bengkel_id = b.id AND (l.nama ILIKE $${n} OR l.kategori ILIKE $${n}))
      OR EXISTS (SELECT 1 FROM riwayat_motor r WHERE r.bengkel_id = b.id AND r.motor ILIKE $${n})
    )`);
  });

  params.push(kata.filter((k) => k.length >= 3).map(polaLike));
  const idxMotor = params.length;

  const { rows } = await pool.query(
    `SELECT b.id, b.nama_usaha AS nama, b.kecamatan, b.deskripsi, b.foto_path AS "fotoPath",
            ${RATING} AS rating, ${JUMLAH_ULASAN} AS "jumlahUlasan",
            COALESCE((SELECT json_agg(x ORDER BY x.nama)
                      FROM (SELECT l.nama, MIN(l.harga) AS harga FROM layanan l
                            WHERE l.bengkel_id = b.id GROUP BY l.nama) x), '[]'::json) AS layanan,
            COALESCE((SELECT json_agg(c ORDER BY c)
                      FROM (SELECT DISTINCT kelas_cc AS c FROM layanan WHERE bengkel_id = b.id) s), '[]'::json) AS "kelasCc",
            EXISTS (SELECT 1 FROM riwayat_motor r
                    WHERE r.bengkel_id = b.id AND r.motor ILIKE ANY($${idxMotor}::text[])) AS "cocokRiwayat"
     FROM bengkel b
     WHERE b.status_validasi = 'terverifikasi'
       AND ($1::text IS NULL OR EXISTS (SELECT 1 FROM layanan l WHERE l.bengkel_id = b.id AND l.kategori = $1))
       AND ($2::text IS NULL OR b.kecamatan = $2)
       ${syarat.map((s) => 'AND ' + s).join('\n       ')}
     ORDER BY rating DESC, "jumlahUlasan" DESC, b.id`,
    params
  );
  return rows;
}

async function detailPublik(id) {
  const { rows } = await pool.query(
    `SELECT b.id, b.nama_usaha AS nama, b.alamat, b.kota, b.kecamatan, b.deskripsi, b.foto_path AS "fotoPath",
            ${RATING} AS rating, ${JUMLAH_ULASAN} AS "jumlahUlasan"
     FROM bengkel b
     WHERE b.id = $1 AND b.status_validasi = 'terverifikasi'`,
    [id]
  );
  return rows[0] || null;
}

async function layananPublik(bengkelId) {
  const { rows } = await pool.query(
    `SELECT id, nama, kategori, kelas_cc AS "kelasCc", harga, deskripsi
     FROM layanan WHERE bengkel_id = $1 ORDER BY harga, nama`,
    [bengkelId]
  );
  return rows;
}

async function ulasanPublik(bengkelId, batas = 10) {
  const { rows } = await pool.query(
    `SELECT us.nama, u.rating AS bintang, u.komentar AS isi
     FROM ulasan u
     JOIN pesanan p ON p.id = u.pesanan_id
     JOIN users us ON us.id = p.pengguna_id
     WHERE p.bengkel_id = $1
     ORDER BY u.created_at DESC
     LIMIT $2`,
    [bengkelId, batas]
  );
  return rows;
}

async function ubahProfil(userId, { namaUsaha, alamat, kota, kecamatan, deskripsi, fotoPath, qrisPath }, db = pool) {
  const { rows } = await db.query(
    `UPDATE bengkel SET nama_usaha = $2, alamat = $3, kota = $4, kecamatan = $5, deskripsi = $6,
            foto_path = COALESCE($7, foto_path), qris_path = COALESCE($8, qris_path)
     WHERE user_id = $1
     RETURNING foto_path, qris_path`,
    [userId, namaUsaha, alamat, kota, kecamatan || null, deskripsi, fotoPath || null, qrisPath || null]
  );
  return rows[0] || null;
}

async function daftarValidasi(status) {
  const { rows } = await pool.query(
    `SELECT b.id, b.nama_usaha AS nama, b.alamat, b.kota, b.created_at AS dikirim, u.nama AS pemilik, u.email
     FROM bengkel b JOIN users u ON u.id = b.user_id
     WHERE b.status_validasi = $1
     ORDER BY b.created_at`,
    [status]
  );
  return rows;
}

async function detailAdmin(id) {
  const { rows } = await pool.query(
    `SELECT b.id, b.nama_usaha AS nama, b.alamat, b.kota, b.kecamatan, b.deskripsi,
            b.foto_path AS "fotoPath", b.qris_path AS "qrisPath",
            b.status_validasi AS status, b.catatan_penolakan AS catatan, b.created_at AS dikirim,
            u.nama AS pemilik, u.email, u.telepon
     FROM bengkel b JOIN users u ON u.id = b.user_id
     WHERE b.id = $1`,
    [id]
  );
  return rows[0] || null;
}

async function tinjau(id, status, catatan) {
  const { rowCount } = await pool.query(
    `UPDATE bengkel SET status_validasi = $2, catatan_penolakan = $3, ditinjau_at = now()
     WHERE id = $1 AND status_validasi = 'menunggu'`,
    [id, status, catatan || null]
  );
  return rowCount > 0;
}

module.exports = { buat, cariByUserId, cari, detailPublik, layananPublik, ulasanPublik, ubahProfil, daftarValidasi, detailAdmin, tinjau };
