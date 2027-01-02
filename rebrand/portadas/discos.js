/* Los discos con imagen de la lista de proyectos: un collage redondo con varias piezas de cada proyecto, guardado en assets/web/discos.
   Uso: node rebrand/portadas/discos.js [proyecto,proyecto]   Necesita Edge
   Si existe rebrand/assets/discos/<proyecto>.png (o jpg, jpeg, webp), usa ese diseño entero, cuadrado, en vez del collage. Plantilla: rebrand/guias/plantilla-disco.png
   Cada collage son tres tiras, en columnas (o en filas, con filas:true). Tira: [ancho, qué pieza cae en el centro (1 = la segunda; 1.5 = la junta entre la segunda y la tercera), piezas].
   Pieza: 'archivo' entera, o [archivo, proporción, centro x, centro y, zoom] para encuadrarla. El disco mide 1000 */
const fs=require('fs'),cp=require('child_process'),path=require('path'),T=require('os').tmpdir().replace(/\\/g,'/'),ROOT=path.join(__dirname,'../..'),OUT=path.join(__dirname,'../assets/web/discos');
const DISCOS={
 'depropio':{base:'DEPROPIO',fondo:'#1a0b07',tiras:[
  [290,1.05,[['PulserasPapel',1,.5,.5],'CartelV1','Artistas/Amaral']],
  [420,1,[['Lona Edificio',1.5,.47,.5,1.25],'Artistas/bunbury2',['Banderas',1.4,.5,.5]]],
  [290,.95,[['Free_Sign_Mockup_1',.9,.52,.45,1.1],['Tote1-web',.8,.5,.65,1.15],'Anuncios/Tickets1']]]},
 'pena-fragatina':{base:'fragatina',fondo:'#170c06',tiras:[
  [290,1.08,['4','PPlanaja','6']],
  [420,1.12,['12','HugoSanchez','7']],
  [290,.92,['10','15','Presentaciones']]]},
 'beyond-reality':{base:'beyond',fondo:'#0c0e0c',filas:true,tiras:[
  [310,1.5,[['captura5',1,.5,.5],['LogoAlpha',1],['captura2',1.5,.4,.5]]],
  [360,1,[['DA2',.8,.49,.42,1.05],['captura3',1.35,.46,.5],['RR4',.8,.5,.4,1.05]]],
  [310,1,[['estanteria1',1],['BILLAR1',1.5,.5,.45,1.1],['Billar',.9,.5,.1]]]]},
 'torneo-f7':{base:'torneoF7',fondo:'#17100c',tiras:[
  [290,1.05,['jornada1','clasificacion7','jornada2']],
  [420,1,[['cuartos',1.6,.5,0,1.25],'posterhorarios','semis']],
  [290,.95,['equipos','helados','tinto']]]},
 'mvp-academy':{base:'mvp',fondo:'#1d100a',tiras:[
  [290,.5,[['v1',.62,.4,.55],['camisetaMVPv1',.62,.5,.5]]],
  [420,1,[['portada',1.5,.5,.5,1.35],'cartelv2',['mvp1_05',1.3,.5,.25]]],
  [290,.5,[['camisetasPercha',.62,.6,.5],['camisetaMVPv1',.62,.66,.3,2.3]]]]},
 'freelance':{base:'otros',fondo:'#120b14',tiras:[
  [290,1.05,['ejemplo3','zgzalbacete','matchday']],
  [420,1,[['leganes',1.5,.5,0],'lamine','neymar']],
  [290,.95,['fichaje','v2','racing']]]},
 'ikea':{base:'ikea',fondo:'#06182f',filas:true,tiras:[
  [310,0,[['portada',3.1,.4,.335,1.25]]],
  [360,1,[['4',.667],['1',1.5,.5,.5],['5',.667]]],
  [310,.5,[['2',1.7,.5,.5],['3',1.7,.5,.5]]]]},
 'bagon':{base:'bagon',fondo:'#10161a',tiras:[
  [290,.5,[['2',.62,.46,.5],['4',.62,.5,.5]]],
  [420,.45,[['bagon',.8,.51,.58,1.25],['RenderSubstance2',.88,.46,.5,1.3]]],
  [290,.5,[['3',.62,.5,.5],['1',.62,.58,.55]]]]},
 'portfolio':{base:'portfolio',fondo:'#2a2a2a',filas:true,tiras:[
  [310,0,[['cap2',3.1,.5,.8]]],
  [360,1,[['wireframes',.7,.5,.5],['cap1',1.5,0,.5],['wireframes1',.7,.75,.5]]],
  [310,.5,[['cap3',1.6,.12,.3],['cap4',1.6,.3,.5]]]]}};
