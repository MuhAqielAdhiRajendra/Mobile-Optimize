# Halaman main (index.html) disajikan sebagai berkas statis seperti di GitHub Pages; butuh internet. Argumen: folder keluaran, alamat (opsional).
import sys,os,threading,functools
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
UA='Mozilla/5.0 (Linux; Android 13; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
class H(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
if len(sys.argv)>2: A=sys.argv[2]
else:
    s=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))); threading.Thread(target=s.serve_forever,daemon=True).start(); A=f'http://127.0.0.1:{s.server_port}/'
def cek(n,ok,x=''): print('LULUS' if ok else 'GAGAL',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':820,'height':375},has_touch=True,is_mobile=True,user_agent=UA)
    g=c.new_page(); g.route('**/assets/index-*.js',lambda r:r.fulfill(body='versi baru',content_type='text/javascript',headers={'access-control-allow-origin':'*'}))
    g.goto(A); g.wait_for_selector('#awal[role=alert]',timeout=20000); cek('game resmi berubah: diarahkan ke versi resmi',g.locator('#awal a').get_attribute('href')=='https://pjlslopsimulator.pages.dev/'); g.close()
    g=c.new_page(); E=[]; L=[]; g.on('pageerror',lambda x:E.append(str(x)[:200])); g.on('console',lambda m:m.type=='error' and E.append(m.text[:200])); g.on('request',lambda r:L.append(r.url)); g.on('response',lambda r:r.status>=400 and E.append(r.url))
    g.goto(A); g.wait_for_selector('.catatan',timeout=30000); g.screenshot(path=sys.argv[1]+'/halaman-muat.png')
    g.wait_for_function('window.UJI&&!document.querySelector("#muat")',timeout=80000); cek('game termuat',True)
    g.evaluate("[...document.querySelectorAll('button')].find(b=>/Pengaturan/.test(b.textContent)).click()"); cek('menu Batas FPS dan Anti-aliasing ada',g.locator('[data-k=cap]').count()==4 and g.locator('[data-k=aa]').count()==3)
    g.evaluate('UJI.mulaiShift(0)'); g.wait_for_timeout(5000); g.screenshot(path=sys.argv[1]+'/halaman-main.png'); cek('dinas berjalan',g.evaluate('UJI.game.jalan'),g.evaluate('Math.round(UJI.fps)'))
    D=[u for u in L if '/data/' in u]; cek('aset dari server resmi, paket ringan saja',len(D)==9 and all(u.startswith('https://pjlslopsimulator.pages.dev/data/isi-') for u in D),len(D))
    cek('tanpa error',not E,E[:3]); b.close()
