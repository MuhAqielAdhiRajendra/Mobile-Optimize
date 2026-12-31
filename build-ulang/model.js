// Pekerja: mengompresi satu model .glb untuk profil pc (tanpa ubah bentuk) dan hp (disederhanakan).
import { parentPort } from 'node:worker_threads'
import { readFile, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { Logger, NodeIO, VertexLayout } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { reorder, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import { tingkat } from './sederhana.js'

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO()
  .setVertexLayout(VertexLayout.SEPARATE)
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })

// Tulisan menempel tipis di atas papan: galat besar membuat papan menembus tulisan.
const PAPAN = /^(warung|gerobak|lok)/
const KENDARAAN = /^(krl|penumpang|mobil_|motor|barang|parcel|ketel|semen)/
// Benda yang dilihat dari dekat di dalam pos: bentuknya dijaga lebih ketat.
const DEKAT = /^(pos|interior|palang|perabot|karet|semboyan|kusen)$/


// Galat dibatasi dalam meter dan relatif terhadap ukuran bagian; bagian yang habis dibiarkan utuh.
function sederhanakan(doc, dekat, galat) {
  for (const node of doc.getRoot().listNodes()) {
    const skala = Math.max(...node.getScale().map(Math.abs))
    for (const p of node.getMesh()?.listPrimitives() ?? []) {
      const idx = p.getIndices(), pos = p.getAttribute('POSITION'), nor = p.getAttribute('NORMAL')
      if (idx.getCount() < 600) continue
      const baca = a => { const r = new Float32Array(a.getCount() * 3), e = []; for (let i = 0; i < a.getCount(); i++) r.set(a.getElement(i, e), i * 3); return r }
      const P = baca(pos), min = pos.getMinNormalized([]), max = pos.getMaxNormalized([])
      const besar = Math.max(...max.map((v, i) => v - min[i])) * skala
      const [baru] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(idx.getArray()), P, 3, baca(nor), 3, [0.3, 0.3, 0.3], null,
        Math.floor(idx.getCount() / 3 * (dekat ? 0.4 : 0.08)) * 3, Math.min(dekat ? 0.001 : 0.006, galat / besar))
      if (baru.length) idx.setArray(pos.getCount() > 65534 ? baru : new Uint16Array(baru))
    }
  }
}

// Versi jauh untuk lod.js: [selisih relatif terhadap jari-jari, jumlah indeks, indeks terkompresi].
function buatLod(doc, ketat) {
  for (const p of new Set(doc.getRoot().listMeshes().flatMap(m => m.listPrimitives()))) {
    const idx = p.getIndices(), pos = p.getAttribute('POSITION'), nor = p.getAttribute('NORMAL'), n = idx.getCount()
    if (n < 180 || !nor || p.listTargets().length) continue
    const baca = a => { const r = new Float32Array(a.getCount() * 3), e = []; for (let i = 0; i < a.getCount(); i++) r.set(a.getElement(i, e).slice(0, 3), i * 3); return r }
    const lod = tingkat(MeshoptSimplifier, new Uint32Array(idx.getArray()), baca(pos), baca(nor)).map(([galat, baru]) => {
      const kecil = pos.getCount() > 65534 ? baru : new Uint16Array(baru)
      return [+(galat * ketat).toPrecision(3), baru.length, Buffer.from(MeshoptEncoder.encodeGltfBuffer(new Uint8Array(kecil.buffer, kecil.byteOffset, kecil.byteLength), baru.length, kecil.BYTES_PER_ELEMENT, 'TRIANGLES')).toString('base64')]
    })
    if (lod.length) p.setExtras({ ...p.getExtras(), n, lod })
  }
}

const json = b => JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString())
const segitiga = j => j.meshes.reduce((n, m) => n + m.primitives.reduce((a, p) => a + j.accessors[p.indices].count / 3, 0), 0)
// Kode game mencari node, mesh, dan material lewat nama, dan membaca tipe atributnya.
const bentuk = j => JSON.parse(JSON.stringify(j.nodes.map(n => [n.name, n.extras ?? null, n.children?.map(c => j.nodes[c].name) ?? [], n.mesh === undefined ? null : j.meshes[n.mesh].primitives.map(p => [
    p.material === undefined ? null : j.materials[p.material].name,
    Object.entries(p.attributes).map(([k, a]) => [k, j.accessors[a].componentType, j.accessors[a].type, !!j.accessors[a].normalized]).sort(),
  ])])))

parentPort.on('message', async nama => {
  try {
    const asal = await readFile(`asal/models/${nama}.glb`)
    const hasil = { nama, asal: asal.length, segitiga: segitiga(json(asal)) }
    for (const profil of ['pc', 'hp']) {
      const doc = await io.readBinary(asal)
      doc.setLogger(new Logger(Logger.Verbosity.ERROR))
      if (profil === 'hp') { await doc.transform(weld()); sederhanakan(doc, DEKAT.test(nama), DEKAT.test(nama) ? 0.001 : PAPAN.test(nama) ? 0.002 : KENDARAAN.test(nama) ? 0.008 : 0.02) }
      await doc.transform(reorder({ encoder: MeshoptEncoder, target: 'performance' }))
      buatLod(doc, DEKAT.test(nama) ? 3 : 1)
      doc.createExtension(EXTMeshoptCompression).setRequired(true)
        .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
      const b = Buffer.from(await io.writeBinary(doc)), j = json(b)
      assert.deepEqual(bentuk(j), bentuk(json(asal)), `${profil}/${nama}: struktur berubah`)
      if (profil === 'pc') assert.equal(segitiga(j), hasil.segitiga, `pc/${nama}: jumlah segitiga berubah`)
      const z = gzipSync(b, { level: 9 })
      await writeFile(`dist/${profil}/models/${nama}.glb.gz`, z)
      hasil[profil] = z.length
      hasil[`${profil}Segitiga`] = segitiga(j)
    }
    parentPort.postMessage(hasil)
  } catch (e) { parentPort.postMessage({ nama, galat: e.message.slice(0, 600) }) }
})
