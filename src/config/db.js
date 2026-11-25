const { Pool } = require('pg');

// Satu pool dipakai bersama oleh semua model dan oleh penyimpanan sesi.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

pool.on('error', (err) => {
  console.error('Koneksi database bermasalah:', err.message);
});

module.exports = pool;
