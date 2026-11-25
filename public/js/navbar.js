// Tombol menu di tampilan HP: buka dan tutup daftar menu.
(function () {
  var tombol = document.getElementById('tombol-menu');
  var menu = document.getElementById('menu-hp');
  if (!tombol || !menu) return;

  tombol.addEventListener('click', function () {
    var terbuka = menu.classList.toggle('hidden') === false;
    tombol.setAttribute('aria-expanded', String(terbuka));
    tombol.setAttribute('aria-label', terbuka ? 'Tutup menu' : 'Buka menu');
  });
})();
