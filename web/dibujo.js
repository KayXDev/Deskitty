// Pinta el gato en su lienzo y lo coloca en la pantalla.
function medida(){const d=window.devicePixelRatio||1,w=Math.round(UW*K*d),h=Math.round(UH*K*d);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h;cv.style.width=w/d+'px';cv.style.height=h/d+'px'}return w/UW}
let mirX=0,mirY=0,perfil=0;
const CALMA={sentado:1,mimos:1,tumbado:1,duerme:1,lava:1};
// Ciclos ya pintados: cada paso se dibuja pelo a pelo una vez y después se reutiliza como imagen.
const PASOS=48,RITMO_COLA={anda:2.3,sentado:1.5,mimos:3.4,tumbado:1.6,duerme:.5,lava:1.5,rasca:3,come:2},ciclos=new Map();
function ciclo(c,e,nombre,f,[bx,by,bw,bh],pintar){const id=nombre+version+'/'+e;let l=ciclos.get(id);ciclos.delete(id);ciclos.set(id,l??=[]);
 if(ciclos.size>7)ciclos.delete(ciclos.keys().next().value);
 const i=Math.floor((f-Math.floor(f))*PASOS)%PASOS;let m=l[i];
 if(!m){m=l[i]=document.createElement('canvas');m.width=Math.ceil(bw*e);m.height=Math.ceil(bh*e);const k=m.getContext('2d');k.setTransform(e,0,0,e,-bx*e,-by*e);pintar(k,(i+.5)/PASOS);volumen(k)}
 c.drawImage(m,bx,by,m.width/e,m.height/e)}
function cola(c,e,o){const w=RITMO_COLA[est],p=2*Math.PI/w;
 if(gir||resto||incl||!w){pelo(c,TX.cola,o,12,4,P.a[0],true);volumen(c);return}
 ciclo(c,e,'cola-'+est,t/p,[-124,-124,90,134],(k,f)=>pelo(k,TX.cola,postura(est,f*p,0,0,true),12,4,P.a[0],true))}
const foto=document.createElement('canvas');let clave='';
function volumen(c){c.globalCompositeOperation='source-atop';const g=c.createLinearGradient(0,-60,0,2);g.addColorStop(0,P.sm+'00');g.addColorStop(1,P.sm+'22');c.fillStyle=g;c.fillRect(-UW/2,-60,UW,94);c.globalCompositeOperation='source-over'}
function cuerpo(c,o,brazo){
 // las patas van por profundidad: al girar, las traseras quedan detrás del cuerpo y las delanteras delante
 const ps=[[42,-9],[51,-8],[24,9],[33,8]].filter(q=>!(brazo&&q[0]==33)).map(([i,z])=>[i,z,punto(o[i],o[i+1],z)[2]]);
 if(gir)ps.sort((a,b)=>a[2]-b[2]);
 const una=q=>pata(c,o,q[0],q[1]);
 ps.filter(q=>q[2]<=0).forEach(una);pelo(c,TX.cuerpo,o,0,4,P.a[0],false);ps.filter(q=>q[2]>0).forEach(una)}
function pata(c,o,i,z){const l=z<0&&gir<.6;pelo(c,l?TX.lejos:TX.cerca,o,i,3,l?P.o[0]:P.a[0],true,z,z*.8);garra(c,o,i,z*.8)}
// En reposo el cuerpo se dibuja una sola vez y se reutiliza: casi no gasta.
function cuerpoQuieto(c,e){const k=[est,version,e,cv.width].join();
 if(k!=clave){clave=k;foto.width=cv.width;foto.height=cv.height;const f=foto.getContext('2d');f.setTransform(e,0,0,e,UW/2*e,(UH-PIE)*e);cuerpo(f,postura(est,0,0,0,true),est=='lava');volumen(f)}
 const br=Math.sin(t*(est=='duerme'?1.5:2.1));c.save();c.scale(1,1+br*(est=='duerme'||est=='tumbado'?.02:.006));c.drawImage(foto,-UW/2,-(UH-PIE),UW,UH);c.restore()}
