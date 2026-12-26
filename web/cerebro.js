// Comportamiento: qué hace el gato, física, juguetes y ventanas.
let x=300,y=0,vx=0,vy=0,dir=1,ang=0,angV=0,vel=0,incl=0,est='sentado',t=0,fin=2.5,obj=0,fase=0,mimo=0,part=[],pmx=0,pmy=0,antes=false;
let M={x:0,y:9e3,b:false},resto=null,tc=0,act=null,ox=0,oy=0,ore=0,par=3,quietoRaton=0,habla=0;
let seguir='',luego=null,tras=null,sal=null;      // a quién persigue, qué hará al llegar / al aterrizar, salto en curso
let vent=[],plats=[],enc=null,subir=true;          // ventanas, bordes donde cabe el gato, borde actual
let pel=null,com=null,laser=0,golpe=false;
let ras=null,zar=[{x:0,y:0,X:0,Y:0},{x:0,y:0,X:0,Y:0}],pla=null,plantaOn=true;              // pared que araña, planta decorativa
let tapa=null,reb=0,rebV=0,sacude=0,sacV=0,cuello='',asomos=0;  // lo que lo tapa, rebote al caer, vaivén de los accesorios
let muro=null,vivos=[null,null],elB=document.getElementById('bocadillo'),bocaT=0;
let caj=null,reg=null,movRaton=0,pulsa=false,carino=0,carinoDicho=0,ausente=0;     // caja, regalo, ratón y cariño: comunes a los dos gatos
let nombre='Gatito',idioma='es',descansoMin=0,descansoT=0,inactivoApp=null,tecleo=0;   // inactivo: lo que dice la app, sin saber qué teclas son
let turno=1;                                       // tiempo desde la última vez que se pintó este gato
let sale=0,vec=[0,0],viajando=0,llegada=null;      // varias pantallas: puede salirse por un lado (sale), qué pantallas hay al lado, viaje en curso
const TXT={es:{hola:'¡Hola! Soy ',apuntado:'¡Apuntado!',rico:'¡Qué rico!',descanso:'Llevas un buen rato. ¡Estírate conmigo!',miau:['¡Miau!','Prrr…','¿Jugamos?','Miau, miau'],vuelve:['¡Has vuelto!','¡Por fin!','¡Miau!'],regalo:'Para ti',nivel:['','¡Me caes bien!','¡Ya somos amigos!','¡Te quiero mucho!','¡Inseparables!']},
 en:{hola:"Hi! I'm ",apuntado:'Got it!',rico:'Yummy!',descanso:"You've been at it a while. Stretch with me!",miau:['Meow!','Purr…','Wanna play?','Meow meow'],vuelve:["You're back!",'Finally!','Meow!'],regalo:'For you',nivel:['','I like you!',"We're friends now!",'I love you!','Best friends forever!']}};
const ancho=()=>innerWidth,alto=()=>innerHeight;

// --- dos gatos: el motor trabaja con uno cada vez; con(i,f) carga el otro, hace f y vuelve ---
const CAMPOS='P,TX,cab,hoc,orj,version,cv,cx,act,x,y,vx,vy,dir,ang,angV,vel,incl,est,t,fin,obj,fase,mimo,part,resto,tc,ox,oy,ore,par,habla,seguir,luego,tras,sal,enc,ras,zar,golpe,mirX,mirY,perfil,foto,clave,muro,vivos,bocaT,elB,nombre,cuello,sombrero,gafas,iris,nec,caracter,loco,pedidoT,tapa,reb,rebV,sacude,sacV,asomos,sale,turno';
const saca=(0,eval)(`()=>({${CAMPOS}})`),mete=(0,eval)(`o=>{({${CAMPOS}}=o)}`);
let gatos=[null],cual=0;
function con(i,f){if(i==cual)return f();if(!gatos[i])return;const antes0=cual;gatos[cual]=saca();mete(gatos[i]);cual=i;try{return f()}finally{gatos[i]=saca();mete(gatos[antes0]);cual=antes0}}
function cada(f){const n=gatos.length;for(let i=0;i<n;i++)con(i,f)}
const otro=()=>gatos.length>1?gatos[1-cual]:null,TRANQUILO={sentado:1,tumbado:1,anda:1,lava:1,bosteza:1,mimos:1,pan:1,pie:1,amasa:1,panza:1};
function pon(e,d){if(act){resto=act.slice();tc=0}est=e;t=0;fin=d??1e9}
function limites(){if(sale)return[-600*K,ancho()+600*K];return enc?[enc.a+45*K,enc.b-45*K]:[50*K,Math.max(50*K,ancho()-50*K)]}
function ir(modo,o,seg='',al=null){obj=o;seguir=seg;luego=al;pon(modo,modo=='corre'?8:25)}