const GIRO=-9,SOLO=process.argv[2]?process.argv[2].split(','):Object.keys(DISCOS);      // los collages van un poco inclinados
const MIOS=path.join(__dirname,'../assets/discos'),mio=id=>['png','jpg','jpeg','webp'].map(e=>path.join(MIOS,id+'.'+e)).find(f=>fs.existsSync(f));
if(fs.existsSync(MIOS))for(const f of fs.readdirSync(MIOS))if(!(path.parse(f).name in DISCOS))console.warn('✗ '+f+': ese nombre no es de ningún proyecto. Valen: '+Object.keys(DISCOS).join(', '));
const url=f=>'file:///'+path.resolve(ROOT,'assets/projects',f).replace(/\\/g,'/').split('/').map(encodeURIComponent).join('/').replace('%3A',':');
const draw=async(L,GIRO)=>{const N=1000,G=10,out=[],load=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(u);i.src=u});
 /* al reducir mucho, por mitades: si no, los textos pequeños salen rotos */
 const put=(x,i,sx,sy,sw,sh,dx,dy,dw,dh)=>{let s=i,w=sw,h=sh;while(w>dw*2){const c=document.createElement('canvas');c.width=Math.ceil(w/2);c.height=Math.ceil(h/2);const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(s,sx,sy,w,h,0,0,c.width,c.height);s=c;sx=sy=0;w=c.width;h=c.height}x.drawImage(s,sx,sy,w,h,dx,dy,dw,dh)};
 for(const d of L){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=N;x.imageSmoothingQuality='high';x.beginPath();x.arc(N/2,N/2,N/2,0,7);x.clip();x.fillStyle=d.fondo||'#111';x.fillRect(0,0,N,N);
  if(d.mio){const i=await load(d.mio),m=Math.min(i.width,i.height);put(x,i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,N,N)}
  else{x.translate(N/2,N/2);x.rotate(GIRO*Math.PI/180);let a=-(d.tiras.reduce((s,t)=>s+t[0],0)+G*(d.tiras.length-1))/2;
   for(const [g,en,P] of d.tiras){const Q=[];for(const [u,r,cx=.5,cy=.5,z=1] of P){const i=await load(u),R=r||i.width/i.height,w=Math.min(i.width,i.height*R)/z,h=w/R,fit=(c,l,t)=>Math.min(t-l,Math.max(0,c*t-l/2));Q.push([i,fit(cx,w,i.width),fit(cy,h,i.height),w,h,d.filas?g*R:g/R])}
    let p=0;const at=[];for(const q of Q){at.push(p);p+=q[5]+G}const k=Math.floor(en),f=en-k,mid=n=>at[n]+Q[n][5]/2,o=f===.5?at[k]+Q[k][5]+G/2:mid(k)+(f?f*(Q[k][5]/2+G/2)*2:0);
    /* la tira tiene que llegar al borde del disco por los dos lados */
    const m=a*(a+g)<0?0:Math.min(Math.abs(a),Math.abs(a+g)),falta=Math.sqrt(Math.max(0,250000-m*m));if(-o>-falta+1||p-G-o<falta-1)throw d.id+': hueco en la tira '+(d.tiras.findIndex(t=>t[2]===P)+1)+' ('+[-o,p-G-o,falta].map(Math.round)+')';
    Q.forEach(([i,sx,sy,sw,sh,l],n)=>{const b=at[n]-o;if(d.filas)put(x,i,sx,sy,sw,sh,b,a,l,g);else put(x,i,sx,sy,sw,sh,a,b,g,l)});a+=g+G}}
  out.push(d.id+'|'+c.toDataURL('image/webp',.78).split(',')[1])}return out};
const lista=SOLO.map(id=>{const d=DISCOS[id];return mio(id)?{id,mio:url(mio(id))}:{...d,id,tiras:d.tiras.map(([g,en,P])=>[g,en,P.map(p=>{const [f,...r]=[].concat(p);return [url(d.base+'/'+f+'.webp'),...r]})])}});
const h=T+'/discos.html';fs.writeFileSync(h,`<meta charset=utf-8><body><script>(${draw})(${JSON.stringify(lista)},${GIRO}).then(a=>document.body.textContent='@@'+a.join('@@')+'@@',e=>document.body.textContent='ERR '+e)</script>`);
const txt=cp.execFileSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--disable-gpu','--no-first-run','--allow-file-access-from-files','--user-data-dir='+T+'/discos-perfil','--virtual-time-budget=30000','--dump-dom','file:///'+h],{maxBuffer:3e8,timeout:90000,stdio:['ignore','pipe','ignore']}).toString(),o=txt.split('@@').slice(1,-1);
if(o.length!==SOLO.length){console.error('✗ faltan discos: '+(txt.match(/ERR [^<]+/)||[o.length])[0]);process.exit(1)}
const DIR=process.env.SALIDA||OUT;fs.mkdirSync(DIR,{recursive:true});for(const p of o){const [id,b]=p.split('|'),B=Buffer.from(b,'base64');fs.writeFileSync(path.join(DIR,id+'.webp'),B);console.log(id,(B.length/1024|0)+' KB'+(mio(id)?'  (diseño propio)':''))}