function pinta(dt){const e=medida(),c=cx,o=postura(est,t,fase,vx*dir);
 if(resto){const D=est=='cogido'?.22:est=='cae'?.18:.34,k=1-sua(tc/D);if(k<=0)resto=null;else{if(!resto.dif)resto=Object.assign(resto.map((v,i)=>v-o[i]),{dif:1});for(let i=0;i<o.length;i++)o[i]+=resto[i]*k}}
 act=o;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
 const co=Math.cos(ang),gx=co<0?-1:1;gir=Math.acos(Math.min(1,Math.abs(co)));if(gir<.02)gir=0;dobla=gir?.5*Math.sin(2*gir)*Math.sign(angV||1)*gx*Math.min(1,Math.abs(angV)/4):0;
 c.setTransform(e*gx,0,0,e,UW/2*e,(UH-PIE)*e);if(incl){c.translate(0,-45);c.rotate(incl);c.translate(0,45)}
 const marcha=(est=='anda'||est=='corre')&&!gir&&!resto&&!incl;
 if(!(marcha&&est=='corre'))cola(c,e,o);
 const brazo=est=='lava',quieto=CALMA[est]&&!resto&&!gir;
 if(marcha)ciclo(c,e,est,fase,est=='corre'?[-124,-82,200,94]:[-72,-82,140,94],(k,f)=>{const q=postura(est,0,f,0);if(est=='corre')pelo(k,TX.cola,q,12,4,P.a[0],true);cuerpo(k,q,false)});
 else if(quieto)cuerpoQuieto(c,e);else{cuerpo(c,o,brazo);volumen(c)}
 // cabeza
 const [hx,hy,hz]=punto(o[60],o[61],0),he=1.13*(1+hz*.0012*Math.sin(gir)),cg=Math.cos(gir);c.save();c.translate(hx,hy);c.rotate(o[62]*cg);c.scale(he,he);
 // la cara mira un poco hacia donde va: morro y ojos se desplazan sobre la cabeza
 const mira=(est=='anda'||est=='corre'||est=='salta'||est=='acecha'||est=='zarpa'||est=='rasca'?.8:est=='mimos'||est=='duerme'||est=='cogido'||est=='cae'?0:lim(mirX*.3,-.5,.5));perfil+=(mira-perfil)*(1-Math.exp(-dt*7));const pf=perfil*cg;
 const so=c.createRadialGradient(0,12,8,0,14,27);so.addColorStop(0,P.sm+'50');so.addColorStop(1,P.sm+'00');c.save();c.globalCompositeOperation='source-atop';c.fillStyle=so;c.fillRect(-30,-16,60,58);c.restore();
 const tw=Math.sin(ore*50)*ore*.5;
 for(const s of[-1,1]){c.save();c.translate(s*14.5-pf*2.4,-13);c.scale(s*(1-s*pf*.14),1);c.rotate(.2+(s>0?tw:0)+(est=='mimos'?.15:0));c.drawImage(orj,-15,-29,30,40);c.restore()}
 c.drawImage(cab,-50,-40,100,80);c.drawImage(hoc,-50+pf*5,-40,100,80);
 const lx=lim((M.x-x)*dir/(160*K),-1,1)*2,ly=lim(-(M.y-y-90*K)/(160*K),-1,1)*1.1,kk=1-Math.exp(-dt*9);mirX+=(lx-mirX)*kk;mirY+=(ly-mirY)*kk;
 let lid=o[63];if(par<0)lid=Math.max(lid,1-Math.abs(par+.08)/.08*.9);
 for(const s of[-1,1]){c.save();c.translate(pf*4.2+s*9.6,0);c.scale(1-s*pf*.16,1);c.translate(-s*9.6,0);ojo(c,s*9.6,lid,o[64],mirX,mirY);c.restore()}
 const bo=Math.max(o[65],habla>0?Math.abs(Math.sin(habla*9))*.5:0);
 if(bo>.04){c.fillStyle='#5b1f22';c.beginPath();c.ellipse(pf*5,11.2+bo*2.4,2+bo*2,bo*5,0,0,7);c.fill();c.fillStyle='#ee8f95';c.beginPath();c.ellipse(pf*5,11.6+bo*5,1.2+bo*1.2,bo*2,0,0,7);c.fill()}
 c.restore();
 if(brazo)pata(c,o,33,8);
 c.setTransform(e,0,0,e,UW/2*e,(UH-PIE)*e);
 for(const p of part){c.save();c.globalAlpha=Math.min(1,p.l*1.6,(p.m-p.l)*6);c.translate(p.x*dir,p.y);
  if(p.k=='p'){c.rotate(p.x*.35+p.y*.1);c.fillStyle=p.q;c.strokeStyle='#0004';c.lineWidth=.35;c.beginPath();c.moveTo(-p.r*1.5,-p.r*.5);c.quadraticCurveTo(0,-p.r*1.3,p.r*1.6,-p.r*.2);c.quadraticCurveTo(0,p.r*.1,-p.r*1.5,-p.r*.5);c.fill();c.stroke()}
  else if(p.k=='c'){c.rotate(p.g);c.fillStyle='#ff5f7e';c.beginPath();c.moveTo(0,5);c.bezierCurveTo(-10,-2,-5,-8,0,-3);c.bezierCurveTo(5,-8,10,-2,0,5);c.fill()}
  else{const q=9+(p.m-p.l)*3;c.font=`700 ${q}px -apple-system,sans-serif`;c.lineWidth=2.5;c.strokeStyle='#2d4470';c.lineJoin='round';c.strokeText('z',0,0);c.fillStyle='#fff';c.fillText('z',0,0)}c.restore()}
 cv.style.transform=`translate3d(${(x-UW/2*K).toFixed(2)}px,${(PIE*K-y).toFixed(2)}px,0)`}
function garra(c,o,i,z){const [X,Y]=punto(o[i+6],o[i+7],z),[kx,ky]=punto(o[i+3],o[i+4],z),cg=Math.cos(angulo(o[i+6])),a=Math.atan2(Y-ky,X-kx);const suelo=Y>-14&&est!='cogido'&&est!='cae'&&est!='salta';
 c.save();c.translate(X,Y);c.rotate(suelo?0:a);if(suelo)c.scale(mez(.8,1,cg),1),c.translate(-2.6*(1-cg),0);c.fillStyle=P.p[1];c.beginPath();c.ellipse(2.5,1,7.6,4.9,0,0,7);c.fill();c.fillStyle=P.p[0];c.beginPath();c.ellipse(2.8,.3,6.9,4,0,0,7);c.fill();
 if((i==33||i==51)&&(est=='rasca'||est=='zarpa')){c.lineCap='round';for(const[w,q]of[[1.7,P.l],[.9,'#ffffff']]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();for(let k=0;k<4;k++){const b=-2.8+k*1.9;c.moveTo(8.4,b);c.quadraticCurveTo(11.5,b-1.2,13.2,b+.5)}c.stroke()}}
 c.strokeStyle=P.l;c.globalAlpha=.3;c.lineWidth=.6;c.beginPath();c.moveTo(5,1.4);c.lineTo(5.6,4);c.moveTo(7.4,.8);c.lineTo(8.2,3.2);c.stroke();c.restore()}