// --- ventanas: [id,x,y del borde de arriba,ancho,alto], de delante a atrás ---
function bordes(){const s=[],A=ancho(),techo=alto()-140*K;
 vent.forEach(([id,wx,wy,w],i)=>{if(wy<90*K||wy>techo)return;
  let tr=[[Math.max(0,wx),Math.min(A,wx+w)]];
  for(const[,fx,fy,fw,fh]of vent.slice(0,i))if(fy>wy-4&&fy-fh<wy+60*K)tr=tr.flatMap(([a,b])=>fx>=b||fx+fw<=a?[[a,b]]:[[a,fx],[fx+fw,b]]);
  for(const[a,b]of tr)if(b-a>150*K)s.push({id,a,b,y:wy,wx})});
 return s}
window.ventanas=l=>{const antes0=vent;vent=subir?l:[];plats=bordes();colocaMarcas();plantaSigue();cada(()=>gatoSigue(antes0))};
function gatoSigue(antes0){const igual=id=>String(antes0.find(v=>v[0]==id))==String(vent.find(v=>v[0]==id));
 if(ras&&ras.id&&!igual(ras.id)){ras=null;if(est=='rasca')pon('sentado',2)}
 if(tapa&&tapa.id&&!igual(tapa.id)){tapa=null;luego=null;if(est=='arriba'){vx=vy=0;pon('cae')}else if(est!='cogido'&&est!='salta')pon('sentado',2)}

 if(!enc)return;const p=plats.filter(q=>q.id==enc.id).sort((a,b)=>Math.abs((a.a+a.b)/2-x)-Math.abs((b.a+b.b)/2-x));
 const n=p.find(q=>{const nx=x+q.wx-enc.wx;return nx>=q.a-5&&nx<=q.b+5});
 if(n){x+=n.wx-enc.wx;y=n.y;enc=n}else{enc=null;if(est!='cogido'&&est!='salta'){vx=0;vy=0;pon('cae')}}}
function saltar(tx,ty,plat){dir=Math.sign(tx-x)||dir;const dy=ty-y;sal={x0:x,y0:y,x1:tx,y1:ty,plat,h:26*K+Math.abs(dy)*.12,T:.42+Math.hypot(tx-x,dy)/1500};enc=null;vx=0;reb=0;rebV=-2.2;pon('salta');suena('salto')}
function bajar(hacia){if(!enc)return;const s=Math.sign((hacia??(x+dir))-x)||1;saltar(lim(x+s*az(70,130)*K,50*K,ancho()-50*K),0,null)}
function pedir(f){if(est=='cogido'||est=='cae'||est=='salta'){tras=f;return}if(est=='caja'){saleDeCaja();tras=f;return}if(tapa){tapa=null}if(est=='arriba'){y=0}if(enc){tras=f;bajar()}else f()}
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
function tiraPlanta(d){if(d)cuentan('cactus');pla.q=false;pla.t=0;pla.vx=d*150*K;pla.vy=d?170*K:0;pla.vg=d*5||2}
function muevePlanta(dt){if(!pla||pla.q)return;const p=pla;
 if(p.y>0||p.vy>0){p.vy-=1600*dt;p.y+=p.vy*dt;p.x=lim(p.x+p.vx*dt,16*K,ancho()-16*K);p.g+=p.vg*dt;if(p.y<=0){p.y=0;p.vy=0;p.g=Math.sign(p.g||1)*1.5}}
 else if((p.t+=dt)>7)ponPlanta()}
function irAPlanta(){if(!pla||!pla.q||pla.id!=(enc?enc.id:0))return false;
 ir('anda',pla.x-52*K,'',()=>{dir=1;pon('sentado',1.4);luego=()=>{golpe=false;pon('zarpa',.42)}});return true}

