/* Dibuja el resto del disco en rebrand/assets/web/disco: contraportada, interior, galleta, humo de los singles y las palabras a mano.
   Uso: node rebrand/portadas/interior.js [contraportada,contraportada-en,interior,galleta,humo,palabras].  Las que acaban en -en son de la versión en inglés.  Necesita Edge y la fuente AkzidenzGrotesk instalada */
const fs=require('fs'),cp=require('child_process'),D=__dirname.replace(/\\/g,'/'),T=require('os').tmpdir().replace(/\\/g,'/'),OUT=D+'/../assets/web/disco',which=(process.argv[2]||'contraportada,contraportada-en,interior,galleta,humo,palabras').split(',');
const G=fs.readFileSync(D+'/../assets/cabra_loader.svg','utf8').match(/ d="([^"]+)"/)[1];fs.mkdirSync(OUT,{recursive:true});
const page=(W,G)=>{
 const mk=(a,b=a)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c},out={},cream='#f4ead8';
 const K=[[7,4,4],[30,8,6],[92,18,9],[170,42,14],[224,94,30],[250,164,76],[255,214,146]];
 const paint=(N,fn,pal=K)=>{const c=mk(N),x=c.getContext('2d',{willReadFrequently:true}),I=x.createImageData(N,N);for(let r=0;r<N;r++)for(let a=0;a<N;a++){const C=ramp(fn(a/N*1500,r/N*1500),pal),k=(r*N+a)*4;I.data[k]=C[0];I.data[k+1]=C[1];I.data[k+2]=C[2];I.data[k+3]=255}x.putImageData(I,0,0);return [c,x]};
 const grain=(c,x,s=15)=>{const N=c.width,I=x.getImageData(0,0,N,N),p=I.data,r=rng(3);for(let i=0;i<p.length;i+=4){const n=(r()+r()-1)*s*(.45+.55*Math.min(1,p[i]/90));p[i]+=n;p[i+1]+=n;p[i+2]+=n}x.putImageData(I,0,0)};
 const spark=(x,q,n,seed,at,al=1)=>{const R=rng(seed);for(let i=0;i<n;i++){const [X,Y]=at(R),s=(.6+R()**4*3)*q;x.globalAlpha=(.3+R()*.55)*al;x.fillStyle=R()<.4?'#ffd08a':'#f0682a';x.beginPath();x.ellipse(X*q,Y*q,s*(1+R()*1.6),s*.8,R()*3,0,7);x.fill()}x.globalAlpha=1};
 const save=(n,c,k=.82)=>out[n]=c.toDataURL('image/webp',k).split(',')[1];
 const sans=(x,s,sp=0,al='left',w=700)=>{x.font=w+' '+s+'px AkzidenzGrotesk';x.letterSpacing=sp+'px';x.textAlign=al};
 if(W.startsWith('contraportada')){const N=1500,q=1,en=W.endsWith('-en');
  const [c,x]=paint(N,(u,v)=>{const X=u/750-1,Y=v/750-1,wx=fbm(X*1.5+25,Y*1.5+2,4),wy=fbm(X*1.5+35,Y*1.5+9,4),n=fbm(X*2.1+wx*2.4,Y*1.5+wy*2.4+21.5,6),d=Math.hypot((X-.62)*.95,(Y-.02)*.72),f=Math.exp(-d*d*2.6),r=Math.hypot(X,Y);
   let val=.035+f*(.06+.56*ss(.36,.82,n))+.07*ss(.45,.8,n)*(1-ss(.4,1.2,r));val*=1-.45*ss(.35,1,Y);
   const wear=Math.exp(-(((r-.885)/.010)**2))*ss(.5,.74,fbm(X*7+3,Y*7+60,5));return val+wear*.075});            /* la marca redonda que deja el disco en las fundas viejas */
  spark(x,q,70,8,R=>[560+R()*900,120+R()*1250]);
  (en?['Projects','About\u200a me','Experience','Contact']:['Proyectos','Sobre mí','Experiencia','Contacto']).forEach((t,i)=>{const y=425+i*228;palabra(x,String(i+1),130,y,.60,'#ee7a35',i+11,24);palabra(x,t,262,y,.80,cream,i+3)});
  x.fillStyle=cream;sans(x,25,4);x.fillText(en?'SIDE A':'CARA A',134,186);sans(x,25,4,'right');x.fillText('33⅓ RPM',1366,186);
  x.globalAlpha=.3;x.fillRect(134,214,1232,2);x.fillRect(134,1232,1232,2);x.globalAlpha=1;
  const k=92/1328;x.save();x.translate(134,1274);x.scale(k,k);x.translate(-46,-89);x.lineWidth=40;x.lineCap=x.lineJoin='round';x.strokeStyle=cream;x.stroke(new Path2D(G));x.restore();
  sans(x,26,.2);x.fillText('Jorge Cabrera, digital designer',262,1300);sans(x,23,.2,'left',400);x.globalAlpha=.86;x.fillText(en?'Identity and branding, motion and video, product':'Identidad y branding, motion y vídeo, producto y UX,',262,1335);x.fillText(en?'and UX, generative AI. Zaragoza, 2026':'IA generativa. Zaragoza, 2026',262,1368);x.globalAlpha=1;
  /* código de barras de verdad (Code 128 B) con la dirección de la web */
  const P='212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232'.match(/.{6}/g);
  const s='jcabreradesign.com',v=[104,...[...s].map(h=>h.charCodeAt(0)-32)];v.push(v.reduce((a,b,i)=>a+(i?b*i:b),0)%103);const bars=v.map(i=>P[i]).join('')+'2331112',mod=[...bars].reduce((a,b)=>a+ +b,0),w=1.36,bw=mod*w;
  const bx=1366-bw-28,by=1262;x.fillStyle=cream;x.fillRect(bx,by,bw+28,124);x.fillStyle='#120605';let X0=bx+14;[...bars].forEach((b,i)=>{if(i%2===0)x.fillRect(X0,by+12,b*w,78);X0+=b*w});sans(x,17,1.4,'center');x.fillText(s,bx+(bw+28)/2,by+111);
  out.barras=bars;grain(c,x);save(W,c)}
 if(W==='interior'){
  /* una sola escena para las dos caras: el disco tapa el fuego y solo asoma la corona */
  const pan=(u,v)=>{const X=u/750-1,Y=v/750-1,r=Math.hypot(X,Y),wx=fbm(X*1.7+45,Y*1.7+2,4),wy=fbm(X*1.7+55,Y*1.7+9,4),n=fbm(X*2.2+wx*2.4,Y*2.2+wy*2.4+31.5,6),t=(r-.86)/.40;
   const cor=r<.86?.17+.1*ss(.6,.86,r):Math.exp(-t*t*1.5);return .03+cor*(.20+.72*ss(.3,.78,n))*(1-.12*Math.abs(Y))+.05*ss(.5,.8,n)*Math.exp(-(X-1)*.8*(X>1))};
  let [c,x]=paint(1300,pan);spark(x,1300/1500,60,14,R=>{const a=R()*6.283,d=660+R()*330;return [750+Math.cos(a)*d,750+Math.sin(a)*d]});grain(c,x);save('interior',c);
  /* la hoja: casi negra para leer bien; el resplandor entra por el pliegue */
  [c,x]=paint(1100,(u,v)=>{const X=(u+1500)/750-1;return .088+Math.max(0,pan(u+1500,v)-.03)*.8*Math.exp(-u/330)+.17*ss(.40,.82,fbm(u/520+3,v/520+wv(u,v),5))*(.35+.65*Math.exp(-u/700))});spark(x,1100/1500,26,17,R=>[R()*R()*900,R()*1500],.55);grain(c,x,11);save('hoja',c,.8);
  const f=mk(1100),y=f.getContext('2d');y.setTransform(0,1,1,0,0,0);y.drawImage(c,0,0);save('hoja-movil',f,.8)}
 if(W==='galleta'){ /* solo la tinta, en blanco: el color se lo pone la web */
  const N=840,c=mk(N),x=c.getContext('2d'),h=N/2;x.strokeStyle=x.fillStyle='#fff';x.translate(h,h);const ring=(r,w)=>{x.lineWidth=w;x.beginPath();x.arc(0,0,r*h,0,7);x.stroke()};ring(.955,5);ring(.775,3);ring(.24,3);
  const txt='JORGE CABRERA   ·   DIGITAL DESIGNER   ·   ZARAGOZA   ·   ',R=.835*h;sans(x,36,0,'center');const wd=[...txt].map(t=>x.measureText(t).width),sum=wd.reduce((a,b)=>a+b),ex=(2*Math.PI*R-sum)/txt.length;let a=-Math.PI/2-(wd.slice(0,13).reduce((p,q)=>p+q)+ex*13)/R/2;[...txt].forEach((t,i)=>{const s=(wd[i]+ex)/R;a+=s/2;x.save();x.rotate(a+Math.PI/2);x.fillText(t,0,-R);x.restore();a+=s/2});
  const g=.40*h,k=g/1328;x.save();x.translate(-g/2,-.70*h);x.scale(k,k);x.translate(-46,-89);x.fill(new Path2D(G));x.restore();sans(x,46,0,'center');x.fillText('33⅓',.51*h,16);
  save('galleta',c,.9)}
 if(W==='humo'){ /* gris medio = no cambia el color del single */
  const [c,x]=paint(420,(u,v)=>{const X=u/750-1,Y=v/750-1,wx=fbm(X*1.4+65,Y*1.4+2,4),wy=fbm(X*1.4+75,Y*1.4+9,4),n=fbm(X*1.7+wx*2.3,Y*1.7+wy*2.3+41,6);return .12+.86*ss(.22,.88,n)-.30*ss(.6,1.4,Math.hypot(X,Y))},[[52,52,52],[92,92,92],[132,132,132],[176,176,176]]);grain(c,x,12);save('humo',c,.8)}
 if(W==='palabras'){const Hh=250,k=Hh/390;for(const [n,t,s] of [['proyectos','Proyectos',4],['sobre-mi','Sobre mí',5],['experiencia','Experiencia',6],['contacto','Contacto',7],['proyectos-en','Projects',4],['sobre-mi-en','About\u200a me',5],['experiencia-en','Experience',6],['contacto-en','Contact',7]]){const b=mk(1300,Hh),x=b.getContext('2d',{willReadFrequently:true});palabra(x,t,90,265*k,k,'#fff',s);const d=x.getImageData(0,0,1300,Hh).data;let L=1300,Q=0;for(let r=0;r<Hh;r++)for(let a=0;a<1300;a++)if(d[(r*1300+a)*4+3]>40){if(a<L)L=a;if(a>Q)Q=a}const o=mk(Q-L+5,Hh);o.getContext('2d').drawImage(b,2-L,0);save(n,o,.9);out['_'+n]=o.width+'x'+Hh}}
 return out};
