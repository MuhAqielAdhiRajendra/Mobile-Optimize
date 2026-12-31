// Kontrol sentuh, layar penuh, dan pengingat putar HP. Aksi game diterima lewat g (lihat tempelan di build.js).
const GAYA = `
html,body{overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#sentuh{position:absolute;inset:0;pointer-events:auto;touch-action:none}
#sentuh button{position:absolute;min-width:64px;min-height:52px;padding:8px 14px;background:var(--hud);color:var(--p);box-shadow:inset 0 0 0 1px #ffffff59;border-radius:10px;touch-action:none}
#sentuh button.aktif{background:var(--k);color:#14181b}
#sentuh .atas{top:max(10px,env(safe-area-inset-top));min-height:44px}
#sentuh .kanan{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:flex-end;gap:10px}
#sentuh .kanan button{position:static}
#tuas{position:absolute;width:110px;height:110px;margin:-55px;border-radius:50%;border:2px solid #ffffff73;background:#0e121540;pointer-events:none}
#tuas i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:#ffffff8c}
#tuas.lari i{background:var(--k)}
#putar{position:fixed;inset:0;z-index:10;background:var(--g);display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center}
#putar b{font-size:24px}
#info{left:max(12px,env(safe-area-inset-left))!important;top:10px!important;max-width:38vw!important}
#petunjuk{font-size:13px!important}
#pesan{top:64px!important;left:calc(38vw + 24px)!important;right:16px;width:auto!important;transform:none!important}
#radio{bottom:14px!important;max-width:52vw!important;font-size:15px!important}
#jadwal{top:64px!important;max-height:calc(100% - 74px);overflow:auto}
#menu{padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))!important}`

const buat = (tag, isi = {}, induk) => { const e = Object.assign(document.createElement(tag), isi); induk?.append(e); return e }

function layarPenuh() {
  const e = document.documentElement, minta = e.requestFullscreen ?? e.webkitRequestFullscreen
  // iPhone tidak mendukung layar penuh untuk halaman web; di sana game tetap berjalan dengan bilah browser.
  if (!minta || document.fullscreenElement || document.webkitFullscreenElement) return
  Promise.resolve(minta.call(e, { navigationUI: 'hide' })).then(() => screen.orientation?.lock?.('landscape')).catch(() => {})
}

// Dipanggil sejak awal supaya ketukan di layar muat pun sudah membuka layar penuh.
export function siapkan() {
  buat('style', { textContent: GAYA }, document.head)
  // Browser hanya mengizinkan layar penuh setelah sentuhan pengguna.
  addEventListener('click', e => { if (!e.target.closest?.('#sentuh')) layarPenuh() })
}

