/* Capas de la portada animada, en assets/web/disco: fuego.webp (rojo: cabra, verde: su halo, azul: sombra del nombre) y rotulo.webp (el nombre, recortado).
   El fuego lo calcula la web en directo con la misma fórmula que generar.js.  Uso: node rebrand/portadas/fuego.js   Necesita Edge y AkzidenzGrotesk */
const fs=require('fs'),cp=require('child_process'),D=__dirname.replace(/\\/g,'/'),T=require('os').tmpdir().replace(/\\/g,'/'),G=fs.readFileSync(D+'/../assets/cabra_loader.svg','utf8').match(/ d="([^"]+)"/)[1];
const page=G=>{const mk=(a,b=a)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c},M=512,k=M/1500;
 const goat=(top,bl)=>{const c=mk(M),x=c.getContext('2d'),s=720/1328;x.filter='blur('+bl*k+'px)';x.scale(k,k);x.translate(750-360-46*s,top-89*s);x.scale(s,s);x.fill(new Path2D(G));return x.getImageData(0,0,M,M).data};
 const A=goat(416,12),B=goat(416,46),l=mk(1500),lx=l.getContext('2d');rotulo(lx,756,742,.62,'#f4ead8',7,25);
 const s=mk(M),sx=s.getContext('2d');sx.filter='blur('+16*k+'px)';sx.drawImage(l,0,5*k,M,M);const S=sx.getImageData(0,0,M,M).data;
 const o=mk(M),x=o.getContext('2d'),I=x.createImageData(M,M);for(let i=0;i<I.data.length;i+=4){I.data[i]=A[i+3];I.data[i+1]=B[i+3];I.data[i+2]=S[i+3];I.data[i+3]=255}x.putImageData(I,0,0);
 const N=2000,q=N/1500,t=mk(N),y=t.getContext('2d',{willReadFrequently:true});rotulo(y,756*q,742*q,.62*q,'#f4ead8',7,25);y.fillStyle='#f4ead8';y.font='700 '+23*q+'px AkzidenzGrotesk';y.letterSpacing=5*q+'px';y.textAlign='center';y.fillText('DIGITAL DESIGNER',752*q,984*q);
 const a=.31*N,c=.375*N,z=mk(.38*N,.286*N);z.getContext('2d').drawImage(t,-a,-c);   /* la misma caja que en index.html (.fuego div y brasa) */
 return {fuego:o.toDataURL('image/webp',.92).split(',')[1],rotulo:z.toDataURL('image/webp',.9).split(',')[1]}};
const h=T+'/fuego.html';fs.writeFileSync(h,`<meta charset=utf-8><body><script>${fs.readFileSync(D+'/letras.js','utf8')};try{document.body.textContent='@@'+JSON.stringify((${page})('${G}'))+'@@'}catch(e){document.body.textContent='ERR '+e.stack}</script>`);
const o=cp.execFileSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--disable-gpu','--no-first-run','--allow-file-access-from-files','--user-data-dir='+T+'/fuego-perfil','--virtual-time-budget=20000','--dump-dom','file:///'+h],{maxBuffer:3e8,timeout:60000,stdio:['ignore','pipe','ignore']}).toString().split('@@');
if(o.length<3){console.error('✗ '+o.join('').slice(-400));process.exit(1)}const r=JSON.parse(o[1]);for(const n of ['fuego','rotulo']){const b=Buffer.from(r[n],'base64');fs.writeFileSync(D+'/../assets/web/disco/'+n+'.webp',b);console.log(n,(b.length/1024|0)+' KB')}
