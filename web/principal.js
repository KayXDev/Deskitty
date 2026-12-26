// Bucle principal, juguetes en pantalla y órdenes que llegan desde la app.
const elP=document.getElementById('pelota'),elC=document.getElementById('cuenco'),elL=document.getElementById('laser'),elK=[0,1].map(i=>document.getElementById('caja'+i)),elR=document.getElementById('regalo'),elT=document.getElementById('planta'),elM=document.getElementById('marcas');
let ult=0,ahorroOn=false,kJ=0,qC=-1,cuadros=0;
function juguetes(){kJ=K;const d=window.devicePixelRatio||1;
 {const n=24*K;elP.width=elP.height=Math.ceil(n*d);elP.style.width=elP.style.height=n+'px';const c=elP.getContext('2d');c.scale(elP.width/24,elP.height/24);c.translate(12,12);
  c.fillStyle='#3f86d6';c.beginPath();c.arc(0,0,11,0,7);c.fill();c.save();c.clip();c.lineWidth=1.1;
  for(let j=0;j<3;j++){c.rotate(1.05);c.strokeStyle=['#8fc0f5','#2a67ad','#6aa9ea'][j];for(let i=-3;i<=3;i++){c.beginPath();c.ellipse(i*3.2,0,3,13,.35,0,7);c.stroke()}}c.restore()}
 dibujaPlanta(d);dibujaCaja(d);dibujaRegalo(d);dibujaJuguetes(d);qC=-1}
function dibujaPlanta(d){elT.width=Math.ceil(34*K*d);elT.height=Math.ceil(52*K*d);elT.style.width=34*K+'px';elT.style.height=52*K+'px';
 const c=elT.getContext('2d');c.scale(elT.width/34,elT.height/52);c.lineCap='round';
 const brazo=(w,q,f)=>{c.strokeStyle=q;c.lineWidth=w;c.beginPath();f();c.stroke()};
 for(const[w,q]of[[0,'#2f8a5b'],[-4,'#4fb27c']]){brazo(11+w,q,()=>{c.moveTo(17,34);c.lineTo(17,12)});brazo(6.5+w*.7,q,()=>{c.moveTo(17,27);c.quadraticCurveTo(7,28,7,19)});brazo(6.5+w*.7,q,()=>{c.moveTo(17,24);c.quadraticCurveTo(27,25,27,15)})}
 c.strokeStyle='#eafff0';c.lineWidth=.8;c.beginPath();for(const[a,b]of[[14,14],[20,18],[14,23],[20,28],[6,21],[28,18]]){c.moveTo(a-1.3,b);c.lineTo(a+1.3,b-.8)}c.stroke();
 c.fillStyle='#ff7fa5';for(let i=0;i<5;i++){c.beginPath();c.arc(17+Math.cos(i*1.257)*2.6,6+Math.sin(i*1.257)*2.2,2.1,0,7);c.fill()}c.fillStyle='#ffd75e';c.beginPath();c.arc(17,6,1.5,0,7);c.fill();
 c.fillStyle='#3a9ea5';c.beginPath();c.moveTo(7,35);c.lineTo(27,35);c.lineTo(24.5,52);c.lineTo(9.5,52);c.fill();c.fillStyle='#57bfc4';c.beginPath();c.roundRect(5.5,32,23,5.5,1.5);c.fill()}
function lienzoDe(e,w,h,d){e.width=Math.ceil(w*K*d);e.height=Math.ceil(h*K*d);e.style.width=w*K+'px';e.style.height=h*K+'px';const c=e.getContext('2d');c.scale(e.width/w,e.height/h);return c}
// La caja son dos lienzos: el fondo queda detrás del gato y la cara de delante lo tapa.
function dibujaCaja(d){const poli=(c,q,...p)=>{c.fillStyle=q;c.beginPath();for(const[a,b]of p)c.lineTo(a,b);c.fill()};
 let c=lienzoDe(elK[0],136,56,d);poli(c,'#8a5f38',[18,20],[118,20],[112,30],[24,30]);poli(c,'#a3744a',[18,20],[118,20],[118,14],[18,14]);
 c=lienzoDe(elK[1],136,56,d);poli(c,'#c99a66',[18,21],[118,21],[116,56],[20,56]);poli(c,'#b98753',[18,21],[118,21],[117.7,26],[18.3,26]);
 poli(c,'#d8ac79',[18,21],[2,31],[8,37],[18.5,27]);poli(c,'#d8ac79',[118,21],[134,31],[128,37],[117.5,27]);
 c.fillStyle='#e6cfa4';c.globalAlpha=.75;c.fillRect(62,21,12,35);c.globalAlpha=1;
 c.fillStyle='#8a5f38';c.beginPath();c.ellipse(98,43,4,3.3,0,0,7);c.fill();for(const[a,b]of[[93,38.5],[96.2,36.3],[99.8,36.3],[103,38.5]]){c.beginPath();c.arc(a,b,1.5,0,7);c.fill()}}
