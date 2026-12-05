const crypto = require('crypto');
const pool = require('../config/db');
const { STATUS_AKTIF } = require('../config/konstanta');

const kodeBaru = () => 'CB-' + crypto.randomInt(0, 1000000).toString().padStart(6, '0');

const RINGKAS = `
  p.id, p.kode, p.status, p.motor,
  p.harga_sementara AS "hargaSementara", p.harga_akhir::float AS "hargaAkhir", p.created_at AS "dibuat",
  (SELECT string_agg(i.nama, ', ' ORDER BY i.id) FROM pesanan_item i WHERE i.pesanan_id = p.id) AS layanan,
  EXISTS (SELECT 1 FROM ulasan u WHERE u.pesanan_id = p.id) AS "sudahUlasan"`;

async function buat({ penggunaId, bengkelId, motor, alamat, layanan }) {
  const total = layanan.reduce((n, l) => n + l.harga, 0);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    let pesanan = null;
    for (let i = 0; i < 5 && !pesanan; i++) {
      await client.query('SAVEPOINT kode');
      try {
        const { rows } = await client.query(
          `INSERT INTO pesanan (kode, pengguna_id, bengkel_id, layanan_id, motor, alamat, harga_sementara)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING id`,
          [kodeBaru(), penggunaId, bengkelId, layanan[0].id, motor, alamat, total]
        );
        pesanan = rows[0];
      } catch (err) {
        if (err.code !== '23505') throw err;
        await client.query('ROLLBACK TO SAVEPOINT kode');
      }
    }
    if (!pesanan) throw new Error('Kode pesanan gagal dibuat');
    await client.query(
      `INSERT INTO pesanan_item (pesanan_id, layanan_id, nama, kelas_cc, harga)
       SELECT $1, l.id, l.nama, l.kelas_cc, l.harga FROM layanan l WHERE l.id = ANY($2::int[])`,
      [pesanan.id, layanan.map((l) => l.id)]
    );
    await client.query('COMMIT');
    return pesanan;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function daftarPengguna(penggunaId, aktif) {
  const { rows } = await pool.query(
    `SELECT ${RINGKAS}, b.nama_usaha AS bengkel
     FROM pesanan p JOIN bengkel b ON b.id = p.bengkel_id
     WHERE p.pengguna_id = $1 AND (p.status = ANY($3::text[])) = $2
     ORDER BY p.created_at DESC`,
    [penggunaId, aktif, STATUS_AKTIF]
  );
  return rows;
}

async function daftarBengkel(bengkelId, aktif) {
  const { rows } = await pool.query(
    `SELECT ${RINGKAS}, us.nama AS pelanggan
     FROM pesanan p JOIN users us ON us.id = p.pengguna_id
     WHERE p.bengkel_id = $1 AND (p.status = ANY($3::text[])) = $2
     ORDER BY p.created_at DESC`,
    [bengkelId, aktif, STATUS_AKTIF]
  );
  return rows;
}

async function detail(id) {
  const { rows } = await pool.query(
    `SELECT ${RINGKAS}, p.alamat, p.pengguna_id AS "penggunaId", p.bengkel_id AS "bengkelId",
            b.user_id AS "bengkelUserId", b.nama_usaha AS bengkel, b.qris_path AS "qrisPath", b.alamat AS "alamatBengkel", b.kota AS "kotaBengkel",
            us.nama AS pelanggan, us.telepon AS "teleponPelanggan",
            bu.telepon AS "teleponBengkel",
            ul.rating, ul.komentar
     FROM pesanan p
     JOIN bengkel b ON b.id = p.bengkel_id
     JOIN users bu ON bu.id = b.user_id
     JOIN users us ON us.id = p.pengguna_id
     LEFT JOIN ulasan ul ON ul.pesanan_id = p.id
     WHERE p.id = $1`,
    [id]
  );
  return rows[0] || null;
}

async function item(pesananId) {
  const { rows } = await pool.query(
    `SELECT nama, kelas_cc AS "kelasCc", harga FROM pesanan_item WHERE pesanan_id = $1 ORDER BY id`,
    [pesananId]
  );
  return rows;
}

async function ubahStatus(id, bengkelId, dari, ke, hargaAkhir = null) {
  const { rowCount } = await pool.query(
    `UPDATE pesanan SET status = $4, harga_akhir = COALESCE($5, harga_akhir)
     WHERE id = $1 AND bengkel_id = $2 AND status = $3`,
    [id, bengkelId, dari, ke, hargaAkhir]
  );
  return rowCount > 0;
}

async function batalkan(id, penggunaId) {
  const { rowCount } = await pool.query(
    `UPDATE pesanan SET status = 'dibatalkan'
     WHERE id = $1 AND pengguna_id = $2 AND status IN ('diajukan', 'diterima')`,
    [id, penggunaId]
  );
  return rowCount > 0;
}

async function buatUlasan(id, penggunaId, rating, komentar) {
  const { rowCount } = await pool.query(
    `INSERT INTO ulasan (pesanan_id, rating, komentar)
     SELECT p.id, $3, $4 FROM pesanan p
     WHERE p.id = $1 AND p.pengguna_id = $2 AND p.status = 'selesai'
     ON CONFLICT (pesanan_id) DO NOTHING`,
    [id, penggunaId, rating, komentar || null]
  );
  return rowCount > 0;
}

module.exports = { buat, daftarPengguna, daftarBengkel, detail, item, ubahStatus, batalkan, buatUlasan };
