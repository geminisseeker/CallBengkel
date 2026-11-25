const Bengkel = require('../models/bengkel');

// Halaman status validasi untuk akun bengkel yang belum disetujui admin aplikasi.
exports.statusValidasi = async (req, res, next) => {
  try {
    const bengkel = await Bengkel.cariByUserId(req.session.user.id);
    if (!bengkel) return res.redirect('/');

    // Sudah disetujui: perbarui sesi lalu lanjut. TODO: arahkan ke /bengkel (dasbor) kalau sudah dibuat.
    if (bengkel.status_validasi === 'terverifikasi') {
      req.session.user.bengkelTerverifikasi = true;
      return res.redirect('/');
    }

    res.render('bengkel/status-validasi', {
      title: bengkel.status_validasi === 'ditolak' ? 'Validasi ditolak' : 'Menunggu validasi',
      crumbs: [
        { label: 'Daftar bengkel', href: '/daftar?peran=bengkel' },
        { label: bengkel.status_validasi === 'ditolak' ? 'Validasi ditolak' : 'Menunggu validasi' },
      ],
      bengkel,
    });
  } catch (err) {
    next(err);
  }
};
