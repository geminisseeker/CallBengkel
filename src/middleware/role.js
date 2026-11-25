// Batasi halaman untuk peran tertentu. Contoh: router.get('/x', requireRole('admin'), handler)
function requireRole(...peran) {
  return (req, res, next) => {
    const user = req.session.user;
    if (!user) return res.redirect('/masuk');
    if (!peran.includes(user.role)) return res.status(403).send('Kamu tidak punya akses ke halaman ini.');
    next();
  };
}

module.exports = { requireRole };