// --- cariño: sube al jugar y acariciarlo, y con él llegan costumbres nuevas ---
const NIVELES=[0,8,25,50,80],nivel=()=>NIVELES.filter(n=>carino>=n).length-1;
function quiere(n){const a=nivel();carino=Math.min(100,carino+n);const b=nivel();
 if(b>a){dice(TXT[idioma].nivel[b],4);for(let i=0;i<6;i++)corazon();suena('miau')}
 if(carino-carinoDicho>=.5||b>a){carinoDicho=carino;avisaApp({ajuste:'carino',valor:Math.round(carino*10)/10})}}
function irAlRaton(luego2,lado=70){const s=Math.sign(x-M.x)||1;ir(Math.abs(x-M.x)>400*K?'corre':'anda',lim(M.x+s*lado*K,50*K,ancho()-50*K),'',()=>{dir=-s;luego2()})}
function regala(){irAlRaton(()=>{reg={x:lim(x+dir*52*K,20*K,ancho()-20*K),l:45};dice(TXT[idioma].regalo);pon('sentado',5);suena('miau')},95)}

// --- escondite: se mete detrás de una ventana y asoma la cabeza ---
function escondite(){if(enc)return false;const p=de2(paredes().filter(q=>q.id));if(!p)return false;
 const fuera=lim(p.e-p.d*95*K,50*K,ancho()-50*K);
 ir('anda',fuera,'',()=>{if(!paredes().some(q=>q.id==p.id&&q.e==p.e)){pon('sentado',2);return}
  tapa={id:p.id,tipo:'lado',e:p.e,d:p.d};asomos=2+(Math.random()*2|0);
  ir('anda',p.e+p.d*105*K,'',()=>{dir=-p.d;const alto2=plats.find(z=>z.id==p.id&&z.b-z.a>220*K);
   pon('acecha',1.3);luego=alto2&&Math.random()<.45?()=>porArriba(alto2):()=>pon('asoma',3.2)})});return true}
function porArriba(p){x=az(p.a+75*K,p.b-75*K);tapa={id:p.id,tipo:'abajo',y:p.y};dir=Math.random()<.5?1:-1;ang=dir>0?0:Math.PI;angV=0;pon('arriba',5.2);resto=null;y=p.y-150*K}
function salirDeDetras(){const q=tapa;if(q.tipo=='lado')ir('corre',lim(q.e-q.d*210*K,50*K,ancho()-50*K));else tapa=null}

// --- caja de cartón ---
const BORDE=34;
function alaCaja(){if(!caj||caj.g!=null||caj.y>0)return false;const s=Math.sign(caj.x-x)||1;caj.g=cual;
 ir('corre',lim(caj.x-s*105*K,50*K,ancho()-50*K),'',()=>{if(!caj){pon('sentado',2);return}dir=Math.sign(caj.x-x)||1;pon('acecha',.6);luego=()=>{if(!caj){pon('sentado',2);return}caj.s=9;saltar(caj.x,0,null);tras=()=>{tapa={tipo:'abajo',y:BORDE*K};pon('caja',az(9,16));suena('caja');cuentan('cajas');entretiene(12)}}});return true}
function dejaCaja(){if(caj&&caj.g==cual){caj.g=null;caj.s=Math.min(caj.s,.4);caj.l=Math.min(caj.l,40)}}
function saleDeCaja(){tapa=null;dejaCaja();const s=x<ancho()/2?1:-1;saltar(lim(x+s*130*K,50*K,ancho()-50*K),0,null)}

// --- varias pantallas: sale andando por un lado y la app lo pasa a la pantalla de al lado ---
window.vecinas=(i,d)=>{vec=[i?1:0,d?1:0]};
function viaja(s){if(enc||tapa||!vec[s>0?1:0])return false;const fuera=s>0?ancho()+90*K:-90*K,o=otro();
 const sigue=(modo,aviso)=>{sale=s;ir(Math.abs(fuera-x)>300*K?'corre':modo,fuera,'',()=>{sale=s;if(aviso&&!viajando&&vec[s>0?1:0]){viajando=4;avisaApp({accion:'cruza',lado:s})}pon('espera',4.5)});fin=60};
 sigue('anda',true);
 if(o&&TRANQUILO[o.est]&&!o.enc&&!o.tapa)con(1-cual,()=>sigue('corre',true));   // el otro va detrás
 return true}
