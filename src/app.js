require('dotenv').config();

const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const pool = require('./config/db');

const app = express();

app.locals.rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');

if (!process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET belum diisi di file .env');
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');
app.set('layout extractScripts', true);

app.use(express.static(path.join(__dirname, '..', 'public')));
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
