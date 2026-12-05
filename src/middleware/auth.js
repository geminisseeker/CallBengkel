function requireLogin(req, res, next) {
  if (req.session.user) return next();
  res.redirect('/masuk');
}

function requireGuest(req, res, next) {
  if (!req.session.user) return next();
  res.redirect(halamanSetelahMasuk(req.session.user));
}

function halamanSetelahMasuk(user) {
  if (user.role === 'admin') return '/admin/validasi';
  if (user.role === 'bengkel' && !user.bengkelTerverifikasi) return '/bengkel/status';
  return '/';
}

module.exports = { requireLogin, requireGuest, halamanSetelahMasuk };
