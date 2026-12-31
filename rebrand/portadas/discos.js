/* Los discos con imagen de la lista de proyectos: recorta una pieza de cada proyecto en redondo y la guarda en assets/web/discos.
   Uso: node rebrand/portadas/discos.js   Necesita Edge
   Si existe rebrand/assets/discos/<proyecto>.png (o jpg, jpeg, webp), usa ese diseño entero, cuadrado, en vez del recorte. Plantilla: rebrand/guias/plantilla-disco.png
   Para cambiar un recorte: [imagen, centro x, centro y, ancho del recorte (1 = todo el ancho de la imagen), fondo si el recorte se sale] */
const fs=require('fs'),cp=require('child_process'),path=require('path'),T=require('os').tmpdir().replace(/\\/g,'/'),ROOT=path.join(__dirname,'../..'),OUT=path.join(__dirname,'../assets/web/discos');
const DISCOS={
 'depropio':['DEPROPIO/CartelV1.webp',.5,.365,1.22,'#efe3cd'],
 'pena-fragatina':['fragatina/1.webp',.5,.42,1],
 'beyond-reality':['beyond/captura3.webp',.44,.5,.5625],
 'torneo-f7':['torneoF7/posterhorarios.webp',.5,.40,.98],
 'mvp-academy':['mvp/cartelv2.webp',.5,.405,1.04,'#cfc4bb'],
 'freelance':['otros/lamine.webp',.5,.40,1],
 'ikea':['ikea/1.webp',.49,.42,.47],
 'bagon':['bagon/bagon.webp',.5,.5,.56],
 'portfolio':['portfolio/cap2.webp',.5,.55,.62,'#0a0a0a']};
const MIOS=path.join(__dirname,'../assets/discos'),mio=id=>['png','jpg','jpeg','webp'].map(e=>path.join(MIOS,id+'.'+e)).find(f=>fs.existsSync(f));
if(fs.existsSync(MIOS))for(const f of fs.readdirSync(MIOS))if(!(path.parse(f).name in DISCOS))console.warn('✗ '+f+': ese nombre no es de ningún proyecto. Valen: '+Object.keys(DISCOS).join(', '));
const url=f=>'file:///'+path.resolve(ROOT,'assets/projects',f).replace(/\\/g,'/').split('/').map(encodeURIComponent).join('/').replace('%3A',':');
const draw=async L=>{const N=1000,out=[];for(const [id,u,cx,cy,w,bg] of L){const i=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(u);i.src=u});const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=N;x.imageSmoothingQuality='high';
 x.beginPath();x.arc(N/2,N/2,N/2,0,7);x.clip();x.fillStyle=bg||'#111';x.fillRect(0,0,N,N);const k=N/(i.width*w);x.drawImage(i,N/2-i.width*cx*k,N/2-i.height*cy*k,i.width*k,i.height*k);out.push(id+'|'+c.toDataURL('image/webp',.8).split(',')[1])}return out};
const h=T+'/discos.html';fs.writeFileSync(h,`<meta charset=utf-8><body><script>(${draw})(${JSON.stringify(Object.entries(DISCOS).map(([id,[f,...a]])=>mio(id)?[id,url(mio(id)),.5,.5,1]:[id,url(f),...a]))}).then(a=>document.body.textContent='@@'+a.join('@@')+'@@',e=>document.body.textContent='ERR '+e)</script>`);
const o=cp.execFileSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--disable-gpu','--no-first-run','--allow-file-access-from-files','--user-data-dir='+T+'/discos-perfil','--virtual-time-budget=20000','--dump-dom','file:///'+h],{maxBuffer:3e8,timeout:60000}).toString().split('@@').slice(1,-1);
if(o.length!==Object.keys(DISCOS).length){console.error('✗ faltan discos: '+o.length);process.exit(1)}
fs.mkdirSync(OUT,{recursive:true});for(const p of o){const [id,b]=p.split('|'),B=Buffer.from(b,'base64');fs.writeFileSync(path.join(OUT,id+'.webp'),B);console.log(id,(B.length/1024|0)+' KB'+(mio(id)?'  (diseño propio)':''))}
