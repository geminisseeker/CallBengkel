const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const BOLEH = { 'image/jpeg': '.jpg', 'image/png': '.png' };

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads', 'bengkel'),
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + crypto.randomBytes(6).toString('hex') + BOLEH[file.mimetype]);
  },
});

const uploadBengkel = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 2 },
  fileFilter: (req, file, cb) => {
    if (BOLEH[file.mimetype]) return cb(null, true);
    cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', file.fieldname));
  },
});

module.exports = { uploadBengkel };
