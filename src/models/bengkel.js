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

module.exports = { buat, cariByUserId };
