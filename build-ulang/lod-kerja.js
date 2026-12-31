// Web worker: LOD untuk geometri yang baru dirakit saat game berjalan (orang dan kendaraan).
import { MeshoptSimplifier } from './meshopt_simplifier.js'
import { tingkat } from './sederhana.js'
onmessage = async ({ data: { no, I, P, N } }) => {
  let lod = []
  try { await MeshoptSimplifier.ready; lod = tingkat(MeshoptSimplifier, I, P, N) } catch (e) { console.warn('LOD gagal', e) }
  postMessage({ no, lod })
}
