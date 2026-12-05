const Pesanan = require('../models/pesanan');
const Pesan = require('../models/pesan');

const TUTUP = ['selesai', 'ditolak', 'dibatalkan'];

async function akses(req, res, json = false) {
  const p = await Pesanan.detail(Number(req.params.id));
  const id = req.session.user.id;
  const pihak = p && (p.penggunaId === id ? 'pengguna' : p.bengkelUserId === id ? 'bengkel' : null);
  if (!pihak) {
    if (json) res.sendStatus(404);
    else {
      res.status(404).render('404', {
        title: 'Tidak ditemukan',
        crumbs: [{ label: 'Beranda', href: '/' }, { label: 'Tidak ditemukan' }],
      });
    }
    return null;
  }
  return { p, pihak };
}

const ringkas = (m, userId) => ({ id: m.id, nama: m.nama, isi: m.isi, dibuat: m.dibuat, saya: m.pengirimId === userId });

exports.halaman = async (req, res, next) => {
  try {
    const a = await akses(req, res);
    if (!a) return;
    const { p, pihak } = a;
    const dasar = pihak === 'bengkel' ? '/bengkel/pesanan/' : '/pesanan/';
    res.render('pesanan/chat', {
      title: 'Chat ' + p.kode,
      crumbs: pihak === 'bengkel'
        ? [{ label: 'Dasbor', href: '/bengkel' }, { label: 'Pesanan', href: '/bengkel/pesanan' }, { label: p.kode, href: dasar + p.id }, { label: 'Chat' }]
        : [{ label: 'Beranda', href: '/' }, { label: 'Pesanan', href: '/pesanan' }, { label: p.kode, href: dasar + p.id }, { label: 'Chat' }],
      p, pihak, dasar, tutup: TUTUP.includes(p.status),
    });
  } catch (err) { next(err); }
};

exports.ambil = async (req, res, next) => {
  try {
    const a = await akses(req, res, true);
    if (!a) return;
    const setelah = Math.max(Number(req.query.setelah) || 0, 0);
    const daftar = await Pesan.daftar(a.p.id, setelah);
    res.set('Cache-Control', 'no-store');
    res.json({ pesan: daftar.map((m) => ringkas(m, req.session.user.id)), tutup: TUTUP.includes(a.p.status) });
  } catch (err) { next(err); }
};

exports.kirim = async (req, res, next) => {
  try {
    const a = await akses(req, res, true);
    if (!a) return;
    if (TUTUP.includes(a.p.status)) return res.status(409).json({ error: 'Chat sudah ditutup.' });
    const isi = String(req.body.isi || '').trim();
    if (!isi || isi.length > 500) return res.status(400).json({ error: 'Pesan 1 sampai 500 karakter.' });
    const m = await Pesan.kirim(a.p.id, req.session.user.id, isi);
    res.status(201).json({ pesan: ringkas(m, req.session.user.id) });
  } catch (err) { next(err); }
};
