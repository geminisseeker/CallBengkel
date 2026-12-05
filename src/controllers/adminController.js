const Bengkel = require('../models/bengkel');

const CRUMB = [{ label: 'Admin', href: '/admin/validasi' }, { label: 'Validasi bengkel' }];

exports.beranda = (req, res) => res.redirect('/admin/validasi');

exports.daftar = async (req, res, next) => {
  try {
    const status = ['menunggu', 'ditolak'].includes(req.query.status) ? req.query.status : 'menunggu';
    const bengkel = await Bengkel.daftarValidasi(status);
    res.render('admin/validasi', { title: 'Validasi bengkel', crumbs: CRUMB, bengkel, status });
  } catch (err) { next(err); }
};

async function tampilDetail(res, id, { error = null, status = 200 } = {}) {
  const b = await Bengkel.detailAdmin(id);
  if (!b) {
    return res.status(404).render('404', {
      title: 'Tidak ditemukan',
      crumbs: [{ label: 'Admin', href: '/admin/validasi' }, { label: 'Tidak ditemukan' }],
    });
  }
  res.status(status).render('admin/validasi-detail', {
    title: b.nama,
    crumbs: [{ label: 'Admin', href: '/admin/validasi' }, { label: 'Validasi bengkel', href: '/admin/validasi' }, { label: b.nama }],
    b, error,
  });
}

exports.detail = async (req, res, next) => {
  try { await tampilDetail(res, Number(req.params.id)); } catch (err) { next(err); }
};

exports.setujui = async (req, res, next) => {
  try {
    await Bengkel.tinjau(Number(req.params.id), 'terverifikasi', null);
    res.redirect('/admin/validasi');
  } catch (err) { next(err); }
};

exports.tolak = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const catatan = String(req.body.catatan || '').trim();
    if (catatan.length < 5 || catatan.length > 500) {
      return tampilDetail(res, id, { error: 'Tulis alasan penolakan 5 sampai 500 karakter.', status: 400 });
    }
    await Bengkel.tinjau(id, 'ditolak', catatan);
    res.redirect('/admin/validasi');
  } catch (err) { next(err); }
};
