// Comportamiento: qué hace el gato, física, juguetes y ventanas.
let x=300,y=0,vx=0,vy=0,dir=1,ang=0,angV=0,vel=0,incl=0,est='sentado',t=0,fin=2.5,obj=0,fase=0,mimo=0,part=[],pmx=0,pmy=0,antes=false;
let M={x:0,y:9e3,b:false},resto=null,tc=0,act=null,ox=0,oy=0,ore=0,par=3,quietoRaton=0,habla=0;
let seguir='',luego=null,tras=null,sal=null;      // a quién persigue, qué hará al llegar / al aterrizar, salto en curso
let vent=[],plats=[],enc=null,subir=true;          // ventanas, bordes donde cabe el gato, borde actual
let pel=null,com=null,laser=0,golpe=false,hambre=0;
let ras=null,zar=[{x:0,y:0,X:0,Y:0},{x:0,y:0,X:0,Y:0}],pla=null,plantaOn=true;              // pared que araña, planta decorativa
let nombre='Gatito',idioma='es',descansoMin=0,descansoT=0;
const TXT={es:{hola:'¡Hola! Soy ',hambre:'Tengo hambre…',rico:'¡Qué rico!',descanso:'Llevas un buen rato. ¡Estírate conmigo!',miau:['¡Miau!','Prrr…','¿Jugamos?','Miau, miau']},
 en:{hola:"Hi! I'm ",hambre:"I'm hungry…",rico:'Yummy!',descanso:"You've been at it a while. Stretch with me!",miau:['Meow!','Purr…','Wanna play?','Meow meow']}};
const ancho=()=>innerWidth,alto=()=>innerHeight;

function pon(e,d){if(act){resto=act.slice();tc=0}est=e;t=0;fin=d??1e9}
function limites(){return enc?[enc.a+45*K,enc.b-45*K]:[50*K,Math.max(50*K,ancho()-50*K)]}
function ir(modo,o,seg='',al=null){obj=o;seguir=seg;luego=al;pon(modo,modo=='corre'?8:25)}

// --- ventanas: [id,x,y del borde de arriba,ancho,alto], de delante a atrás ---
function bordes(){const s=[],A=ancho(),techo=alto()-140*K;
 vent.forEach(([id,wx,wy,w],i)=>{if(wy<90*K||wy>techo)return;
  let tr=[[Math.max(0,wx),Math.min(A,wx+w)]];
  for(const[,fx,fy,fw,fh]of vent.slice(0,i))if(fy>wy-4&&fy-fh<wy+60*K)tr=tr.flatMap(([a,b])=>fx>=b||fx+fw<=a?[[a,b]]:[[a,fx],[fx+fw,b]]);
  for(const[a,b]of tr)if(b-a>150*K)s.push({id,a,b,y:wy,wx})});
 return s}
window.ventanas=l=>{const de0=ras&&vent.find(v=>v[0]==ras.id),a0=de0&&de0.join();vent=subir?l:[];plats=bordes();
 if(a0&&a0!=(vent.find(v=>v[0]==ras.id)||[]).join()){ras=null;if(est=='rasca')pon('sentado',2)}
 colocaMarcas();
 plantaSigue();
 if(!enc)return;const p=plats.filter(q=>q.id==enc.id).sort((a,b)=>Math.abs((a.a+a.b)/2-x)-Math.abs((b.a+b.b)/2-x));
 const n=p.find(q=>{const nx=x+q.wx-enc.wx;return nx>=q.a-5&&nx<=q.b+5});
 if(n){x+=n.wx-enc.wx;y=n.y;enc=n}else{enc=null;if(est!='cogido'&&est!='salta'){vx=0;vy=0;pon('cae')}}};
