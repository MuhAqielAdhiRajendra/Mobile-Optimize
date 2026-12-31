// Memecah HTML v1.3 menjadi file biasa, lalu mengompresi aset untuk profil pc dan hp. Hasil: dist/
import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises'
import { Worker } from 'node:worker_threads'
import sharp from 'sharp'

const SUMBER = process.argv[2] ?? '../PJLSlopSimulator-v1.3.html'
await rm('dist', { recursive: true, force: true })
for (const d of ['asal/models', 'asal/tex', 'asal/suara', 'dist/pc/models', 'dist/pc/tex', 'dist/hp/models', 'dist/hp/tex', 'dist/suara'])
  await mkdir(d, { recursive: true })

// 1. Ekstrak
const html = await readFile(SUMBER, 'utf8')
const awal = html.indexOf('window.__ASET='), akhir = html.indexOf('</script>', awal)
if (awal < 0) throw Error('window.__ASET tidak ditemukan')
const aset = JSON.parse(html.slice(awal + 'window.__ASET='.length, akhir).replace(/;\s*$/, ''))
for (const [nama, data] of Object.entries(aset)) {
  if (!/^(models|tex|suara)\/\w+\.\w+$/.test(nama)) throw Error(`nama aset tidak wajar: ${nama}`)
  await writeFile(`asal/${nama}`, Buffer.from(data.slice(data.indexOf(',') + 1), 'base64'))
}
const daftar = d => Object.keys(aset).filter(n => n.startsWith(d + '/')).map(n => n.slice(d.length + 1))

