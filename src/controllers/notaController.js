const multer = require('multer');
const Pesanan = require('../models/pesanan');
const Nego = require('../models/nego');
const Pembayaran = require('../models/pembayaran');
const Berkas = require('../models/berkas');
const { uploadBukti } = require('../config/upload');
const { isiGambarValid } = require('../utils/gambar');
const { ambilDetail } = require('./pesananController');

function untuk(untukBengkel) {
  const dasar = untukBengkel ? '/bengkel/pesanan/' : '/pesanan/';

  async function tampil(res, p, { error = null, status = 200 } = {}) {
    const [item, rincian, pembayaran] = await Promise.all([Pesanan.item(p.id), Nego.rincian(p.id), Pembayaran.terakhir(p.id)]);
    res.status(status).render('pesanan/nota', {
      title: 'Nota ' + p.kode,
      crumbs: untukBengkel
        ? [{ label: 'Dasbor', href: '/bengkel' }, { label: 'Pesanan', href: '/bengkel/pesanan' }, { label: p.kode, href: dasar + p.id }, { label: 'Nota' }]
        : [{ label: 'Beranda', href: '/' }, { label: 'Pesanan', href: '/pesanan' }, { label: p.kode, href: dasar + p.id }, { label: 'Nota' }],
      p, item, rincian, pembayaran, untukBengkel, dasar, error,
    });
  }

  return {
    lihat: async (req, res, next) => {
      try {
        const p = await ambilDetail(req, res, untukBengkel);
        if (!p) return;
        if (!['bayar', 'selesai'].includes(p.status)) return res.redirect(dasar + p.id);
        await tampil(res, p);
      } catch (err) { next(err); }
    },

    bayar: async (req, res, next) => {
      const file = req.file;
      try {
        const p = await ambilDetail(req, res, false);
        if (!p) return;
        if (req.galatUnggah) return tampil(res, p, { error: req.galatUnggah, status: 400 });
        if (!file) return tampil(res, p, { error: 'Pilih foto bukti bayar (JPG atau PNG).', status: 400 });
        if (!(await isiGambarValid(file))) {
          return tampil(res, p, { error: 'File harus berformat JPG atau PNG.', status: 400 });
        }
        const buktiPath = await Berkas.simpan(file, true);
        const ok = await Pembayaran.buat(p.id, req.session.user.id, buktiPath);
        if (!ok) {
          await Berkas.hapus(buktiPath);
          return tampil(res, p, { error: 'Bukti bayar tidak bisa dikirim untuk pesanan ini sekarang.', status: 409 });
        }
        res.redirect(dasar + p.id + '/nota');
      } catch (err) {
        next(err);
      }
    },

    tinjau: async (req, res, next) => {
      try {
        const p = await ambilDetail(req, res, true);
        if (!p) return;
        if (!['terima', 'tolak'].includes(req.body.aksi)) return res.redirect(dasar + p.id + '/nota');
        await Pembayaran.tinjau(p.id, p.bengkelId, req.body.aksi === 'terima');
        res.redirect(dasar + p.id + '/nota');
      } catch (err) { next(err); }
    },
  };
}

exports.pengguna = untuk(false);
exports.bengkel = untuk(true);

exports.unggah = (req, res, next) => {
  uploadBukti.single('bukti')(req, res, (err) => {
    if (err) {
      req.galatUnggah = err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE'
        ? 'Ukuran file maksimal 2 MB.'
        : 'File harus berformat JPG atau PNG.';
    }
    next();
  });
};

exports.bukti = async (req, res, next) => {
  try {
    const p = await Pesanan.detail(Number(req.params.id));
    const user = req.session.user;
    if (!p || (p.penggunaId !== user.id && p.bengkelUserId !== user.id)) return res.sendStatus(404);
    const pembayaran = await Pembayaran.terakhir(p.id);
    if (!pembayaran) return res.sendStatus(404);
    const berkas = await Berkas.ambil(Number(pembayaran.buktiPath.replace('berkas/', '')), { privat: true });
    if (!berkas) return res.sendStatus(404);
    res.set({ 'Content-Type': berkas.tipe, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=3600' });
    res.send(berkas.data);
  } catch (err) { next(err); }
};