function saltar(tx,ty,plat){dir=Math.sign(tx-x)||dir;const dy=ty-y;sal={x0:x,y0:y,x1:tx,y1:ty,plat,h:26*K+Math.abs(dy)*.12,T:.42+Math.hypot(tx-x,dy)/1500};enc=null;vx=0;pon('salta')}
function bajar(hacia){if(!enc)return;const s=Math.sign((hacia??(x+dir))-x)||1;saltar(lim(x+s*az(70,130)*K,50*K,ancho()-50*K),0,null)}
function pedir(f){if(est=='cogido'||est=='cae'||est=='salta'){tras=f;return}if(enc){tras=f;bajar()}else f()}
function trepar(){const p=de(plats.filter(q=>q!=enc));if(!p)return false;
 const tx=lim(x,p.a+60*K,p.b-60*K),lado=Math.random()<.5?-1:1,desde=lim(tx+lado*az(50,90)*K,50*K,ancho()-50*K);
 const salto=()=>{const q=plats.find(z=>z.id==p.id&&tx>z.a&&tx<z.b);if(q)saltar(tx,q.y,q);else pon('sentado',3)};
 if(enc)salto();else ir('anda',desde,'',()=>{dir=Math.sign(tx-x)||dir;pon('acecha',.7);luego=salto});return true}

// --- arañar: laterales de ventanas (o de la pantalla) que quedan a su altura ---
function paredes(){const [a,b]=limites(),r=[];
 vent.forEach(([id,wx,wy,w,h],i)=>{if(wy<y+125*K||wy-h>y+60*K)return;
  for(const[e,d]of[[wx,1],[wx+w,-1]]){const px=e-d*38*K;if(px<a||px>b)continue;
   if(vent.slice(0,i).some(([,fx,fy,fw,fh])=>e+d*6>fx&&e+d*6<fx+fw&&fy>y+60*K&&fy-fh<y+110*K))continue;r.push({id,e,d,x:px})}});
 if(!r.length&&!enc)r.push({id:0,e:0,d:-1,x:50*K},{id:0,e:ancho(),d:1,x:ancho()-50*K});
 return r}
function aranar(){const r=paredes().sort((p,q)=>Math.abs(p.x-x)-Math.abs(q.x-x));if(!r.length)return false;
 const p=r.length>1&&Math.random()<.35?r[1]:r[0];
 ir(Math.abs(p.x-x)>260*K?'corre':'anda',p.x,'',()=>{if(p.id&&!paredes().some(q=>q.id==p.id&&q.e==p.e)){pon('sentado',2);return}dir=p.d;ras=p;p.sy=az(-14,16);p.x+=p.d*az(-2,20)*K;empiezaMarcas();pon('rasca',az(4,6.5))});return true}

// --- planta: adorna la ventana más ancha (o el suelo) y a veces acaba en el suelo ---
function ponPlanta(){if(!plantaOn){pla=null;return}const p=[...plats].sort((a,b)=>(b.b-b.a)-(a.b-a.a))[0];
 pla=p?{id:p.id,x:p.b-24*K,y:p.y,g:0,q:true,t:0}:{id:0,x:ancho()-30*K,y:0,g:0,q:true,t:0}}
function plantaSigue(){if(!pla){if(plantaOn)ponPlanta();return}if(!pla.q)return;
 if(!pla.id){if(plats.length)ponPlanta();return}
 const p=plats.filter(z=>z.id==pla.id).sort((a,b)=>b.b-a.b)[0];if(p){pla.x=p.b-24*K;pla.y=p.y}else tiraPlanta(0)}
function tiraPlanta(d){pla.q=false;pla.t=0;pla.vx=d*150*K;pla.vy=d?170*K:0;pla.vg=d*5||2}
function muevePlanta(dt){if(!pla||pla.q)return;const p=pla;
 if(p.y>0||p.vy>0){p.vy-=1600*dt;p.y+=p.vy*dt;p.x=lim(p.x+p.vx*dt,16*K,ancho()-16*K);p.g+=p.vg*dt;if(p.y<=0){p.y=0;p.vy=0;p.g=Math.sign(p.g||1)*1.5}}
 else if((p.t+=dt)>7)ponPlanta()}
