// Ventana de ajustes. Habla con la app con mensajes {accion}, {ajuste,valor} u {orden}; la app responde con estado({...}).
const ROT={es:{gatos:'Mis gatos',jugar:'Jugar',dia:'Tu día',album:'Álbum',escritorio:'Escritorio',sonidos:'Sonidos',general:'General',
  pelo:'Pelo',ojos:'Ojos',caracter:'Carácter',sombrero:'Sombrero',gafas:'Gafas',cuello:'Cuello',talla:'Tamaño',nombre:'Nombre del gato',otroGato:'Otro gato',quitaGato:'Quitar a',carino:'Cariño',
  epoca:'Disfrazarse en fechas especiales',epoca_:'Navidad, Halloween, Año Nuevo y vuestro aniversario, si no lleva sombrero',
  necesidades:{comida:'Comida',sueno:'Energía',juego:'Diversión'},
  ven:'Ven aquí',comer:'Comida',pelota:'Pelota',laser:'Láser',caja:'Caja',rascar:'Arañar',esconder:'Esconder',dormir:'Dormir',pluma:'Pluma',mariposa:'Mariposa',hierba:'Hierba gatera',jugar_:'Cada rato de juego y cada caricia suben su cariño.',
  trucos:'Trucos',trucos_:'Al principio no siempre le salen. Cuanto más practica, mejor.',truco:{choca:'Choca',vuelta:'Vuelta',salto:'Salto',panza:'Panza'},sabe:(n,v)=>`${n}: nivel ${v} de 5`,
  foco:'Concentración',foco0:'Tu gato se tumba a tu lado y no molesta hasta que acabes.',focoSi:'Tu gato te acompaña. Quedan',parar:'Parar',
  avisos:'Recordatorios',avisoTexto:'Llamar al dentista',avisoCuando:'Cuándo',avisoHora:'Hora',anadir:'Añadir',en:n=>n<60?`En ${n} min`:n==60?'En 1 hora':`En ${n/60} horas`,aLas:'A una hora',cadaDia:'Cada día',cadaDia2:'Cada día a las',hoy:'Hoy a las',manana:'Mañana a las',quitar:'Quitar',sinAvisos:'No hay ninguno. Tu gato te traerá el recado cuando toque.',lleno:'Hay 20 recordatorios. Quita alguno para añadir otro.',
  descanso:'Recordarme descansar cada',agua:'Recordarme beber agua cada',descansos_:'Solo cuenta el tiempo que estás delante del ordenador.',nunca:'Nunca',horas:n=>n==60?'1 hora':n==120?'2 horas':n+' min',
  noche:'Dormir por la noche',noche_:'De 23:00 a 8:00 casi no se mueve',
  datos:{dias:'Días juntos',comidas:'Comidas',toques:'Toques a la pelota',mimos:'Minutos de mimos',siestas:'Siestas',minutos:'Minutos de concentración'},logros:(a,b)=>`Logros: ${a} de ${b}`,
  ventanas:'Subir a las ventanas',ventanas_:'También las araña y se esconde detrás',planta:'Mostrar el cactus',planta_:'Hasta que lo tire',limpiar:'Borrar arañazos',
  sonido:'Sonidos',sonido_:'Ronroneos, maullidos y arañazos',volumen:'Volumen',escuchar:'Escuchar',maullido:'Maullido',ronroneo:'Ronroneo',saludo:'Saludo',
  inicio:'Abrir al encender el ordenador',inicio_:'Tu gato estará ahí al empezar',ahorro:'Ahorro de energía',ahorro_:'Se mueve a menos imágenes por segundo',cerrar:'Cerrar Deskitty',oculta:'Ocultar gato',muestra:'Mostrar gato',oculta_:'Si lo ocultas, solo saldrá para darte un recordatorio.',
  colores:['Naranja','Gris','Negro','Blanco','Siamés','Tricolor','Atigrado','Crema','Plateado','Carey','Pantera'],tallas:['Pequeño','Mediano','Grande'],cuellos:['Nada','Collar','Lazo','Bufanda'],niveles:['Acabáis de conoceros','Le caes bien','Sois amigos','Te quiere mucho','Inseparables'],
  sombreros:['Nada','Navidad','Fiesta','Bruja','Corona','Chistera','Flor'],gafasN:['Nada','De sol','Redondas','Corazones'],ojosN:{auto:'Los suyos',verde:'Verdes',ambar:'Ámbar',azul:'Azules',cobre:'Cobre',impar:'Uno de cada'},
  caracteres:{normal:['Equilibrado','Un poco de todo.'],tranquilo:['Tranquilo','Le encantan las siestas y sentarse hecho un pan.'],jugueton:['Juguetón','Siempre corriendo detrás de algo.'],mimoso:['Mimoso','Busca tu cursor para estar contigo.'],travieso:['Travieso','Cuidado con el cactus.']}},
 en:{gatos:'My cats',jugar:'Play',dia:'Your day',album:'Album',escritorio:'Desktop',sonidos:'Sounds',general:'General',
  pelo:'Coat',ojos:'Eyes',caracter:'Personality',sombrero:'Hat',gafas:'Glasses',cuello:'Neck',talla:'Size',nombre:"Cat's name",otroGato:'Another cat',quitaGato:'Remove',carino:'Affection',
  epoca:'Dress up on special days',epoca_:"Christmas, Halloween, New Year and your anniversary, if it isn't wearing a hat",
  necesidades:{comida:'Food',sueno:'Energy',juego:'Fun'},
  ven:'Come here',comer:'Feed',pelota:'Ball',laser:'Laser',caja:'Box',rascar:'Scratch',esconder:'Hide',dormir:'Sleep',pluma:'Feather',mariposa:'Butterfly',hierba:'Catnip',jugar_:'Playing and petting make your cat grow fonder of you.',
  trucos:'Tricks',trucos_:"They don't always work at first. Practice makes perfect.",truco:{choca:'High five',vuelta:'Spin',salto:'Jump',panza:'Belly up'},sabe:(n,v)=>`${n}: level ${v} of 5`,
  foco:'Focus',foco0:"Your cat lies down next to you and won't disturb you until you finish.",focoSi:'Your cat is keeping you company. Time left:',parar:'Stop',
  avisos:'Reminders',avisoTexto:'Call the dentist',avisoCuando:'When',avisoHora:'Time',anadir:'Add',en:n=>n<60?`In ${n} min`:n==60?'In 1 hour':`In ${n/60} hours`,aLas:'At a set time',cadaDia:'Every day',cadaDia2:'Every day at',hoy:'Today at',manana:'Tomorrow at',quitar:'Remove',sinAvisos:'None yet. Your cat will bring you the message when it is time.',lleno:'There are 20 reminders. Remove one to add another.',
  descanso:'Remind me to take a break every',agua:'Remind me to drink water every',descansos_:'Only the time you spend at the computer counts.',nunca:'Never',horas:n=>n==60?'1 hour':n==120?'2 hours':n+' min',
  noche:'Sleep at night',noche_:'Hardly moves from 11 pm to 8 am',
  datos:{dias:'Days together',comidas:'Meals',toques:'Ball hits',mimos:'Minutes of petting',siestas:'Naps',minutos:'Minutes of focus'},logros:(a,b)=>`Achievements: ${a} of ${b}`,
  ventanas:'Climb on windows',ventanas_:'Scratches them and hides behind them, too',planta:'Show the cactus',planta_:'Until it gets knocked over',limpiar:'Clear scratches',
  sonido:'Sounds',sonido_:'Purrs, meows and scratches',volumen:'Volume',escuchar:'Listen',maullido:'Meow',ronroneo:'Purr',saludo:'Greeting',
  inicio:'Open when the computer starts',inicio_:'Your cat will be there from the start',ahorro:'Energy saver',ahorro_:'Moves at fewer frames per second',cerrar:'Quit Deskitty',oculta:'Hide cat',muestra:'Show cat',oculta_:'While hidden, it only comes out to give you a reminder.',
  colores:['Orange','Grey','Black','White','Siamese','Calico','Tabby','Cream','Silver','Tortoiseshell','Panther'],tallas:['Small','Medium','Large'],cuellos:['None','Collar','Bow tie','Scarf'],niveles:['You just met','Likes you','Good friends','Loves you','Best friends forever'],
  sombreros:['None','Christmas','Party','Witch','Crown','Top hat','Flower'],gafasN:['None','Sunglasses','Round','Hearts'],ojosN:{auto:'Natural',verde:'Green',ambar:'Amber',azul:'Blue',cobre:'Copper',impar:'One of each'},
  caracteres:{normal:['Balanced','A bit of everything.'],tranquilo:['Calm','Loves naps and sitting like a loaf.'],jugueton:['Playful','Always chasing something.'],mimoso:['Cuddly','Looks for your pointer to be with you.'],travieso:['Naughty','Mind the cactus.']}}};
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],elN=$('#nombre');
let r=ROT.en;   // los textos del idioma actual
function envia(m){const s=JSON.stringify(m);if(window.webkit?.messageHandlers?.deskitty)webkit.messageHandlers.deskitty.postMessage(s);else if(window.chrome?.webview)chrome.webview.postMessage(s);else window.enviado?.(m)}
const manda=o=>envia({orden:o});
// Los ajustes propios de cada gato llevan un 2 detrás cuando son del segundo.
const PROPIOS={color:1,nombre:1,cuello:1};let cualG=0,S={};
const clave2=a=>a+(PROPIOS[a]&&cualG?'2':'');
const ajusta=(ajuste,valor)=>{S[clave2(ajuste)]=valor;envia({ajuste:clave2(ajuste),valor});estado(S)};
// Los ajustes de "mas" viajan juntos; los de cada gato son listas (ver MAS en vida.js).
function ajustaMas(k,v){const m=leeMas(S.mas);if(Array.isArray(m[k]))m[k][cualG]=v;else m[k]=v;S.mas=JSON.stringify(m);envia({ajuste:'mas',valor:S.mas});estado(S)}

