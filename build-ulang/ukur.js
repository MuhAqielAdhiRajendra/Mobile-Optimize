// hp.html?ukur: mengukur beban di HP asli, menampilkan hasil, dan mengirimnya ke server lokal (npm run hp).
const tunggu = ms => new Promise(r => setTimeout(r, ms))
export async function ukur() {
  const U = window.UJI, gl = U.r.getContext(), px = new Uint8Array(4), I = U.r.info.render, P = U.pasca, hasil = {}
  const layar = Object.assign(document.createElement('pre'), { textContent: 'Mengukur, tunggu sekitar 1 menit. Jangan sentuh layar.' })
  layar.style.cssText = 'position:fixed;inset:0;z-index:20;margin:0;padding:10px;overflow:auto;background:#000c;color:#fff;font:12px/1.35 monospace;white-space:pre-wrap'
  document.body.append(layar)
  const fps = async ms => { let n = 0, a = performance.now(), jalan = true; const f = () => { n++; jalan && requestAnimationFrame(f) }; requestAnimationFrame(f); await tunggu(ms); jalan = false; return +(n * 1000 / (performance.now() - a)).toFixed(1) }
  const kali = (n = 7) => {
    const T = [], C = []
    for (let i = 0; i < n; i++) { const t = performance.now(); U.bingkai(); C.push(performance.now() - t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); T.push(performance.now() - t) }
    const m = a => +a.slice(2).sort((x, y) => x - y)[(n - 2) >> 1].toFixed(1)
    return { ms: m(T), cpu: m(C), perintah: I.calls, ribuSegitiga: Math.round(I.triangles / 1e3) }
  }
  const e = gl.getExtension('WEBGL_debug_renderer_info')
  hasil.gpu = gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
  hasil.hp = { layar: innerWidth + 'x' + innerHeight, rapat: devicePixelRatio, inti: navigator.hardwareConcurrency, ram: navigator.deviceMemory, gambar: P.rt.width + 'x' + P.rt.height, memoriMB: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6), mutu: U.A.mutu }
  await U.mulaiShift(0)
  await tunggu(6000)
  hasil.fpsNyata = await fps(5000)
  U.tahan = true
  let t = performance.now(); U.maju(1); hasil.simulasiMs = +((performance.now() - t) / 30).toFixed(1)
  const uji = async (nama, pasang, lepas) => { pasang(); kali(4); hasil[nama] = kali(); lepas(); await tunggu(150) }
  const ukuran = r => P.ukur(innerWidth, innerHeight, r), r0 = U.r.getPixelRatio(), semua = []
  U.scene.traverse(m => (m.isMesh || m.isPoints || m.isLine) && semua.push(m))
  const kelompok = async (nama, f) => { const L = semua.filter(f), S = L.map(m => m.layers.mask); await uji('tanpa ' + nama, () => L.forEach(m => { m.layers.mask = 0 }), () => L.forEach((m, i) => { m.layers.mask = S[i] })) }
  const geo = [...new Set(semua.map(m => m.geometry))], jarak = geo.map(g => g.drawRange.count)
  await uji('dasar', () => {}, () => {})
  await uji('resolusi seperempat', () => ukuran(r0 / 4), () => ukuran(r0))
  await uji('segitiga hampir nol', () => geo.forEach(g => { g.drawRange.count = 3 }), () => geo.forEach((g, i) => { g.drawRange.count = jarak[i] }))
  await kelompok('semua benda', () => true)
  await kelompok('salinan (pohon, rumput, bangunan)', m => m.isInstancedMesh)
  await kelompok('orang', m => m.isSkinnedMesh)
  await kelompok('benda biasa', m => !m.isInstancedMesh && !m.isSkinnedMesh)
  await uji('dasar lagi', () => {}, () => {})
  U.tahan = false
  const teks = JSON.stringify(hasil, null, 1)
  const kirim = await fetch('hasil-ukur', { method: 'POST', body: teks }).then(r => r.ok, () => false)
  layar.textContent = (kirim ? 'Selesai. Hasil sudah terkirim ke laptop.' : 'Selesai, tapi gagal terkirim. Kirim tangkapan layar ini.') + '\n' + teks.replace(/[{}",]/g, '')
}
