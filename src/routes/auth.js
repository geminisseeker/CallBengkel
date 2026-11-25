const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');
const bengkel = require('../controllers/bengkelController');
const { requireGuest, requireLogin } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

router.get('/masuk', requireGuest, auth.formMasuk);
router.post('/masuk', requireGuest, auth.masuk);

router.get('/daftar', requireGuest, auth.formDaftar);
router.post('/daftar', requireGuest, auth.unggahDaftar, auth.daftar);

// Keluar memakai POST (tombol di navbar), bukan GET, supaya tidak bisa dipicu dari tautan lain.
router.post('/keluar', requireLogin, auth.keluar);

router.get('/bengkel/status', requireRole('bengkel'), bengkel.statusValidasi);

module.exports = router;
