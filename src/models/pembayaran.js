const pool = require('../config/db');

async function terakhir(pesananId) {
  const { rows } = await pool.query(
    `SELECT id, bukti_path AS "buktiPath", status, created_at AS dibuat
     FROM pembayaran WHERE pesanan_id = $1 ORDER BY id DESC LIMIT 1`,
    [pesananId]
  );
  return rows[0] || null;
}

async function buat(pesananId, penggunaId, buktiPath) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `SELECT id FROM pesanan WHERE id = $1 AND pengguna_id = $2 AND status = 'bayar' FOR UPDATE`,
      [pesananId, penggunaId]
    );
    if (!rows[0]) {
      await client.query('ROLLBACK');
      return false;
    }
    const { rowCount } = await client.query(
      `SELECT 1 FROM pembayaran WHERE pesanan_id = $1 AND status = 'menunggu'`,
      [pesananId]
    );
    if (rowCount) {
      await client.query('ROLLBACK');
      return false;
    }
    await client.query('INSERT INTO pembayaran (pesanan_id, bukti_path) VALUES ($1, $2)', [pesananId, buktiPath]);
    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function tinjau(pesananId, bengkelId, terima) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `SELECT id FROM pesanan WHERE id = $1 AND bengkel_id = $2 AND status = 'bayar' FOR UPDATE`,
      [pesananId, bengkelId]
    );
    if (!rows[0]) {
      await client.query('ROLLBACK');
      return false;
    }
    const { rowCount } = await client.query(
      `UPDATE pembayaran SET status = $2
       WHERE id = (SELECT id FROM pembayaran WHERE pesanan_id = $1 AND status = 'menunggu' ORDER BY id DESC LIMIT 1)`,
      [pesananId, terima ? 'diterima' : 'ditolak']
    );
    if (!rowCount) {
      await client.query('ROLLBACK');
      return false;
    }
    if (terima) await client.query(`UPDATE pesanan SET status = 'selesai' WHERE id = $1`, [pesananId]);
    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { terakhir, buat, tinjau };
