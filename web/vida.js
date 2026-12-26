// La vida del gato más allá del momento: necesidades, carácter, trucos, álbum, concentración y recordatorios.
// Todo esto se guarda en un solo ajuste, "vida", que la app conserva sin mirar qué lleva dentro.
let ahora=()=>Date.now();          // las pruebas lo cambian para adelantar el reloj
const suerte=p=>Math.random()<p;

// --- ajustes nuevos: van juntos en "mas"; los de cada gato son listas de dos ---
const MAS={sombrero:[null,null],gafas:['nada','nada'],ojos:['auto','auto'],caracter:['normal','normal'],volumen:.7,agua:0,noche:false,epoca:true};
function leeMas(t){let o={};try{o=(typeof t=='string'?JSON.parse(t||'{}'):t)||{}}catch{}
 const m={};for(const k in MAS){const d=MAS[k],v=o[k];
  m[k]=Array.isArray(d)?d.map((q,i)=>Array.isArray(v)&&typeof v[i]=='string'?v[i]:q):typeof v==typeof d&&(typeof v!='number'||isFinite(v))?v:d}
 return m}
let mas=leeMas();

// --- textos ---
const VTXT={
 es:{hambre:['Tengo hambre…','¿Y mi cena?'],juega:['¿Jugamos?','¡Mira lo que traigo!'],nose:['¿Mrrp?','¿Eh?'],logro:'¡Logro! ',casi:'¡La pillé!',
  foco:n=>`Te acompaño ${n} min. ¡A por ello!`,quedan:n=>n>1?`Quedan ${n} min`:'¡Ya casi!',focoFin:n=>`¡${n} minutos! Muy bien. Ahora, a descansar.`,focoNo:'Vale, lo dejamos',agua:'¿Un vaso de agua?',cumple:n=>n>1?`¡${n} años juntos!`:'¡Un año juntos!',
  logros:{comilon:['Buen provecho','Dale de comer'],goleador:['Goleador','Toques a la pelota'],cazador:['Cazador de luz','Atrapar el láser'],mimado:['Muy mimado','Minutos de caricias'],cactus:['Adiós, cactus','Cactus al suelo'],cajas:['Mi caja','Meterse en la caja'],alturas:['Alpinista','Subir a ventanas'],siestas:['Dormilón','Siestas'],mariposas:['Mariposas','Atrapar mariposas'],artista:['Artista','Trucos hechos'],concentrado:['Concentración','Ratos de concentración'],fiel:['Un mes juntos','Días contigo']}},
 en:{hambre:["I'm hungry…","Where's dinner?"],juega:['Wanna play?','Look what I found!'],nose:['Mrrp?','Huh?'],logro:'Achievement! ',casi:'Got it!',
  foco:n=>`I'll keep you company for ${n} min.`,quedan:n=>n>1?`${n} min left`:'Nearly there!',focoFin:n=>`${n} minutes! Well done. Now take a break.`,focoNo:"OK, let's stop",agua:'A glass of water?',cumple:n=>n>1?`${n} years together!`:'One year together!',
  logros:{comilon:['Bon appétit','Meals served'],goleador:['Striker','Ball hits'],cazador:['Light hunter','Laser catches'],mimado:['Pampered','Minutes of petting'],cactus:['Bye, cactus','Cacti knocked over'],cajas:['My box','Times in the box'],alturas:['Climber','Windows climbed'],siestas:['Sleepyhead','Naps'],mariposas:['Butterflies','Butterflies caught'],artista:['Performer','Tricks done'],concentrado:['Focused','Focus sessions'],fiel:['A month together','Days with you']}}};
const vt=()=>VTXT[idioma]||VTXT.en;

// --- lo que se guarda ---
const LOGROS=[['comilon','comidas',20],['goleador','toques',100],['cazador','laser',15],['mimado','mimos',600],['cactus','cactus',10],['cajas','cajas',15],['alturas','saltos',50],['siestas','siestas',100],['mariposas','mariposas',5],['artista','trucos',30],['concentrado','foco',10],['fiel','dias',30]];
const necNuevas=()=>({comida:85,sueno:85,juego:75});
const vidaNueva=()=>({desde:ahora(),visto:ahora(),dia:'',g:[necNuevas(),necNuevas()],cuenta:{},logros:{},trucos:{},avisos:[],foco:null});
let vida=vidaNueva(),cargada=false,sucio=false,sinGuardar=0,pulsoT=0,aguaT=0,pendientes=[],avisando=0;
let nec=vida.g[0],caracter='normal',loco=0,pedidoT=1e9;   // propios de cada gato (ver CAMPOS en cerebro.js)
const numero=(v,d,a=0,b=1e15)=>typeof v=='number'&&isFinite(v)?lim(v,a,b):d;
const numeros=(o,b=1e15)=>Object.fromEntries(Object.entries(o&&typeof o=='object'?o:{}).filter(([,v])=>typeof v=='number'&&isFinite(v)).map(([k,v])=>[k,lim(v,0,b)]));

