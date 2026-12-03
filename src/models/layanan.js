const pool = require('../config/db');

async function daftarByBengkel(bengkelId, { kategori, kelasCc } = {}) {
  const { rows } = await pool.query(
    `SELECT id, nama, kategori, kelas_cc AS "kelasCc", harga, deskripsi
     FROM layanan
     WHERE bengkel_id = $1
       AND ($2::text IS NULL OR kategori = $2)
       AND ($3::text IS NULL OR kelas_cc = $3)
     ORDER BY kategori, nama, kelas_cc`,
    [bengkelId, kategori || null, kelasCc || null]
  );
  return rows;
}

async function cariMilik(id, bengkelId) {
  const { rows } = await pool.query(
    `SELECT id, nama, kategori, kelas_cc AS "kelasCc", harga, deskripsi
     FROM layanan WHERE id = $1 AND bengkel_id = $2`,
    [id, bengkelId]
  );
  return rows[0] || null;
}

async function buat(bengkelId, { nama, kategori, kelasCc, harga, deskripsi }) {
  await pool.query(
    `INSERT INTO layanan (bengkel_id, nama, kategori, kelas_cc, harga, deskripsi)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [bengkelId, nama, kategori, kelasCc, harga, deskripsi || null]
  );
}

async function ubah(id, bengkelId, { nama, kategori, kelasCc, harga, deskripsi }) {
  const { rowCount } = await pool.query(
    `UPDATE layanan SET nama = $3, kategori = $4, kelas_cc = $5, harga = $6, deskripsi = $7
     WHERE id = $1 AND bengkel_id = $2`,
    [id, bengkelId, nama, kategori, kelasCc, harga, deskripsi || null]
  );
  return rowCount > 0;
}

async function hapus(id, bengkelId) {
  const { rowCount } = await pool.query('DELETE FROM layanan WHERE id = $1 AND bengkel_id = $2', [id, bengkelId]);
  return rowCount > 0;
}

module.exports = { daftarByBengkel, cariMilik, buat, ubah, hapus };