function ve(a){for(const b of $$('[data-ver]')){const si=b.dataset.ver==a;si?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');$('#'+b.dataset.ver+'_').hidden=!si}$('main').scrollTop=0}
for(const b of $$('[data-ver]'))b.onclick=()=>ve(b.dataset.ver);ve('gatos');

// Las caras son las de verdad: cada pelaje se dibuja una vez y se reutiliza.
const caras={};let piezas={};
for(const v in PIEL){P=PIEL[v];cab=horneaCabeza(false);hoc=horneaCabeza(true);orj=horneaOreja();piezas[v]={P,cab,hoc,orj};caras[v]=cara(v,264,224,3.5)}
function cara(v,w,h,k,cu='',so='nada',ga='nada',oj='auto',e=document.createElement('canvas')){({P,cab,hoc,orj}=piezas[v]);e.width=w;e.height=h;const c=e.getContext('2d');c.translate(w/2,h*(so!='nada'?.62:cu?.57:.55));c.scale(k,k);
 cuello=cu;sombrero=so;gafas=ga;iris=oj;sacude=0;if(cuello)alCuello(c,0);for(const s of[-1,1]){c.save();c.translate(s*14.5,-13);c.scale(s,1);c.rotate(.2);c.drawImage(orj,-15,-29,30,40);c.restore()}
 c.drawImage(cab,-50,-40,100,80);c.drawImage(hoc,-50,-40,100,80);for(const s of[-1,1])ojo(c,s*9.6,.12,0,0,0);if(cuello=='pajarita')pajarita(c,0);ponGafas(c,0);ponSombrero(c,0);return e}
const mini=c=>{const e=document.createElement('canvas');e.width=81;e.height=69;e.getContext('2d').drawImage(caras[c]||caras.naranja,0,0,81,69);return e};

function hazte(tipo,o={},...hijos){const e=document.createElement(tipo);for(const k in o)k in e?e[k]=o[k]:e.setAttribute(k,o[k]);e.append(...hijos);return e}
function opciones(caja,nombre,filas,alElegir,dibuja){$(caja).replaceChildren(...filas.map(([v,t])=>{const i=hazte('input',{type:'radio',name:nombre,value:v,onchange:()=>alElegir(v)}),l=hazte('label',{},i);
  if(dibuja){l.append(caras[v]);l.title=t;i.setAttribute('aria-label',t)}else l.append(t);return l}))}
function boton(hijos,fn,o={}){const b=document.createElement('button');b.append(...hijos);b.onclick=fn;for(const k in o)b.setAttribute(k,o[k]);return b}

const barra=(q,t)=>hazte('span',{className:'barra',role:'meter','aria-label':t,'aria-valuemin':0,'aria-valuemax':100,'aria-valuenow':q},hazte('i',{style:`width:${q}%`}));

// Dibujos de los logros, en el mismo orden que LOGROS (vida.js)
const DIB={comilon:'<path d="M3 12h18l-2.5 7h-13z"/><path d="M8 8.500c0-2 2-2 2-4M14 8.500c0-2 2-2 2-4"/>',goleador:'<circle cx="12" cy="12" r="8.5"/><path d="M5 7.500c5 0 10 4 11.5 11.500M9 4c5 1.5 9.5 6 11 11"/>',cazador:'<circle cx="12" cy="12" r="2.5"/><path d="M12 3v3.500M12 17.500V21M3 12h3.500M17.5 12H21"/>',
 mimado:'<path d="M12 20C-2 11 5 1 12 7c7-6 14 4 0 13z"/>',cactus:'<path d="M12 17V4M12 13c-5 0-5-2-5-5M12 11c5 0 5-2 5-4M8 17h8l-1 4H9z"/>',cajas:'<path d="M4 9h16v11H4zM4 9L2 5.500M20 9l2-3.500M10 9v4h4V9"/>',alturas:'<path d="M3 19L10 6l4 7 2-3 5 9z"/>',siestas:'<path d="M19.5 14.500A8 8 0 0 1 9.5 4.500a8 8 0 1 0 10 10z"/>',
 mariposas:'<path d="M12 8v9"/><path d="M12 12C9 5 3 5 4 10c.5 3 4 3 8 2zM12 12c3-7 9-7 8-2-.5 3-4 3-8 2z"/><path d="M12 13c-4 0-6 2-5 5 1.5 2 4 0 5-3 1 3 3.5 5 5 3 1-3-1-5-5-5z"/>',artista:'<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.200L12 17l-5.6 3 1.2-6.200L3 9.500l6.3-.8z"/>',concentrado:'<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M10 2.500h4"/>',fiel:'<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/>'};
const dib=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${DIB[n]}</svg>`;

let idiomaAhora='',vistaAntes='',vidaAntes='',V=leeVida('');
function ponIdioma(s){r=ROT[s.idioma]||ROT.en;idioma=idiomaAhora=s.idioma;document.documentElement.lang=s.idioma;
 for(const e of $$('[data-t]'))e.textContent=r[e.dataset.t];
 elN.setAttribute('aria-label',r.nombre);$('#avisoTexto').placeholder=r.avisoTexto;for(const[q,t]of[['#avisoTexto','avisos'],['#avisoCuando','avisoCuando'],['#avisoHora','avisoHora'],['#focoBarra','foco']])$(q).setAttribute('aria-label',r[t]);
 opciones('#pelos','color',Object.keys(PIEL).map((v,i)=>[v,r.colores[i]]),v=>ajusta('color',v),true);
 opciones('#cuello','cuello',['nada','collar','pajarita','bufanda'].map((v,i)=>[v,r.cuellos[i]]),v=>ajusta('cuello',v));
 opciones('#talla','talla',[.6,.85,1.25].map((v,i)=>[v,r.tallas[i]]),v=>ajusta('talla',v));
 opciones('#descanso','descanso',[0,25,45,60].map(v=>[v,v?r.horas(v):r.nunca]),v=>ajusta('descanso',v));
 opciones('#agua','agua',[0,60,90,120].map(v=>[v,v?r.horas(v):r.nunca]),v=>ajustaMas('agua',v));
 opciones('#sombrero','sombrero',SOMBREROS.map((v,i)=>[v,r.sombreros[i]]),v=>ajustaMas('sombrero',v));
 opciones('#gafas','gafas',GAFAS.map((v,i)=>[v,r.gafasN[i]]),v=>ajustaMas('gafas',v));
 opciones('#ojos','ojos',Object.entries(r.ojosN),v=>ajustaMas('ojos',v));
 opciones('#caracter','caracter',Object.entries(r.caracteres).map(([v,[t]])=>[v,t]),v=>ajustaMas('caracter',v));
 $('#avisoCuando').replaceChildren(...[[10,r.en(10)],[30,r.en(30)],[60,r.en(60)],[120,r.en(120)],['hora',r.aLas],['diario',r.cadaDia]].map(([value,textContent])=>hazte('option',{value,textContent})));$('#avisoCuando').onchange();
 vistaAntes=vidaAntes=''}

// La app manda todos los ajustes cada vez. Solo se rehace la parte que ha cambiado.
window.estado=s=>{S=s;if(!s.dos)cualG=0;if(idiomaAhora!=s.idioma)ponIdioma(s);
 const{vida:_,carino:_2,...resto2}=s,vista=JSON.stringify(resto2)+cualG;if(vista!=vistaAntes){vistaAntes=vista;pintaAjustes(s)}
 const vi=[s.vida,s.carino,cualG].join();if(vi!=vidaAntes){vidaAntes=vi;V=leeVida(s.vida);pintaVida(s)}};
function pintaAjustes(s){const v=n=>s[clave2(n)],m=leeMas(s.mas),col=PIEL[v('color')]?v('color'):'naranja',som=m.sombrero[cualG]??(s[cualG?'gorro2':'gorro']?'navidad':'nada');
 const pon2={color:col,talla:v('talla'),descanso:v('descanso')||0,cuello:v('cuello')||'nada',agua:m.agua,sombrero:som,gafas:m.gafas[cualG],ojos:m.ojos[cualG],caracter:m.caracter[cualG]};
 for(const n in pon2)for(const i of $$(`input[name=${n}]`))i.checked=i.value==String(pon2[n]);
 for(const i of $$('[data-ajuste]'))i.checked=!!v(i.dataset.ajuste);for(const i of $$('[data-mas]'))i.checked=!!m[i.dataset.mas];
 $('#caracter_').textContent=r.caracteres[pon2.caracter]?.[1]||'';$('#volumen').value=fuerza=m.volumen;
 $('#filaInicio').hidden=s.inicio==null;$('#oculta').textContent=s.oculto?r.muestra:r.oculta;if(document.activeElement!=elN)elN.value=v('nombre')||'';
 cara(col,368,336,som=='nada'?4.6:4.1,pon2.cuello=='nada'?'':pon2.cuello,som,pon2.gafas,pon2.ojos,$('#retrato'));
 const quita=r.quitaGato+' '+s.nombre2;
 $('#gatos').replaceChildren(...(s.dos?[0,1].map(i=>boton([mini(s[i?'color2':'color']),s[i?'nombre2':'nombre']||''],()=>{elN.blur();cualG=i;estado(S)},{'aria-pressed':cualG==i})).concat(cualG?[boton(['×'],()=>{cualG=0;ajusta('dos',false)},{'aria-label':quita,title:quita})]:[]):[boton(['+ '+r.otroGato],()=>{cualG=1;ajusta('dos',true)})]))}

function pintaVida(s){const nv=[8,25,50,80].filter(n=>(s.carino||0)>=n).length;
 $('#corazones').innerHTML=[0,1,2,3,4].map(i=>`<svg viewBox="0 0 20 18" class="${i<=nv?'si':''}"><path d="M10 17C-4 8 3-2 10 4c7-6 14 4 0 13z"/></svg>`).join('');$('#corazones').setAttribute('aria-label',r.carino+' '+(nv+1)+'/5');$('#nivel').textContent=r.niveles[nv];
 $('#necesidades').replaceChildren(...['comida','sueno','juego'].map(k=>{const q=Math.round(V.g[cualG][k]);return hazte('div',{className:q<25?'poco':''},hazte('dt',{textContent:r.necesidades[k]}),hazte('dd',{},barra(q,r.necesidades[k])))}));
 $('#trucos').replaceChildren(...['choca','vuelta','salto','panza'].map(n=>{const q=Math.floor(V.trucos[n]||0);return boton([r.truco[n],hazte('span',{className:'puntos','aria-hidden':'true'},...[1,2,3,4,5].map(i=>hazte('i',{className:i<=q?'si':''})))],()=>manda({truco:n}),{'aria-label':r.sabe(r.truco[n],q)})}));
 const datos={...V.cuenta,mimos:Math.round((V.cuenta.mimos||0)/60)};
 $('#datos').replaceChildren(...Object.entries(r.datos).map(([k,t])=>hazte('div',{},hazte('dt',{textContent:t}),hazte('dd',{textContent:(datos[k]||0).toLocaleString(S.idioma)}))));
 $('#logrosTitulo').textContent=r.logros(Object.keys(V.logros).length,LOGROS.length);
 $('#logros').replaceChildren(...LOGROS.map(([id,q,meta])=>{const[t,d]=vt().logros[id],si=!!V.logros[id],u=q=='mimos'?60:1,n=Math.floor(Math.min(meta,V.cuenta[q]||0)/u),e=hazte('li',{className:si?'si':''});e.innerHTML=dib(id);e.append(hazte('span',{},hazte('b',{textContent:t}),hazte('small',{textContent:`${d}: ${si?meta/u:n}/${meta/u}`})));return e}));
 pintaAvisos();pintaFoco()}

// --- concentración: la cuenta atrás la lleva la propia ventana ---
let focoVisto=null;
function pintaFoco(){const f=V.foco&&V.foco.fin>Date.now()?V.foco:null,clave=f?f.fin+r.parar:r.parar;
 if(focoVisto!==clave){focoVisto=clave;$('#focoBotones').replaceChildren(...(f?[boton([r.parar],()=>manda({foco:0}),{class:'boton'})]:[15,25,45,60].map(n=>boton([n+' min'],()=>manda({foco:n}),{class:'boton'}))))}
 const q=f?Math.ceil((f.fin-Date.now())/1e3):0;$('#focoBarra').hidden=!f;
 if(f)$('#focoBarra').value=1-q/(f.min*60);$('#focoTexto').textContent=f?`${r.focoSi} ${Math.floor(q/60)}:${String(q%60).padStart(2,'0')}`:r.foco0}
setInterval(()=>{if(V.foco||$('#focoBarra').hidden==false)pintaFoco()},1000);

// --- recordatorios ---
const horaDe=d=>new Date(d).toLocaleTimeString(S.idioma,{hour:'numeric',minute:'2-digit'});
function pintaAvisos(){$('#avisos').replaceChildren(...(V.avisos.length?V.avisos.map(a=>{const hoy=new Date().toDateString()==new Date(a.cuando).toDateString()||a.cuando<Date.now();
  return hazte('li',{},hazte('span',{},hazte('b',{textContent:a.texto}),hazte('small',{textContent:(a.diario?r.cadaDia2:hoy?r.hoy:r.manana)+' '+horaDe(a.cuando)})),boton(['×'],()=>manda({quitaAviso:a.id}),{'aria-label':r.quitar+': '+a.texto,title:r.quitar}))}):[hazte('li',{className:'nada',textContent:r.sinAvisos})]));
 const lleno=V.avisos.length>=20;$('#nuevoAviso button').disabled=lleno;$('#nuevoAviso button').title=lleno?r.lleno:''}
$('#avisoCuando').onchange=()=>{const v=$('#avisoCuando').value,h=$('#avisoHora');h.hidden=v!='hora'&&v!='diario';h.required=!h.hidden;if(!h.hidden&&!h.value)h.value='09:00'};
$('#nuevoAviso').onsubmit=e=>{e.preventDefault();const texto=$('#avisoTexto').value.trim(),v=$('#avisoCuando').value;if(!texto){$('#avisoTexto').value='';$('#avisoTexto').focus();return}
 let cuando=Date.now()+v*6e4;if(!(v>0)){const[h,m]=$('#avisoHora').value.split(':'),d=new Date();d.setHours(+h,+m,0,0);if(d<=new Date())d.setDate(d.getDate()+1);cuando=+d}
 manda({aviso:{texto,cuando,diario:v=='diario'}});$('#avisoTexto').value=''};

for(const i of $$('[data-ajuste]'))i.onchange=()=>ajusta(i.dataset.ajuste,i.checked);
for(const i of $$('[data-mas]'))i.onchange=()=>ajustaMas(i.dataset.mas,i.checked);
for(const b of $$('[data-accion]'))b.onclick=()=>envia({accion:b.dataset.accion});
for(const b of $$('[data-juguete]'))b.onclick=()=>manda({juguete:b.dataset.juguete});
// Para escuchar los sonidos no hace falta tenerlos activados.
for(const b of $$('[data-son]'))b.onclick=()=>{sonidoOn=true;if(b.dataset.son=='ronr'){const fin2=performance.now()+2200,v=setInterval(()=>{ronronea(performance.now()<fin2);if(performance.now()>fin2)clearInterval(v)},80)}else suena(b.dataset.son)};
$('#volumen').onchange=e=>{fuerza=+e.target.value;ajustaMas('volumen',fuerza);sonidoOn=true;suena('prrp')};
elN.onchange=()=>{const n=elN.value.trim();if(n)ajusta('nombre',n);else elN.value=S[clave2('nombre')]||''};
elN.onkeydown=e=>{if(e.key=='Enter')elN.blur()};
envia({accion:'listo'});
