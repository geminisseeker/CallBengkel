const pool = require('../config/db');

// Nilai `db` boleh pool biasa atau client transaksi.
async function cariByEmail(email, db = pool) {
  const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0] || null;
}

async function buat({ nama, email, passwordHash, telepon, role }, db = pool) {
  const { rows } = await db.query(
    `INSERT INTO users (nama, email, password_hash, telepon, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, nama, email, role`,
    [nama, email, passwordHash, telepon || null, role]
  );
  return rows[0];
}

module.exports = { cariByEmail, buat };