export function pasang(g) {
  const lapis = buat('div', { id: 'sentuh' })
  document.querySelector('#hud').prepend(lapis)
  const tuas = buat('div', { id: 'tuas', hidden: true, innerHTML: '<i></i>' }, lapis)
  const kanan = buat('div', { className: 'kanan' }, lapis)
  const putar = buat('div', { id: 'putar', hidden: true, innerHTML: '<b>Putar HP ke posisi mendatar</b><span>Ketuk layar untuk layar penuh. Bila tidak berputar, nyalakan putar otomatis di HP.</span>' }, document.body)
  const jari = new Map(), jadwal = document.querySelector('#jadwal')
  const m = { tahan: null }

  const lihat = (dx, dy) => g.lihat(dx * 2.2, dy * 2.2)
  // tekan(true) saat disentuh, tekan(false) saat dilepas; geser di atas tombol ikut mengarahkan pandangan.
  const tombol = (teks, induk, tekan, kelas = '') => {
    const b = buat('button', { textContent: teks, className: kelas, type: 'button' }, induk)
    let id = null, x, y
    b.lepas = () => { if (id === null) return; id = null; b.classList.remove('aktif'); tekan(false) }
    b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; b.setPointerCapture(id); b.classList.add('aktif'); tekan(true) })
    b.addEventListener('pointermove', e => { if (e.pointerId !== id) return; e.stopPropagation(); lihat(e.clientX - x, e.clientY - y); x = e.clientX; y = e.clientY })
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, e => { if (e.pointerId === id) b.lepas() })
    return b
  }
  const sekali = f => turun => turun && f()

  tombol('Jeda', lapis, sekali(g.jeda), 'atas').style.right = 'max(16px,env(safe-area-inset-right))'
  tombol('Jadwal', lapis, sekali(() => { jadwal.hidden = !jadwal.hidden }), 'atas').style.right = 'calc(max(16px,env(safe-area-inset-right)) + 88px)'
  const t = {
    pakai: tombol('Pakai', kanan, turun => { g.tahanE(turun); if (turun) g.pakai() }),
    dorong: tombol('Dorong', kanan, g.tahanE),
    lambai: tombol('Lambaikan', kanan, g.tahanKlik),
    jepret: tombol('Jepret', kanan, g.jepret),
    maju: tombol('Maju satu gerbong', kanan, sekali(() => g.coba().maju())),
    henti: tombol('Hentikan', kanan, sekali(() => g.coba().henti())),
    lagi: tombol('Datangkan lagi', kanan, sekali(() => g.coba().lagi())),
    semboyan: tombol('Semboyan', kanan, sekali(g.semboyan)),
    karet: tombol('Karet', kanan, sekali(g.karet)),
  }
  const tampil = (nama, ya) => { const b = t[nama]; if (b.hidden === !ya) return; b.hidden = !ya; if (!ya) b.lepas() }
  Object.keys(t).forEach(n => tampil(n, false))

  const RUANG = 50
  const gerak = j => {
    const x = j.x - j.x0, y = j.y - j.y0, d = Math.hypot(x, y), k = d < 8 ? 0 : d > RUANG * 1.7 ? 1.5 : Math.min(1, d / RUANG)
    g.tuas(k ? { x: x / d, y: y / d, k } : null)
    tuas.hidden = !k
    tuas.style.left = j.x0 + 'px'; tuas.style.top = j.y0 + 'px'
    tuas.classList.toggle('lari', k > 1)
    const s = Math.min(1, RUANG / (d || 1))
    tuas.firstChild.style.transform = `translate(${x * s}px,${y * s}px)`
  }
  const berhentiTahan = () => { if (m.tahan) { m.tahan = null; g.tahanE(false) } }
  lapis.addEventListener('pointerdown', e => {
    if (e.target !== lapis) return
    e.preventDefault()
    lapis.setPointerCapture(e.pointerId)
    const kiri = e.clientX < innerWidth * .4 && ![...jari.values()].some(j => j.kiri)
    const j = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), kiri, benda: g.cari(e.clientX, e.clientY) }
    jari.set(e.pointerId, j)
    if (j.benda?.tahan) { m.tahan = j.benda; g.tahanE(true) }
  })
  lapis.addEventListener('pointermove', e => {
    const j = jari.get(e.pointerId)
    if (!j) return
    const dx = e.clientX - j.x, dy = e.clientY - j.y
    j.x = e.clientX; j.y = e.clientY
    if (!j.jalan && Math.hypot(j.x - j.x0, j.y - j.y0) < 12) return
    if (!j.jalan) { j.jalan = true; if (j.benda?.tahan) berhentiTahan() }
    if (j.kiri) gerak(j); else lihat(dx, dy)
  })
  const angkat = e => {
    const j = jari.get(e.pointerId)
    if (!j) return
    jari.delete(e.pointerId)
    if (j.kiri) { g.tuas(null); tuas.hidden = true }
    if (j.benda?.tahan) berhentiTahan()
    else if (e.type === 'pointerup' && !j.jalan && performance.now() - j.t < 500) j.benda?.f()
  }
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) lapis.addEventListener(n, angkat)
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { if (!document.fullscreenElement && !document.webkitFullscreenElement) g.jeda() })

  return Object.assign(m, {
    lepas() {
      jari.clear(); g.tuas(null); tuas.hidden = true; berhentiTahan(); jadwal.hidden = true
      Object.values(t).forEach(b => b.lepas())
    },
    atur({ pegang, karet, luar, benda, dorong }) {
      tampil('pakai', !!benda && !pegang)
      tampil('dorong', !!dorong)
      tampil('semboyan', luar || pegang)
      tampil('lambai', pegang)
      tampil('jepret', karet)
      tampil('karet', !m.uji)
      t.semboyan.textContent = pegang ? 'Simpan bendera' : 'Semboyan'
      t.karet.textContent = karet ? 'Simpan karet' : 'Karet'
    },
    coba(k) {
      m.uji = !!k
      tampil('henti', !!k); tampil('lagi', !!k); tampil('maju', !!k?.tahan)
      if (k) t.henti.textContent = k.tahan ? 'Jalankan lagi' : k.sasar !== undefined ? 'Batal berhenti' : 'Hentikan'
    },
    // true menahan permainan selama HP tegak.
    tegak() {
      const ya = innerHeight > innerWidth
      if (putar.hidden === ya) { putar.hidden = !ya; if (ya) m.lepas() }
      return ya
    },
  })
}
