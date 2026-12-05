const pool = require('../config/db');

async function daftar(pesananId, setelahId = 0) {
  const { rows } = await pool.query(
    `SELECT m.id, m.pengirim_id AS "pengirimId", u.nama, m.isi, m.created_at AS dibuat
     FROM pesan m JOIN users u ON u.id = m.pengirim_id
     WHERE m.pesanan_id = $1 AND m.id > $2
     ORDER BY m.id
     LIMIT 100`,
    [pesananId, setelahId]
  );
  return rows;
}

async function kirim(pesananId, pengirimId, isi) {
  const { rows } = await pool.query(
    `WITH baru AS (
       INSERT INTO pesan (pesanan_id, pengirim_id, isi) VALUES ($1, $2, $3)
       RETURNING id, pengirim_id, isi, created_at
     )
     SELECT baru.id, baru.pengirim_id AS "pengirimId", u.nama, baru.isi, baru.created_at AS dibuat
     FROM baru JOIN users u ON u.id = baru.pengirim_id`,
    [pesananId, pengirimId, isi]
  );
  return rows[0];
}

module.exports = { daftar, kirim };
