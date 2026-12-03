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
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        display: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