function dibujaRegalo(d){const c=lienzoDe(elR,24,34,d);c.lineCap='round';c.strokeStyle='#3f9a5f';c.lineWidth=2;c.beginPath();c.moveTo(12,33);c.quadraticCurveTo(10,24,12.5,15);c.stroke();c.fillStyle='#57b877';c.beginPath();c.ellipse(7.5,25,4.5,2.2,.6,0,7);c.fill();
 c.fillStyle='#fff';for(let i=0;i<8;i++){c.save();c.translate(12.5,10);c.rotate(i*Math.PI/4);c.beginPath();c.ellipse(0,-5.6,2.3,4.2,0,0,7);c.fill();c.restore()}c.fillStyle='#f7c83c';c.beginPath();c.arc(12.5,10,3.2,0,7);c.fill()}
// --- Arañazos: cada pared guarda los suyos en un lienzo pegado a la ventana; se acumulan y la siguen ---
const MW=72,MH=160;let paredesM=[];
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
window.limpiar=()=>{for(const m of paredesM)m.el.remove();paredesM=[];cada(()=>{muro=null;vivos=[null,null]})};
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
 [0,.5].forEach((d,i)=>{const z=trazo(t,d);if(z.ap){if(!vivos[i]){vivos[i]={g:zarpazo(zar[i]),u:0};suena('rasca')}vivos[i].u=(17-z.h)/42;hay=true}else if(vivos[i]){graba(i);hay=true}});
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
 ver(elT,pla);if(pla)en(elT,pla.x-17*K,pla.y,pla.g?` rotate(${pla.g.toFixed(2)}rad)`:'');
 ver(elC,com);if(com){cuenco();en(elC,com.x-26*K,0)}
 ver(elL,laser>0);if(laser>0)en(elL,M.x-9,M.y-9);
 for(const i of[0,1]){ver(elK[i],caj);if(caj)en(elK[i],caj.x-68*K,caj.y)}elK[1].style.zIndex=caj&&caj.s>0?3:0;
 pintaJuguetes();
 ver(elR,reg);if(reg)en(elR,reg.x-12*K,0)}
function extrasGato(dt){marcas();
 if(bocaT>0){bocaT-=dt;const w=elB.offsetWidth,h=(est=='duerme'||est=='tumbado'||est=='panza'?88:est=='pan'?112:140)*K;en(elB,lim(x+dir*14*K-w/2,6,Math.max(6,ancho()-w-6)),Math.min(y+h,alto()-60));if(bocaT<=0)ver(elB,false)}}
