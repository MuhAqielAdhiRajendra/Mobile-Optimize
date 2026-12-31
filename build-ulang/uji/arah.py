import sys,base64,io
from PIL import Image,ImageChops,ImageFilter
from alat import buka
prof,port,shift,mutu=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
with buka(f'http://localhost:{port}/?aset={prof}','high') as g:
    g.evaluate("""async([s,q])=>{UJI.A.mutu=q;dispatchEvent(new Event('resize'));await UJI.mulaiShift(s);UJI.tahan=true;UJI.maju(3);
      // sela dimatikan agar kedua gambar memakai bayangan yang sama segarnya
      Object.defineProperty(UJI.pasca,'sela',{get:()=>false,set(){}});window.__P=window.__LODPX;for(let i=0;i<250;i++){UJI.bingkai();await new Promise(r=>setTimeout(r,8))}}""",[shift,mutu])
    lap=[]
    for lok,(x,y,z) in {'pos':(None,0,0),'luar':(3,1.7,9),'jalan':(0,1.7,30)}.items():
        for yaw in range(0,360,45):
            a,b=g.evaluate("""([x,y,z,w])=>{let c=UJI.cam;if(x!==null)c.position.set(x,y,z);c.rotation.set(-.05,w*Math.PI/180,0);c.updateMatrixWorld(true);
              let f=p=>{window.__LODPX=p;UJI.bingkai();UJI.bingkai();return UJI.r.domElement.toDataURL().split(',')[1]};return [f(0),f(window.__P)]}""",[x,y,z,yaw])
            A,B=[Image.open(io.BytesIO(base64.b64decode(s))).convert('RGB') for s in(a,b)]
            # buram dulu: hanya selisih yang berupa bidang, bukan tepi daun
            d=ImageChops.difference(A.filter(ImageFilter.BoxBlur(5)),B.filter(ImageFilter.BoxBlur(5))).convert('L')
            h=d.histogram(); luas=sum(h[25:])/sum(h)*100
            lap.append((luas,d.getextrema()[1],lok,yaw,A,B))
    lap.sort(key=lambda t:-t[0])
    print(prof,'shift',shift,'mutu',mutu,[(round(l,2),m,k,w) for l,m,k,w,*_ in lap[:6]],'galat',[e for e in g.galat if '404' not in e])
    w,h=lap[0][4].size; W=Image.new('RGB',(w*2+6,h*3+12))
    for i,t in enumerate(lap[:3]): W.paste(t[4],(0,i*(h+6))); W.paste(t[5],(w+6,i*(h+6)))
    W.resize((W.width*2//3,W.height*2//3)).save(f'arah_{prof}_{shift}_{mutu}.png')
