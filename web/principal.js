// Bucle principal, juguetes en pantalla y órdenes que llegan desde la app.
const elP=document.getElementById('pelota'),elC=document.getElementById('cuenco'),elL=document.getElementById('laser'),elB=document.getElementById('bocadillo'),elT=document.getElementById('planta'),elM=document.getElementById('marcas');
let ult=0,ahorroOn=false,bocaT=0,kJ=0,qC=-1,cuadros=0;
function juguetes(){kJ=K;const d=window.devicePixelRatio||1;
 {const n=24*K;elP.width=elP.height=Math.ceil(n*d);elP.style.width=elP.style.height=n+'px';const c=elP.getContext('2d');c.scale(elP.width/24,elP.height/24);c.translate(12,12);
  c.fillStyle='#3f86d6';c.beginPath();c.arc(0,0,11,0,7);c.fill();c.save();c.clip();c.lineWidth=1.1;
  for(let j=0;j<3;j++){c.rotate(1.05);c.strokeStyle=['#8fc0f5','#2a67ad','#6aa9ea'][j];for(let i=-3;i<=3;i++){c.beginPath();c.ellipse(i*3.2,0,3,13,.35,0,7);c.stroke()}}c.restore()}
 dibujaPlanta(d);qC=-1}
function dibujaPlanta(d){elT.width=Math.ceil(34*K*d);elT.height=Math.ceil(52*K*d);elT.style.width=34*K+'px';elT.style.height=52*K+'px';
 const c=elT.getContext('2d');c.scale(elT.width/34,elT.height/52);c.lineCap='round';
 const brazo=(w,q,f)=>{c.strokeStyle=q;c.lineWidth=w;c.beginPath();f();c.stroke()};
 for(const[w,q]of[[0,'#2f8a5b'],[-4,'#4fb27c']]){brazo(11+w,q,()=>{c.moveTo(17,34);c.lineTo(17,12)});brazo(6.5+w*.7,q,()=>{c.moveTo(17,27);c.quadraticCurveTo(7,28,7,19)});brazo(6.5+w*.7,q,()=>{c.moveTo(17,24);c.quadraticCurveTo(27,25,27,15)})}
 c.strokeStyle='#eafff0';c.lineWidth=.8;c.beginPath();for(const[a,b]of[[14,14],[20,18],[14,23],[20,28],[6,21],[28,18]]){c.moveTo(a-1.3,b);c.lineTo(a+1.3,b-.8)}c.stroke();
 c.fillStyle='#ff7fa5';for(let i=0;i<5;i++){c.beginPath();c.arc(17+Math.cos(i*1.257)*2.6,6+Math.sin(i*1.257)*2.2,2.1,0,7);c.fill()}c.fillStyle='#ffd75e';c.beginPath();c.arc(17,6,1.5,0,7);c.fill();
 c.fillStyle='#3a9ea5';c.beginPath();c.moveTo(7,35);c.lineTo(27,35);c.lineTo(24.5,52);c.lineTo(9.5,52);c.fill();c.fillStyle='#57bfc4';c.beginPath();c.roundRect(5.5,32,23,5.5,1.5);c.fill()}
// --- Arañazos: cada pared guarda los suyos en un lienzo pegado a la ventana; se acumulan y la siguen ---
const MW=72,MH=160;let paredesM=[],muro=null,vivos=[null,null];
function empiezaMarcas(){vivos=[null,null];const v=vent.find(q=>q[0]==ras.id),sy=v?v[2]:0,off=sy-y;
 muro=paredesM.find(m=>m.id==ras.id&&m.d==ras.d&&m.K==K&&Math.abs(m.off-off)<20*K);
 if(!muro){const d=window.devicePixelRatio||1,el=document.createElement('canvas'),fondo=document.createElement('canvas');
  el.width=fondo.width=Math.ceil(MW*K*d);el.height=fondo.height=Math.ceil(MH*K*d);el.className='marcas';el.style.width=MW*K+'px';el.style.height=MH*K+'px';
  elM.appendChild(el);muro={id:ras.id,d:ras.d,K,off,el,fondo,n:0};paredesM.push(muro);if(paredesM.length>10)paredesM.shift().el.remove()}
 else{paredesM.splice(paredesM.indexOf(muro),1);paredesM.push(muro)}
 colocaMarcas()}