// fuerte: un recordatorio. Se queda hasta que pulses al gato y nada más lo tapa.
function dice(s,seg=3.2,fuerte=false){if(avisando&&!fuerte&&cual==0)return;elB.classList.toggle('aviso',fuerte);elB.textContent=s;bocaT=seg;habla=.8;ver(elB,true)}
// Cada gato se repinta a su propio ritmo: si uno duerme mientras el otro corre, no se redibujan los dos a tope.
function cuadro(dt){for(let r=dt;r>1e-6;r-=1/60)avanza(Math.min(r,1/60));cada(()=>{turno+=dt;if(turno>.97/ritmoGato()){const d=turno;turno=0;pinta(d);extrasGato(d)}});extras(dt);cuadros++}
// Imágenes por segundo según lo que esté haciendo: fluido al moverse, mínimo al descansar.
function ritmo(){let f=plu||mar?60:0;cada(()=>{f=Math.max(f,ritmoGato())});return ahorroOn?Math.min(30,f):f}
// en reposo: [mientras usas el ratón, con el ratón quieto o en modo ahorro]
const PAUSADO={duerme:[15,10],tumbado:[30,15],sentado:[30,20],mimos:[30,20],caja:[30,20],espera:[30,20],lava:[30,24],come:[30,24],bosteza:[30,24],pan:[30,15],pie:[30,24],amasa:[30,24],panza:[30,24]};
function ritmoGato(){if(resto||angV||reb||Math.abs(sacV)>.05||(pel&&(pel.m||pel.vx||pel.y))||laser>0||(caj&&caj.y>0)||(pla&&!pla.q&&(pla.y||pla.vy)))return 60;
 if(est=='caja'&&t%6.5>3.4&&t%6.5<6.2)return 60;return PAUSADO[est]?PAUSADO[est][ahorroOn||quietoRaton>3?1:0]:60}
// Si algo falla en un cuadro, el bucle sigue: mejor un tropiezo que un gato congelado para siempre
function bucle(a){const dt=Math.min(.15,(a-ult)/1000);ult=a;try{if(dt>0)cuadro(dt)}catch(e){console.error(e);cada(rescata)}finally{sigue()}}
function rescata(){sal=null;tras=null;luego=null;tapa=null;enc=null;y=0;vx=vy=0;pon('sentado',2)}
function sigue(){const f=ritmo();f>=60?requestAnimationFrame(bucle):setTimeout(()=>requestAnimationFrame(bucle),1000/f-9)}

// --- órdenes desde la app ---
// Devuelve: captura el clic (10000) + está sobre una ventana (1000) + milisegundos hasta el próximo aviso
// q: segundos sin tocar el teclado ni el ratón, si la app lo sabe.
window.raton=(a,b,p,q)=>{M.x=a;M.y=b;M.b=p;inactivoApp=q??null;if(!window.manual&&performance.now()-ult>500){ult=performance.now();cuadro(1/30)}
 let cap=(pel&&pel.m)||((!p||!antes)&&enPelota()),ms=(pel&&pel.m)||laser>0||plu?16:100,sobre=false;
 if(pel&&Math.hypot(a-pel.x,b-pel.y)<160*K)ms=Math.min(ms,33);let duermen=ms==100;
 cada(()=>{if(est=='cogido'){cap=true;ms=16}else if((!p||!antes)&&encima())cap=true;
  if(Math.abs(a-x)<220*K&&Math.abs(b-y-50*K)<220*K)ms=Math.min(ms,33);if(enc||(tapa&&tapa.id)||est=='rasca')sobre=true;if(est!='duerme')duermen=false});
 return(cap?10000:0)+(sobre?1000:0)+(duermen&&ms==100?200:ms)};
const ORD={
 ven:m=>pedir(()=>{M.x=m;cazar('raton')}),
 duerme:()=>pedir(()=>pon('duerme',120)),
 rascar:()=>pedir(()=>{aranar()||pon('sentado',2)}),
 esconder:()=>pedir(()=>{escondite()||caja()})};
for(const n in ORD)window[n]=(...a)=>cada(()=>ORD[n](...a));
window.color=q=>{P=PIEL[q]||PIEL.naranja;texturas()};
window.tamano=k=>{K=k;plats=bordes();if(pla&&pla.q)ponPlanta()};
window.planta=v=>{plantaOn=v;ponPlanta()};
window.comer=()=>{const l=x<ancho()/2?1:-1;com={x:lim(x+l*200*K,130*K,Math.max(130*K,ancho()-130*K)),q:1,g:cual};qC=-1;pedir(irAComer)};
window.pelota=()=>{pel={x:lim(x+dir*150*K,20,ancho()-20),y:alto()*.4,vx:dir*160,vy:0,g:0,l:90,m:false};cada(()=>pedir(()=>cazar('pelota')))};
window.punteroLaser=()=>{if(laser>0){laser=.001;return}laser=25;quiere(.5);cada(()=>pedir(()=>cazar('laser')))};
window.caja=()=>{const l=x<ancho()/2?1:-1;if(!caj)caj={x:lim(x+l*230*K,140*K,Math.max(140*K,ancho()-140*K)),y:alto()*.5,vy:0,l:120,g:null,s:0};let alguien=false;cada(()=>{if(!alguien){alguien=true;pedir(()=>{const v=()=>{if(!caj||caj.g!=null||alaCaja())return caj||elegir();pon('sentado',.4);luego=v};v()})}})};
window.subirVentanas=v=>{if(subir==v)return;subir=v;if(!v)ventanas([])};
window.ahorro=v=>{ahorroOn=v};
window.descanso=m=>{if(m!=descansoMin){descansoMin=m;descansoT=0}};

