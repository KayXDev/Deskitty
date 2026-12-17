// Ventana de ajustes. Habla con la app con mensajes {accion} o {ajuste,valor}; la app responde con estado({...}).
const ROT={es:{gatos:'Mis gatos',jugar:'Jugar',escritorio:'Escritorio',sonidos:'Sonidos',descansos:'Descansos',general:'General',
  pelo:'Pelo',cuello:'Accesorios',gorro:'Gorro',talla:'Tamaño',nombre:'Nombre del gato',otroGato:'Otro gato',quitaGato:'Quitar a',carino:'Cariño',
  ven:'Ven aquí',comer:'Comida',pelota:'Pelota',laser:'Láser',caja:'Caja',rascar:'Arañar',esconder:'Esconder',dormir:'Dormir',jugar_:'Cada rato de juego y cada caricia suben su cariño.',
  ventanas:'Subir a las ventanas',ventanas_:'También las araña y se esconde detrás',planta:'Mostrar el cactus',planta_:'Hasta que lo tire',limpiar:'Borrar arañazos',
  sonido:'Sonidos',sonido_:'Ronroneos, maullidos y arañazos',escuchar:'Escuchar',maullido:'Maullido',ronroneo:'Ronroneo',saludo:'Saludo',
  descansos_:'Cuando lleves un rato en el ordenador, tu gato se estira y te recuerda que hagas lo mismo.',descanso:'Avisarme cada',nunca:'Nunca',
  inicio:'Abrir al encender el ordenador',inicio_:'Tu gato estará ahí al empezar',ahorro:'Ahorro de energía',ahorro_:'Se mueve a menos imágenes por segundo',cerrar:'Cerrar Deskitty',
  colores:['Naranja','Gris','Negro','Blanco','Siamés','Tricolor','Atigrado'],tallas:['Pequeño','Mediano','Grande'],cuellos:['Nada','Collar','Lazo','Bufanda'],niveles:['Acabáis de conoceros','Le caes bien','Sois amigos','Te quiere mucho','Inseparables']},
 en:{gatos:'My cats',jugar:'Play',escritorio:'Desktop',sonidos:'Sounds',descansos:'Breaks',general:'General',
  pelo:'Coat',cuello:'Accessories',gorro:'Hat',talla:'Size',nombre:"Cat's name",otroGato:'Another cat',quitaGato:'Remove',carino:'Affection',
  ven:'Come here',comer:'Feed',pelota:'Ball',laser:'Laser',caja:'Box',rascar:'Scratch',esconder:'Hide',dormir:'Sleep',jugar_:'Playing and petting make your cat grow fonder of you.',
  ventanas:'Climb on windows',ventanas_:'Scratches them and hides behind them, too',planta:'Show the cactus',planta_:'Until it gets knocked over',limpiar:'Clear scratches',
  sonido:'Sounds',sonido_:'Purrs, meows and scratches',escuchar:'Listen',maullido:'Meow',ronroneo:'Purr',saludo:'Greeting',
  descansos_:'After a while at the computer, your cat stretches and reminds you to do the same.',descanso:'Remind me every',nunca:'Never',
  inicio:'Open when the computer starts',inicio_:'Your cat will be there from the start',ahorro:'Energy saver',ahorro_:'Moves at fewer frames per second',cerrar:'Quit Deskitty',
  colores:['Orange','Grey','Black','White','Siamese','Calico','Tabby'],tallas:['Small','Medium','Large'],cuellos:['None','Collar','Bow tie','Scarf'],niveles:['You just met','Likes you','Good friends','Loves you','Best friends forever']}};
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],elN=$('#nombre');
function envia(m){const s=JSON.stringify(m);if(window.webkit?.messageHandlers?.deskitty)webkit.messageHandlers.deskitty.postMessage(s);else if(window.chrome?.webview)chrome.webview.postMessage(s);else window.enviado?.(m)}
// Los ajustes propios de cada gato llevan un 2 detrás cuando son del segundo.
const PROPIOS={color:1,nombre:1,cuello:1,gorro:1};let cualG=0,S={};
const clave2=a=>a+(PROPIOS[a]&&cualG?'2':'');
const ajusta=(ajuste,valor)=>{S[clave2(ajuste)]=valor;envia({ajuste:clave2(ajuste),valor});estado(S)};

