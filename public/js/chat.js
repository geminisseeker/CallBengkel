(function () {
  const kotak = document.getElementById('chat');
  if (!kotak) return;
  const daftar = document.getElementById('daftar-pesan');
  const kosong = document.getElementById('kosong');
  const form = document.getElementById('form-chat');
  const isi = document.getElementById('isi');
  const galat = document.getElementById('galat-chat');
  const url = kotak.dataset.url;
  const tampil = new Set();
  let terakhir = 0;
  let sedangAmbil = false;

  function jam(waktu) {
    return new Date(waktu).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
  }

  function tambah(m) {
    if (tampil.has(m.id)) return;
    tampil.add(m.id);
    terakhir = Math.max(terakhir, m.id);

    const li = document.createElement('li');
    li.className = 'flex flex-col ' + (m.saya ? 'items-end' : 'items-start');
    const gelembung = document.createElement('p');
    gelembung.className = 'max-w-[80%] whitespace-pre-wrap break-words rounded-lg px-3 py-2 text-sm ' +
      (m.saya ? 'bg-aksi text-di-atas-aksi' : 'bg-surface-2 text-teks');
    gelembung.textContent = m.isi;
    const info = document.createElement('span');
    info.className = 'mt-1 text-xs text-teks-sekunder';
    info.textContent = (m.saya ? 'Kamu' : m.nama) + ' · ' + jam(m.dibuat);
    li.append(gelembung, info);
    daftar.appendChild(li);
    kosong.hidden = true;
  }

  function gulir(ikutiBawah) {
    if (ikutiBawah) daftar.scrollTop = daftar.scrollHeight;
  }

  async function ambil() {
    if (sedangAmbil) return;
    sedangAmbil = true;
    try {
      const res = await fetch(url + '?setelah=' + terakhir, { headers: { Accept: 'application/json' } });
      if (!res.ok) return;
      const data = await res.json();
      const ikuti = tampil.size === 0 || daftar.scrollHeight - daftar.scrollTop - daftar.clientHeight < 80;
      data.pesan.forEach(tambah);
      if (data.pesan.length) gulir(ikuti);
      kosong.hidden = tampil.size > 0;
    } catch (e) {
      return;
    } finally {
      sedangAmbil = false;
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const teks = isi.value.trim();
    if (!teks) return;
    galat.hidden = true;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: new URLSearchParams({ isi: teks }),
      });
      const data = await res.json();
      if (!res.ok) {
        galat.textContent = data.error || 'Pesan gagal dikirim.';
        galat.hidden = false;
        return;
      }
      isi.value = '';
      tambah(data.pesan);
      gulir(true);
    } catch (err) {
      galat.textContent = 'Pesan gagal dikirim. Coba lagi.';
      galat.hidden = false;
    }
  });

  ambil();
  setInterval(() => { if (!document.hidden) ambil(); }, 3000);
})();
