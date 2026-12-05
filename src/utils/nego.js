const MAKS_TAWARAN = 5;
const BATAS_TURUN = 0.25;

function keadaan(hargaSementara, tawaran) {
  const pengguna = tawaran.filter((t) => t.pihak === 'pengguna');
  const bengkel = tawaran.filter((t) => t.pihak === 'bengkel');
  const terakhir = tawaran[tawaran.length - 1];
  const giliran = !terakhir || terakhir.pihak === 'bengkel' ? 'pengguna' : 'bengkel';
  const hargaPengguna = pengguna.length ? pengguna[pengguna.length - 1].nominal : null;
  const hargaBengkel = bengkel.length ? bengkel[bengkel.length - 1].nominal : hargaSementara;
  const sisa = { pengguna: MAKS_TAWARAN - pengguna.length, bengkel: MAKS_TAWARAN - bengkel.length };

  return {
    giliran,
    hargaPengguna,
    hargaBengkel,
    sisa,
    batasBawah: Math.ceil(hargaSementara * (1 - BATAS_TURUN)),
    buntu: sisa.pengguna === 0 && sisa.bengkel === 0,
    hargaDisetujui: giliran === 'pengguna' ? hargaBengkel : hargaPengguna,
  };
}

function periksaTawaran(hargaSementara, tawaran, pihak, nominal) {
  const k = keadaan(hargaSementara, tawaran);
  if (k.buntu) return 'Negosiasi sudah selesai.';
  if (k.giliran !== pihak) return 'Belum giliranmu menawar.';
  if (k.sisa[pihak] <= 0) return 'Jatah tawaranmu sudah habis.';
  if (!Number.isInteger(nominal) || nominal <= 0) return 'Nominal harus bilangan bulat lebih dari 0.';
  if (nominal < k.batasBawah) return 'Tawaran tidak boleh turun lebih dari 25% dari harga awal.';
  if (pihak === 'pengguna') {
    if (nominal > k.hargaBengkel) return 'Tawaran tidak boleh di atas harga bengkel.';
    if (k.hargaPengguna !== null && nominal < k.hargaPengguna) return 'Tawaran tidak boleh lebih rendah dari tawaranmu sebelumnya.';
  } else {
    if (nominal > k.hargaBengkel) return 'Penawaran tidak boleh di atas harga bengkel sebelumnya.';
    if (k.hargaPengguna !== null && nominal < k.hargaPengguna) return 'Penawaran tidak boleh di bawah tawaran pelanggan.';
  }
  return null;
}

function hargaTengah(tawaran) {
  const pengguna = tawaran.filter((t) => t.pihak === 'pengguna');
  const bengkel = tawaran.filter((t) => t.pihak === 'bengkel');
  return (pengguna[pengguna.length - 1].nominal + bengkel[bengkel.length - 1].nominal) / 2;
}

module.exports = { MAKS_TAWARAN, BATAS_TURUN, keadaan, periksaTawaran, hargaTengah };
