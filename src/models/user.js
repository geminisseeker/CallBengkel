const pool = require('../config/db');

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

async function cariById(id, db = pool) {
  const { rows } = await db.query(
    'SELECT id, nama, email, telepon, alamat_default AS "alamatDefault", role FROM users WHERE id = $1',
    [id]
  );
  return rows[0] || null;
}

async function ubahProfil(id, { nama, telepon, passwordHash, alamatDefault }, db = pool) {
  await db.query(
    `UPDATE users SET nama = $2, telepon = $3,
            password_hash = COALESCE($4, password_hash),
            alamat_default = CASE WHEN $6::boolean THEN $5 ELSE alamat_default END
     WHERE id = $1`,
    [id, nama, telepon || null, passwordHash || null, alamatDefault || null, alamatDefault !== undefined]
  );
}

module.exports.cariById = cariById;
module.exports.ubahProfil = ubahProfil;
