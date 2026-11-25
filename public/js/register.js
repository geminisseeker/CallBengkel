// Halaman daftar: tampilkan data bengkel hanya untuk peran "bengkel",
// dan tampilkan nama file yang dipilih di kotak unggah.
(function () {
  var form = document.getElementById('form-daftar');
  if (!form) return;

  var bagianBengkel = document.getElementById('data-bengkel');

  // Tautan "Daftar jadi bengkel" di footer: /daftar?peran=bengkel
  var peranAwal = new URLSearchParams(window.location.search).get('peran');
  if (peranAwal === 'bengkel') {
    var radioBengkel = form.querySelector('input[name="peran"][value="bengkel"]');
    if (radioBengkel) radioBengkel.checked = true;
  }

  function sinkron() {
    var bengkel = form.querySelector('input[name="peran"]:checked').value === 'bengkel';
    bagianBengkel.classList.toggle('hidden', !bengkel);

    // Kolom yang disembunyikan dimatikan supaya tidak menghalangi kirim form
    // (required) dan tidak ikut terkirim.
    bagianBengkel.querySelectorAll('input, textarea').forEach(function (el) {
      el.disabled = !bengkel;
      if (el.hasAttribute('data-wajib')) el.required = bengkel;
    });
  }

  form.querySelectorAll('input[name="peran"]').forEach(function (r) {
    r.addEventListener('change', sinkron);
  });
  sinkron();

  // Nama file pada kotak unggah
  form.querySelectorAll('.dropzone input[type="file"]').forEach(function (input) {
    var petunjuk = input.closest('.dropzone').querySelector('[data-petunjuk]');
    var awal = petunjuk.textContent;
    input.addEventListener('change', function () {
      petunjuk.textContent = input.files.length ? input.files[0].name : awal;
    });
  });
})();
