# CallBengkel

Aplikasi web bengkel panggilan. Montir datang, beres di tempat.

Stack: Node.js, Express, EJS, Tailwind CSS, PostgreSQL.

## Menjalankan

```bash
npm install
cp .env.example .env          # lalu isi DATABASE_URL dan SESSION_SECRET

createdb callbengkel
psql -d callbengkel -f database/schema.sql
psql -d callbengkel -f database/seed.sql

npm run build:css             # atau npm run dev:css di terminal terpisah
npm run dev                   # http://localhost:3000
```

## Akun contoh (kata sandi semua: `password123`)

| Peran | Email | Keterangan |
|---|---|---|
| admin | admin@callbengkel.id | admin aplikasi |
| pengguna | jauza@email.com | punya pesanan contoh |
| bengkel | maju@bengkel.id | terverifikasi |
| bengkel | cepatrasa@bengkel.id | menunggu validasi |
| bengkel | dimas@bengkel.id | validasi ditolak |

## Struktur

```
src/
  app.js, server.js
  config/       db.js, upload.js
  middleware/   auth.js, role.js
  models/       user.js, bengkel.js
  controllers/  authController.js, bengkelController.js
  routes/       index.js, auth.js
  views/        layouts, partials, auth, bengkel
public/         css, js, img
uploads/        foto dan QRIS bengkel (tidak di-commit)
database/       schema.sql, seed.sql
```
