require('dotenv').config();

const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const pool = require('./config/db');

const app = express();

if (!process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET belum diisi di file .env');
}

// Template: EJS + layout bersama (views/layouts/main.ejs)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');
app.set('layout extractScripts', true); // <script> di halaman dipindah ke akhir layout

app.use(express.static(path.join(__dirname, '..', 'public')));
// Hanya folder bengkel (foto + QRIS) yang boleh dibuka publik. Bukti bayar tidak.
app.use('/uploads/bengkel', express.static(path.join(__dirname, '..', 'uploads', 'bengkel')));
app.use(express.urlencoded({ extended: true }));

// Sesi login disimpan di PostgreSQL (tabel "session" dibuat otomatis).
app.use(session({
  store: new PgSession({ pool, createTableIfMissing: true }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 hari
  },
}));

// Nilai bawaan untuk semua view.
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.currentPath = req.path;
  res.locals.title = 'CallBengkel';
  res.locals.crumbs = null;
  res.locals.error = null;
  next();
});

app.use('/', require('./routes/index'));
app.use('/', require('./routes/auth'));

// Galat tak terduga: catat di terminal, tampilkan pesan umum ke pengguna.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Terjadi kesalahan di server.');
});

module.exports = app;
