require('dotenv').config();

const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const pool = require('./config/db');

const app = express();

app.locals.labelStatus = require('./config/konstanta').LABEL_STATUS;
app.locals.tanggal = (d) => new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' });
app.locals.rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');

if (!process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET belum diisi di file .env');
}

if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');
app.set('layout extractScripts', true);

app.use(express.static(path.join(__dirname, '..', 'public')));
app.get('/uploads/berkas/:id(\\d+)', async (req, res, next) => {
  try {
    const berkas = await require('./models/berkas').ambil(Number(req.params.id));
    if (!berkas) return res.sendStatus(404);
    res.set({ 'Content-Type': berkas.tipe, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=86400' });
    res.send(berkas.data);
  } catch (err) {
    next(err);
  }
});
app.use('/uploads/bengkel', express.static(path.join(__dirname, '..', 'uploads', 'bengkel')));
app.use(express.urlencoded({ extended: true }));

app.use(session({
  store: new PgSession({ pool, createTableIfMissing: true }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}));

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.currentPath = req.path;
  res.locals.title = 'CallBengkel';
  res.locals.crumbs = null;
  res.locals.error = null;
  next();
});

app.use('/', require('./routes/auth'));
app.use('/', require('./routes/pages'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Terjadi kesalahan di server.');
});

module.exports = app;
