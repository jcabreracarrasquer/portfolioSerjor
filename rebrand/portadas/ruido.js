/* ruido y rampas de color que comparten la portada y el interior */
const perm=new Uint8Array(512);{const r=rng(11),p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)perm[i]=p[i&255]}
const vn=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v),h=(i,j)=>perm[(perm[i&255]+j)&255]/255;return (h(X,Y)*(1-a)+h(X+1,Y)*a)*(1-b)+(h(X,Y+1)*(1-a)+h(X+1,Y+1)*a)*b};
const fbm=(x,y,o=5)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(x,y);t+=a;a*=.5;const z=x*1.6-y*1.2;y=x*1.2+y*1.6+7.3;x=z+3.1}return s/t};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const ramp=(t,K)=>{t=Math.min(.9999,Math.max(0,t))*(K.length-1);const i=t|0,f=t-i;return [0,1,2].map(j=>K[i][j]*(1-f)+K[i+1][j]*f)};
