// Server lokal untuk mencoba dist/ di PC dan di HP pada Wi-Fi yang sama.
import { createServer } from 'node:http'
import { readFile, writeFile } from 'node:fs/promises'
import { networkInterfaces } from 'node:os'
import { extname, join, normalize, sep } from 'node:path'
const AKAR = join(import.meta.dirname, 'dist'), PORT = +process.env.PORT || 8352
const HP = process.argv.includes('--hp')
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' }
createServer(async (q, r) => {
  try {
    if (HP && q.method === 'POST' && q.url === '/hasil-ukur') {
      let isi = ''
      for await (const b of q) if ((isi += b).length > 20000) throw 0
      await writeFile(join(import.meta.dirname, 'hasil-ukur.json'), isi)
      console.log('Hasil ukur HP diterima: hasil-ukur.json')
      return r.end('ok')
    }
    const p = normalize(join(AKAR, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')))
    if (!p.startsWith(AKAR + sep)) throw 0
    const b = await readFile(p)
    r.writeHead(200, { 'content-type': JENIS[extname(p)] ?? 'application/octet-stream' }).end(b)
  } catch { r.writeHead(404).end('tidak ada') }
}).listen(PORT, HP ? '0.0.0.0' : process.env.HOST ?? '127.0.0.1', () => {
  console.log(`http://localhost:${PORT}`)
  if (HP) for (const a of Object.values(networkInterfaces()).flat()) if (a.family === 'IPv4' && !a.internal) console.log(`Buka di HP (Wi-Fi yang sama): http://${a.address}:${PORT}`)
})
