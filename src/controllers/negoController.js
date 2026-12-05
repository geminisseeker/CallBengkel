const Pesanan = require('../models/pesanan');
const Nego = require('../models/nego');
const { keadaan, MAKS_TAWARAN } = require('../utils/nego');
const { ambilDetail } = require('./pesananController');

function untuk(untukBengkel) {
  const pihak = untukBengkel ? 'bengkel' : 'pengguna';
  const dasar = untukBengkel ? '/bengkel/pesanan/' : '/pesanan/';

  async function tampil(res, p, { error = null, status = 200 } = {}) {
    const [item, rincian, tawaran] = await Promise.all([Pesanan.item(p.id), Nego.rincian(p.id), Nego.tawaran(p.id)]);
    res.status(status).render('pesanan/nego', {
      title: 'Negosiasi ' + p.kode,
      crumbs: untukBengkel
        ? [{ label: 'Dasbor', href: '/bengkel' }, { label: 'Pesanan', href: '/bengkel/pesanan' }, { label: p.kode, href: dasar + p.id }, { label: 'Negosiasi' }]
        : [{ label: 'Beranda', href: '/' }, { label: 'Pesanan', href: '/pesanan' }, { label: p.kode, href: dasar + p.id }, { label: 'Negosiasi' }],
      p, item, rincian, tawaran, k: keadaan(p.hargaSementara, tawaran),
      pihak, untukBengkel, dasar, MAKS_TAWARAN, error,
    });
  }

  const lanjut = (res, p) => res.redirect(dasar + p.id + (p.status === 'bayar' || p.status === 'selesai' ? '/nota' : ''));

  return {
    lihat: async (req, res, next) => {
      try {
        const p = await ambilDetail(req, res, untukBengkel);
        if (!p) return;
        if (p.status !== 'nego') return lanjut(res, p);
        await tampil(res, p);
      } catch (err) { next(err); }
    },

    tawar: async (req, res, next) => {
      try {
        const p = await ambilDetail(req, res, untukBengkel);
        if (!p) return;
        const mentah = String(req.body.nominal || '').trim();
        const nominal = mentah === '' ? NaN : Number(mentah);
        const hasil = await Nego.ajukanTawaran(
          p.id, pihak, nominal,
          untukBengkel ? p.bengkelId : null,
          untukBengkel ? null : p.penggunaId
        );
        if (hasil.error) return tampil(res, p, { error: hasil.error, status: 400 });
        res.redirect(dasar + p.id + (hasil.sepakat ? '/nota' : '/nego'));
      } catch (err) { next(err); }
    },

    setuju: async (req, res, next) => {
      try {
        const p = await ambilDetail(req, res, untukBengkel);
        if (!p) return;
        const hasil = await Nego.setujui(
          p.id, pihak,
          untukBengkel ? p.bengkelId : null,
          untukBengkel ? null : p.penggunaId
        );
        if (hasil.error) return tampil(res, p, { error: hasil.error, status: 400 });
        res.redirect(dasar + p.id + '/nota');
      } catch (err) { next(err); }
    },
  };
}

module.exports = { pengguna: untuk(false), bengkel: untuk(true) };