// 2. index.html: aset dari file, model lewat dekoder Meshopt
let kode = html.slice(0, awal) + `window.__ASET={};{
// Mode situs desktop di HP menyamarkan nama browser, jadi jenis layarnya ikut diperiksa. Paksa dengan ?aset=pc atau ?aset=hp.
window.__PROFIL='pc';
let q=new URLSearchParams(location.search).get('aset');
if(__PROFIL==='pc'&&q!=='pc'&&(q==='hp'||/Android|iPhone|iPad/.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches))location.replace('hp.html'+location.search);
window.__JALUR=e=>/^models\\//.test(e)?__PROFIL+'/'+e+'.gz':/^tex\\//.test(e)?__PROFIL+'/'+e:e;
// Sebagian hosting sudah membuka gzip sendiri, jadi periksa isinya dulu.
window.__BUKA=async b=>{let u=new Uint8Array(b,0,2);return u[0]===31&&u[1]===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b}}` + html.slice(akhir)
const ganti = (lama, baru, kali = 1) => {
  const n = kode.split(lama).length - 1
  if (n !== kali) throw Error(`tempelan tidak cocok (${n}, seharusnya ${kali}): ${lama}`)
  kode = kode.replaceAll(lama, () => baru)
}
ganti('<script type="module">', '<script type="module">import{MeshoptDecoder as __MESHOPT}from"./meshopt_decoder.js";import*as __LOD from"./lod.js";')
ganti('bM=e=>yM()[e]||e;', 'bM=e=>yM()[e]||__JALUR(e);')
ganti('let n=await fetch(e);if(!n.ok||/html/', 'let n=await fetch(__JALUR(e));if(!n.ok||/html/')
ganti('throw Error(`tidak ada: `+e);return n.arrayBuffer()}', 'throw Error(`tidak ada: `+e);return __BUKA(await n.arrayBuffer())}')
ganti('new c3().parseAsync', 'new c3().setMeshoptDecoder(__MESHOPT).parseAsync', 2)
ganti('Buka berkas Penjaga Perlintasan.html, atau jalankan npm run dev.', 'Periksa koneksi lalu muat ulang. Game ini harus dibuka lewat server web, bukan dengan klik dua kali.')
// LOD: dipilih di tahap proyeksi (kamera) dan di peta bayangan.
ganti('let i=Ct.update(e),a=e.material;if(r&&(e.boundingSphere', 'let __b=e.isInstancedMesh?__LOD.bagi(e,Ct,t):null,i=__b||__LOD.pilih(e,Ct.update(e),Ct,!1);if(__b){if(e.material.visible)for(let b of __b)j.push(b,b.geometry,e.material,n,0,null,t)}else if(i!==null){let a=e.material;if(r&&(e.boundingSphere')
ganti('else a.visible&&j.push(e,i,a,n,st.z,null,t)}}}let i=e.children', 'else a.visible&&j.push(e,i,a,n,st.z,null,t)}}}}let i=e.children')
ganti('let i=t.update(n),s=n.material;if(Array.isArray(s))', 'let i=__LOD.pilih(n,t.update(n),t,!0)??n.geometry,s=n.material;if(Array.isArray(s))')
ganti('n.clear(),n.render(this.scene,this.cam),', 'n.clear(),__LOD.kamera(this.cam,this.rt.height),n.render(this.scene,this.cam),')
ganti('eq=()=>{CK.mutu=Q.mutu,', 'eq=()=>{window.__LODPX=[1.5,.8,.5][Q.mutu],CK.mutu=Q.mutu,')
// Mutu Ringan: MSAA 2x, dan bayangan diperbarui tiap dua frame.
ganti('ukur(e,t,n){this.r.setPixelRatio(n)', 'ukur(e,t,n){let m=this.mutu>0?4:2;this.rt.samples!==m&&(this.rt.samples=m,this.rt.dispose()),this.r.setPixelRatio(n)')
ganti('let{r:n,mutu:r}=this;SM.kuatPantul', 'let{r:n,mutu:r}=this;n.shadowMap.autoUpdate=r>0||(this.sela=!this.sela);SM.kuatPantul')
await writeFile('dist/index.html', kode)
// hp.html: turunan index.html yang boleh mengorbankan gambar demi FPS. index.html tidak terkena tempelan di bawah ini.
ganti("window.__PROFIL='pc';", "window.__PROFIL='hp';window.__LODATUR={buang:2.5,bagi:0};")
ganti('import*as __LOD from"./lod.js";', 'import*as __LOD from"./lod.js";import*as __SENTUH from"./sentuh.js";')
ganti('content="width=device-width,initial-scale=1"', 'content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"')
ganti('e2={sentuh:!1,', 'e2={sentuh:!0,')
ganti('Q.versi>=2||(Q.versi=2,Q.nada=`ambulans`)', 'Q.versi>=2||(Q.versi=2,Q.nada=`ambulans`),e2.sentuh&&(__SENTUH.siapkan(),Q.hp||(Q.hp=1,Q.mutu=0))')
ganti('[.75,1,Math.min(devicePixelRatio,1.5)][Q.mutu]', '[.75,1,1.5][Q.mutu]')
ganti('luar:!yG.dalam&&!!EK.sesi&&!$.coba', 'luar:!yG.dalam&&!$.coba')
ganti('let i=$.mg?.find(e=>e.st===2&&e.dekat);', 'mK?.tahan&&(xK=mK.tahan);let i=$.mg?.find(e=>e.st===2&&e.dekat);')
ganti('tq(),eq(),addEventListener(`resize`,eq);', `tq(),eq(),addEventListener(\`resize\`,eq);e2.sentuh&&(mK=__SENTUH.pasang({jeda:hK,pakai:SK,coba:()=>$.coba,
tuas:e=>yG.tuas=e,tahanE:e=>yG.tahanE=e,tahanKlik:e=>bK=e,jepret:e=>EG.tekan(e),karet:()=>EG.ganti(),semboyan(){EG.pegang&&EG.simpan(),yG.pegang=!yG.pegang},
lihat(e,t){let n=35e-5+Q.sens*36e-6;yG.yaw-=e*n,yG.pitch=Math.max(-1.45,Math.min(1.45,yG.pitch-t*n))},
cari(e,t){let n=new R(e/innerWidth*2-1,1-t/innerHeight*2,.5).unproject(vG).sub(vG.position).normalize(),i=new R,a=1,o=null;for(let e of r){if(e.dalam&&!yG.dalam)continue;i.copy(e.p).sub(vG.position);let t=i.length();if(t>1.9)continue;let r=Math.acos(Math.min(1,i.dot(n)/t))/(Math.atan(e.r/t)+.03);r<a&&(a=r,o=e)}return o}}));`)
ganti('let m=this.mutu>0?4:2;', 'let m=this.mutu>0?2:0;')
ganti('n.shadowMap.autoUpdate=r>0||(this.sela=!this.sela);', 'n.shadowMap.autoUpdate=(this.sela=(this.sela||0)+1)%3==1;')
// Lampu yang sedang mati (8 sorot dan 3 titik di siang hari) tidak ikut dihitung per piksel.
for (const s of ['pointLightShadow.shadowCameraFar', 'vSpotLightCoord[ i ]']) ganti(s + ' ) : 1.0;\n\t\t#endif\n\t\tRE_Direct(', s + ' ) : 1.0;\n\t\t#endif\n\t\tif ( directLight.visible ) RE_Direct(')
// Tanpa pendar cahaya (11 tahap tambahan).
const pendar = kode.slice(kode.indexOf('let i=this.rt;this.bl.forEach('), kode.indexOf('this.mF.uniforms.x.value=e,'))
ganti(pendar, '')
ganti('s=s*.94+texture2D(b,v).rgb*.075;', '')
// Lalu lintas separuh.
ganti('t2={ambang:1,', 't2={padat:.5,ambang:1,')
ganti('this.lalin.padat=+n.padat', 'this.lalin.padat=+n.padat*.5')
ganti('fG(`#muat`).remove(),', 'fG(`#muat`).remove(),new URLSearchParams(location.search).has(`ukur`)&&import(`./ukur.js`).then(e=>e.ukur()),')
await writeFile('dist/hp.html', kode)
for (const n of ['sentuh.js', 'ukur.js', 'lod.js', 'lod-kerja.js', 'sederhana.js']) await copyFile(n, `dist/${n}`)
await copyFile('node_modules/meshoptimizer/meshopt_simplifier.js', 'dist/meshopt_simplifier.js')
await copyFile('node_modules/meshoptimizer/meshopt_decoder.mjs', 'dist/meshopt_decoder.js')

