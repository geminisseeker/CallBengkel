// DATA CONTOH untuk tampilan. Nanti diganti query PostgreSQL (lihat to-do BE).
// Bentuknya sengaja mirip kolom di database/schema.sql supaya penggantiannya mudah.
const KATEGORI = ['Servis rutin', 'Servis besar', 'Part aftermarket', 'Part custom'];
const KELAS_CC = ['110 - 175 cc', '176 - 300 cc', '301 - 400 cc'];
const KECAMATAN = ['Semua kecamatan', 'Klojen', 'Lowokwaru', 'Sukun', 'Blimbing', 'Kedungkandang'];

const bengkel = [
  {
    id: 1, nama: 'Bengkel Maju Jaya', alamat: 'Jl. Kawi No. 27, Klojen, Kota Malang', kecamatan: 'Klojen',
    rating: 4.8, jumlahUlasan: 126,
    deskripsi: 'Servis harian untuk motor bebek dan matic. Montir datang ke rumah, cocok untuk servis rutin dan ganti part.',
    kelasCc: ['110 - 175 cc', '176 - 300 cc'],
    motorDitangani: ['honda beat', 'yamaha nmax', 'honda vario', 'bmw s1000rr'],
    layanan: [
      { id: 1, nama: 'Servis rutin', kategori: 'Servis rutin', deskripsi: 'Cek mesin, rem, rantai', harga: 45000 },
      { id: 2, nama: 'Servis besar', kategori: 'Servis besar', deskripsi: 'Turun mesin, overhaul', harga: 350000 },
      { id: 3, nama: 'Pasang part aftermarket', kategori: 'Part aftermarket', deskripsi: 'Jasa pasang part aftermarket', harga: 30000 },
      { id: 4, nama: 'Bikin part custom', kategori: 'Part custom', deskripsi: 'Dibuat sesuai gambar atau contoh', harga: 100000 },
    ],
    ulasan: [
      { nama: 'Agus', bintang: 5, isi: 'Montir cepat dan jelas menjelaskan. Harga sesuai.' },
      { nama: 'Rani', bintang: 5, isi: 'Datang tepat waktu, motor langsung normal.' },
    ],
  },
  {
    id: 2, nama: 'Sinar Motor Klojen', alamat: 'Jl. Semeru No. 8, Lowokwaru, Kota Malang', kecamatan: 'Lowokwaru',
    rating: 4.6, jumlahUlasan: 84,
    deskripsi: 'Menangani motor sport dan moge sampai 400 cc. Berpengalaman dengan part aftermarket dan setelan performa.',
    kelasCc: ['110 - 175 cc', '176 - 300 cc', '301 - 400 cc'],
    motorDitangani: ['kawasaki ninja', 'honda cbr', 'yamaha r25'],
    layanan: [
      { id: 5, nama: 'Servis rutin', kategori: 'Servis rutin', deskripsi: 'Cek mesin, rem, rantai', harga: 60000 },
      { id: 6, nama: 'Servis besar', kategori: 'Servis besar', deskripsi: 'Turun mesin, overhaul', harga: 400000 },
      { id: 7, nama: 'Pasang part aftermarket', kategori: 'Part aftermarket', deskripsi: 'Jasa pasang part aftermarket', harga: 40000 },
    ],
    ulasan: [{ nama: 'Dewi', bintang: 4, isi: 'Rapi, tapi datangnya agak telat.' }],
  },
  {
    id: 3, nama: 'Montir Sigap Sukun', alamat: 'Jl. S. Supriadi No. 15, Sukun, Kota Malang', kecamatan: 'Sukun',
    rating: 4.5, jumlahUlasan: 52,
    deskripsi: 'Spesialis matic dan pembuatan part custom sesuai gambar. Respons cepat untuk area Sukun.',
    kelasCc: ['110 - 175 cc'],
    motorDitangani: ['honda scoopy', 'yamaha mio'],
    layanan: [
      { id: 8, nama: 'Servis rutin', kategori: 'Servis rutin', deskripsi: 'Cek mesin, rem, rantai', harga: 50000 },
      { id: 9, nama: 'Pasang part aftermarket', kategori: 'Part aftermarket', deskripsi: 'Jasa pasang part aftermarket', harga: 35000 },
      { id: 10, nama: 'Bikin part custom', kategori: 'Part custom', deskripsi: 'Dibuat sesuai gambar atau contoh', harga: 150000 },
    ],
    ulasan: [],
  },
];

// Katalog milik bengkel yang sedang masuk (contoh: Bengkel Maju Jaya). Satu baris = satu layanan + satu varian cc.
const katalogSaya = [
  { id: 1, nama: 'Servis rutin', kategori: 'Servis rutin', kelasCc: '110 - 175 cc', deskripsi: 'Cek mesin, rem, rantai', harga: 45000 },
  { id: 2, nama: 'Servis besar', kategori: 'Servis besar', kelasCc: '110 - 175 cc', deskripsi: 'Turun mesin, overhaul', harga: 350000 },
  { id: 3, nama: 'Pasang part aftermarket', kategori: 'Part aftermarket', kelasCc: '110 - 175 cc', deskripsi: 'Jasa pasang part aftermarket', harga: 30000 },
  { id: 4, nama: 'Servis rutin', kategori: 'Servis rutin', kelasCc: '176 - 300 cc', deskripsi: 'Cek mesin, rem, rantai', harga: 65000 },
];

module.exports = { KATEGORI, KELAS_CC, KECAMATAN, bengkel, katalogSaya };
