/* Dibuja las portadas del disco.  Uso: node rebrand/portadas/generar.js [tamaño] [humo,marcada,arboles,pared]
   'humo' es la elegida: con tamaño 3000 actualiza portada.jpg y la imagen de la web (assets/web/portada.webp).  Después, repetir fuego.js. El rótulo está en letras.js. Necesita Edge y la fuente AkzidenzGrotesk instalada */
const fs=require('fs'),cp=require('child_process'),D=__dirname.replace(/\\/g,'/'),S=require('os').tmpdir().replace(/\\/g,'/'),N=+process.argv[2]||1500,which=(process.argv[3]||'humo').split(',');
const G=fs.readFileSync(D+'/../assets/cabra_loader.svg','utf8').match(/ d="([^"]+)"/)[1];
const run=w=>new Promise((ok,no)=>{const id=w+'-'+N,h=S+'/su-'+id+'.html';fs.writeFileSync(h,`<meta charset=utf-8><body><script>${fs.readFileSync(D+'/letras.js','utf8')}
const N=${N},q=N/1500,W='${w}',H=W==='humo'||W==='marcada',mk=(a=N,b=a)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c};
${fs.readFileSync(D+'/ruido.js','utf8')}

try{const c=mk(),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';const M=Math.min(N,1500),b=mk(M),y=b.getContext('2d'),I=y.createImageData(M,M);
let RT=W==='marcada'?{y:745,k:.70,s:1006}:{y:742,k:.62,s:984};
if(W!=='arboles'){
 /* máscara de la cabra, borrosa y arrastrada por el mismo viento que el humo */
 const gm=(gw,top,bl)=>{const m=mk(750),z=m.getContext('2d',{willReadFrequently:true}),k=gw/1328;z.filter='blur('+bl/2+'px)';z.scale(.5,.5);z.translate(750-gw/2-46*k,top-89*k);z.scale(k,k);z.fill(new Path2D('${G}'));const d=z.getImageData(0,0,750,750).data;return (u,v)=>{u=u/2-.5;v=v/2-.5;const a=Math.floor(u),r=Math.floor(v);if(a<0||r<0||a>748||r>748)return 0;const f=u-a,g=v-r,h=(i,j)=>d[(j*750+i)*4+3];return ((h(a,r)*(1-f)+h(a+1,r)*f)*(1-g)+(h(a,r+1)*(1-f)+h(a+1,r+1)*f)*g)/255}};
 const A=W==='marcada'?gm(720,392,13):gm(W==='pared'?740:720,W==='pared'?408:416,W==='pared'?1.6:12),B=gm(720,416,46);
 const K=H?[[7,4,4],[30,8,6],[92,18,9],[170,42,14],[224,94,30],[250,164,76],[255,214,146]]:[[10,5,4],[38,11,8],[82,20,13],[132,32,20],[168,50,31],[194,84,56],[222,146,108]];
 for(let r=0;r<M;r++)for(let a=0;a<M;a++){const u=a/M*1500,v=r/M*1500,X=u/750-1,Y=v/750-1,wx=fbm(X*1.7+5,Y*1.7+2,4),wy=fbm(X*1.7+15,Y*1.7+9,4),n=fbm(X*2.4+wx*2.3,Y*2.4+wy*2.3+1.5,6);
  const w2=fbm(X*3.1+31,Y*3.1+7,4)-.5,w3=fbm(X*3.1+3,Y*3.1+47,4)-.5,low=ss(-.05,.4,Y),am=W==='pared'?5:W==='marcada'?70+130*low:30+60*low;
  const m=A(u+w2*am,v+w3*am)*(1-.75*low),mb=B(u+w2*am*1.3,v+w3*am*1.3)*(1-.6*low),hal=Math.max(0,mb-m);let val;
  if(H){const D=Math.hypot(X*.8,(Y+.16)*.82),f=Math.exp(-D*D*2.6);val=f*(.32+.86*ss(.26,.8,n))+f*f*.16;const hole=m*((W==='marcada'?.60:.30)+(W==='marcada'?.30:.26)*ss(.3,.7,fbm(X*4+9,Y*4+3,4)));val=val*(1-hole);val*=1-.62*ss(.16,.95,Y)}
  else{ /* pared encalada en rojo, con la cabra pintada hace años */
   const big=fbm(X*1.6+3,Y*1.6+8,5),mid=fbm(X*7+wx*2,Y*7+wy*2,5),fin=fbm(X*46,Y*46,3),drip=fbm(X*16+2,Y*1.5+4,4),crk=Math.abs(fbm(X*3.2+wx*2.2+20,Y*3.2+wy*2.2+20,6)*2-1);
   val=.40+.34*(big-.5)+.26*(mid-.5)+.13*(fin-.5)+.16*(drip-.5);val-=.20*(1-ss(.0,.022,crk));const chip=ss(.62,.66,fbm(X*6+50,Y*6+50,6));val+=.10*chip;
   const worn=ss(.36,.60,fbm(X*9+70,Y*9+11,5))*.75+.25*ss(.3,.6,fin);val-=m*(1-chip*.8)*(.05+.17*worn);
   const L=Math.exp(-((X*.9)**2+((Y+.12)*1.0)**2)*1.35);val*=.32+.86*L}
  const C=ramp(val,K),k=(r*M+a)*4;I.data[k]=C[0];I.data[k+1]=C[1];I.data[k+2]=C[2];I.data[k+3]=255}
 y.putImageData(I,0,0);x.drawImage(b,0,0,N,N);
 if(H){const R2=rng(5);for(let i=0;i<150;i++){const a=R2()*6.283,D=(.2+R2()*.95)*660*q,X=N/2+Math.cos(a)*D,Y=640*q+Math.sin(a)*D*.95,s=(.6+R2()**4*3)*q;x.globalAlpha=.3+R2()*.55;x.fillStyle=R2()<.4?'#ffd08a':'#f0682a';x.beginPath();x.ellipse(X,Y,s*(1+R2()*1.6),s*.8,R2()*3,0,7);x.fill()}x.globalAlpha=1}
}else{
 const HZ=884,K=[[20,9,10],[52,16,15],[112,28,17],[178,58,24],[222,112,44],[244,172,90],[252,218,156]];
 for(let r=0;r<M;r++)for(let a=0;a<M;a++){const u=a/M*1500,v=r/M*1500,X=u/750-1,Y=v/750-1,p=1/(1.25-Math.min(.98,v/HZ)*.95),cl=fbm(X*1.1*p+fbm(X*2,v/200,3)*.5+4,Math.min(1,v/HZ)*7*(.4+p*.25)+2,6),D=Math.hypot(u-750,(v-700)*1.0);
  let val=.10+.52*Math.pow(Math.min(1,v/HZ),1.7)+.34*Math.exp(-D*D/150000)-.42*ss(.46,.74,cl)*(1-.72*Math.exp(-D*D/190000))+.10*ss(.6,.8,1-cl);
  const sun=ss(150,143,Math.hypot(u-750,v-700));val=Math.max(val,sun*(.93-.10*fbm(X*9,Y*30,4)-.16*ss(.5,.7,cl)));const C=ramp(val,K),k=(r*M+a)*4;I.data[k]=C[0];I.data[k+1]=C[1];I.data[k+2]=C[2];I.data[k+3]=255}
 y.putImageData(I,0,0);x.drawImage(b,0,0,N,N);x.save();x.scale(q,q);const dk='#0c0606';
 /* sierra lejana y tierra */
 x.fillStyle='#3b1310';x.beginPath();x.moveTo(0,1500);for(let u=0;u<=1500;u+=4)x.lineTo(u,HZ-26-60*fbm(u*.004+2,3,5)*(.35+Math.abs(u-750)/750));x.lineTo(1500,1500);x.fill();
 const g=x.createLinearGradient(0,HZ-10,0,1100);g.addColorStop(0,'#2a100b');g.addColorStop(.5,'#120807');g.addColorStop(1,'#070404');const top=u=>HZ+8-22*Math.exp(-(((u-750)/330)**2))-14*(fbm(u*.008+9,1,4)-.5);
 x.fillStyle=g;x.beginPath();x.moveTo(0,1500);for(let u=0;u<=1500;u+=3)x.lineTo(u,top(u));x.lineTo(1500,1500);x.fill();
 const T=rng(21);x.strokeStyle=dk;x.lineCap='round';x.lineJoin='round';for(let i=0;i<1500;i++){const u=T()*1500,hh=4+T()*T()*22,l=(T()-.5)*12;x.lineWidth=.7+T()*1.1;x.beginPath();x.moveTo(u,top(u)+5);x.quadraticCurveTo(u+l*.3,top(u)-hh*.6,u+l,top(u)-hh);x.stroke()}
 for(let f=0;f<7;f++){const y0=930+f*f*11+f*26,cc=['#170a08','#160a07','#150907','#130806','#110706','#0e0605','#0b0504'][f];x.strokeStyle=cc;x.globalAlpha=.95;for(let i=0;i<520;i++){const u=T()*1500,hh=(9+T()*20)*(1+f*.42),l=(T()-.5)*16*(1+f*.3),yy=y0+(T()-.5)*22;x.lineWidth=(.8+T()*1.3)*(1+f*.22);x.beginPath();x.moveTo(u,yy);x.quadraticCurveTo(u+l*.3,yy-hh*.6,u+l,yy-hh);x.stroke()}}x.globalAlpha=1;x.strokeStyle=dk;
 /* árboles: el tronco sigue la curva de un cuerno; las ramas lo disimulan */
 const twig=(R,X,Y,t,L,w,d)=>{if(d<0||L<5)return;const n=5;let px=X,py=Y;for(let i=0;i<n;i++){t+=(R()-.5)*.42;const nx=px+Math.cos(t)*L/n,ny=py+Math.sin(t)*L/n;x.lineWidth=Math.max(.7,w*(1-i/n*.55));x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny;if(i>0&&R()<.62)twig(R,px,py,t+(R()<.5?-1:1)*(.4+R()*.6),L*(.42+R()*.25),w*.5,d-1)}};
 const tree=(sg,seed)=>{const R=rng(seed),P=[[56,HZ+14],[60,770],[84,630],[140,500],[226,436],[302,470],[338,570],[330,680],[276,752]],pts=[];const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(let i=0;i<P.length-1;i++)for(let j=0;j<16;j++){const o=k=>P[Math.max(0,Math.min(P.length-1,i+k))],t=j/16;pts.push([cr(o(-1)[0],o(0)[0],o(1)[0],o(2)[0],t),cr(o(-1)[1],o(0)[1],o(1)[1],o(2)[1],t)])}
  const n=pts.length,f=R()*9;for(let i=0;i<n;i++){const u=i/n;pts[i][0]=750+sg*(pts[i][0]+9*Math.sin(i*.33+f)*u+5*(R()-.5));pts[i][1]+=8*Math.cos(i*.27+f)*u+4*(R()-.5)}
  const wd=u=>54*Math.pow(1-u,1.15)+4;for(let i=1;i<n;i++){const u=i/n;x.lineWidth=wd(u)*(.88+.24*fbm(i*.4+seed,2,3));x.strokeStyle=dk;x.beginPath();x.moveTo(...pts[i-1]);x.lineTo(...pts[i]);x.stroke()}
  for(let i=16;i<n;i++){const u=i/n;if(R()>.44)continue;const t=Math.atan2(pts[i][1]-pts[i-1][1],pts[i][0]-pts[i-1][0]),out=-sg;twig(R,pts[i][0],pts[i][1],t+(R()<.72?1:-1)*out*(.5+R()*.7)*1,(24+R()*84)*(1-u*.5),Math.max(1.6,wd(u)*.26),3)}
  for(let i=0;i<7;i++)twig(R,pts[n-1][0],pts[n-1][1],Math.atan2(pts[n-1][1]-pts[n-4][1],pts[n-1][0]-pts[n-4][0])+(R()-.5)*1.3,18+R()*26,3,2);
  /* raíces */for(let i=0;i<7;i++){const a=(i/6-.5)*2;x.lineWidth=13-Math.abs(a)*7;x.beginPath();x.moveTo(pts[0][0]+a*12,HZ-26);x.quadraticCurveTo(pts[0][0]+a*22,HZ+2,pts[0][0]+a*64,HZ+13);x.stroke()}
  /* rama baja: la oreja */const e=pts[23];x.lineWidth=11;x.beginPath();x.moveTo(...e);x.quadraticCurveTo(e[0]+sg*46,e[1]+14,e[0]+sg*98,e[1]-4);x.stroke();for(let i=0;i<9;i++){const u=.25+i/11;twig(R,e[0]+sg*98*u,e[1]+10*Math.sin(u*3),(sg>0?0:Math.PI)+(R()-.5)*1.8,20+R()*34,3.2,2)}};
 tree(1,4);tree(-1,9);
 x.restore();
}
const l=mk(),X=l.getContext('2d');rotulo(X,756*q,RT.y*q,RT.k*q,'#f4ead8',7,25);
const sh=mk(),H2=sh.getContext('2d');H2.drawImage(l,0,0);H2.globalCompositeOperation='source-in';H2.fillStyle=W==='arboles'?'#1a0805':'#8c1c06';H2.fillRect(0,0,N,N);x.save();x.globalCompositeOperation='multiply';x.filter='blur('+16*q+'px)';x.globalAlpha=1;x.drawImage(sh,0,5*q);x.drawImage(sh,0,5*q);x.restore();x.drawImage(l,0,0);
x.fillStyle='#f4ead8';x.font='700 '+23*q+'px AkzidenzGrotesk';x.letterSpacing=5*q+'px';x.textAlign='center';x.fillText('DIGITAL DESIGNER',752*q,RT.s*q);
const D=x.getImageData(0,0,N,N),p=D.data,r3=rng(3);for(let r=0;r<N;r++)for(let a=0;a<N;a++){const i=(r*N+a)*4,V=1-.5*ss(.75,1.42,Math.hypot(a/N*2-1,r/N*2-1)),n=(r3()+r3()-1)*15;for(let j=0;j<3;j++)p[i+j]=p[i+j]*V+n*(.45+.55*Math.min(1,p[i]/90))}x.putImageData(D,0,0);
const w2=mk(2000),z2=w2.getContext('2d');z2.imageSmoothingQuality='high';z2.drawImage(c,0,0,2000,2000);document.body.textContent='@@'+c.toDataURL('image/jpeg',.94).split(',')[1]+'@@'+w2.toDataURL('image/webp',.87).split(',')[1]+'@@'}catch(e){document.body.textContent='ERR '+e.stack}</script>`);
cp.execFile('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--disable-gpu','--no-first-run','--allow-file-access-from-files','--user-data-dir='+S+'/ps-'+id,'--virtual-time-budget=40000','--dump-dom','file:///'+h],{maxBuffer:6e8,timeout:100000},(e,o='')=>{const a=o.split('@@');if(a.length<3)return no(new Error(w+' '+o.slice(-400)+(e?String(e).slice(0,200):'')));fs.writeFileSync(D+'/'+w+'-'+N+'.jpg',Buffer.from(a[1],'base64'));if(w==='humo'&&N===3000){fs.renameSync(D+'/humo-3000.jpg',D+'/portada.jpg');fs.writeFileSync(D+'/../assets/web/portada.webp',Buffer.from(a[2],'base64'))}ok(console.log(id,'ok'))})});
Promise.allSettled(which.map(run)).then(r=>{r.filter(a=>a.reason).forEach(a=>console.log(a.reason.message));process.exit(0)});