// La app ya ha movido la ventana a la otra pantalla. s: hacia dónde iba (1 derecha, -1 izquierda).
// Se espera un momento a que la página tenga el tamaño nuevo y entran por el lado contrario.
window.llega=s=>{viajando=0;pel=null;com=null;caj=null;reg=null;laser=0;pla=null;plu=null;mar=null;hie=null;cuentan('viajes');llegada={s:s<0?-1:1,t:.25};
 cada(()=>{sal=null;tras=null;luego=null;tapa=null;enc=null;ras=null;seguir='';y=0;vx=vy=vel=0;x=-1e4;sale=1;pon('espera',1e9)})};
function entra(){const s=llegada.s,A=ancho();llegada=null;
 cada(()=>{const k=cual?230:0;x=s>0?-(70+k)*K:A+(70+k)*K;dir=s;ang=s>0?0:Math.PI;angV=0;sale=s;resto=null;
  if(est=='espera')ir(cual?'corre':'anda',s>0?az(150,330)*K:A-az(150,330)*K)})}

// --- los dos juntos: se saludan, se persiguen o duermen la siesta ---
function juntos(){const o=otro();if(!o||enc||o.enc||o.tapa||tapa)return false;const s=Math.sign(o.x-x)||1,q=Math.random();
 if(o.est=='duerme'){ir('anda',lim(o.x-s*112*K,50*K,ancho()-50*K),'',()=>{dir=s;pon('duerme',az(25,45))});return true}
 if(!TRANQUILO[o.est])return false;
 if(q<.5){ir('anda',o.x-s*80*K,'',()=>{const p=otro();dir=s;mimo=1.4;pon('mimos');suena('prrp');if(p&&TRANQUILO[p.est]&&Math.abs(p.x-x)<130*K)con(1-cual,()=>{luego=null;seguir='';dir=-s;mimo=1.4;pon('mimos')})});return true}
 const huye=o.x<ancho()/2?ancho()-60*K:60*K;con(1-cual,()=>{suena('prrp');ir('corre',huye)});ir('corre',o.x,'otro');return true}

function elegir(){if(tapa&&est!='caja'){salirDeDetras();return}
const r=Math.random(),h=new Date().getHours(),noche=h>=23||h<7,[a,b]=limites();seguir='';luego=null;
 if(est=='acecha'){pon('sentado',3);return}
 if(est=='espera'){const s=x<ancho()/2?1:-1;sale=s;ir('anda',s>0?az(90,220)*K:ancho()-az(90,220)*K);return}   // nadie lo ha llevado a la otra pantalla: vuelve
 if(est=='caja'){saleDeCaja();return}
 if(est=='duerme'){pon('estira',1.7);return}
 if(com&&(com.g??cual)==cual){irAComer();return}
 if(laser>0){cazar('laser');return}
 if(porSuVida())return;
 const nv=nivel();
 if(nv>=3&&quietoRaton>40&&!enc&&M.y>=0&&M.y<alto()&&r<.5){irAlRaton(()=>pon('duerme',az(40,80)));return}
 if(quietoRaton>240||(noche&&r<.35)){pon('duerme',az(40,80));return}
 if(pel&&r<.65){if(enc)pedir(()=>cazar('pelota'));else cazar('pelota');return}
 if(caj&&caj.g==null&&r<.22&&!enc&&alaCaja())return;
 if(r>.6&&Math.random()<.75&&juntos())return;
 const lr=M.x<0?-1:M.x>ancho()?1:0;   // el ratón está en otra pantalla, al lado
 if(lr&&quietoRaton<30&&Math.random()<.3&&viaja(lr))return;
 if((vec[0]||vec[1])&&Math.random()<.025&&viaja(vec[0]&&vec[1]?(x<ancho()/2?-1:1):vec[1]?1:-1))return;
 const cerca=!enc&&M.y>=0&&M.y<300&&Math.abs(M.x-x)>90&&quietoRaton<3,q=Math.random();
 if(cerca&&q<.35){cazar('raton');return}
 if(enc&&q<.2){bajar();return}
 if(!enc&&nv>=2&&quietoRaton<20&&M.y<alto()*.8&&Math.random()<.12){irAlRaton(()=>pon('tumbado',az(10,20)));return}
 if(!enc&&nv>=4&&!reg&&quietoRaton<20&&Math.random()<.05){regala();return}
 if(!enc&&Math.random()<.09&&escondite())return;
 if(plats.length&&q<.42&&trepar())return;
 if(q<.45&&Math.random()<.5&&irAPlanta())return;
 if(q<.55)ir('anda',az(a,b));
 else if(q<.66&&aranar())return;
 else if(q<.75)pon('sentado',az(8,18));else if(q<.82)pon('lava',az(3,5));else if(q<.85)pon('bosteza',1.8);else if(q<.88)pon('estira',1.7);
 else if(q<.9){dice(de2(TXT[idioma].miau));suena('miau');pon('sentado',4)}
 else if(q<.97)pon('tumbado',az(15,35));else pon('duerme',az(20,45))}
