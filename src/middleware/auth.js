// Wajib sudah masuk. Kalau belum, arahkan ke halaman masuk.
function requireLogin(req, res, next) {
  if (req.session.user) return next();
  res.redirect('/masuk');
}

// Untuk halaman masuk dan daftar: pengguna yang sudah masuk tidak perlu melihatnya lagi.
function requireGuest(req, res, next) {
  if (!req.session.user) return next();
  res.redirect(halamanSetelahMasuk(req.session.user));
}

// Tujuan setelah masuk, sesuai peran.
// TODO: ganti '/' dengan /bengkel (dasbor) dan /admin/validasi kalau halamannya sudah ada.
function halamanSetelahMasuk(user) {
  if (user.role === 'bengkel' && !user.bengkelTerverifikasi) return '/bengkel/status';
  return '/';
}

module.exports = { requireLogin, requireGuest, halamanSetelahMasuk };