// El segundo gato nace con su propio lienzo y su propio bocadillo.
function segundo(si){if(si==gatos.length>1)return;
 if(!si){con(1,()=>{cv.remove();elB.remove();dejaCaja()});gatos.length=1;return}
 const n={...saca()},hermano=(e,tras2)=>{const h=e.cloneNode(false);h.removeAttribute('id');h.className=e.id;tras2.after(h);return h};
 Object.assign(n,{cv:hermano(cv,cv),elB:hermano(elB,elB),foto:document.createElement('canvas'),clave:'',act:null,resto:null,part:[],x:lim(x+(x<ancho()/2?220:-220)*K,60*K,ancho()-60*K),y:0,vx:0,vy:0,vel:0,est:'sentado',t:0,fin:3,luego:null,tras:null,sal:null,enc:null,ras:null,tapa:null,muro:null,vivos:[null,null],seguir:'',sale:0,bocaT:0,nec:vida.g[1],loco:0,pedidoT:1e9,mimo:0,reb:0,rebV:0,color:'',zar:[0,1].map(()=>({x:0,y:0,X:0,Y:0}))});
 n.cx=n.cv.getContext('2d');n.elB.style.display='none';gatos[1]=n}

// Todos los ajustes llegan juntos desde la app (ver estado en panel.js).
let puesto={},ultimaConf=null;
window.configura=s=>{ultimaConf=s;mas=leeMas(s.mas);fuerza=lim(mas.volumen,0,1);idioma=TXT[s.idioma]?s.idioma:'en';if(s.talla!=K)tamano(s.talla);
 segundo(!!s.dos);if(!cargada)cargaVida(s.vida);
 const viste=(c,n,cu,g,k)=>{if(puesto[k]!=c||!TX.cuerpo||P!=PIEL[c]){puesto[k]=c;color(c)}nombre=n;cuello=cu=='nada'?'':cu||'';caracter=mas.caracter[cual];gafas=mas.gafas[cual];iris=mas.ojos[cual];
  sombrero=mas.sombrero[cual]??(g?'navidad':'nada');if(sombrero=='nada'&&mas.epoca)sombrero=deEpoca()};
 viste(s.color,s.nombre,s.cuello,s.gorro,'c1');if(s.dos)con(1,()=>viste(s.color2,s.nombre2,s.cuello2,s.gorro2,'c2'));
 subirVentanas(s.ventanas);if(plantaOn!=s.planta||!pla)planta(s.planta);descanso(s.descanso);ahorro(s.ahorro);sonidos(s.sonido);
 if(!puesto.carino){puesto.carino=1;carino=carinoDicho=+s.carino||0}
 if(s.saluda)con(s.saluda==2&&s.dos?1:0,()=>dice(TXT[idioma].hola+nombre))};
function avisaApp(m){const s=JSON.stringify(m);if(window.webkit?.messageHandlers?.deskitty)webkit.messageHandlers.deskitty.postMessage(s);else if(window.chrome?.webview)chrome.webview.postMessage(s)}
// La usa la app con --autoprueba para comprobar que todo funciona
window.autoprueba=()=>JSON.stringify({ok:cuadros>5&&isFinite(x)&&cx.getImageData(0,0,cv.width,cv.height).data.some((v,i)=>i%4==3&&v>200),cuadros,estado:est,ventanas:vent.length,ancho:innerWidth,alto:innerHeight});
color('naranja');x=ancho()/2;if(location.hash!='#manual')requestAnimationFrame(bucle);else window.manual=true;