function colocaMarcas(){for(const m of paredesM){const i=vent.findIndex(q=>q[0]==m.id),v=vent[i];let e=m.d>0?ancho():0,b=0;
  if(m.id){if(!v){m.el.style.display='none';continue}e=m.d>0?v[1]:v[1]+v[3];b=v[2]-m.off;
   const tapada=vent.slice(0,i).some(([,fx,fy,fw,fh])=>e+m.d*20*K>fx&&e+m.d*4*K<fx+fw&&fy>b+50*K&&fy-fh<b+125*K);
   if(tapada){m.el.style.display='none';continue}}
  else if(m.d>0)e=ancho()-MW*K;
  m.el.style.display='block';en(m.el,m.id?(m.d>0?e:e-MW*m.K):e,b)}}
window.limpiar=()=>{for(const m of paredesM)m.el.remove();paredesM=[];muro=null;vivos=[null,null]};
// Un zarpazo son cuatro surcos con su propia forma, hondura y largo.
function zarpazo(q){const flojo=Math.random()<.4,incl=az(-.2,.12),sep=az(3.2,4.6),pie=(ras.x-ras.e)*ras.d/K+43,cuantos=flojo?2:4;muro.n+=cuantos;
 return Array.from({length:cuantos},(_,j)=>{const hondo=!flojo&&Math.random()<.6,ini=az(0,.2)+(j==0||j==3?.08:0);
  return{x:pie+3+q.x+j*sep+az(-.6,.6),q:q.y,incl:incl+az(-.03,.03),curva:az(-1.5,1.5),ini,fin:az(.72,1),w:hondo?az(1.2,2.3):az(.3,.75),a:hondo?az(.8,1):az(.4,.7),
   r:Array.from({length:28},()=>az(-1,1)),trozos:hondo?Array.from({length:3},()=>({u:az(.25,.95),s:Math.random()<.5?-1:1,l:az(1.4,3.4)})):[]}})}
function surco(c,g,u){const a=g.ini,b=Math.min(u,g.fin);if(b-a<.03)return;const A=[],B=[],N=26;
 const px=k=>g.x+g.incl*(k-.5)*44+Math.sin(k*Math.PI)*g.curva,py=k=>MH-(99-42*k)+g.q;
 for(let i=0;i<=N;i++){const k=mez(a,b,i/N),s=(k-a)/(g.fin-a),w=g.w*Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,Math.pow(s,.6)))),.6)*.5+.06;
  A.push([px(k)-w-Math.max(0,g.r[i])*w*.35,py(k)]);B.push([px(k)+w+Math.max(0,-g.r[i])*w*.35,py(k)])}
 const forma=(dx,dy,col)=>{c.fillStyle=col;c.beginPath();for(const p of A)c.lineTo(p[0]+dx,p[1]+dy);for(const p of B.slice().reverse())c.lineTo(p[0]+dx,p[1]+dy);c.fill()};
 c.globalAlpha=g.a;forma(g.w*.36+.12,.25,'#ffffffb8');forma(-g.w*.2-.08,-.1,'#00000038');   // canto levantado que coge luz y sombra al otro lado
 forma(0,0,'#57504a8c'); // fondo del surco
 if(g.w>1){for(const[f,w,col]of[[.24,.34,'#15100d78'],[.7,.26,'#d9d2c8a0']]){c.lineWidth=g.w*w;c.strokeStyle=col;c.beginPath();for(let i=3;i<N-2;i++)c.lineTo(mez(A[i][0],B[i][0],f),A[i][1]);c.stroke()}}
 for(const h of g.trozos){if(h.u>b)continue;const i=Math.round((h.u-a)/(b-a)*N);if(i<1||i>N)continue;const p=(h.s<0?A:B)[i];     // virutas pegadas al borde
  for(const[o,col]of[[.45,'#00000055'],[0,'#f1ede6']]){c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]-h.l*.6+o);c.quadraticCurveTo(p[0]+h.s*h.l+o,p[1]-h.l*.1+o,p[0]+h.s*h.l*.75+o,p[1]+h.l*.55+o);c.quadraticCurveTo(p[0]+h.s*h.l*.3+o,p[1]+h.l*.2+o,p[0],p[1]+h.l*.3+o);c.fill()}}
 c.globalAlpha=1}
