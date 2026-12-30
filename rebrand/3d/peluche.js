const fs=require('fs'),cp=require('child_process'),S=require('os').tmpdir().replace(/\\/g,'/'),R=__dirname.replace(/\\/g,'/')+'/..';
fs.writeFileSync(S+'/pel.html',`<meta charset=utf-8><body><script>const i=new Image;i.onload=()=>{try{
const W=i.naturalWidth,H=i.naturalHeight,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},c=mk(W,H),x=c.getContext('2d');x.drawImage(i,0,0);
const D=x.getImageData(0,0,W,H),d=D.data;let L=W,T=H,Rr=0,B=0;
for(let p=0,n=0;p<d.length;p+=4,n++){const r=d[p],g=d[p+1],b=d[p+2],e=Math.max(0,g-Math.max(r,b));let a=1-e/235;a=Math.min(1,Math.max(0,(a-.12)/.83));
 if(a>0){const q=Math.max(1-e/255,.05);d[p]=Math.min(255,r/q);d[p+2]=Math.min(255,b/q);d[p+1]=Math.min((g-255*(1-q))/q,d[p]*.93);}
 d[p+3]=a*255;if(a>.5){const X=n%W,Y=n/W|0;L=Math.min(L,X);Rr=Math.max(Rr,X);T=Math.min(T,Y);B=Math.max(B,Y)}}
x.putImageData(D,0,0);const w=Rr-L+1,h=B-T+1,k=560/w,tw=560,th=Math.round(h*k);
/* muñeco reducido por mitades, con la luz de la habitación */
const t=mk(tw,th),y=t.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,L,T,w,h,0,0,tw,th);
const sil=mk(tw,th),z=sil.getContext('2d');z.drawImage(t,0,0);z.globalCompositeOperation='source-in';z.fillStyle='#0a0502';z.fillRect(0,0,tw,th);
/* volumen: la silueta desenfocada hace de relieve; luz desde arriba a la derecha */
const blur=r=>{const m=mk(tw,th),q=m.getContext('2d',{willReadFrequently:true});q.filter='blur('+r+'px)';q.drawImage(sil,0,0);return q.getImageData(0,0,tw,th).data};
const b1=blur(9),b2=blur(26),P=y.getImageData(0,0,tw,th),e=P.data,lin=v=>Math.pow(v/255,2.2),srgb=v=>255*Math.pow(Math.min(1,Math.max(0,v)),1/2.2),sm=(p,q,v)=>{v=Math.min(1,Math.max(0,(v-p)/(q-p)));return v*v*(3-2*v)};
const at=(m,X,Y)=>m[(Math.min(th-1,Math.max(0,Y))*tw+Math.min(tw-1,Math.max(0,X)))*4+3]/255;
const LUZ=[.385,.232,.142],GAN=window.GAN||.94;
for(let Y=0;Y<th;Y++)for(let X=0;X<tw;X++){const p=(Y*tw+X)*4;if(!e[p+3])continue;
 const n=(m,r)=>((at(m,X-r,Y)-at(m,X+r,Y))*.8+(at(m,X,Y+r)-at(m,X,Y-r))*.6);
 let f=.86+.55*n(b1,7)+.6*n(b2,16);                                  // cara a la luz / de espaldas
 f*=.66+.5*(X/tw);                                                    // la lámpara queda a la derecha
 const hx=(X/tw-.5)/.3,hy=(Y/th-.70)/.12;f*=1-.42*Math.exp(-(hx*hx+hy*hy)*1.3);   // sombra de la cabeza en el cuerpo
 f*=1-.45*sm(.72,1,Y/th);                                              // penumbra junto a la mesa
 f=Math.max(.16,f)*GAN;const reb=.03*sm(.6,1,Y/th);                   // la madera devuelve algo de luz cálida
 const L=[lin(e[p]),lin(e[p+1]),lin(e[p+2])],g=L[0]*.3+L[1]*.6+L[2]*.1;
 for(let k=0;k<3;k++){const c=g+(L[k]-g)*.86;e[p+k]=srgb(c*(LUZ[k]*f+reb*[1,.5,.3][k])*1.0)}}
y.putImageData(P,0,0);
const ML=300,MR=60,MT=8,MB=60,o=mk(tw+ML+MR,th+MT+MB),u=o.getContext('2d'),base=MT+th;
/* sombra proyectada: se difumina y se aclara al alejarse */
const cast=(bl,al,from,to)=>{const m=mk(o.width,o.height),q=m.getContext('2d'),f=mk(tw,th),v=f.getContext('2d');v.drawImage(sil,0,0);v.globalCompositeOperation='destination-in';const g=v.createLinearGradient(0,th,0,0);from.forEach(([t,a])=>g.addColorStop(t,'rgba(0,0,0,'+a+')'));v.fillStyle=g;v.fillRect(0,0,tw,th);
 q.filter='blur('+bl+'px)';q.setTransform(1,0,.4,.24,ML-.4*(th-14),base-22-.24*(th-14));q.drawImage(f,0,0);u.globalAlpha=al;u.drawImage(m,0,0);u.globalAlpha=1};
cast(9,.6,[[0,1],[.25,.8],[.5,0],[1,0]]);cast(20,.5,[[0,.9],[.4,.8],[.75,.35],[1,.1]]);
const el=(cx,cy,rx,ry,a,bl)=>{u.save();u.filter='blur('+bl+'px)';u.globalAlpha=a;u.fillStyle='#080301';u.beginPath();u.ellipse(ML+cx,MT+cy,rx,ry,0,0,7);u.fill();u.restore()};
const X=v=>(v*2048/1932-L)*k,Y=v=>(v*2048/1932-T)*k;
el(X(960),Y(1690),170,20,.6,13);el(X(905),Y(1754),68,11,.9,5);el(X(1285),Y(1694),54,9,.9,5);el(X(1060),Y(1650),70,12,.8,6);
u.drawImage(t,ML,MT);
const O=u.getImageData(0,0,o.width,o.height).data;let bord=0;for(let Y=0;Y<o.height;Y++)bord=Math.max(bord,O[Y*o.width*4+3],O[(Y*o.width+o.width-1)*4+3]);for(let X=0;X<o.width;X++)bord=Math.max(bord,O[X*4+3],O[((o.height-1)*o.width+X)*4+3]);
document.title=bord;document.body.textContent='@@'+['borde',bord,o.width,o.height].join()+'@@'+o.toDataURL('image/webp',.88).split(',')[1]+'@@'}catch(e){document.body.textContent='ERR '+e}};i.src='file:///${R}/assets/peluche.jpeg'</script>`);
const o=cp.execFileSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--disable-gpu','--allow-file-access-from-files','--user-data-dir='+S+'/prof-m','--virtual-time-budget=20000','--dump-dom','file:///'+S+'/pel.html'],{maxBuffer:3e8,timeout:60000}).toString().split('@@');
if(o.length<3)throw o[0].slice(-300);const b=Buffer.from(o[2],'base64');fs.writeFileSync(R+'/assets/web/peluche.webp',b);console.log(o[1],b.length);
