const express = require('express');
const router = express.Router();
const { requireRole } = require('../middleware/role');
const beranda = require('../controllers/berandaController');
const katalog = require('../controllers/katalogController');
const profil = require('../controllers/profilController');

router.get('/', beranda.beranda);
router.get('/bengkel/:id(\\d+)', beranda.detailBengkel);

const bengkel = requireRole('bengkel');
router.get('/bengkel/katalog', bengkel, katalog.daftar);
router.post('/bengkel/katalog', bengkel, katalog.tambah);
router.post('/bengkel/katalog/:id(\\d+)/ubah', bengkel, katalog.ubah);
router.post('/bengkel/katalog/:id(\\d+)/hapus', bengkel, katalog.hapus);

router.get('/profil', requireRole('pengguna'), profil.lihat);
router.post('/profil', requireRole('pengguna'), profil.unggah, profil.simpan);
router.get('/bengkel/profil', bengkel, profil.lihat);
router.post('/bengkel/profil', bengkel, profil.unggah, profil.simpan);

module.exports = router;