// Lee lo guardado sin fiarse de nada: lo que falte o esté mal vuelve a su valor inicial.
function leeVida(texto){const n=vidaNueva();let o;try{o=typeof texto=='string'?JSON.parse(texto):texto}catch{}
 if(!o||typeof o!='object')return n;
 n.desde=numero(o.desde,n.desde,0,ahora());n.visto=numero(o.visto,n.visto,0,ahora());if(typeof o.dia=='string')n.dia=o.dia;
 n.g=n.g.map((d,i)=>{const g=o.g?.[i]||{};for(const k in d)d[k]=numero(g[k],d[k],0,100);return d});
 n.cuenta=numeros(o.cuenta);n.logros=numeros(o.logros);n.trucos=numeros(o.trucos,5);
 if(Array.isArray(o.avisos))n.avisos=o.avisos.map(avisoValido).filter(Boolean).slice(0,20);
 if(o.foco&&numero(o.foco.fin,0)>ahora())n.foco={fin:o.foco.fin,min:numero(o.foco.min,25,1,240)};
 return n}
function avisoValido(a){const texto=String(a?.texto??'').trim().slice(0,80);
 return texto&&typeof a.cuando=='number'&&isFinite(a.cuando)?{id:numero(a.id,0),texto,cuando:a.cuando,diario:!!a.diario}:null}
// Mientras la app estaba cerrada también ha pasado el tiempo: le ha entrado algo de hambre, pero ha descansado.
function cargaVida(texto){vida=leeVida(texto);cargada=true;const h=(ahora()-vida.visto)/36e5;
 for(const g of vida.g){g.comida=Math.min(g.comida,Math.max(20,g.comida-h*5));g.juego=Math.min(g.juego,Math.max(25,g.juego-h*6));g.sueno=Math.min(100,g.sueno+h*15)}
 cada(()=>{nec=vida.g[cual]});pasaDia()}
function guardaVida(){if(!cargada)return;sucio=false;   // sin haber leído lo guardado, no se pisa
 sinGuardar=0;cada(()=>{vida.g[cual]=nec});
 const g=vida.g.map(q=>Object.fromEntries(Object.entries(q).map(([k,v])=>[k,Math.round(v*10)/10]))),cuenta=Object.fromEntries(Object.entries(vida.cuenta).map(([k,v])=>[k,Math.round(v)]));
 avisaApp({ajuste:'vida',valor:JSON.stringify({...vida,g,cuenta,visto:ahora()})})}

// --- álbum ---
function cuentan(que,n=1){const a=vida.cuenta[que]||0,b=vida.cuenta[que]=a+n;sucio=true;
 for(const[id,q,meta]of LOGROS)if(q==que&&b>=meta&&!vida.logros[id]){vida.logros[id]=ahora();pendientes.push(vt().logro+vt().logros[id][0])}}