// 3. Suara dan tekstur
for (const n of daftar('suara')) await copyFile(`asal/suara/${n}`, `dist/suara/${n}`)
const ukuran = { tex: { asal: 0, pc: 0, hp: 0 } }
await Promise.all(daftar('tex').map(async n => {
  const b = await readFile(`asal/tex/${n}`)
  await writeFile(`dist/pc/tex/${n}`, b)
  const sisi = /_[nr]\.jpg$/.test(n) && n !== 'alam_n.jpg' ? 512 : 1024
  const s = sharp(b).resize(sisi, sisi, { fit: 'inside', withoutEnlargement: true })
  const h = await (n.endsWith('.webp') ? s.webp({ quality: 80 }) : s.jpeg({ quality: 80, mozjpeg: true })).toBuffer()
  const pakai = h.length < b.length ? h : b
  await writeFile(`dist/hp/tex/${n}`, pakai)
  ukuran.tex.asal += b.length; ukuran.tex.pc += b.length; ukuran.tex.hp += pakai.length
}))

// 4. Model
const antre = daftar('models').map(n => n.replace('.glb', '')), hasil = []
await Promise.all(Array.from({ length: 6 }, () => new Promise((ok, gagal) => {
  const w = new Worker(new URL('./model.js', import.meta.url))
  const lanjut = () => antre.length ? w.postMessage(antre.shift()) : w.terminate().then(ok)
  w.on('message', h => { hasil.push(h); lanjut() }).on('error', gagal)
  lanjut()
})))
const galat = hasil.filter(h => h.galat)
if (galat.length) { galat.forEach(g => console.error(g.nama, g.galat)); throw Error(`${galat.length} model gagal`) }

const mb = n => (n / 1e6).toFixed(1) + ' MB', jml = k => hasil.reduce((a, h) => a + h[k], 0)
await writeFile('laporan-model.json', JSON.stringify(hasil.sort((a, b) => b.hpSegitiga - a.hpSegitiga), null, 1))
console.table({
  model: { asal: mb(jml('asal')), pc: mb(jml('pc')), hp: mb(jml('hp')) },
  segitiga: { asal: jml('segitiga'), pc: jml('pcSegitiga'), hp: jml('hpSegitiga') },
  tekstur: { asal: mb(ukuran.tex.asal), pc: mb(ukuran.tex.pc), hp: mb(ukuran.tex.hp) },
})
console.log('model hp terberat:', hasil.slice(0, 12).map(h => `${h.nama} ${h.segitiga}->${h.hpSegitiga}`).join(', '))
