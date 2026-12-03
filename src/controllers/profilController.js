const fs = require('fs/promises');
const path = require('path');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const pool = require('../config/db');
const { uploadBengkel } = require('../config/upload');
const { KECAMATAN } = require('../config/konstanta');
const User = require('../models/user');
const Bengkel = require('../models/bengkel');

const BCRYPT_COST = 10;
const FOLDER_UPLOAD = path.join(__dirname, '..', '..', 'uploads');

async function hapusFile(daftar) {
  await Promise.all(daftar.filter(Boolean).map((f) => fs.unlink(f.path).catch(() => {})));
}

async function hapusLama(pathRelatif) {
  if (!pathRelatif) return;
  const penuh = path.join(FOLDER_UPLOAD, pathRelatif);
  if (!penuh.startsWith(path.join(FOLDER_UPLOAD, 'bengkel') + path.sep)) return;
  await fs.unlink(penuh).catch(() => {});
}

async function isiGambarValid(file) {
  const fh = await fs.open(file.path, 'r');
  try {
    const buf = Buffer.alloc(4);
    await fh.read(buf, 0, 4, 0);
    return (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) || buf.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  } finally {
    await fh.close();
  }
}

async function muatData(req) {
  const user = await User.cariById(req.session.user.id);
  const usaha = req.session.user.role === 'bengkel' ? await Bengkel.cariByUserId(user.id) : null;
  return { user, usaha };
}

async function tampil(req, res, { error = null, ok = false, isian = null, status = 200 } = {}) {
  const { user, usaha } = await muatData(req);
  const bengkel = req.session.user.role === 'bengkel';
  res.status(status).render('profil', {
    title: 'Profil',
    crumbs: bengkel
      ? [{ label: 'Dasbor', href: '/bengkel' }, { label: 'Profil' }]
      : [{ label: 'Beranda', href: '/' }, { label: 'Profil' }],
    bengkel, user, usaha, isian, error, ok, KECAMATAN,
  });
}

exports.lihat = async (req, res, next) => {
  try {
    await tampil(req, res, { ok: req.query.ok === '1' });
  } catch (err) { next(err); }
};

exports.unggah = (req, res, next) => {
  uploadBengkel.fields([{ name: 'foto', maxCount: 1 }, { name: 'qris', maxCount: 1 }])(req, res, async (err) => {
    if (!err) return next();
    const pesan = err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE'
      ? 'Ukuran file maksimal 2 MB.'
      : 'File harus berformat JPG atau PNG.';
    try { await tampil(req, res, { error: pesan, status: 400 }); } catch (e) { next(e); }
  });
};

exports.simpan = async (req, res, next) => {
  const files = req.files || {};
  const foto = files.foto && files.foto[0];
  const qris = files.qris && files.qris[0];
  const adalahBengkel = req.session.user.role === 'bengkel';

  try {
    const b = req.body;
    const isian = {
      nama: String(b.nama || '').trim(),
      telepon: String(b.telepon || '').trim(),
      alamatDefault: String(b.alamat_default || '').trim(),
      usaha: {
        nama_usaha: String(b.nama_usaha || '').trim(),
        alamat: String(b.alamat || '').trim(),
        kota: String(b.kota || '').trim(),
        kecamatan: String(b.kecamatan || '').trim(),
        deskripsi: String(b.deskripsi || '').trim(),
      },
    };
    const password = String(b.password || '');

    const gagal = async (pesan) => {
      await hapusFile([foto, qris]);
      return tampil(req, res, { error: pesan, isian, status: 400 });
    };

    if (isian.nama.length < 2 || isian.nama.length > 100) return gagal('Nama harus 2 sampai 100 karakter.');
    if (isian.telepon && !/^[0-9+\s-]{8,20}$/.test(isian.telepon)) return gagal('Nomor telepon tidak valid.');
    if (password && password.length < 8) return gagal('Kata sandi baru minimal 8 karakter.');
    if (Buffer.byteLength(password) > 72) return gagal('Kata sandi terlalu panjang (maksimal 72 karakter).');
    if (!adalahBengkel && isian.alamatDefault.length > 200) return gagal('Alamat maksimal 200 karakter.');

    if (adalahBengkel) {
      const u = isian.usaha;
      if (!u.nama_usaha || !u.alamat || !u.kota || !u.deskripsi) return gagal('Lengkapi data usaha.');
      if (u.nama_usaha.length > 120 || u.alamat.length > 200 || u.kota.length > 80) return gagal('Data usaha terlalu panjang.');
      if (u.kecamatan && !KECAMATAN.slice(1).includes(u.kecamatan)) return gagal('Pilih kecamatan yang tersedia.');
      for (const f of [foto, qris]) {
        if (f && !(await isiGambarValid(f))) return gagal('File harus berformat JPG atau PNG.');
      }
    } else {
      await hapusFile([foto, qris]);
    }

    const passwordHash = password ? await bcrypt.hash(password, BCRYPT_COST) : null;

    const client = await pool.connect();
    let lama = null;
    try {
      await client.query('BEGIN');
      await User.ubahProfil(req.session.user.id, {
        nama: isian.nama, telepon: isian.telepon, passwordHash,
        alamatDefault: adalahBengkel ? undefined : isian.alamatDefault,
      }, client);
      if (adalahBengkel) {
        const sebelum = await Bengkel.cariByUserId(req.session.user.id, client);
        lama = { foto: sebelum && sebelum.foto_path, qris: sebelum && sebelum.qris_path };
        const u = isian.usaha;
        await Bengkel.ubahProfil(req.session.user.id, {
          namaUsaha: u.nama_usaha, alamat: u.alamat, kota: u.kota, kecamatan: u.kecamatan, deskripsi: u.deskripsi,
          fotoPath: foto ? 'bengkel/' + foto.filename : null,
          qrisPath: qris ? 'bengkel/' + qris.filename : null,
        }, client);
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      await hapusFile([foto, qris]);
      throw err;
    } finally {
      client.release();
    }

    if (lama) {
      if (foto) await hapusLama(lama.foto);
      if (qris) await hapusLama(lama.qris);
    }

    req.session.user.nama = isian.nama;
    req.session.save((err) => (err ? next(err) : res.redirect((adalahBengkel ? '/bengkel/profil' : '/profil') + '?ok=1')));
  } catch (err) {
    await hapusFile([foto, qris]);
    next(err);
  }
};
