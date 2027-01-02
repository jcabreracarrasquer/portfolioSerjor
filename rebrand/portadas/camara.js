/* node rebrand/portadas/camara.js
   Recorta la cámara sobre los libros (assets/camara2.jpeg, fondo verde), le pone la luz de la habitación y su sombra, y la guarda en assets/web/camara.webp */
const fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process'),R=path.join(__dirname,'..').replace(/\\/g,'/'),S=fs.mkdtempSync(path.join(os.tmpdir(),'camara-')).replace(/\\/g,'/'),IN='camara2.jpeg',OUT=R+'/assets/web/camara.webp',id='cam';
/* esquinas de la base de los libros, en píxeles de la foto original (2048): izquierda, delante, derecha, detrás (tapada) */
const BASE=[[203,1520],[1408,1708],[1838,1432],[600,1250]];
fs.writeFileSync(S+'/'+id+'.html',`<meta charset=utf-8><body><script>const i=new Image;i.onload=()=>{try{
const W=i.naturalWidth,H=i.naturalHeight,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},c=mk(W,H),x=c.getContext('2d');x.drawImage(i,0,0);
const D=x.getImageData(0,0,W,H),d=D.data;let L=W,T=H,Rr=0,B=0;
for(let p=0,n=0;p<d.length;p+=4,n++){const r=d[p],g=d[p+1],b=d[p+2],e=Math.max(0,g-Math.max(r,b));let a=1-e/235;a=Math.min(1,Math.max(0,(a-.16)/.8));
 if(a>0){const q=Math.max(1-e/255,.05);d[p]=Math.min(255,r/q);d[p+2]=Math.min(255,b/q);d[p+1]=Math.min((g-255*(1-q))/q,Math.max(d[p],d[p+2])*.97);}
 d[p+3]=a*255;if(a>.5){const X=n%W,Y=n/W|0;L=Math.min(L,X);Rr=Math.max(Rr,X);T=Math.min(T,Y);B=Math.max(B,Y)}}
x.putImageData(D,0,0);const w=Rr-L+1,h=B-T+1,tw=640,k=tw/w,th=Math.round(h*k);
const t=mk(tw,th),y=t.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,L,T,w,h,0,0,tw,th);
/* la luz de la habitación: cálida, desde arriba a la izquierda, y se apaga hacia la derecha y hacia la mesa */
const P=y.getImageData(0,0,tw,th),e=P.data,lin=v=>Math.pow(v/255,2.2),srgb=v=>255*Math.pow(Math.min(1,Math.max(0,v)),1/2.2),sm=(p,q,v)=>{v=Math.min(1,Math.max(0,(v-p)/(q-p)));return v*v*(3-2*v)};
const LUZ=[.36,.222,.138],SAT=.9;
for(let Y=0;Y<th;Y++)for(let X=0;X<tw;X++){const p=(Y*tw+X)*4;if(!e[p+3])continue;const u=X/tw,v=Y/th;
 let f=1.02-.5*sm(.15,1,u);f*=1-.34*sm(.45,1,v);const reb=.018*sm(.7,1,v);
 const C=[lin(e[p]),lin(e[p+1]),lin(e[p+2])],g=C[0]*.3+C[1]*.6+C[2]*.1;
 for(let j=0;j<3;j++){const q=g+(C[j]-g)*SAT;e[p+j]=srgb(q*(LUZ[j]*f+reb*[1,.5,.3][j]))}}
y.putImageData(P,0,0);
const ML=60,MR=330,MT=8,MB=70,o=mk(tw+ML+MR,th+MT+MB),u=o.getContext('2d'),Q=${JSON.stringify(BASE)}.map(([a,b])=>[ML+(a-L)*k,MT+(b-T)*k]);
/* sombra: la base arrastrada hacia la derecha (luz desde la izquierda), más blanda cuanto más lejos */
const hull=p=>{p=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const z=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),f=q=>{const r=[];for(const s of q){while(r.length>1&&z(r.at(-2),r.at(-1),s)<=0)r.pop();r.push(s)}r.pop();return r};return f(p).concat(f(p.reverse()))};
const cast=(dx,dy,bl,al)=>{const m=hull([...Q,...Q.map(([a,b])=>[a+dx,b+dy])]);u.save();u.filter='blur('+bl+'px)';u.globalAlpha=al;u.fillStyle='#080301';u.beginPath();m.forEach(([a,b],n)=>n?u.lineTo(a,b):u.moveTo(a,b));u.fill();u.restore()};
cast(190,16,34,.3);cast(110,10,20,.42);cast(44,7,10,.5);cast(6,5,5,.75);cast(0,2,2,.8);
u.drawImage(t,ML,MT);
const O=u.getImageData(0,0,o.width,o.height).data;let bord=0;for(let Y=0;Y<o.height;Y++)bord=Math.max(bord,O[Y*o.width*4+3],O[(Y*o.width+o.width-1)*4+3]);for(let X=0;X<o.width;X++)bord=Math.max(bord,O[X*4+3],O[((o.height-1)*o.width+X)*4+3]);
document.body.textContent='@@'+['borde',bord,o.width,o.height,'objeto',ML,MT,tw,th].join()+'@@'+o.toDataURL('image/webp',.88).split(',')[1]+'@@'}catch(e){document.body.textContent='ERR '+e}};i.src='file:///${R}/assets/${IN}'</script>`);
const o=cp.execFileSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--disable-gpu','--allow-file-access-from-files','--user-data-dir='+S+'/edge-'+id,'--virtual-time-budget=20000','--dump-dom','file:///'+S+'/'+id+'.html'],{maxBuffer:3e8,timeout:50000,stdio:['ignore','pipe','ignore']}).toString().split('@@');
if(o.length<3)throw o[0].slice(-300);const b=Buffer.from(o[2],'base64');fs.writeFileSync(OUT,b);console.log('camara.webp '+(b.length/1000|0)+' KB');
try{fs.rmSync(S,{recursive:true,force:true})}catch{}
