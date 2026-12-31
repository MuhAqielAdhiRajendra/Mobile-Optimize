from playwright.sync_api import sync_playwright
from contextlib import contextmanager
JS="""()=>{let x=UJI.r.getContext(),px=new Uint8Array(4),I=UJI.r.info.render;
 window.ukur=(n=10)=>{let T=[],C=[];for(let i=0;i<n;i++){let t=performance.now();UJI.bingkai();C.push(performance.now()-t);x.readPixels(0,0,1,1,x.RGBA,x.UNSIGNED_BYTE,px);T.push(performance.now()-t)}let m=a=>+a.slice(2).sort((a,b)=>a-b)[(n-2)>>1].toFixed(1);return {ms:m(T),cpu:m(C),calls:I.calls,k:Math.round(I.triangles/1e3)}};
 window.daftar=()=>{let L=[];UJI.scene.traverse(m=>{if(!(m.isMesh||m.isPoints||m.isLine))return;let v=true;for(let y=m;y;y=y.parent)v&&=y.visible;if(!v)return;let q=m.geometry,n=(q.index?q.index.count:q.attributes.position?.count||0)/3*(m.isInstancedMesh?m.count:1);let a=m;while(a.parent!==UJI.scene)a=a.parent;L.push({m,n,a})});return L};
 window.tanpa=(list)=>{let S=list.map(m=>m.layers.mask);list.forEach(m=>m.layers.mask=0);let r=ukur();list.forEach((m,i)=>m.layers.mask=S[i]);return r}}"""
@contextmanager
def buka(url,gpu='low',w=1536,h=730,dev=None):
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist',f'--force_{gpu}_power_gpu' if gpu=='low' else '--force_high_performance_gpu'])
        g=b.new_page(viewport={'width':w,'height':h}); g.galat=[]; g.on('pageerror',lambda e:g.galat.append(str(e)[:300]))
        g.add_init_script("{let a=7;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}")
        g.goto(url,wait_until='commit'); g.wait_for_function('window.UJI && !document.querySelector("#muat")',timeout=70000); g.evaluate(JS)
        yield g; b.close()