function marcas(){if(est!='rasca'){if(ras)ras=null;if(vivos[0]||vivos[1])vivos.forEach((_,i)=>graba(i));return}
 if(!ras||!muro||resto||angV)return;let hay=false;
 [0,.5].forEach((d,i)=>{const z=trazo(t,d);if(z.ap){vivos[i]??={g:zarpazo(zar[i]),u:0};vivos[i].u=(17-z.h)/42;hay=true}else if(vivos[i]){graba(i);hay=true}});
 if(hay)repinta()}
function lapiz(m,el){const c=el.getContext('2d'),q=m.el.width/MW;c.setTransform(m.d*q,0,0,q,m.d>0?0:m.el.width,0);return c}
function graba(i){const v=vivos[i];vivos[i]=null;if(!v||!muro)return;const c=lapiz(muro,muro.fondo);for(const g of v.g)surco(c,g,v.u);repinta()}
function repinta(){const c=muro.el.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,muro.el.width,muro.el.height);c.drawImage(muro.fondo,0,0);const k=lapiz(muro,muro.el);for(const v of vivos)if(v)for(const g of v.g)surco(k,g,v.u)}
function cuenco(){if(Math.abs(qC-com.q)<.04)return;qC=com.q;const d=window.devicePixelRatio||1;elC.width=Math.ceil(52*K*d);elC.height=Math.ceil(28*K*d);elC.style.width=52*K+'px';elC.style.height=28*K+'px';
 const c=elC.getContext('2d');c.scale(elC.width/52,elC.height/28);
 c.fillStyle='#8d4a24';for(let i=0;i<22*com.q;i++){const a=(i*7.3)%30;c.beginPath();c.arc(11+a,10-((i*5)%7)*com.q*(1-Math.abs(a-15)/17),2.6,0,7);c.fill()}
 c.fillStyle='#e0524f';c.beginPath();c.moveTo(3,10);c.lineTo(49,10);c.lineTo(43,27);c.lineTo(9,27);c.fill();c.fillStyle='#f27a72';c.fillRect(2,9,48,3.4);
 c.fillStyle='#fff';c.beginPath();c.ellipse(25,19.5,5.5,3.2,0,0,7);c.moveTo(29,19.5);c.lineTo(34,16.5);c.lineTo(34,22.5);c.fill()}
const en=(e,X,Y,g='')=>{e.style.transform=`translate3d(${X.toFixed(1)}px,${(-Y).toFixed(1)}px,0)${g}`};
const ver=(e,v)=>{const d=v?'block':'none';if(e.style.display!=d)e.style.display=d};
function extras(dt){if(kJ!=K)juguetes();
 ver(elP,pel);if(pel)en(elP,pel.x-12*K,pel.y,` rotate(${pel.g.toFixed(2)}rad)`);
 marcas();ver(elT,pla);if(pla)en(elT,pla.x-17*K,pla.y,pla.g?` rotate(${pla.g.toFixed(2)}rad)`:'');
 ver(elC,com);if(com){cuenco();en(elC,com.x-26*K,0)}
 ver(elL,laser>0);if(laser>0)en(elL,M.x-9,M.y-9);
 if(bocaT>0){bocaT-=dt;const w=elB.offsetWidth,h=(est=='duerme'||est=='tumbado'?88:140)*K;en(elB,lim(x+dir*14*K-w/2,6,Math.max(6,ancho()-w-6)),Math.min(y+h,alto()-60));if(bocaT<=0)ver(elB,false)}}