const de2=a=>a[Math.random()*a.length|0];
function cazar(q){ir('corre',q=='pelota'&&pel?pel.x:M.x,q)}
function irAComer(){ir('corre',com.x,'comida')}

function encima(){if(tapa&&(tapa.tipo=='lado'?(M.x-tapa.e)*tapa.d>0:M.y<tapa.y))return false;
 const b=est=='cogido'||est=='cae'?[-30,0,60,130]:est=='panza'?[-72,0,128,68]:est=='pan'?[-50,0,108,92]:est=='amasa'?[-60,0,124,108]:est=='duerme'||est=='tumbado'?[-58,0,124,est=='duerme'?50:78]:est=='sentado'||est=='mimos'||est=='lava'||est=='rasca'||est=='bosteza'||est=='caja'||est=='arriba'||est=='choca'?[-46,0,90,125]:[-56,0,130,100];
 const u=(M.x-x)/K*dir,w=(M.y-y)/K;return u>=b[0]&&u<=b[0]+b[2]&&w>=b[1]&&w<=b[1]+b[3]}
const enPelota=()=>pel&&Math.hypot(M.x-pel.x,M.y-pel.y-11*K)<19*K;

function llegar(){const s=seguir,f=luego;luego=null;vx=vel=0;sale=0;
 if(s=='comida'&&com){dir=Math.sign(com.x-x)||1;pon('come',4.5)}
 else if((s=='pelota'&&pel)||s=='laser'){golpe=false;if(s=='laser'){cuentan('laser');entretiene(3)}pon('zarpa',.42)}
 else if(s=='pluma'||s=='mariposa')ataca(s)
 else if(f&&t<=fin)f();
 else if(s=='otro'){golpe=true;pon('zarpa',.42);const o=otro();if(o&&Math.random()<.55)luego=()=>{const a=x;con(1-cual,()=>{if(TRANQUILO[est]||est=='corre')ir('corre',a,'otro')});ir('corre',a<ancho()/2?ancho()-60*K:60*K)}}
 else if(s=='raton'&&Math.random()<.5&&M.y<150*K+y)pon('zarpa',.42);
 else pon('sentado',az(2,4))}

// Un paso de todo: el ratón, cada gato y los juguetes.
function avanza(dt){const A=ancho(),mov=movRaton=Math.hypot(M.x-pmx,M.y-pmy);
 if(mov>.5){if(quietoRaton>120)ausente=1;quietoRaton=0}else quietoRaton+=dt;
 pulsa=M.b&&!antes;if(pulsa&&enPelota()){pel.m=true;pulsa=false}
 if(ausente){ausente=0;if(nivel()>=1&&!enFoco()&&!enc&&!tapa&&(TRANQUILO[est]||est=='duerme')){irAlRaton(()=>{pon('sentado',4);dice(de2(TXT[idioma].vuelve));suena('miau')})}}
 tecleo=inactivoApp!=null&&inactivoApp<1.2&&quietoRaton>2?Math.min(60,tecleo+dt):Math.max(0,tecleo-dt*.5);
 cada(()=>{vive(dt);avanzaGato(dt,A)});
 if(pel)mueveP(dt,A);
 mueveJuguetes(dt);
 muevePlanta(dt);
 if(caj){if(caj.y>0){caj.vy-=1900*dt;caj.y+=caj.vy*dt;if(caj.y<=0){caj.y=0;caj.vy=0;suena('caja')}}
  // si el que iba hacia la caja se distrae, la caja vuelve a quedar libre
  if(caj.g!=null){if(con(caj.g,()=>est=='caja'))caj.o=0;else if((caj.o=(caj.o||0)+dt)>12){caj.g=null;caj.o=0}}
  if(caj.g==null)caj.s=Math.max(0,caj.s-dt);if((caj.l-=dt)<=0&&caj.g==null)caj=null}
 if(reg&&(reg.l-=dt)<=0)reg=null;
 if(laser>0)laser-=dt;
 if(viajando>0)viajando=Math.max(0,viajando-dt);
 if(llegada&&(llegada.t-=dt)<=0)entra();
 pulso(dt);
 pmx=M.x;pmy=M.y;antes=M.b}
