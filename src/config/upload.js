const multer = require('multer');

const BOLEH = ['image/jpeg', 'image/png'];

const buat = (jumlah) => multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: jumlah },
  fileFilter: (req, file, cb) => {
    if (BOLEH.includes(file.mimetype)) return cb(null, true);
    cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', file.fieldname));
  },
});

module.exports = { uploadBengkel: buat(2), uploadBukti: buat(1) };
