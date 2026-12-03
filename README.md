# CallBengkel

Aplikasi web bengkel panggilan. Node.js, Express, EJS, Tailwind CSS, PostgreSQL.

## Menjalankan

```
npm install
cp .env.example .env
psql -d callbengkel -f database/schema.sql
psql -d callbengkel -f database/seed.sql
npm run build:css
npm run dev
```