const FLOTA={cogido:1,cae:1,salta:1,arriba:1,caja:1};
function avanzaGato(dt,A){const s=encima(),mov=movRaton,est0=est;t+=dt;tc+=dt;incl*=Math.exp(-dt*12);
 // rebote al aterrizar y vaivén de orejas, gorro y bufanda: dos muelles
 rebV+=(-260*reb-17*rebV)*dt;reb=lim(reb+rebV*dt,-.2,.24);if(Math.abs(reb)<.002&&Math.abs(rebV)<.05)reb=rebV=0;
 const tira=lim((est=='corre'||est=='anda'?-vel*Math.cos(2*ang)*.0016:est=='cogido'?-vx*dir*.0012:est=='salta'||est=='cae'?-.25:0)+(est=='anda'||est=='corre'?Math.sin(fase*4*Math.PI)*.06:0),-.7,.7);
 sacV+=((tira-sacude)*120-sacV*10)*dt;sacude+=sacV*dt;if(!tira&&Math.abs(sacude)<.003&&Math.abs(sacV)<.03)sacude=sacV=0;
 if(s&&enFoco()&&bocaT<=0&&mov>.5)dice(vt().quedan(quedanMin()),2);
 if(pulsa&&s){pulsa=false;visto();if(est=='caja'||(caj&&caj.g==cual))dejaCaja();tapa=null;suena('prrp');pon('cogido');enc=null;sal=null;luego=null;vx=vy=mimo=0;ox=x-M.x;oy=y-(M.y-104*K)}
 if(est=='cogido'){
  if(M.b){const f=Math.exp(-dt*16),px=x;ox*=f;oy*=f;x=M.x+ox;y=Math.max(0,M.y-104*K+oy);const a=1-Math.exp(-dt*12);vx+=((x-px)/dt-vx)*a;vy+=((M.y-pmy)/dt-vy)*a}
  else{vx=lim(vx,-1100,1100);vy=lim(vy,-900,900);pon('cae')}
 }else if(est=='cae'){vy-=2000*dt;x=lim(x+vx*dt,50*K,A-50*K);const y0=y;y+=vy*dt;
  const p=vy<0&&plats.filter(q=>q.y<=y0&&q.y>=y&&x>q.a+20*K&&x<q.b-20*K).sort((a,b)=>b.y-a.y)[0];
  if(p||y<=0){enc=p||null;y=p?p.y:0;vy=vx=0;rebV=4.2;suena('cae');aterriza()}
 }else if(est=='salta'){const u=Math.min(1,t/sal.T),q=1-2*u;
  x=mez(sal.x0,sal.x1,u);y=mez(sal.y0,sal.y1,u)+4*sal.h*u*(1-u);
  incl=-lim(Math.atan2((sal.y1-sal.y0)+4*sal.h*q,Math.abs(sal.x1-sal.x0)+60*K)*.75,-.9,.9);
  if(u>=1){const p=sal.plat&&plats.find(z=>z.id==sal.plat.id&&x>z.a&&x<z.b&&Math.abs(z.y-y)<30);sal=null;
   rebV=3;if(p){enc=p;y=p.y;cuentan('saltos');aterriza()}else if(y>1){vx=vy=0;pon('cae')}else{y=0;aterriza()}}
 }else if(est=='arriba'){const p=plats.find(z=>tapa&&z.id==tapa.id);   // sube despacio, mira y acaba trepando
  if(!p){tapa=null;vx=vy=0;pon('cae')}else{tapa.y=p.y;const k=sua((t-.6)/.7)*(1-sua((t-2.2)/.4))+sua((t-3)/.5);y=p.y-mez(150,80,k)*K+sua((t-4.2)/.8)*80*K;if(t>fin){tapa=null;enc=p;y=p.y;rebV=1.5;pon('sentado',az(3,6))}}
 }else if(est=='asoma'){const q=tapa;if(!q){pon('sentado',2)}else{
   const k=sua(t/.55)*(1-sua((t-2.5)/.45));x=q.e+q.d*mez(112,33,k)*K;if(t>fin){if(--asomos>0)pon('asoma',az(2.9,3.6));else{salirDeDetras();suena('prrp')}}}
 }else if(est=='caja'){if(!caj||!tapa){tapa=null;dejaCaja();pon('sentado',2)}else{x+=(caj.x-dir*8*K-x)*(1-Math.exp(-dt*12));const c=(t%6.5)/6.5,k=sua((c-.55)/.07)*(1-sua((c-.85)/.07));y=-(16+k*74)*K;tapa.y=BORDE*K;if(t>fin&&k==0)elegir()}
 }else{
  if(s&&!M.b&&mov>.5){mimo=Math.min(1.6,mimo+dt*1.6);if(est=='mimos'||est=='panza'){quiere(dt*.35);cuentan('mimos',dt);entretiene(dt*.8)}}else mimo=Math.max(0,mimo-dt*.45);
  if(mimo>.6&&est!='mimos'&&est!='panza'&&est!='come'&&laser<=0){luego=null;pon('mimos')}
  if(est=='mimos'){if(mimo<=.1)pon('sentado',3);else if(t>4&&!enc&&!tapa&&nivel()>=3&&Math.random()<dt*.2)pon('panza',6)}   // si te quiere mucho, te enseña la tripa
  else if(est=='anda'||est=='corre'){const co=est=='corre',[a,b]=limites();
   if(seguir=='pelota')pel?obj=pel.x:seguir='';else if(seguir=='comida')com?obj=com.x:seguir='';else if(seguir=='laser'||(seguir=='raton'&&M.y<320))obj=M.x;else if(seguir=='otro'){const o=otro();o&&!o.enc?obj=o.x:seguir=''}
   else if(seguir=='pluma'||seguir=='mariposa'){const j=juguete();j&&!j.huye?obj=j.x:seguir=''}
   if(seguir=='laser'&&laser<=0)seguir='';
   const d=obj-x,cer=seguir=='comida'?60*K:seguir=='otro'?70*K:seguir=='pelota'||seguir=='laser'||seguir=='pluma'||seguir=='mariposa'?44*K:co?(luego?4*K:34*K):3,tope=(d<0&&x<=a+1)||(d>0&&x>=b-1);
   if(Math.abs(d)<cer||tope||t>fin)llegar();
   else{dir=Math.sign(d);// al cambiar de sentido da la vuelta andando: frena, gira el cuerpo y vuelve a acelerar
    const ob=(co?Math.min(300,120+Math.abs(d)/K*1.2):46*lim(.3+Math.abs(d)/(40*K),.3,1))*K*(angV?.55:1);vel+=(ob-vel)*(1-Math.exp(-dt*6));vx=vel*Math.cos(ang);x=lim(x+vx*dt,a,b);fase+=vel/K*dt/(co?142:42)}
  }else if(est=='zarpa'&&!golpe&&t>.16){golpe=true;if(pel&&Math.abs(pel.x-x)<80*K&&pel.y<70*K){pel.vx=dir*az(260,620)*K;pel.vy=az(160,460)*K;quiere(.4);suena('toque');cuentan('toques');entretiene(4)}
   else if(pla&&pla.q&&dir>0&&pla.x>x&&pla.x-x<70*K&&Math.abs(pla.y-y)<5)tiraPlanta(1)}
  else if(est=='come'){if(com)com.q=lim(1-t/fin,0,1);if(t>fin){com=null;nec.comida=Math.min(100,nec.comida+55);cuentan('comidas');quiere(2.5);dice(TXT[idioma].rico);for(let i=0;i<4;i++)corazon();pon('lava',3)}}
  else if(t>fin){const f=luego;luego=null;f?f():elegir()}}
 if(est=='rasca'&&ras){x+=(ras.x-x)*(1-Math.exp(-dt*14));
  [0,.5].forEach((d,i)=>{const z=trazo(t,d),q=zar[i];
   if(!z.ap){if(q.ap){q.X=az(-6,9);q.Y=ras.sy+az(-7,7)}const f=1-Math.exp(-dt*14);q.x+=(q.X-q.x)*f;q.y+=(q.Y-q.y)*f}q.ap=z.ap;
   if(z.ap&&!resto&&Math.random()<dt*13)part.push({k:'p',x:az(48,60)+q.x,y:-80-z.h+q.y,vx:az(-38,12),vy:az(-55,5),l:1.1,m:1.1,r:az(.8,2.1),q:de2(['#f4f1ec','#cfc9c0','#8f8a84'])})})}
 if(!FLOTA[est]){y=lim(y,0,Math.max(0,alto()-135*K));if(!enc)y=0}else y=Math.min(y,Math.max(0,alto()-135*K));
 if(tapa&&tapa.tipo=='lado'&&(tapa.e-x)*tapa.d>128*K)tapa=null;
 if(est0=='caja'&&est!='caja'){tapa=null;dejaCaja()}
 if(tapa&&tapa.tipo=='abajo'&&!FLOTA[est])tapa=null;
 if(sale&&est!='anda'&&est!='corre'&&est!='espera')sale=0;
 if(!sale)x=lim(x,50*K,Math.max(50*K,A-50*K));
 giraCuerpo(dt);
 if(est=='mimos'&&Math.random()<dt*2||(est=='amasa'||est=='panza')&&Math.random()<dt*.35)corazon();
 if(est=='duerme'&&t-dt<1&&t>=1)cuentan('siestas');
 if(est=='duerme'&&t>1&&(t%1.7)<dt)part.push({k:'z',x:58,y:-48,l:2.6,m:2.6,g:0});
 part=part.filter(p=>(p.l-=dt)>0);for(const p of part){if(p.k=='p'){p.vy+=280*dt;p.x+=p.vx*dt;p.y=Math.min(-1,p.y+p.vy*dt);continue}p.y-=(p.k=='c'?20:13)*dt;p.x+=Math.sin(p.l*3)*dt*8}

 habla=Math.max(0,habla-dt);ore=Math.max(0,ore-dt);if(Math.random()<dt*.25)ore=.35;par-=dt;if(par<-.16)par=az(2,5.5);
 ronronea(est=='mimos'||est=='amasa'||(est=='panza'&&mimo>.2))}
