const Bengkel = require('../models/bengkel');
const Layanan = require('../models/layanan');
const { KATEGORI, KELAS_CC } = require('../config/konstanta');

const pilihDari = (nilai, daftar) => (daftar.includes(nilai) ? nilai : '');
const HARGA_MAKS = 100000000;

async function bengkelSaya(req, res) {
  const b = await Bengkel.cariByUserId(req.session.user.id);
  if (!b || b.status_validasi !== 'terverifikasi') {
    res.redirect('/bengkel/status');
    return null;
  }
  return b;
}

function periksaForm(body) {
  const data = {
    nama: String(body.nama || '').trim(),
    kategori: String(body.kategori || ''),
    kelasCc: String(body.kelas_cc || ''),
    deskripsi: String(body.deskripsi || '').trim(),
    harga: String(body.harga || '').trim() === '' ? NaN : Number(body.harga),
  };
  if (data.nama.length < 2 || data.nama.length > 100) return { error: 'Nama layanan harus 2 sampai 100 karakter.', data };
  if (!KATEGORI.includes(data.kategori)) return { error: 'Pilih kategori yang tersedia.', data };
  if (!KELAS_CC.includes(data.kelasCc)) return { error: 'Pilih varian cc yang tersedia.', data };
  if (!Number.isInteger(data.harga) || data.harga < 0 || data.harga > HARGA_MAKS) {
    return { error: 'Harga harus bilangan bulat antara 0 dan 100.000.000.', data };
  }
  if (data.deskripsi.length > 120) return { error: 'Deskripsi maksimal 120 karakter.', data };
  return { data };
}

async function tampil(req, res, { diubah = null, error = null, isian = null, status = 200 } = {}) {
  const b = await bengkelSaya(req, res);
  if (!b) return;
  const kategori = pilihDari(req.query.kategori, KATEGORI);
  const kelasCc = pilihDari(req.query.cc, KELAS_CC);
  const daftar = await Layanan.daftarByBengkel(b.id, { kategori, kelasCc });

  res.status(status).render('bengkel/katalog', {
    title: 'Kelola katalog',
    crumbs: [{ label: 'Dasbor', href: '/bengkel' }, { label: 'Katalog' }],
    daftar, kategori, kelasCc, diubah, error, isian, KATEGORI, KELAS_CC,
  });
}

exports.daftar = async (req, res, next) => {
  try {
    let diubah = null;
    if (req.query.ubah) {
      const b = await Bengkel.cariByUserId(req.session.user.id);
      if (b) diubah = await Layanan.cariMilik(Number(req.query.ubah) || 0, b.id);
    }
    await tampil(req, res, { diubah });
  } catch (err) { next(err); }
};

exports.tambah = async (req, res, next) => {
  try {
    const b = await bengkelSaya(req, res);
    if (!b) return;
    const { data, error } = periksaForm(req.body);
    if (error) return tampil(req, res, { error, isian: data, status: 400 });
    await Layanan.buat(b.id, data);
    res.redirect('/bengkel/katalog');
  } catch (err) { next(err); }
};

exports.ubah = async (req, res, next) => {
  try {
    const b = await bengkelSaya(req, res);
    if (!b) return;
    const id = Number(req.params.id);
    const layanan = await Layanan.cariMilik(id, b.id);
    if (!layanan) return res.redirect('/bengkel/katalog');

    const { data, error } = periksaForm(req.body);
    if (error) return tampil(req, res, { diubah: layanan, error, isian: data, status: 400 });
    await Layanan.ubah(id, b.id, data);
    res.redirect('/bengkel/katalog');
  } catch (err) { next(err); }
};

exports.hapus = async (req, res, next) => {
  try {
    const b = await bengkelSaya(req, res);
    if (!b) return;
    await Layanan.hapus(Number(req.params.id), b.id);
    res.redirect('/bengkel/katalog');
  } catch (err) { next(err); }
};
