const Bengkel = require('../models/bengkel');
const Pesanan = require('../models/pesanan');
const pool = require('../config/db');
const User = require('../models/user');
const Nego = require('../models/nego');

const daftarId = (nilai) => []
  .concat(nilai || [])
  .map(Number)
  .filter((n) => Number.isInteger(n) && n > 0)
  .slice(0, 20);

async function layananDipilih(bengkelId, ids) {
  if (!ids.length) return [];
  const { rows } = await pool.query(
    `SELECT id, nama, kelas_cc AS "kelasCc", harga FROM layanan
     WHERE bengkel_id = $1 AND id = ANY($2::int[]) ORDER BY id`,
    [bengkelId, ids]
  );
  return rows;
}

function tampilForm(res, { b, layanan, isian, error = null, status = 200 }) {
  res.status(status).render('pesanan/baru', {
    title: 'Ajukan pesanan',
    crumbs: [{ label: 'Beranda', href: '/' }, { label: b.nama, href: '/bengkel/' + b.id }, { label: 'Ajukan pesanan' }],
    b, layanan, isian, error,
    total: layanan.reduce((n, l) => n + l.harga, 0),
  });
}

exports.formBaru = async (req, res, next) => {
  try {
    const b = await Bengkel.detailPublik(Number(req.query.bengkel));
    if (!b) return res.redirect('/');
    const layanan = await layananDipilih(b.id, daftarId(req.query.layanan));
    if (!layanan.length) return res.redirect('/bengkel/' + b.id);
    const pengguna = await User.cariById(req.session.user.id);
    tampilForm(res, { b, layanan, isian: { motor: '', alamat: pengguna.alamatDefault || '' } });
  } catch (err) { next(err); }
};

exports.buat = async (req, res, next) => {
  try {
    const b = await Bengkel.detailPublik(Number(req.body.bengkel));
    if (!b) return res.redirect('/');
    const layanan = await layananDipilih(b.id, daftarId(req.body.layanan));
    if (!layanan.length) return res.redirect('/bengkel/' + b.id);

    const isian = {
      motor: String(req.body.motor || '').trim(),
      alamat: String(req.body.alamat || '').trim(),
    };
    if (isian.motor.length < 2 || isian.motor.length > 80) {
      return tampilForm(res, { b, layanan, isian, error: 'Tulis jenis motor 2 sampai 80 karakter.', status: 400 });
    }
    if (isian.alamat.length < 5 || isian.alamat.length > 200) {
      return tampilForm(res, { b, layanan, isian, error: 'Alamat penjemputan 5 sampai 200 karakter.', status: 400 });
    }

    const pesanan = await Pesanan.buat({
      penggunaId: req.session.user.id,
      bengkelId: b.id,
      motor: isian.motor,
      alamat: isian.alamat,
      layanan,
    });
    res.redirect('/pesanan/' + pesanan.id);
  } catch (err) { next(err); }
};

exports.daftar = async (req, res, next) => {
  try {
    const aktif = req.query.tab !== 'riwayat';
    const pesanan = await Pesanan.daftarPengguna(req.session.user.id, aktif);
    res.render('pesanan/daftar', {
      title: 'Pesanan saya',
      crumbs: [{ label: 'Beranda', href: '/' }, { label: 'Pesanan' }],
      pesanan, aktif, basis: '/pesanan', untukBengkel: false,
    });
  } catch (err) { next(err); }
};

async function ambilDetail(req, res, untukBengkel) {
  const p = await Pesanan.detail(Number(req.params.id));
  const milik = p && (untukBengkel ? p.bengkelUserId === req.session.user.id : p.penggunaId === req.session.user.id);
  if (!milik) {
    res.status(404).render('404', {
      title: 'Tidak ditemukan',
      crumbs: [{ label: 'Beranda', href: '/' }, { label: 'Tidak ditemukan' }],
    });
    return null;
  }
  return p;
}

exports.detail = async (req, res, next) => {
  try {
    const p = await ambilDetail(req, res, false);
    if (!p) return;
    const [item, rincian] = await Promise.all([Pesanan.item(p.id), Nego.rincian(p.id)]);
    res.render('pesanan/detail', {
      title: 'Pesanan ' + p.kode,
      crumbs: [{ label: 'Beranda', href: '/' }, { label: 'Pesanan', href: '/pesanan' }, { label: p.kode }],
      p, item, rincian, untukBengkel: false, error: null,
    });
  } catch (err) { next(err); }
};

exports.batalkan = async (req, res, next) => {
  try {
    await Pesanan.batalkan(Number(req.params.id), req.session.user.id);
    res.redirect('/pesanan/' + Number(req.params.id));
  } catch (err) { next(err); }
};

function tampilUlasan(res, p, { error = null, isian = { rating: '', komentar: '' }, status = 200 }) {
  res.status(status).render('pesanan/ulasan', {
    title: 'Beri ulasan',
    crumbs: [{ label: 'Beranda', href: '/' }, { label: 'Pesanan', href: '/pesanan' }, { label: p.kode, href: '/pesanan/' + p.id }, { label: 'Ulasan' }],
    p, error, isian,
  });
}

exports.formUlasan = async (req, res, next) => {
  try {
    const p = await ambilDetail(req, res, false);
    if (!p) return;
    if (p.status !== 'selesai' || p.sudahUlasan) return res.redirect('/pesanan/' + p.id);
    tampilUlasan(res, p, {});
  } catch (err) { next(err); }
};

exports.simpanUlasan = async (req, res, next) => {
  try {
    const p = await ambilDetail(req, res, false);
    if (!p) return;
    if (p.status !== 'selesai' || p.sudahUlasan) return res.redirect('/pesanan/' + p.id);

    const rating = Number(req.body.rating);
    const komentar = String(req.body.komentar || '').trim();
    const isian = { rating: req.body.rating || '', komentar };
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return tampilUlasan(res, p, { error: 'Pilih jumlah bintang 1 sampai 5.', isian, status: 400 });
    }
    if (komentar.length > 500) {
      return tampilUlasan(res, p, { error: 'Komentar maksimal 500 karakter.', isian, status: 400 });
    }
    await Pesanan.buatUlasan(p.id, req.session.user.id, rating, komentar);
    res.redirect('/pesanan/' + p.id);
  } catch (err) { next(err); }
};

exports.ambilDetail = ambilDetail;