// El cuerpo gira pasando de frente a cámara; ang va de 0 (derecha) a PI (izquierda).
function giraCuerpo(dt){const m=dir>0?0:Math.PI;if(ang==m&&!angV)return;const k=est=='corre'||est=='salta'?190:95;
 angV+=((m-ang)*k-angV*2*Math.sqrt(k)*.92)*dt;ang+=angV*dt;
 if(ang<0||ang>Math.PI){ang=lim(ang,0,Math.PI);angV=0}if(Math.abs(m-ang)<.015&&Math.abs(angV)<.4){ang=m;angV=0}}
// Primero deja de saltar o caer: si lo pendiente vuelve a llamar a pedir(), ya no se queda a medias
function aterriza(){const f=tras;tras=null;pon('tumbado',.7);if(f)f()}
function corazon(){part.push({k:'c',x:az(-12,30),y:est=='come'?-70:est=='duerme'||est=='tumbado'||est=='panza'?-76:-112,l:1.7,m:1.7,g:az(-.3,.3)})}
function mueveP(dt,A){const p=pel,R=11*K;
 if(p.m){if(M.b){const a=1-Math.exp(-dt*25),ax=p.x,ay=p.y;p.x+=(M.x-p.x)*a;p.y=Math.max(0,p.y+(M.y-R-p.y)*a);p.vx=mez(p.vx,(p.x-ax)/dt,.3);p.vy=mez(p.vy,(p.y-ay)/dt,.3)}else{p.m=false;p.vx=lim(p.vx,-1500,1500);p.vy=lim(p.vy,-1500,1500)}p.l=90}
 else{p.vy-=1600*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.y<=0){p.y=0;p.vy=p.vy<-70?-p.vy*.58:0;p.vx*=Math.exp(-dt*1.1)}
  if(Math.abs(p.vx)<4&&!p.y)p.vx=0;
  if(p.x<R){p.x=R;p.vx=Math.abs(p.vx)*.7}if(p.x>A-R){p.x=A-R;p.vx=-Math.abs(p.vx)*.7}
  p.g+=p.vx*dt/R;if((p.l-=dt)<=0)pel=null}}
