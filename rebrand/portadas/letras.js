/* rótulo propio: esqueleto de cada letra + pincel seco. rotulo(ctx,x,y,escala,color,semilla) */
const JORGE=['M-84 -170C-30 -214 60 -206 190 -246','M80 -226C92 -150 86 -46 60 18C44 58 -6 70 -44 34','M176 -110C132 -100 108 -50 122 -14C138 16 188 0 200 -46C208 -88 184 -114 148 -96','M224 -116C236 -74 236 -30 226 14','M233 -36C244 -84 268 -116 316 -108','M394 -92C352 -122 312 -78 318 -34C324 6 368 -8 390 -58','M404 -120C406 -40 398 34 364 80C342 108 290 104 250 74','M434 -46C472 -48 500 -72 488 -98C472 -120 436 -94 432 -44C430 6 474 12 560 -44'];
const CAB=['M112 -136C142 -124 162 -168 128 -194C84 -222 26 -176 4 -108C-22 -28 14 20 74 14C126 8 158 -24 180 -62','M276 -88C240 -116 194 -78 200 -30C206 8 252 -4 272 -56','M284 -112C274 -54 276 2 318 -20','M346 -222C332 -140 326 -66 328 10','M330 -46C352 -112 410 -108 406 -52C402 4 356 22 326 -10','M436 -114C448 -72 446 -30 436 14','M444 -38C456 -88 482 -116 526 -106','M534 -44C572 -46 600 -70 590 -96C576 -118 538 -94 534 -44C532 6 572 12 618 -26','M636 -114C648 -72 646 -30 636 14','M644 -38C656 -88 682 -116 726 -106','M808 -88C772 -116 724 -78 730 -30C736 8 782 -4 804 -56','M816 -112C806 -46 812 6 860 -10C910 -28 950 -66 1000 -124'];
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function trazo(x,d,w,R){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);const L=p.getTotalLength(),n=Math.ceil(L/2.2),B=26,pts=[];const f1=R()*9,f2=R()*9;
 for(let i=0;i<=n;i++){const l=L*i/n,a=p.getPointAtLength(l),b=p.getPointAtLength(Math.min(L,l+1.5)),c=p.getPointAtLength(Math.max(0,l-1.5));const t=Math.atan2(b.y-c.y,b.x-c.x),u=i/n;
  const pres=(.34+.66*Math.min(1,u*5)**.7)*(1-.8*Math.max(0,(u-.6)/.4)**1.4)*(1+.13*Math.sin(l/31+f1)+.08*Math.sin(l/13+f2))*(.86+.24*Math.abs(Math.sin(t-.6)));
  pts.push([a.x+1.8*Math.sin(l/23+f2),a.y+1.8*Math.cos(l/19+f1),t+Math.PI/2,w*pres/2,u])}
 for(let b=0;b<B;b++){const o=(b+.5)/B*2-1,edge=Math.abs(o),dry=R()*.62+edge*.3;let on=R()>.03,run=0;x.lineWidth=w/B*(1.25+R()*1.1);
  for(let i=1;i<pts.length;i++){if(run--<=0){const u=pts[i][4];on=R()>(dry*.38+Math.max(0,u-.55)*(.55+edge*.7))*.8;run=on?6+R()*34:1+R()*(4+u*12)}if(!on)continue;
   const P=pts[i-1],Q=pts[i],j=(R()-.5)*.9;x.globalAlpha=.86+R()*.14;x.beginPath();x.moveTo(P[0]+Math.cos(P[2])*P[3]*o+j,P[1]+Math.sin(P[2])*P[3]*o);x.lineTo(Q[0]+Math.cos(Q[2])*Q[3]*o+j,Q[1]+Math.sin(Q[2])*Q[3]*o+j);x.stroke()}}
 /* salpicadura mínima */
 for(let k=0;k<L/9;k++){const q=pts[R()*pts.length|0],s=(R()<.5?-1:1)*(q[3]+R()*R()*7);x.globalAlpha=.7;x.beginPath();x.arc(q[0]+Math.cos(q[2])*s,q[1]+Math.sin(q[2])*s,.4+R()*1.1,0,7);x.fill()}x.globalAlpha=1}
function rotulo(x,cx,y,k,col,seed=7,w=23){const R=rng(seed);x.save();x.translate(cx,y);x.scale(k,k);x.rotate(-.05);x.transform(.86,0,-.17,1,0,0);x.lineCap='round';x.strokeStyle=x.fillStyle=col;
 x.save();x.translate(-268,0);x.scale(1.1,1.1);for(const d of JORGE)trazo(x,d,w,R);x.restore();
 x.save();x.translate(-480,262);for(const d of CAB)trazo(x,d,w,R);x.restore();x.restore()}
