# Menjalankan hp.html?ukur di HP tiruan (GPU Intel). Butuh: PORT=8353 node server.js --hp
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--force_low_power_gpu'])
    c=b.new_context(viewport={'width':792,'height':360},device_scale_factor=3,has_touch=True,is_mobile=True)
    g=c.new_page(); e=[]; g.on('pageerror',lambda x:e.append(str(x)[:200])); g.goto('http://localhost:8353/?ukur',wait_until='commit')
    g.wait_for_function("document.querySelector('pre')?.textContent.startsWith('Selesai')",timeout=80000)
    print(g.url,g.evaluate("document.querySelector('pre').textContent"),e)
    if len(sys.argv)>1: g.evaluate("document.querySelector('pre').remove()"); g.wait_for_timeout(500); g.screenshot(path=sys.argv[1])
    b.close()
