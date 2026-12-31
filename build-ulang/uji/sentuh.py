# Uji kontrol sentuh di HP tiruan. Butuh server di port 8353.
import sys
from playwright.sync_api import sync_playwright
OUT=sys.argv[1] if len(sys.argv)>1 else '.'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu'])
    c=b.new_context(viewport={'width':800,'height':360},device_scale_factor=2.5,has_touch=True,is_mobile=True,user_agent='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36')
    g=c.new_page(); galat=[]; g.on('pageerror',lambda e:galat.append(str(e)[:300]))
    d=c.new_cdp_session(g); gagal=[]
    def cek(n,ok,ket=''):
        print('LULUS' if ok else 'GAGAL',n,ket); ok or gagal.append(n)
    def jari(t,*ps): d.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in ps]})
    def geser(i,a,z,n=8,lepas=True):
        jari('touchStart',(i,a))
        for k in range(1,n+1): jari('touchMove',(i,(a[0]+(z[0]-a[0])*k/n,a[1]+(z[1]-a[1])*k/n))); g.wait_for_timeout(16)
        if lepas: jari('touchEnd')
    def ketuk(x,y,lama=60): jari('touchStart',(0,(x,y))); g.wait_for_timeout(lama); jari('touchEnd'); g.wait_for_timeout(150)
    def tbl(teks):
        r=g.evaluate("t=>{let b=[...document.querySelectorAll('#sentuh button')].find(b=>!b.hidden&&b.textContent===t);if(!b)return null;let r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",teks)
        return r
    pos=lambda: g.evaluate("[UJI.pemain.p.x,UJI.pemain.p.z,UJI.pemain.yaw,UJI.pemain.pitch]")
    layar=lambda f,obj: g.evaluate(f"""()=>{{let c=UJI.cam,v=UJI.pemain.p.clone().set(...({obj})).project(c);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight,v.z]}}""")
    g.goto('http://localhost:8353/',wait_until='commit'); g.wait_for_function('window.UJI && !document.querySelector("#muat")',timeout=60000)
    cek('dikenali sebagai HP',g.evaluate("__PROFIL==='hp'&&UJI.A.mutu===0"))
    g.wait_for_timeout(500); g.screenshot(path=OUT+'/s_menu.png')
    r=g.evaluate("(()=>{let b=document.querySelector('#menu [data-s=\"0\"]');b.scrollIntoView({block:'center'});let r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    ketuk(*r); g.wait_for_timeout(1800)
    cek('dinas mulai',g.evaluate("document.querySelector('#menu').hidden&&!document.querySelector('#hud').hidden"))
    cek('layar penuh otomatis',g.evaluate("!!document.fullscreenElement"))
    g.screenshot(path=OUT+'/s_main.png')
    a=pos(); geser(0,(600,150),(500,150)); g.wait_for_timeout(100); z=pos(); cek('geser kanan memutar pandangan',abs(z[2]-a[2])>.1,round(z[2]-a[2],2))
    geser(0,(500,150),(600,150)); a=pos(); geser(0,(120,250),(120,290),lepas=False); g.wait_for_timeout(700); g.screenshot(path=OUT+'/s_tuas.png'); z=pos(); jari('touchEnd')
    cek('tuas kiri menggerakkan pemain',abs(z[0]-a[0])+abs(z[1]-a[1])>.2,[round(v,2) for v in z[:2]]); g.wait_for_timeout(200)
    a=pos(); g.wait_for_timeout(300); z=pos(); cek('berhenti saat dilepas',abs(z[0]-a[0])+abs(z[1]-a[1])<.02)
    # ketuk tombol panel: catat fungsi yang terpanggil lewat benda terdekat
    g.evaluate("()=>{UJI.pemain.awal(0);UJI.game.__a=0;let f=UJI.game.angkat;UJI.game.angkat=function(){UJI.game.__a++;return f.apply(this,arguments)};let q=UJI.game.darurat;UJI.game.__d=0;UJI.game.darurat=function(){UJI.game.__d++}}"); g.wait_for_timeout(200)
    def bidik(nama,naik):
        g.evaluate("""([n,y])=>{let D=UJI.dunia,v=UJI.pemain.p.clone();D[n].getWorldPosition(v);v.y+=y;window.__v=v;let c=UJI.cam.position,x=v.x-c.x,h=v.y-c.y,z=v.z-c.z;UJI.pemain.yaw=Math.atan2(-x,-z)+.25;UJI.pemain.pitch=Math.atan2(h,Math.hypot(x,z))+.1}""",[nama,naik]); g.wait_for_timeout(200)
        return g.evaluate("()=>{let v=window.__v.clone().project(UJI.cam);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}")
    nama=g.evaluate("Object.keys(UJI.dunia).filter(k=>/tel|ht|buku/i.test(k))"); print(nama)
    x=bidik('ht',.09); jari('touchStart',(0,x)); g.wait_for_timeout(1500); g.screenshot(path=OUT+'/s_ht.png'); jari('touchEnd'); cek('tahan HT = henti darurat',g.evaluate("UJI.game.__d")==1,x)
    g.evaluate("()=>{let c=UJI.cam.position,v=window.__v,x=v.x-c.x,z=v.z-c.z;UJI.pemain.yaw=Math.atan2(-x,-z);UJI.pemain.pitch=Math.atan2(v.y-c.y,Math.hypot(x,z))}"); g.wait_for_timeout(200)
    k=tbl('Pakai'); jari('touchStart',(0,k)); g.wait_for_timeout(1500); jari('touchEnd'); cek('tahan Pakai pada HT',g.evaluate("UJI.game.__d")==2); g.evaluate("UJI.game.__d=1")
    x=bidik('ht',.09); ketuk(*x); g.wait_for_timeout(200); cek('ketuk sebentar tidak memicu HT',g.evaluate("UJI.game.__d")==1)
    if 'telepon' in nama:
        x=bidik('telepon',.07); ketuk(*x); cek('ketuk telepon',g.evaluate("UJI.game.__a")==1,x)
    k=tbl('Karet'); ketuk(*k); cek('Karet diambil, Jepret muncul',tbl('Jepret') is not None)
    k=tbl('Simpan karet'); k and ketuk(*k)
    g.evaluate("UJI.pemain.awal(1)"); g.wait_for_timeout(300); k=tbl('Semboyan'); cek('Semboyan muncul di luar pos',k is not None)
    if k:
        ketuk(*k); k=tbl('Lambaikan'); jari('touchStart',(0,k)); g.wait_for_timeout(500); cek('Lambaikan',g.evaluate("UJI.pemain.semboyan")>.2); g.screenshot(path=OUT+'/s_lambai.png'); jari('touchEnd')
    ketuk(*tbl('Jadwal')); cek('Jadwal terbuka',g.evaluate("!document.querySelector('#jadwal').hidden")); g.wait_for_timeout(400); g.screenshot(path=OUT+'/s_jadwal.png')
    g.set_viewport_size({'width':360,'height':800}); g.wait_for_timeout(400); j0=g.evaluate("UJI.game.jam"); g.wait_for_timeout(500)
    cek('tegak: ada pesan putar dan game berhenti',g.evaluate("!document.querySelector('#putar').hidden") and g.evaluate("UJI.game.jam")==j0); g.screenshot(path=OUT+'/s_tegak.png')
    g.set_viewport_size({'width':800,'height':360}); g.wait_for_timeout(400)
    ketuk(*tbl('Jeda')); cek('Jeda',g.evaluate("!document.querySelector('#menu').hidden")); g.screenshot(path=OUT+'/s_jeda.png')
    cek('tanpa error',not galat,galat); b.close(); sys.exit(bool(gagal))
