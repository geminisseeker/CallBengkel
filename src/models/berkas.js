const pool = require('../config/db');

const TIPE = { 0xff: 'image/jpeg', 0x89: 'image/png' };

async function simpan(file, privat = false, db = pool) {
  const { rows } = await db.query(
    'INSERT INTO berkas (tipe, data, privat) VALUES ($1, $2, $3) RETURNING id',
    [TIPE[file.buffer[0]] || file.mimetype, file.buffer, privat]
  );
  return 'berkas/' + rows[0].id;
}

async function ambil(id, { privat = false } = {}) {
  const { rows } = await pool.query(
    'SELECT tipe, data FROM berkas WHERE id = $1 AND privat = $2',
    [id, privat]
  );
  return rows[0] || null;
}

async function hapus(path, db = pool) {
  const id = Number(String(path || '').replace('berkas/', ''));
  if (!Number.isInteger(id) || id <= 0) return;
  await db.query('DELETE FROM berkas WHERE id = $1', [id]);
}

module.exports = { simpan, ambil, hapus };
