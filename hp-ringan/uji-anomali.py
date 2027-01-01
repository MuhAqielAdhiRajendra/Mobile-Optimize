# Tiap anomali horor dijalankan lewat mode #uji; tidak boleh ada error, dan letak sosoknya dicetak (|z| di atas 44 berarti masuk kabut). Argumen: folder keluaran.
import sys
from playwright.sync_api import sync_playwright
UA='Mozilla/5.0 (Linux; Android 13; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
JS="""async n=>{const U=UJI,G=U.game,a=G[n],P=U.pemain;U.tahan=true;let o={aktif:false,z:0,dtk:0};
const ukur=()=>a.g?.traverse?.(m=>{if(!m.isMesh||!m.visible)return;m.updateWorldMatrix(true,false);const e=m.matrixWorld.elements;if(m.isInstancedMesh)for(let i=0;i<m.count;i++)o.z=Math.max(o.z,Math.abs(m.instanceMatrix.array[i*16+14]+e[14]));else o.z=Math.max(o.z,Math.abs(e[14]))});
for(let s=0,l=0;s<900&&l<15&&G.jalan;s++){U.maju(1);o.dtk++;if(G.telp)G.angkat();if(a.aktif){o.aktif=true;l++;ukur();U.bingkai()}if(s%10==0)await new Promise(r=>setTimeout(r))}
o.z=+o.z.toFixed(1);o.jalan=G.jalan;return o}"""
import time
V=next((a for a in sys.argv[2:] if a.startswith('?')),''); N=[a for a in sys.argv[2:] if a!=V] or ['telepon','pocong','barisan','radio']
with sync_playwright() as p:
    for a in N:   # browser baru tiap anomali: memuat ulang di browser yang sama menghabiskan memori laptop
        b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
        g=b.new_context(viewport={'width':820,'height':375},has_touch=True,is_mobile=True,user_agent=UA).new_page(); E=[]
        g.on('pageerror',lambda x:E.append(str(x)[:200])); g.on('console',lambda m:m.type=='error' and E.append(m.text[:200]))
        try:
            g.goto('http://localhost:8361/'+V+'#uji',wait_until='commit'); g.wait_for_function('window.UJI&&!document.querySelector("#muat")',timeout=50000)
            g.select_option('#ujianomali',a); t=time.time(); g.locator('[data-a=uji]').tap(); g.wait_for_function('UJI.game.jalan',timeout=60000); t=round(time.time()-t)
            r=g.evaluate(JS,{'telepon':'kunti','radio':'radioTua'}.get(a,a)); g.screenshot(path=f'{sys.argv[1]}/anomali-{a}.png')
            print('LULUS' if r['aktif'] and r['z']<44 and not E else 'GAGAL',a,r,f'siap {t} dtk',E[:2],flush=True)
        except Exception as x: print('GAGAL',a,str(x)[:120],E[:2],flush=True)
        b.close()
