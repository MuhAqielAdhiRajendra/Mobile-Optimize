import sys,base64
from alat import buka
prof=sys.argv[1]
with buka(f'http://localhost:8353/?aset={prof}') as g:
    def cb(m):
        if m.type=='error': g.galat.append(m.text[:200])
    g.on('console',cb)
    r=g.evaluate("""async()=>{UJI.A.mutu=0;dispatchEvent(new Event('resize'));await UJI.mulaiShift(0);UJI.tahan=true;UJI.maju(3);for(let i=0;i<250;i++){UJI.bingkai();await new Promise(r=>setTimeout(r,8))}
     let o={gpu:(()=>{let x=UJI.r.getContext(),e=x.getExtension('WEBGL_debug_renderer_info');return x.getParameter(e?e.UNMASKED_RENDERER_WEBGL:x.RENDERER)})(),lodpx:window.__LODPX},med=a=>a.sort((x,y)=>x-y)[a.length>>1];
     for(let q of [0,2]){UJI.A.mutu=q;dispatchEvent(new Event('resize'));ukur(12);let P=window.__LODPX,A=[],B=[],a,b;
      for(let i=0;i<5;i++){window.__LODPX=0;a=ukur(8);A.push(a.ms);window.__LODPX=P;b=ukur(8);B.push(b.ms)}
      o['mutu '+q+' px '+P]=`LOD mati ${med(A)} ms (${a.calls} call, ${a.k}k, cpu ${a.cpu}) -> LOD nyala ${med(B)} ms (${b.calls} call, ${b.k}k, cpu ${b.cpu})`;
      let foto=n=>{UJI.bingkai();o['_'+n]=UJI.r.domElement.toDataURL('image/png')};
      window.__LODPX=0;foto(`${q}_asli`);window.__LODPX=P;foto(`${q}_lod`)}
     return o}""")
    for k,v in r.items():
        if k[0]=='_': open(f'ab_{prof}{k}.png','wb').write(base64.b64decode(v.split(',')[1]))
        else: print(k,'|',v)
    print('galat',g.galat)