function irAPlanta(){if(!pla||!pla.q||pla.id!=(enc?enc.id:0))return false;
 ir('anda',pla.x-52*K,'',()=>{dir=1;pon('sentado',1.4);luego=()=>{golpe=false;pon('zarpa',.42)}});return true}

function elegir(){const r=Math.random(),h=new Date().getHours(),noche=h>=23||h<7,[a,b]=limites();seguir='';luego=null;
 if(est=='acecha'){pon('sentado',3);return}
 if(est=='duerme'){pon('estira',1.7);return}
 if(com){irAComer();return}
 if(laser>0){cazar('laser');return}
 if(quietoRaton>240||(noche&&r<.35)){pon('duerme',az(40,80));return}
 if(pel&&r<.65){if(enc)pedir(()=>cazar('pelota'));else cazar('pelota');return}
 if(hambre>5400&&r<.2){hambre=3600;dice(TXT[idioma].hambre);pon('sentado',4);return}
 const cerca=!enc&&M.y>=0&&M.y<300&&Math.abs(M.x-x)>90&&quietoRaton<3,q=Math.random();
 if(cerca&&q<.35){cazar('raton');return}
 if(enc&&q<.2){bajar();return}
 if(plats.length&&q<.42&&trepar())return;
 if(q<.45&&Math.random()<.5&&irAPlanta())return;
 if(q<.55)ir('anda',az(a,b));
 else if(q<.66&&aranar())return;
 else if(q<.75)pon('sentado',az(8,18));else if(q<.82)pon('lava',az(3,5));else if(q<.85)pon('bosteza',1.8);else if(q<.88)pon('estira',1.7);
 else if(q<.9){dice(de2(TXT[idioma].miau));pon('sentado',4)}
 else if(q<.97)pon('tumbado',az(15,35));else pon('duerme',az(20,45))}
const de2=a=>a[Math.random()*a.length|0];
function cazar(q){ir('corre',q=='pelota'&&pel?pel.x:M.x,q)}
function irAComer(){ir('corre',com.x,'comida')}

function encima(){const b=est=='cogido'||est=='cae'?[-30,0,60,130]:est=='duerme'||est=='tumbado'?[-58,0,124,est=='duerme'?50:78]:est=='sentado'||est=='mimos'||est=='lava'||est=='rasca'||est=='bosteza'?[-46,0,90,125]:[-56,0,130,100];
 const u=(M.x-x)/K*dir,w=(M.y-y)/K;return u>=b[0]&&u<=b[0]+b[2]&&w>=b[1]&&w<=b[1]+b[3]}
const enPelota=()=>pel&&Math.hypot(M.x-pel.x,M.y-pel.y-11*K)<19*K;

function llegar(){const s=seguir,f=luego;luego=null;vx=vel=0;
 if(s=='comida'&&com){dir=Math.sign(com.x-x)||1;pon('come',4.5)}
 else if((s=='pelota'&&pel)||s=='laser'){golpe=false;pon('zarpa',.42)}
 else if(f&&t<=fin)f();
 else if(s=='raton'&&Math.random()<.5&&M.y<150*K+y)pon('zarpa',.42);
 else pon('sentado',az(2,4))}

