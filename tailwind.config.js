/** Token warna disalin dari Figma (koleksi "D Warna"). Nilainya ada di src/input.css. */
module.exports = {
  content: ['./src/views/**/*.ejs', './public/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        garis: 'var(--garis)',
        'garis-input': 'var(--garis-input)',
        teks: 'var(--teks)',
        'teks-sekunder': 'var(--teks-sekunder)',
        aksi: 'var(--aksi)',
        'di-atas-aksi': 'var(--di-atas-aksi)',
        'ditolak-bg': 'var(--ditolak-bg)',
        'ditolak-fg': 'var(--ditolak-fg)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