function pasaDia(){const d=new Date(ahora()),hoy=[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');if(hoy==vida.dia)return;
 vida.dia=hoy;cuentan('dias');const a=new Date(vida.desde),anos=d.getFullYear()-a.getFullYear();
 if(anos>0&&d.getMonth()==a.getMonth()&&d.getDate()==a.getDate())pendientes.push(vt().cumple(anos));
 return true}
// Qué se pone solo según la fecha, si no lleva nada puesto.
function deEpoca(d=new Date(ahora())){const n=(d.getMonth()+1)*100+d.getDate(),a=new Date(vida.desde);
 if(n==1231||n==101||(d.getFullYear()>a.getFullYear()&&d.getMonth()==a.getMonth()&&d.getDate()==a.getDate()))return'fiesta';
 return n>=1215||n<=106?'navidad':n>=1025&&n<=1031?'bruja':'nada'}

// --- necesidades: bajan con las horas y cambian lo que le apetece. Nunca enferma ni se muere ---
function vive(dt){const h=dt/3600,d=est=='duerme';
 nec.comida=Math.max(3,nec.comida-15*h);nec.juego=Math.max(3,nec.juego-(d?5:20)*h);
 nec.sueno=lim(nec.sueno+(d?300:est=='corre'?-60:est=='pan'||est=='tumbado'?10:-16)*h,3,100);
 loco=Math.max(0,loco-dt);pedidoT+=dt}
const entretiene=n=>{nec.juego=Math.min(100,nec.juego+n)};

// --- carácter: a cada uno le tiran más unas cosas que otras ---
const seTumba=(e,a,b)=>()=>{pon(e,az(a,b));return true};
const alLado=f=>()=>{if(enc||M.y<0||M.y>alto()||quietoRaton>60)return false;irAlRaton(f);return true};
const CARACTER={normal:[],
 tranquilo:[seTumba('pan',25,50),seTumba('duerme',40,80),seTumba('tumbado',20,40),seTumba('lava',3,6)],
 jugueton:[()=>carreras(),()=>sueltaMariposa(),()=>traePelota(),()=>{if(enc||M.y<0||M.y>300)return false;cazar('raton');return true}],
 mimoso:[alLado(()=>pon('amasa',az(6,11))),alLado(()=>pon('pan',az(20,40))),alLado(()=>pon('panza',az(5,8)))],
 travieso:[()=>irAPlanta(),()=>aranar(),()=>escondite(),()=>plats.length>0&&trepar(),()=>carreras()]};

// Lo que hace por cómo se siente. Devuelve true si ya ha decidido (la llama elegir, en cerebro.js).
function porSuVida(){
 if(avisando&&cual==0){pon('sentado',5);return true}
 if(enFoco()){pon(suerte(.45)?'duerme':suerte(.6)?'pan':'tumbado',az(45,90));return true}
 if(loco>0){de2([()=>pon('panza',az(3,5)),()=>pon('panza',az(3,5)),()=>pon('amasa',az(3,5)),()=>carreras(2)])();return true}
 if(plu){pedir(()=>cazar('pluma'));return true}
 if(mar&&!mar.huye&&suerte(.75)){pedir(()=>cazar('mariposa'));return true}
 if(mas.noche&&esNoche()){pon(suerte(.85)?'duerme':'pan',az(60,120));return true}
 if(nec.sueno<25&&suerte(.6)){pon('duerme',az(70,140));return true}
 if(nec.comida<25&&pedidoT>480&&suerte(.4)){pedidoT=0;const pide=()=>{dice(de2(vt().hambre));suena('miau');pon('sentado',5)};if(enc||quietoRaton>60)pide();else irAlRaton(pide);return true}
 if(nec.juego<25&&suerte(.2)&&traePelota())return true;
 if(tecleo>12&&suerte(.35)){pon('amasa',az(6,12));return true}   // estás escribiendo: amasa contigo
 if(suerte(.3)){const g=CARACTER[caracter]||[];if(g.length&&de2(g)())return true}
 if(suerte(.05)){pon('pan',az(20,45));return true}
 if(suerte(.012))return carreras();
 if(suerte(.008))return sueltaMariposa();
 if(nivel()>=3&&!enc&&suerte(.02)){pon('panza',az(4,7));return true}
 return false}
const esNoche=()=>{const h=new Date(ahora()).getHours();return h>=23||h<8};
// Las carreras locas que les dan de repente a los gatos
function carreras(n=2+Math.floor(Math.random()*3)){let s=x<ancho()/2?1:-1;const va=()=>{if(n--<=0){pon('tumbado',az(4,8));return}const[a,b]=limites(),q=lim(x+s*az(380,620)*K,a,b);s=-s;ir('corre',q,'',va)};entretiene(6);va();return true}
function traePelota(){if(pel||enc)return false;pel={x:lim(x+dir*60*K,20,ancho()-20),y:30*K,vx:dir*200*K,vy:180*K,g:0,l:60,m:false};dice(de2(vt().juega));suena('prrp');cazar('pelota');return true}

// --- trucos: al principio no siempre le salen; cada intento le enseña un poco ---
const gira=n=>{if(n<=0){premio();return}dir=-dir;pon('pie',.5);luego=()=>gira(n-1)};
const premio=()=>{corazon();corazon();suena('prrp');pon('sentado',3)};
const TRUCOS={choca:()=>{pon('choca',1.6);luego=premio},vuelta:()=>gira(4),
 salto:()=>{pon('acecha',.5);luego=()=>{saltar(x,0,null);sal.h=105*K;sal.T=.68;tras=premio}},
 panza:()=>{pon('panza',4.5);luego=premio}};
function truco(n){if(!Object.hasOwn(TRUCOS,n))return;pedir(()=>{const v=vida.trucos[n]||0;
 if(suerte(.4+v*.12)){vida.trucos[n]=Math.min(5,v+1);cuentan('trucos');quiere(.6);entretiene(5);TRUCOS[n]()}
 else{vida.trucos[n]=Math.min(5,v+.5);sucio=true;ore=.35;dir=-dir;dice(de2(vt().nose),2);pon('sentado',2.5)}
 guardaVida()})}

// --- concentración: el gato se queda quieto y callado contigo hasta que acaba el tiempo ---
const enFoco=()=>!!vida.foco&&ahora()<vida.foco.fin;
const quedanMin=()=>Math.ceil((vida.foco.fin-ahora())/6e4);
function foco(min){min=numero(+min,0,0,240);
 if(!min){if(vida.foco){vida.foco=null;dice(vt().focoNo)}}
 else{vida.foco={fin:ahora()+min*6e4,min};pel=null;plu=null;mar=null;laser=0;cada(()=>{loco=0;pedir(()=>pon('pan',az(50,80)))});dice(vt().foco(min),5)}
 guardaVida()}
function acabaFoco(){const{min}=vida.foco;vida.foco=null;cuentan('foco');cuentan('minutos',min);descansoT=0;quiere(1.5);
 cada(()=>pedir(()=>pon('estira',1.7)));dice(vt().focoFin(min),14);suena('logro');guardaVida()}

// --- recordatorios ---
const inactivo=()=>inactivoApp??quietoRaton;   // segundos sin tocar el ordenador
function ponAviso(a){const v=avisoValido(a);if(!v||vida.avisos.length>=20)return;v.id=Math.max(0,...vida.avisos.map(q=>q.id))+1;vida.avisos.push(v);vida.avisos.sort((p,q)=>p.cuando-q.cuando);dice(TXT[idioma].apuntado);guardaVida()}
function quitaAviso(id){vida.avisos=vida.avisos.filter(a=>a.id!=id);guardaVida()}
// Si no estás delante, espera a que vuelvas para decírtelo.
function revisaAvisos(){if(avisando||inactivo()>60)return;const n=ahora(),a=vida.avisos.find(q=>q.cuando<=n);if(!a)return;
 if(a.diario){const d=new Date(a.cuando);do d.setDate(d.getDate()+1);while(d<=n);a.cuando=+d}else vida.avisos=vida.avisos.filter(q=>q!=a);
 vida.avisos.sort((p,q)=>p.cuando-q.cuando);avisando=180;dice(a.texto,180,true);suena('logro');
 pedir(()=>{if(M.y>=0&&M.y<=alto())irAlRaton(()=>{pon('sentado',20);suena('miau')},110);else pon('sentado',20)});guardaVida()}
const visto=()=>{if(avisando){avisando=0;bocaT=.01}};
// La app lo pregunta mientras el gato está oculto, para sacarlo si tiene algo que decirte.
window.toca=()=>(vida.foco&&!enFoco())||vida.avisos.some(a=>a.cuando<=ahora())?1:0;

// Una vez por segundo: reloj, descansos, agua, avisos y guardar.
function pulso(dt){if((pulsoT+=dt)<1)return;const s=pulsoT;pulsoT=0;sinGuardar+=s;avisando=Math.max(0,avisando-s);
 if(pasaDia()&&ultimaConf)configura({...ultimaConf,saluda:0});
 if(vida.foco&&!enFoco()){acabaFoco();return}
 revisaAvisos();
 // solo cuenta el rato que estás de verdad delante; si te vas cinco minutos, ya has descansado
 if(inactivo()>300)descansoT=0;else if(inactivo()<120){descansoT+=s;aguaT+=s}
 if(!enFoco()&&!avisando&&bocaT<=0&&inactivo()<60){
  if(descansoMin&&descansoT>descansoMin*60){descansoT=0;pedir(()=>{pon('estira',1.7);dice(TXT[idioma].descanso,9);suena('miau')})}
  else if(mas.agua&&aguaT>mas.agua*60){aguaT=0;dice(vt().agua,9);suena('prrp')}
  else if(pendientes.length){dice(pendientes.shift(),6);suena('logro');for(let i=0;i<6;i++)corazon();guardaVida()}}
 if(sinGuardar>(sucio?20:120))guardaVida()}

// --- órdenes nuevas: llegan todas por aquí, desde la ventana o el menú ---
window.orden=o=>{if(!o||typeof o!='object')return;
 if('foco'in o)foco(o.foco);if(o.aviso)ponAviso(o.aviso);if(o.quitaAviso)quitaAviso(o.quitaAviso);if(o.truco)truco(o.truco);
 if(o.juguete=='pluma')ponPluma();if(o.juguete=='mariposa')sueltaMariposa();if(o.juguete=='hierba')ponHierba()};