function avanza(dt){const A=ancho(),s=encima(),mov=Math.hypot(M.x-pmx,M.y-pmy);t+=dt;tc+=dt;hambre+=dt;quietoRaton=mov>.5?0:quietoRaton+dt;incl*=Math.exp(-dt*12);
 const pulsa=M.b&&!antes;
 if(pulsa&&enPelota()){pel.m=true}
 else if(pulsa&&s){pon('cogido');enc=null;sal=null;luego=null;vx=vy=mimo=0;ox=x-M.x;oy=y-(M.y-104*K)}
 if(est=='cogido'){
  if(M.b){const f=Math.exp(-dt*16),px=x;ox*=f;oy*=f;x=M.x+ox;y=Math.max(0,M.y-104*K+oy);const a=1-Math.exp(-dt*12);vx+=((x-px)/dt-vx)*a;vy+=((M.y-pmy)/dt-vy)*a}
  else{vx=lim(vx,-1100,1100);vy=lim(vy,-900,900);pon('cae')}
 }else if(est=='cae'){vy-=2000*dt;x=lim(x+vx*dt,50*K,A-50*K);const y0=y;y+=vy*dt;
  const p=vy<0&&plats.filter(q=>q.y<=y0&&q.y>=y&&x>q.a+20*K&&x<q.b-20*K).sort((a,b)=>b.y-a.y)[0];
  if(p||y<=0){enc=p||null;y=p?p.y:0;vy=vx=0;aterriza()}
 }else if(est=='salta'){const u=Math.min(1,t/sal.T),q=1-2*u;
  x=mez(sal.x0,sal.x1,u);y=mez(sal.y0,sal.y1,u)+4*sal.h*u*(1-u);
  incl=-lim(Math.atan2((sal.y1-sal.y0)+4*sal.h*q,Math.abs(sal.x1-sal.x0)+60*K)*.75,-.9,.9);
  if(u>=1){const p=sal.plat&&plats.find(z=>z.id==sal.plat.id&&x>z.a&&x<z.b&&Math.abs(z.y-y)<30);sal=null;
   if(p){enc=p;y=p.y;aterriza()}else if(y>1){vx=vy=0;pon('cae')}else{y=0;aterriza()}}
 }else{
  if(s&&!M.b&&mov>.5)mimo=Math.min(1.6,mimo+dt*1.6);else mimo=Math.max(0,mimo-dt*.45);
  if(mimo>.6&&est!='mimos'&&est!='come'&&laser<=0){luego=null;pon('mimos')}
  if(est=='mimos'){if(mimo<=.1)pon('sentado',3)}
  else if(est=='anda'||est=='corre'){const co=est=='corre',[a,b]=limites();
   if(seguir=='pelota')pel?obj=pel.x:seguir='';else if(seguir=='comida')com?obj=com.x:seguir='';else if(seguir=='laser'||(seguir=='raton'&&M.y<320))obj=M.x;
   const d=obj-x,cer=seguir=='comida'?60*K:seguir=='pelota'||seguir=='laser'?44*K:co?(luego?4*K:34*K):3,tope=(d<0&&x<=a+1)||(d>0&&x>=b-1);
   if(Math.abs(d)<cer||tope||t>fin)llegar();
   else{dir=Math.sign(d);// al cambiar de sentido da la vuelta andando: frena, gira el cuerpo y vuelve a acelerar
    const ob=(co?Math.min(300,120+Math.abs(d)/K*1.2):46)*K*(angV?.55:1);vel+=(ob-vel)*(1-Math.exp(-dt*6));vx=vel*Math.cos(ang);x=lim(x+vx*dt,a,b);fase+=vel/K*dt/(co?142:42)}
  }else if(est=='zarpa'&&!golpe&&t>.16){golpe=true;if(pel&&Math.abs(pel.x-x)<80*K&&pel.y<70*K){pel.vx=dir*az(260,620)*K;pel.vy=az(160,460)*K}
   else if(pla&&pla.q&&dir>0&&pla.x>x&&pla.x-x<70*K&&Math.abs(pla.y-y)<5)tiraPlanta(1)}
  else if(est=='come'){if(com)com.q=lim(1-t/fin,0,1);if(t>fin){com=null;hambre=0;dice(TXT[idioma].rico);for(let i=0;i<4;i++)corazon();pon('lava',3)}}
  else if(t>fin){const f=luego;luego=null;f?f():elegir()}}
 if(est=='rasca'&&ras){x+=(ras.x-x)*(1-Math.exp(-dt*14));
  [0,.5].forEach((d,i)=>{const z=trazo(t,d),q=zar[i];
   if(!z.ap){if(q.ap){q.X=az(-6,9);q.Y=ras.sy+az(-7,7)}const f=1-Math.exp(-dt*14);q.x+=(q.X-q.x)*f;q.y+=(q.Y-q.y)*f}q.ap=z.ap;
   if(z.ap&&!resto&&Math.random()<dt*13)part.push({k:'p',x:az(48,60)+q.x,y:-80-z.h+q.y,vx:az(-38,12),vy:az(-55,5),l:1.1,m:1.1,r:az(.8,2.1),q:de2(['#f4f1ec','#cfc9c0','#8f8a84'])})})}
 y=lim(y,0,Math.max(0,alto()-135*K));
 if(!enc&&est!='cogido'&&est!='cae'&&est!='salta')y=0;
 x=lim(x,50*K,Math.max(50*K,A-50*K));
 giraCuerpo(dt);
 if(pel)mueveP(dt,A);
 muevePlanta(dt);
 if(laser>0&&(laser-=dt)<=0)seguir='';
 if(est=='mimos'&&Math.random()<dt*2)corazon();
 if(est=='duerme'&&t>1&&(t%1.7)<dt)part.push({k:'z',x:58,y:-48,l:2.6,m:2.6,g:0});
 part=part.filter(p=>(p.l-=dt)>0);for(const p of part){if(p.k=='p'){p.vy+=280*dt;p.x+=p.vx*dt;p.y=Math.min(-1,p.y+p.vy*dt);continue}p.y-=(p.k=='c'?20:13)*dt;p.x+=Math.sin(p.l*3)*dt*8}
 if(descansoMin&&(descansoT+=dt)>descansoMin*60){descansoT=0;pedir(()=>{pon('estira',1.7);dice(TXT[idioma].descanso,9)})}
 habla=Math.max(0,habla-dt);ore=Math.max(0,ore-dt);if(Math.random()<dt*.25)ore=.35;par-=dt;if(par<-.16)par=az(2,5.5);
 pmx=M.x;pmy=M.y;antes=M.b}