/* El mismo pincel, letra a letra: [avance, trazos...]. Línea base en 0, altura de la x 110. palabra(ctx, texto, x, y, escala, color, semilla) */
const ABC={
 o:[104,'M62 -110C18 -100 -6 -50 8 -14C24 16 74 0 86 -46C94 -88 70 -114 34 -96'],r:[88,'M6 -116C18 -74 18 -30 8 14','M15 -36C26 -84 50 -116 98 -108'],
 e:[92,'M6 -46C44 -48 72 -72 60 -98C44 -120 8 -94 4 -44C2 6 44 12 90 -26'],a:[116,'M78 -88C42 -116 -4 -78 2 -30C8 8 54 -4 74 -56','M86 -112C76 -54 78 2 120 -20'],
 b:[106,'M26 -222C12 -140 6 -66 8 10','M10 -46C32 -112 90 -108 86 -52C82 4 36 22 6 -10'],c:[90,'M78 -88C60 -118 10 -96 4 -46C0 2 44 14 92 -26'],
 t:[84,'M46 -196C32 -120 24 -50 34 -14C42 10 66 2 88 -20','M-8 -106C28 -116 60 -122 100 -128'],s:[86,'M80 -92C62 -122 18 -114 18 -84C20 -56 76 -60 72 -26C66 12 12 10 -8 -18'],
 y:[104,'M4 -112C0 -60 12 -14 44 -16C70 -20 84 -64 92 -112','M94 -114C88 -40 78 30 48 72C26 100 -10 94 -32 68'],m:[152,'M6 -112C14 -72 14 -30 6 12','M12 -44C24 -92 54 -118 66 -94C74 -70 66 -30 60 8','M66 -46C80 -94 110 -118 122 -92C130 -64 116 -8 150 -14'],
 n:[108,'M6 -112C14 -72 14 -30 6 12','M12 -44C26 -94 62 -120 76 -92C86 -62 70 -6 106 -16'],i:[54,'M14 -108C8 -64 4 -10 18 0C30 4 42 -8 54 -22','M17 -166C22 -164 25 -158 25 -150'],
 'í':[62,'M14 -108C8 -64 4 -10 18 0C30 4 42 -8 54 -22','M16 -150C28 -172 44 -192 66 -208'],'ú':[114,'M6 -110C0 -54 8 -8 36 -10C62 -14 76 -60 82 -108','M84 -110C78 -56 78 2 116 -20','M40 -150C54 -172 70 -192 94 -208'],
 x:[98,'M2 -108C30 -78 56 -30 96 8','M92 -118C62 -76 30 -30 -8 12'],p:[106,'M8 -114C14 -40 10 40 -4 102','M10 -48C30 -114 92 -110 88 -54C84 2 36 18 8 -12'],
 P:[122,'M34 -216C24 -140 14 -60 18 18','M-34 -168C10 -234 140 -240 142 -168C142 -106 70 -82 14 -88'],S:[142,'M136 -176C112 -228 26 -224 22 -166C20 -112 126 -116 118 -50C110 18 20 28 -18 -34'],
 E:[140,'M124 -206C76 -230 14 -204 26 -152C34 -120 70 -114 94 -118','M92 -118C28 -114 -8 -80 4 -34C18 22 92 14 146 -40'],M:[186,'M-10 12C14 -60 24 -140 34 -216','M34 -212C50 -150 66 -100 82 -58C104 -112 130 -168 160 -224','M160 -222C154 -140 158 -60 180 14'],
 C:[182,'M112 -136C142 -124 162 -168 128 -194C84 -222 26 -176 4 -108C-22 -28 14 20 74 14C126 8 158 -24 182 -64'],' ':[62],
 1:[70,'M0 -148C18 -160 30 -178 40 -198','M40 -198C32 -130 28 -60 32 6'],2:[104,'M4 -150C16 -206 86 -202 76 -146C64 -100 20 -50 -2 -4C30 -14 60 -8 100 -10'],
 3:[96,'M8 -178C40 -208 88 -190 72 -150C64 -124 40 -112 28 -110C78 -114 92 -76 72 -38C54 2 12 8 -8 -22'],4:[104,'M62 -198C40 -140 16 -100 -6 -68C30 -64 66 -70 104 -76','M76 -134C70 -80 66 -30 68 12']};
const ancho=t=>[...t].reduce((s,c)=>s+ABC[c][0],0);
function palabra(x,t,px,py,k,col,seed=1,w=21){const R=rng(seed);x.save();x.translate(px,py);x.scale(k,k);x.transform(.86,0,-.17,1,0,0);x.lineCap='round';x.strokeStyle=x.fillStyle=col;let a=0;
 for(const c of t){const [av,...d]=ABC[c];x.save();x.translate(a,(R()-.5)*9);x.rotate((R()-.5)*.05);const s=.96+R()*.09;x.scale(s,s);for(const p of d)trazo(x,p,w,R);x.restore();a+=av}x.restore()}
