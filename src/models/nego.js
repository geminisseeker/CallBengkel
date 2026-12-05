const pool = require('../config/db');
const { keadaan, periksaTawaran, hargaTengah } = require('../utils/nego');

async function rincian(pesananId) {
  const { rows } = await pool.query('SELECT nama, harga FROM rincian_biaya WHERE pesanan_id = $1 ORDER BY id', [pesananId]);
  return rows;
}

async function tawaran(pesananId) {
  const { rows } = await pool.query(
    'SELECT id, pihak, nominal, created_at AS dibuat FROM tawaran WHERE pesanan_id = $1 ORDER BY id',
    [pesananId]
  );
  return rows;
}

async function dalamTransaksi(kerja) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const hasil = await kerja(client);
    await client.query('COMMIT');
    return hasil;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function kunciNego(client, id, bengkelId = null) {
  const { rows } = await client.query(
    `SELECT id, status, harga_sementara AS "hargaSementara" FROM pesanan
     WHERE id = $1 AND ($2::int IS NULL OR bengkel_id = $2) FOR UPDATE`,
    [id, bengkelId]
  );
  return rows[0] && rows[0].status === 'nego' ? rows[0] : null;
}

async function ambilTawaran(client, id) {
  const { rows } = await client.query('SELECT pihak, nominal FROM tawaran WHERE pesanan_id = $1 ORDER BY id', [id]);
  return rows;
}

async function kirimRincian(id, bengkelId, daftar) {
  return dalamTransaksi(async (client) => {
    const { rows } = await client.query(
      `SELECT id FROM pesanan WHERE id = $1 AND bengkel_id = $2 AND status = 'dikerjakan' FOR UPDATE`,
      [id, bengkelId]
    );
    if (!rows[0]) return false;
    await client.query('DELETE FROM rincian_biaya WHERE pesanan_id = $1', [id]);
    for (const r of daftar) {
      await client.query('INSERT INTO rincian_biaya (pesanan_id, nama, harga) VALUES ($1, $2, $3)', [id, r.nama, r.harga]);
    }
    await client.query(
      `UPDATE pesanan SET status = 'nego',
         harga_sementara = (SELECT COALESCE(SUM(harga), 0) FROM pesanan_item WHERE pesanan_id = $1)
                         + (SELECT COALESCE(SUM(harga), 0) FROM rincian_biaya WHERE pesanan_id = $1)
       WHERE id = $1`,
      [id]
    );
    return true;
  });
}

async function ajukanTawaran(id, pihak, nominal, bengkelId = null, penggunaId = null) {
  return dalamTransaksi(async (client) => {
    const p = await kunciNego(client, id, bengkelId);
    if (!p) return { error: 'Pesanan tidak sedang dalam negosiasi.' };
    if (penggunaId !== null) {
      const { rowCount } = await client.query('SELECT 1 FROM pesanan WHERE id = $1 AND pengguna_id = $2', [id, penggunaId]);
      if (!rowCount) return { error: 'Pesanan tidak ditemukan.' };
    }
    const daftar = await ambilTawaran(client, id);
    const error = periksaTawaran(p.hargaSementara, daftar, pihak, nominal);
    if (error) return { error };

    await client.query('INSERT INTO tawaran (pesanan_id, pihak, nominal) VALUES ($1, $2, $3)', [id, pihak, nominal]);
    daftar.push({ pihak, nominal });

    if (keadaan(p.hargaSementara, daftar).buntu) {
      await client.query(`UPDATE pesanan SET status = 'bayar', harga_akhir = $2 WHERE id = $1`, [id, hargaTengah(daftar)]);
      return { sepakat: true, buntu: true };
    }
    return { sepakat: false };
  });
}

async function setujui(id, pihak, bengkelId = null, penggunaId = null) {
  return dalamTransaksi(async (client) => {
    const p = await kunciNego(client, id, bengkelId);
    if (!p) return { error: 'Pesanan tidak sedang dalam negosiasi.' };
    if (penggunaId !== null) {
      const { rowCount } = await client.query('SELECT 1 FROM pesanan WHERE id = $1 AND pengguna_id = $2', [id, penggunaId]);
      if (!rowCount) return { error: 'Pesanan tidak ditemukan.' };
    }
    const k = keadaan(p.hargaSementara, await ambilTawaran(client, id));
    if (k.giliran !== pihak || k.hargaDisetujui === null) return { error: 'Belum giliranmu.' };
    await client.query(`UPDATE pesanan SET status = 'bayar', harga_akhir = $2 WHERE id = $1`, [id, k.hargaDisetujui]);
    return { sepakat: true };
  });
}

module.exports = { rincian, tawaran, kirimRincian, ajukanTawaran, setujui };