const run=w=>new Promise((ok,no)=>{const h=T+'/disco-'+w+'.html';fs.writeFileSync(h,`<meta charset=utf-8><body><script>${fs.readFileSync(D+'/letras.js','utf8')}\n${fs.readFileSync(D+'/ruido.js','utf8')}\nconst wv=(u,v)=>fbm(u/700+9,v/700+4,3)*1.6;try{document.body.textContent='@@'+JSON.stringify((${page})('${w}','${G}'))+'@@'}catch(e){document.body.textContent='ERR '+e.stack}</script>`);
 cp.execFile('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--disable-gpu','--no-first-run','--allow-file-access-from-files','--user-data-dir='+T+'/disco-perfil-'+w,'--virtual-time-budget=40000','--dump-dom','file:///'+h],{maxBuffer:3e8,timeout:60000},(e,o='')=>{const a=o.split('@@');if(a.length<3)return no(new Error(w+': '+o.slice(-400)+(e||'')));for(const [n,v] of Object.entries(JSON.parse(a[1]))){if(n[0]==='_'||n==='barras'){console.log(n,v);continue}const b=Buffer.from(v,'base64');fs.writeFileSync(OUT+'/'+n+'.webp',b);console.log(n,(b.length/1024|0)+' KB')}ok()})});
Promise.allSettled(which.map(run)).then(r=>{const m=r.filter(a=>a.reason);m.forEach(a=>console.error('✗ '+a.reason.message));process.exit(m.length?1:0)});
