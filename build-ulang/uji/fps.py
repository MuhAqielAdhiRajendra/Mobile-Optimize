import sys
from alat import buka
port,prof,gpu=sys.argv[1:4]
with buka(f'http://localhost:{port}/?aset={prof}',gpu) as g:
    r=g.evaluate("""async()=>{let o=[];await UJI.mulaiShift(0);for(let q of [0,2]){UJI.A.mutu=q;dispatchEvent(new Event('resize'));await new Promise(r=>setTimeout(r,1500));
      let T=[],l=0,n0=UJI.r.info.render.frame,c0=UJI.game.jam;await new Promise(ok=>{let f=t=>{l&&T.push(t-l);l=t;T.reduce((a,b)=>a+b,0)<4000?requestAnimationFrame(f):ok()};requestAnimationFrame(f)});
      T.sort((a,b)=>a-b);o.push('mutu '+q+': '+(T.length/4).toFixed(1)+' FPS, frame terlama 5%: '+T[T.length*.95|0].toFixed(0)+' ms, render '+(UJI.r.info.render.frame-n0)+' call '+UJI.r.info.render.calls+' tahan '+UJI.tahan+' tampak '+document.visibilityState+' gl hilang '+UJI.r.getContext().isContextLost())}return o.join(' | ')}""")
    print({'8353':'BARU','8354':'LAMA'}[port],prof,gpu,r,g.galat,flush=True)
