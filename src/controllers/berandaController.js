const Bengkel = require('../models/bengkel');
const { KATEGORI, KELAS_CC, KECAMATAN } = require('../config/konstanta');

const pilihDari = (nilai, daftar) => (daftar.includes(nilai) ? nilai : '');

exports.beranda = async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim().slice(0, 80);
    const kategori = pilihDari(req.query.kategori, KATEGORI);
    const lokasi = pilihDari(req.query.lokasi, KECAMATAN) || KECAMATAN[0];
    const semuaLokasi = lokasi === KECAMATAN[0];

    const bengkel = await Bengkel.cari({
      q,
      kategori: kategori || null,
      kecamatan: semuaLokasi ? null : lokasi,
    });

    res.render('home', {
      title: 'Beranda',
      crumbs: [{ label: 'Beranda' }],
      bengkel, q, kategori, lokasi,
      adaPencarian: Boolean(q || kategori || !semuaLokasi),
      KATEGORI, KECAMATAN,
    });
  } catch (err) {
    next(err);
  }
};

exports.detailBengkel = async (req, res, next) => {
  try {
    const b = await Bengkel.detailPublik(Number(req.params.id));
    if (!b) {
      return res.status(404).render('404', {
        title: 'Tidak ditemukan',
        crumbs: [{ label: 'Beranda', href: '/' }, { label: 'Tidak ditemukan' }],
      });
    }
    const [layanan, ulasan] = await Promise.all([Bengkel.layananPublik(b.id), Bengkel.ulasanPublik(b.id)]);
    const kelasCc = KELAS_CC.filter((c) => layanan.some((l) => l.kelasCc === c));

    res.render('bengkel/detail', {
      title: b.nama,
      crumbs: [{ label: 'Beranda', href: '/' }, { label: b.nama }],
      b, layanan, ulasan, kelasCc, KELAS_CC,
    });
  } catch (err) {
    next(err);
  }
};
