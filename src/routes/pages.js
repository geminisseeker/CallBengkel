const express = require('express');
const router = express.Router();
const { requireRole } = require('../middleware/role');
const beranda = require('../controllers/berandaController');
const katalog = require('../controllers/katalogController');
const profil = require('../controllers/profilController');
const pesanan = require('../controllers/pesananController');
const pesananBengkel = require('../controllers/pesananBengkelController');
const admin = require('../controllers/adminController');
const nego = require('../controllers/negoController');
const nota = require('../controllers/notaController');
const chat = require('../controllers/chatController');

router.get('/', beranda.beranda);
router.get('/bengkel/:id(\\d+)', beranda.detailBengkel);

const bengkel = requireRole('bengkel');
router.get('/bengkel/katalog', bengkel, katalog.daftar);
router.post('/bengkel/katalog', bengkel, katalog.tambah);
router.post('/bengkel/katalog/:id(\\d+)/ubah', bengkel, katalog.ubah);
router.post('/bengkel/katalog/:id(\\d+)/hapus', bengkel, katalog.hapus);

const pengguna = requireRole('pengguna');
router.get('/pesanan/baru', pengguna, pesanan.formBaru);
router.post('/pesanan', pengguna, pesanan.buat);
router.get('/pesanan', pengguna, pesanan.daftar);
router.get('/pesanan/:id(\\d+)', pengguna, pesanan.detail);
router.post('/pesanan/:id(\\d+)/batal', pengguna, pesanan.batalkan);
router.get('/pesanan/:id(\\d+)/ulasan', pengguna, pesanan.formUlasan);
router.post('/pesanan/:id(\\d+)/ulasan', pengguna, pesanan.simpanUlasan);

router.get('/bengkel', bengkel, pesananBengkel.dasbor);
router.get('/bengkel/pesanan', bengkel, pesananBengkel.daftar);
router.get('/bengkel/pesanan/:id(\\d+)', bengkel, pesananBengkel.detail);
router.post('/bengkel/pesanan/:id(\\d+)/status', bengkel, pesananBengkel.ubahStatus);

router.get('/pesanan/:id(\\d+)/nego', pengguna, nego.pengguna.lihat);
router.post('/pesanan/:id(\\d+)/nego', pengguna, nego.pengguna.tawar);
router.post('/pesanan/:id(\\d+)/nego/setuju', pengguna, nego.pengguna.setuju);
router.get('/pesanan/:id(\\d+)/nota', pengguna, nota.pengguna.lihat);
router.post('/pesanan/:id(\\d+)/bayar', pengguna, nota.unggah, nota.pengguna.bayar);

router.post('/bengkel/pesanan/:id(\\d+)/rincian', bengkel, pesananBengkel.kirimRincian);
router.get('/bengkel/pesanan/:id(\\d+)/nego', bengkel, nego.bengkel.lihat);
router.post('/bengkel/pesanan/:id(\\d+)/nego', bengkel, nego.bengkel.tawar);
router.post('/bengkel/pesanan/:id(\\d+)/nego/setuju', bengkel, nego.bengkel.setuju);
router.get('/bengkel/pesanan/:id(\\d+)/nota', bengkel, nota.bengkel.lihat);
router.post('/bengkel/pesanan/:id(\\d+)/pembayaran', bengkel, nota.bengkel.tinjau);

const peserta = requireRole('pengguna', 'bengkel');
router.get('/chat/:id(\\d+)', peserta, chat.halaman);
router.get('/chat/:id(\\d+)/pesan', peserta, chat.ambil);
router.post('/chat/:id(\\d+)/pesan', peserta, chat.kirim);
router.get('/bukti/:id(\\d+)', peserta, nota.bukti);

const adminSaja = requireRole('admin');
router.get('/admin', adminSaja, admin.beranda);
router.get('/admin/validasi', adminSaja, admin.daftar);
router.get('/admin/validasi/:id(\\d+)', adminSaja, admin.detail);
router.post('/admin/validasi/:id(\\d+)/setujui', adminSaja, admin.setujui);
router.post('/admin/validasi/:id(\\d+)/tolak', adminSaja, admin.tolak);

router.get('/profil', requireRole('pengguna'), profil.lihat);
router.post('/profil', requireRole('pengguna'), profil.unggah, profil.simpan);
router.get('/bengkel/profil', bengkel, profil.lihat);
router.post('/bengkel/profil', bengkel, profil.unggah, profil.simpan);

module.exports = router;
