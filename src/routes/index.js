const express = require('express');
const router = express.Router();

// Beranda sementara, supaya tautan "Beranda" di navbar dan breadcrumb ada tujuannya.
router.get('/', (req, res) => {
  res.render('index', {
    title: 'Beranda',
    crumbs: [{ label: 'Beranda' }],
  });
});

module.exports = router;
