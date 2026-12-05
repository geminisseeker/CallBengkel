(function () {
  const tambah = document.getElementById('tambah-baris');
  const wadah = document.getElementById('baris-rincian');
  if (!tambah || !wadah) return;
  tambah.addEventListener('click', () => {
    if (wadah.children.length >= 10) {
      tambah.disabled = true;
      return;
    }
    wadah.appendChild(wadah.firstElementChild.cloneNode(true)).querySelectorAll('input').forEach((i) => { i.value = ''; });
    if (wadah.children.length >= 10) tambah.disabled = true;
  });
})();
