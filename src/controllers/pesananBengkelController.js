const Bengkel = require('../models/bengkel');
const Pesanan = require('../models/pesanan');
const Nego = require('../models/nego');
const { ambilDetail } = require('./pesananController');

const ALUR = {
  terima: ['diajukan', 'diterima'],
  tolak: ['diajukan', 'ditolak'],
  mulai: ['diterima', 'dikerjakan'],
};
const HARGA_MAKS = 100000000;

async function bengkelSaya(req, res) {
  const b = await Bengkel.cariByUserId(req.session.user.id);
  if (!b || b.status_validasi !== 'terverifikasi') {
    res.redirect('/bengkel/status');
    return null;
  }
  return b;
}

exports.dasbor = (req, res) => res.redirect('/bengkel/pesanan');

exports.daftar = async (req, res, next) => {
  try {
    const b = await bengkelSaya(req, res);
    if (!b) return;
    const aktif = req.query.tab !== 'riwayat';
    const pesanan = await Pesanan.daftarBengkel(b.id, aktif);
    res.render('pesanan/daftar', {
      title: 'Kelola pesanan',
      crumbs: [{ label: 'Dasbor', href: '/bengkel' }, { label: 'Pesanan' }],
      pesanan, aktif, basis: '/bengkel/pesanan', untukBengkel: true,
    });
  } catch (err) { next(err); }
};

async function tampilDetail(req, res, p, { error = null, status = 200 } = {}) {
  const [item, rincian] = await Promise.all([Pesanan.item(p.id), Nego.rincian(p.id)]);
  res.status(status).render('pesanan/detail', {
    title: 'Pesanan ' + p.kode,
    crumbs: [{ label: 'Dasbor', href: '/bengkel' }, { label: 'Pesanan', href: '/bengkel/pesanan' }, { label: p.kode }],
    p, item, rincian, untukBengkel: true, error,
  });
}

exports.detail = async (req, res, next) => {
  try {
    const b = await bengkelSaya(req, res);
    if (!b) return;
    const p = await ambilDetail(req, res, true);
    if (!p) return;
    await tampilDetail(req, res, p);
  } catch (err) { next(err); }
};

exports.ubahStatus = async (req, res, next) => {
  try {
    const b = await bengkelSaya(req, res);
    if (!b) return;
    const p = await ambilDetail(req, res, true);
    if (!p) return;

    const langkah = ALUR[req.body.aksi];
    if (!langkah) return res.redirect('/bengkel/pesanan/' + p.id);

    await Pesanan.ubahStatus(p.id, b.id, langkah[0], langkah[1]);
    res.redirect('/bengkel/pesanan/' + p.id);
  } catch (err) { next(err); }
};

exports.kirimRincian = async (req, res, next) => {
  try {
    const b = await bengkelSaya(req, res);
    if (!b) return;
    const p = await ambilDetail(req, res, true);
    if (!p) return;
    if (p.status !== 'dikerjakan') return res.redirect('/bengkel/pesanan/' + p.id);

    const nama = [].concat(req.body.nama || []);
    const harga = [].concat(req.body.harga || []);
    const daftar = [];
    for (let i = 0; i < Math.min(nama.length, 10); i++) {
      const n = String(nama[i] || '').trim();
      const hargaMentah = String(harga[i] || '').trim();
      if (!n && !hargaMentah) continue;
      const h = hargaMentah === '' ? NaN : Number(hargaMentah);
      if (!n || n.length > 100 || !Number.isInteger(h) || h < 0 || h > HARGA_MAKS) {
        return tampilDetail(req, res, p, { error: 'Isi nama part (maks 100 karakter) dan harga bilangan bulat 0 sampai 100.000.000.', status: 400 });
      }
      daftar.push({ nama: n, harga: h });
    }

    const ok = await Nego.kirimRincian(p.id, b.id, daftar);
    res.redirect('/bengkel/pesanan/' + p.id + (ok ? '/nego' : ''));
  } catch (err) { next(err); }
};
