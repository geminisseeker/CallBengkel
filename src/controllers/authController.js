const fs = require('fs/promises');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const pool = require('../config/db');
const { uploadBengkel } = require('../config/upload');
const User = require('../models/user');
const Bengkel = require('../models/bengkel');
const { halamanSetelahMasuk } = require('../middleware/auth');

const BCRYPT_COST = 10;
// Hash palsu untuk membandingkan kata sandi saat email tidak ditemukan,
// supaya waktu respons sama dan email yang terdaftar tidak bisa ditebak.
const HASH_PALSU = bcrypt.hashSync('kata-sandi-palsu', BCRYPT_COST);

const CRUMB_MASUK = [{ label: 'Beranda', href: '/' }, { label: 'Masuk' }];
const CRUMB_DAFTAR = [{ label: 'Beranda', href: '/' }, { label: 'Daftar' }];

function tampilMasuk(res, error, status = 200) {
  return res.status(status).render('auth/login', { title: 'Masuk', crumbs: CRUMB_MASUK, error });
}

function tampilDaftar(res, error, status = 200) {
  return res.status(status).render('auth/register', { title: 'Daftar', crumbs: CRUMB_DAFTAR, error });
}

// Ganti ID sesi saat masuk (cegah session fixation), lalu simpan data ringkas pengguna.
function mulaiSesi(req, user, bengkelTerverifikasi) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.user = { id: user.id, nama: user.nama, role: user.role, bengkelTerverifikasi };
      req.session.save((err2) => (err2 ? reject(err2) : resolve()));
    });
  });
}

async function hapusFile(daftar) {
  await Promise.all(daftar.filter(Boolean).map((f) => fs.unlink(f.path).catch(() => {})));
}

// ---------- Halaman ----------

exports.formMasuk = (req, res) => tampilMasuk(res, null);
exports.formDaftar = (req, res) => tampilDaftar(res, null);

// ---------- Masuk ----------

exports.masuk = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return tampilMasuk(res, 'Isi email dan kata sandi.', 400);

    const user = await User.cariByEmail(email);
    const cocok = await bcrypt.compare(password, user ? user.password_hash : HASH_PALSU);
    if (!user || !cocok) return tampilMasuk(res, 'Email atau kata sandi salah.', 401);

    let terverifikasi = false;
    if (user.role === 'bengkel') {
      const b = await Bengkel.cariByUserId(user.id);
      terverifikasi = !!b && b.status_validasi === 'terverifikasi';
    }

    await mulaiSesi(req, user, terverifikasi);
    res.redirect(halamanSetelahMasuk(req.session.user));
  } catch (err) {
    next(err);
  }
};

// ---------- Daftar ----------

// Menjalankan multer sambil menangkap galat unggahan supaya tampil sebagai pesan di form.
exports.unggahDaftar = (req, res, next) => {
  uploadBengkel.fields([{ name: 'foto_bengkel', maxCount: 1 }, { name: 'qris', maxCount: 1 }])(req, res, (err) => {
    if (!err) return next();
    const pesan = err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE'
      ? 'Ukuran file maksimal 2 MB.'
      : 'File harus berformat JPG atau PNG.';
    return tampilDaftar(res, pesan, 400);
  });
};

exports.daftar = async (req, res, next) => {
  const files = req.files || {};
  const foto = files.foto_bengkel && files.foto_bengkel[0];
  const qris = files.qris && files.qris[0];
  const gagal = async (pesan, status = 400) => {
    await hapusFile([foto, qris]);
    return tampilDaftar(res, pesan, status);
  };

  try {
    const b = req.body;
    const nama = String(b.nama || '').trim();
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    const telepon = String(b.telepon || '').trim();
    const peran = b.peran;

    // Peran "admin" tidak boleh dibuat lewat formulir daftar.
    if (!['pengguna', 'bengkel'].includes(peran)) return gagal('Pilih daftar sebagai pelanggan atau bengkel.');
    if (nama.length < 2 || nama.length > 100) return gagal('Nama harus 2 sampai 100 karakter.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) return gagal('Format email tidak valid.');
    if (password.length < 8) return gagal('Kata sandi minimal 8 karakter.');
    if (Buffer.byteLength(password) > 72) return gagal('Kata sandi terlalu panjang (maksimal 72 karakter).');
    if (telepon && !/^[0-9+\s-]{8,20}$/.test(telepon)) return gagal('Nomor telepon tidak valid.');

    let dataBengkel = null;
    if (peran === 'bengkel') {
      const namaUsaha = String(b.nama_usaha || '').trim();
      const alamat = String(b.alamat || '').trim();
      const kota = String(b.kota || '').trim();
      const deskripsi = String(b.deskripsi || '').trim();
      if (!namaUsaha || !alamat || !kota || !deskripsi) return gagal('Lengkapi data bengkel.');
      if (namaUsaha.length > 120 || alamat.length > 200 || kota.length > 80) return gagal('Data bengkel terlalu panjang.');
      if (!foto || !qris) return gagal('Unggah foto bengkel dan QRIS pembayaran.');
      dataBengkel = {
        namaUsaha, alamat, kota, deskripsi,
        fotoPath: 'bengkel/' + foto.filename,
        qrisPath: 'bengkel/' + qris.filename,
      };
    } else {
      await hapusFile([foto, qris]); // pelanggan tidak perlu file
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

    // Akun dan data bengkel disimpan bersama: berhasil semua atau batal semua.
    const client = await pool.connect();
    let user;
    try {
      await client.query('BEGIN');
      user = await User.buat({ nama, email, passwordHash, telepon, role: peran }, client);
      if (dataBengkel) await Bengkel.buat({ userId: user.id, ...dataBengkel }, client);
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      if (err.code === '23505') return gagal('Email sudah terdaftar. Coba masuk.', 409);
      throw err;
    } finally {
      client.release();
    }

    await mulaiSesi(req, user, false);
    res.redirect(halamanSetelahMasuk(req.session.user));
  } catch (err) {
    await hapusFile([foto, qris]);
    next(err);
  }
};

// ---------- Keluar ----------

exports.keluar = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
};