// El cuerpo gira pasando de frente a cámara; ang va de 0 (derecha) a PI (izquierda).
function giraCuerpo(dt){const m=dir>0?0:Math.PI;if(ang==m&&!angV)return;const k=est=='corre'||est=='salta'?190:95;
 angV+=((m-ang)*k-angV*2*Math.sqrt(k)*.92)*dt;ang+=angV*dt;
 if(ang<0||ang>Math.PI){ang=lim(ang,0,Math.PI);angV=0}if(Math.abs(m-ang)<.015&&Math.abs(angV)<.4){ang=m;angV=0}}
function aterriza(){const f=tras;tras=null;if(f)f();else pon('tumbado',.7)}
function corazon(){part.push({k:'c',x:az(-12,30),y:est=='come'?-70:-112,l:1.7,m:1.7,g:az(-.3,.3)})}
function mueveP(dt,A){const p=pel,R=11*K;
 if(p.m){if(M.b){const a=1-Math.exp(-dt*25),ax=p.x,ay=p.y;p.x+=(M.x-p.x)*a;p.y=Math.max(0,p.y+(M.y-R-p.y)*a);p.vx=mez(p.vx,(p.x-ax)/dt,.3);p.vy=mez(p.vy,(p.y-ay)/dt,.3)}else{p.m=false;p.vx=lim(p.vx,-1500,1500);p.vy=lim(p.vy,-1500,1500)}p.l=90}
 else{p.vy-=1600*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.y<=0){p.y=0;p.vy=p.vy<-70?-p.vy*.58:0;p.vx*=Math.exp(-dt*1.1)}
  if(Math.abs(p.vx)<4&&!p.y)p.vx=0;
  if(p.x<R){p.x=R;p.vx=Math.abs(p.vx)*.7}if(p.x>A-R){p.x=A-R;p.vx=-Math.abs(p.vx)*.7}
  p.g+=p.vx*dt/R;if((p.l-=dt)<=0)pel=null}}