function dice(s,seg=3.2){elB.textContent=s;bocaT=seg;habla=.8;ver(elB,true)}
function cuadro(dt){for(let r=dt;r>1e-6;r-=1/60)avanza(Math.min(r,1/60));pinta(dt);extras(dt);cuadros++}
// Imágenes por segundo según lo que esté haciendo: fluido al moverse, mínimo al descansar.
function ritmo(){const lento=!resto&&!angV&&!(pel&&(pel.m||pel.vx||pel.y))&&laser<=0&&!(pla&&!pla.q&&(pla.y||pla.vy));
 let f=60;if(lento){if(est=='duerme')f=10;else if(est=='tumbado')f=15;else if(est=='sentado'||est=='mimos')f=part.length?30:20;else if(est=='come'||est=='lava'||est=='bosteza'||est=='estira')f=30}
 return ahorroOn?Math.min(30,f):f}
function bucle(a){const dt=Math.min(.15,(a-ult)/1000);ult=a;if(dt>0)cuadro(dt);sigue()}
function sigue(){const f=ritmo();f>=60?requestAnimationFrame(bucle):setTimeout(()=>requestAnimationFrame(bucle),1000/f-9)}

// --- órdenes desde la app ---
// Devuelve: captura el clic (10000) + está sobre una ventana (1000) + milisegundos hasta el próximo aviso
window.raton=(a,b,p)=>{M.x=a;M.y=b;M.b=p;if(!window.manual&&performance.now()-ult>500){ult=performance.now();cuadro(1/30)}
 const cap=est=='cogido'||(pel&&pel.m)||((!p||!antes)&&(encima()||enPelota()));
 const cerca=Math.abs(a-x)<220*K&&Math.abs(b-y-50*K)<220*K||(pel&&Math.hypot(a-pel.x,b-pel.y)<160*K);
 const ms=est=='cogido'||(pel&&pel.m)||laser>0?16:cerca?33:est=='duerme'?200:100;return(cap?10000:0)+(enc?1000:0)+ms};
window.color=q=>{P=PIEL[q]||PIEL.naranja;texturas()};
window.tamano=k=>{K=k;plats=bordes();if(pla&&pla.q)ponPlanta()};
window.planta=v=>{plantaOn=v;ponPlanta()};
window.rascar=()=>pedir(()=>{aranar()||pon('sentado',2)});
window.ven=m=>pedir(()=>{M.x=m;cazar('raton')});
window.duerme=()=>pedir(()=>pon('duerme',120));
window.comer=()=>{const l=x<ancho()/2?1:-1;com={x:lim(x+l*200*K,130*K,Math.max(130*K,ancho()-130*K)),q:1};qC=-1;pedir(irAComer)};
window.pelota=()=>{pel={x:lim(x+dir*150*K,20,ancho()-20),y:alto()*.4,vx:dir*160,vy:0,g:0,l:90,m:false};pedir(()=>cazar('pelota'))};
window.punteroLaser=()=>{if(laser>0){laser=.001;return}laser=25;pedir(()=>cazar('laser'))};
window.subirVentanas=v=>{subir=v;if(!v)ventanas([])};
window.ahorro=v=>{ahorroOn=v};
window.descanso=m=>{if(m!=descansoMin){descansoMin=m;descansoT=0}};
window.llamar=(n,l,saluda)=>{nombre=n;idioma=TXT[l]?l:'en';if(saluda)dice(TXT[idioma].hola+nombre)};
// La usa la app con --autoprueba para comprobar que todo funciona
window.autoprueba=()=>JSON.stringify({ok:cuadros>5&&isFinite(x)&&cx.getImageData(0,0,cv.width,cv.height).data.some((v,i)=>i%4==3&&v>200),cuadros,estado:est,ventanas:vent.length,ancho:innerWidth,alto:innerHeight});
color('naranja');x=ancho()/2;if(location.hash!='#manual')requestAnimationFrame(bucle);else window.manual=true;
