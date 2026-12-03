(function () {
  const form = document.getElementById('form-pesan');
  if (!form) return;
  const jumlah = document.getElementById('ringkas-jumlah');
  const harga = document.getElementById('ringkas-harga');
  const tombol = document.getElementById('tombol-panggil');
  const catatan = document.getElementById('catatan-panggil');
  const baris = form.querySelectorAll('li[data-cc]');
  const rupiah = (n) => 'Rp' + n.toLocaleString('id-ID');

  function terapkanCc() {
    const cc = form.querySelector('input[name="cc"]:checked');
    baris.forEach((li) => {
      const cocok = !cc || li.dataset.cc === cc.value;
      li.hidden = !cocok;
      const cek = li.querySelector('input[type="checkbox"]');
      cek.disabled = !cocok;
      if (!cocok) cek.checked = false;
    });
  }

  function hitung() {
    const dipilih = form.querySelectorAll('input[name="layanan"]:checked');
    let total = 0;
    dipilih.forEach((el) => { total += Number(el.dataset.harga) || 0; });
    jumlah.textContent = dipilih.length + ' layanan · mulai dari';
    harga.textContent = rupiah(total);
    tombol.disabled = dipilih.length === 0;
    catatan.hidden = dipilih.length > 0;
  }

  form.addEventListener('change', (e) => {
    if (e.target.name === 'cc') terapkanCc();
    hitung();
  });
  terapkanCc();
  hitung();
})();
