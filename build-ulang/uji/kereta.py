import base64,io
from PIL import Image
from alat import buka
with buka('http://localhost:8353/?aset=pc','high') as g:
    r=g.evaluate("""async()=>{UJI.A.mutu=2;dispatchEvent(new Event('resize'));await UJI.mulaiShift(0);UJI.tahan=true;Object.defineProperty(UJI.pasca,'sela',{get:()=>false,set(){}});
      let t=101;for(let i=0;i<t;i++){UJI.maju(1);if(i%20==0)await new Promise(r=>setTimeout(r))}
      let P=window.__LODPX,F=[],c=UJI.cam,G=[];let f=p=>{window.__LODPX=p;UJI.bingkai();UJI.bingkai();return UJI.r.domElement.toDataURL().split(',')[1]};
      for(let s=0;s<3;s++){let ps=[[1.5,1.7,9,.0],[6,1.7,7,.9]];for(let [x,y,z,w] of ps){c.position.set(x,y,z);c.rotation.set(0,w,0);c.updateMatrixWorld(true);
        for(let i=0;i<60;i++){UJI.bingkai();await new Promise(r=>setTimeout(r,5))}
        F.push(f(0),f(P));G.push(UJI.r.info.render.triangles)}UJI.maju(4)}
      return {t,F,G}}""")
    im=[Image.open(io.BytesIO(base64.b64decode(s))).convert('RGB').resize((768,365)) for s in r['F']]
    W=Image.new('RGB',(1540,370*6))
    for i,m in enumerate(im): W.paste(m,((i%2)*772,(i//2)*370))
    W.save('kereta.png'); print('detik',r['t'],r['G'],[e for e in g.galat if '404' not in e])
