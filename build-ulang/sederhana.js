// Membuat tingkat LOD satu geometri: [selisih relatif terhadap jari-jari, indeks]. Dipakai saat build dan oleh lod-kerja.js.
export function tingkat(S, I, P, N) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity], hasil = []
  for (let i = 0; i < P.length; i++) { min[i % 3] = Math.min(min[i % 3], P[i]); max[i % 3] = Math.max(max[i % 3], P[i]) }
  let jari = 0, akhir = I.length
  for (let i = 0; i < P.length; i += 3) jari = Math.max(jari, Math.hypot(...[0, 1, 2].map(k => P[i + k] - (min[k] + max[k]) / 2)))
  if (!(jari > 0)) return hasil
  const satuan = S.getScale(P, 3) / jari
  for (const batas of [0.008, 0.03, 0.1]) {
    const [baru, galat] = S.simplifyWithAttributes(I, P, 3, N, 3, [0.2, 0.2, 0.2], null, 0, batas / satuan, ['Prune', 'Permissive'])
    if (!baru.length) break
    if (baru.length > akhir * 0.7) continue
    akhir = baru.length
    hasil.push([galat * satuan, baru])
  }
  return hasil
}
