// LOD saat menggambar: memilih indeks lebih ringan bila selisih bentuknya di layar di bawah __LODPX piksel.
import { MeshoptDecoder } from './meshopt_decoder.js'

const versi = new WeakMap(), indeks = new WeakMap(), titipan = { geometry: null }
let cx = 0, cy = 0, cz = 0, fokus = 1, utama = null, tanda = 0
const bidang = [], acuan = new Float32Array(9)

export function kamera(cam, tinggi) {
  const e = cam.matrixWorld.elements, p = cam.projectionMatrix.elements
  cx = e[12]; cy = e[13]; cz = e[14]
  fokus = p[5] * tinggi / 2
  utama = cam
  // Pembagian salinan diperbarui bila kamera bergeser 0,3 m atau berputar sekitar 2 derajat; bidang pandang diberi kelonggaran setara.
  const kini = [cx, cy, cz, e[8], e[9], e[10], p[0], fokus, window.__LODPX]
  if (Math.hypot(cx - acuan[0], cy - acuan[1], cz - acuan[2]) < .3 && Math.hypot(e[8] - acuan[3], e[9] - acuan[4], e[10] - acuan[5]) < .035 && [6, 7, 8].every(i => Math.abs(kini[i] - acuan[i]) < 1e-4 * Math.abs(kini[i]))) return
  acuan.set(kini); tanda++
  // Empat sisi piramida pandang: normal ke dalam, di ruang dunia, lewat posisi kamera.
  for (let i = 0; i < 4; i++) {
    const s = i & 1 ? 1 : -1, f = i < 2 ? p[0] : p[5], k = i < 2 ? 0 : 4, n = Math.hypot(f, 1)
    bidang[i] = [0, 1, 2].map(j => (s * f * e[k + j] - e[8 + j]) / n)
  }
}

// Data LOD: dari build (userData), atau dibuat worker untuk geometri rakitan.
const buatan = new WeakMap(), antre = new Map()
let kerja, no = 0
const cocok = g => {
  const d = buatan.get(g) ?? (g.userData.lod && g.userData)
  return d && g.index?.count === d.n && g.index.version === (d.v ?? 0) && g.drawRange.count === Infinity && !g.groups.length ? d.lod : null
}
function minta(g) {
  const { position: p, normal: q } = g.attributes, ix = g.index
  if (antre.size > 1 || buatan.has(g) || g.userData.lod || !ix || !q || ix.count < 180 || g.groups.length || g.drawRange.count !== Infinity) return
  if (!kerja) {
    kerja = new Worker(new URL('./lod-kerja.js', import.meta.url), { type: 'module' })
    kerja.onmessage = ({ data }) => { antre.get(data.no).lod = data.lod.map(([e, i]) => [e, i.length, i]); antre.delete(data.no) }
  }
  const baca = a => { const r = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { r[i * 3] = a.getX(i); r[i * 3 + 1] = a.getY(i); r[i * 3 + 2] = a.getZ(i) } return r }
  const d = { n: ix.count, v: ix.version, lod: [] }
  buatan.set(g, d); antre.set(++no, d)
  kerja.postMessage({ no, I: new Uint32Array(ix.array), P: baca(p), N: baca(q) })
}

const skala = m => Math.sqrt(Math.max(m[0] ** 2 + m[1] ** 2 + m[2] ** 2, m[4] ** 2 + m[5] ** 2 + m[6] ** 2, m[8] ** 2 + m[9] ** 2 + m[10] ** 2))

// Piksel per satuan jari-jari benda di titik terdekatnya; Infinity bila kamera ada di dalamnya.
function piksel(o, g) {
  if (!g.boundingSphere) g.computeBoundingSphere()
  const b = o.isSkinnedMesh && o.boundingSphere || g.boundingSphere, m = o.matrixWorld.elements, r = b.radius * skala(m), c = b.center
  const jarak = Math.hypot(m[0] * c.x + m[4] * c.y + m[8] * c.z + m[12] - cx, m[1] * c.x + m[5] * c.y + m[9] * c.z + m[13] - cy, m[2] * c.x + m[6] * c.y + m[10] * c.z + m[14] - cz) - r
  return jarak > 0 ? r * fokus / jarak : Infinity
}

// Geometri tiruan berbagi atribut dengan aslinya; hanya indeksnya yang lain.
function tiruan(g, lod, i) {
  let v = versi.get(g)
  if (!v) versi.set(g, v = [])
  if (v[i]) return v[i]
  let ix = indeks.get(lod)
  if (!ix) {
    const [, n, teks] = lod, a = g.index.array.BYTES_PER_ELEMENT === 2 ? new Uint16Array(n) : new Uint32Array(n)
    if (typeof teks !== 'string') a.set(teks)
    else MeshoptDecoder.decodeIndexBuffer(new Uint8Array(a.buffer), n, a.BYTES_PER_ELEMENT, Uint8Array.from(atob(teks), c => c.charCodeAt(0)))
    indeks.set(lod, ix = new g.index.constructor(a, 1))
  }
  const t = new g.constructor()
  t.attributes = g.attributes; t.index = ix; t.boundingSphere = g.boundingSphere
  return v[i] = t
}