function ve(a){for(const b of $$('[data-ver]')){const si=b.dataset.ver==a;si?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');$('#'+b.dataset.ver+'_').hidden=!si}$('main').scrollTop=0}
for(const b of $$('[data-ver]'))b.onclick=()=>ve(b.dataset.ver);ve('gatos');

// Las caras son las de verdad: cada pelaje se dibuja una vez y se reutiliza.
const caras={};let piezas={};
for(const v in PIEL){P=PIEL[v];cab=horneaCabeza(false);hoc=horneaCabeza(true);orj=horneaOreja();piezas[v]={P,cab,hoc,orj};caras[v]=cara(v,264,224,3.5)}
function cara(v,w,h,k,cu='',go=false,e=document.createElement('canvas')){({P,cab,hoc,orj}=piezas[v]);e.width=w;e.height=h;const c=e.getContext('2d');c.translate(w/2,h*(cu||go?.57:.55));c.scale(k,k);
 cuello=cu;gorro=go;sacude=0;if(cuello)alCuello(c,0);for(const s of[-1,1]){c.save();c.translate(s*14.5,-13);c.scale(s,1);c.rotate(.2);c.drawImage(orj,-15,-29,30,40);c.restore()}
 c.drawImage(cab,-50,-40,100,80);c.drawImage(hoc,-50,-40,100,80);for(const s of[-1,1])ojo(c,s*9.6,.12,0,0,0);if(cuello=='pajarita')pajarita(c,0);if(gorro)gorroNavidad(c,0);return e}
const mini=c=>{const e=document.createElement('canvas');e.width=81;e.height=69;e.getContext('2d').drawImage(caras[c]||caras.naranja,0,0,81,69);return e};

function opciones(caja,nombre,filas,dibuja){caja.replaceChildren(...filas.map(([v,t])=>{const l=document.createElement('label'),i=document.createElement('input');i.type='radio';i.name=nombre;i.value=v;
  i.onchange=()=>ajusta(nombre,typeof v=='number'?v:i.value);l.append(i);if(dibuja){l.append(caras[v]);l.title=t;i.setAttribute('aria-label',t)}else l.append(t);return l}))}
function boton(hijos,fn,o={}){const b=document.createElement('button');b.append(...hijos);b.onclick=fn;for(const k in o)b.setAttribute(k,o[k]);return b}

let idiomaAhora='';
window.estado=s=>{const r=ROT[s.idioma]||ROT.en;
 if(idiomaAhora!=s.idioma){idiomaAhora=s.idioma;document.documentElement.lang=s.idioma;for(const e of $$('[data-t]'))e.textContent=r[e.dataset.t];elN.setAttribute('aria-label',r.nombre);
  opciones($('#pelos'),'color',Object.keys(PIEL).map((v,i)=>[v,r.colores[i]]),true);
  opciones($('#cuello'),'cuello',['nada','collar','pajarita','bufanda'].map((v,i)=>[v,r.cuellos[i]]));
  opciones($('#talla'),'talla',[.6,.85,1.25].map((v,i)=>[v,r.tallas[i]]));
  opciones($('#descanso'),'descanso',[0,25,45,60].map(v=>[v,v?v+' min':r.nunca]))}
 S=s;if(!s.dos)cualG=0;const v=n=>s[clave2(n)],col=PIEL[v('color')]?v('color'):'naranja';
 for(const n of['color','talla','descanso','cuello'])for(const i of $$(`input[name=${n}]`))i.checked=i.value==String(v(n)||(n=='cuello'?'nada':0));
 for(const i of $$('[data-ajuste]'))i.checked=!!v(i.dataset.ajuste);
 $('#filaInicio').hidden=s.inicio==null;if(document.activeElement!=elN)elN.value=v('nombre')||'';
 cara(col,368,336,4.6,v('cuello')=='nada'?'':v('cuello')||'',!!v('gorro'),$('#retrato'));
 const nv=[8,25,50,80].filter(n=>(s.carino||0)>=n).length;$('#corazones').innerHTML=[0,1,2,3,4].map(i=>`<svg viewBox="0 0 20 18" class="${i<=nv?'si':''}"><path d="M10 17C-4 8 3-2 10 4c7-6 14 4 0 13z"/></svg>`).join('');$('#corazones').setAttribute('aria-label',r.carino+' '+(nv+1)+'/5');$('#nivel').textContent=r.niveles[nv];
 const quita=r.quitaGato+' '+s.nombre2;
 $('#gatos').replaceChildren(...(s.dos?[0,1].map(i=>boton([mini(s[i?'color2':'color']),s[i?'nombre2':'nombre']||''],()=>{elN.blur();cualG=i;estado(S)},{'aria-pressed':cualG==i})).concat(cualG?[boton(['×'],()=>{cualG=0;ajusta('dos',false)},{'aria-label':quita,title:quita})]:[]):[boton(['+ '+r.otroGato],()=>{cualG=1;ajusta('dos',true)})]))};
for(const i of $$('[data-ajuste]'))i.onchange=()=>ajusta(i.dataset.ajuste,i.checked);
for(const b of $$('[data-accion]'))b.onclick=()=>envia({accion:b.dataset.accion});
// Para escuchar los sonidos no hace falta tenerlos activados.
for(const b of $$('[data-son]'))b.onclick=()=>{sonidoOn=true;if(b.dataset.son=='ronr'){const fin2=performance.now()+2200,v=setInterval(()=>{ronronea(performance.now()<fin2);if(performance.now()>fin2)clearInterval(v)},80)}else suena(b.dataset.son)};
elN.onchange=()=>{const n=elN.value.trim();if(n)ajusta('nombre',n);else estado(S)};
elN.onkeydown=e=>{if(e.key=='Enter')elN.blur()};
envia({accion:'listo'});