// Mengembalikan null bila benda terlalu kecil untuk terlihat.
export function pilih(o, g, objek, bayangan) {
  if (!o.isMesh || o.isInstancedMesh || !o.frustumCulled || g.morphAttributes.position) return g
  const lod = cocok(g)
  const px = piksel(o, g), batas = window.__LODPX ?? 1
  if (px < (window.__LODATUR?.buang ?? batas * .7)) return null
  if (!lod) { if (px < batas / .008) minta(g); return g }
  const i = lod.findLastIndex(l => l[0] * px <= batas * (bayangan ? 2 : 1))
  if (i < 0) return g
  titipan.geometry = tiruan(g, lod[i], i)
  return objek.update(titipan)
}

// Salinan (InstancedMesh) dibagi per jarak: tiap tingkat digambar sebagai kelompok sendiri, yang di luar pandangan dibuang.
export function bagi(o, objek, cam) {
  const g = o.geometry, batas = window.__LODPX, mat = o.material
  if (cam !== utama || !batas || Array.isArray(mat) || mat.transparent || o.morphTexture || g.drawRange.count !== Infinity || !g.index || g.index.count / 3 * o.count < (window.__LODATUR?.bagi ?? 1500)) return null
  const im = o.instanceMatrix, w = o.matrixWorld.elements
  const d = o.__bagi ??= { kel: [], pakai: [] }
  const sama = d.tanda === tanda && d.versi === im.version && d.warna === o.instanceColor?.version && d.jumlah === o.count && d.g === g && d.w.every((v, i) => v === w[i])
  if (!sama) {
    Object.assign(d, { tanda, versi: im.version, warna: o.instanceColor?.version, jumlah: o.count, g, w: w.slice() })
    if (!g.boundingSphere) g.computeBoundingSphere()
    const lod = cocok(g) ?? [], c = g.boundingSphere.center, sw = skala(w), A = im.array, isi = [[], [], [], []]
    for (let i = 0; i < o.count; i++) {
      const m = A.subarray(i * 16, i * 16 + 16)
      const a = m[0] * c.x + m[4] * c.y + m[8] * c.z + m[12], b = m[1] * c.x + m[5] * c.y + m[9] * c.z + m[13], e = m[2] * c.x + m[6] * c.y + m[10] * c.z + m[14]
      const x = w[0] * a + w[4] * b + w[8] * e + w[12] - cx, y = w[1] * a + w[5] * b + w[9] * e + w[13] - cy, z = w[2] * a + w[6] * b + w[10] * e + w[14] - cz
      const r = g.boundingSphere.radius * skala(m) * sw, j = Math.hypot(x, y, z), longgar = r + .4 + j * .05
      if (bidang.some(n => n[0] * x + n[1] * y + n[2] * z < -longgar)) continue
      const px = j > r ? r * fokus / (j - r) : Infinity
      if (px < (window.__LODATUR?.buang ?? batas * .7)) continue
      let t = 0
      lod.forEach((l, k) => { if (l[0] * px <= batas) t = k + 1 })
      isi[t].push(i)
    }
    // Tingkat yang hematnya kecil digabung ke tingkat lebih rinci agar perintah gambar tidak bertambah percuma.
    const n = [g.index.count, ...lod.map(l => l[1])]
    for (let t = lod.length; t > 0; t--) if (isi[t].length * (n[t - 1] - n[t]) < 3000) isi[t - 1].push(...isi[t].splice(0))
    d.pakai = []
    isi.forEach((daftar, t) => {
      if (!daftar.length) return
      let k = d.kel[t]
      if (!k || k.instanceMatrix.count < o.count || !k.instanceColor !== !o.instanceColor) {
        k?.dispose()
        k = d.kel[t] = new o.constructor(g, mat, im.count)
        if (o.instanceColor) { const ic = o.instanceColor; k.instanceColor = new ic.constructor(new ic.array.constructor(im.count * ic.itemSize), ic.itemSize, ic.normalized) }
      }
      k.geometry = t ? tiruan(g, lod[t - 1], t - 1) : g
      k.count = daftar.length
      for (const [ke, dari] of [[k.instanceMatrix, im], [k.instanceColor, o.instanceColor]]) {
        if (!ke) continue
        const u = ke.itemSize
        daftar.forEach((i, q) => { for (let s = 0; s < u; s++) ke.array[q * u + s] = dari.array[i * u + s] })
        ke.clearUpdateRanges(); ke.addUpdateRange(0, daftar.length * u); ke.needsUpdate = true
      }
      d.pakai.push(k)
    })
  }
  for (const k of d.pakai) {
    k.material = mat; k.matrixWorld = o.matrixWorld; k.layers = o.layers; k.renderOrder = o.renderOrder; k.receiveShadow = o.receiveShadow; k.onBeforeRender = o.onBeforeRender
    objek.update(k)
  }
  return d.pakai
}
