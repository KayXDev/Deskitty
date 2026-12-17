// Ventana de Deskitty. Habla con la app con mensajes {accion} o {ajuste,valor}; la app responde con estado({...}).
const ROT={es:{ven:'Ven aquí',comer:'Comida',pelota:'Pelota',laser:'Láser',rascar:'Arañar',dormir:'Dormir',caja:'Caja',esconder:'Esconder',cuello:'Accesorios',gorro:'Gorro',sonido:'Sonidos',otroGato:'Otro gato',quitaGato:'Quitar a',carino:'Cariño',cuellos:['Nada','Collar','Lazo','Bufanda'],niveles:['Acabáis de conoceros','Le caes bien','Sois amigos','Te quiere mucho','Inseparables'],pelo:'Pelo',talla:'Tamaño',descanso:'Recordarme descansar',ventanas:'Subir a las ventanas',planta:'Mostrar el cactus',ahorro:'Ahorro de energía',inicio:'Abrir al encender el ordenador',limpiar:'Borrar arañazos',cerrar:'Cerrar Deskitty',nombre:'Nombre del gato',colores:['Naranja','Gris','Negro','Blanco','Siamés','Tricolor','Atigrado'],tallas:['Pequeño','Mediano','Grande'],nunca:'Nunca'},
 en:{ven:'Come here',comer:'Feed',pelota:'Ball',laser:'Laser',rascar:'Scratch',dormir:'Sleep',caja:'Box',esconder:'Hide',cuello:'Accessories',gorro:'Hat',sonido:'Sounds',otroGato:'Another cat',quitaGato:'Remove',carino:'Affection',cuellos:['None','Collar','Bow tie','Scarf'],niveles:['You just met','Likes you','Good friends','Loves you','Best friends forever'],pelo:'Coat',talla:'Size',descanso:'Remind me to take a break',ventanas:'Climb on windows',planta:'Show the cactus',ahorro:'Energy saver',inicio:'Open when the computer starts',limpiar:'Clear scratches',cerrar:'Quit Deskitty',nombre:"Cat's name",colores:['Orange','Grey','Black','White','Siamese','Calico','Tabby'],tallas:['Small','Medium','Large'],nunca:'Never'}};
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],elN=$('#nombre');
function envia(m){const s=JSON.stringify(m);if(window.webkit?.messageHandlers?.deskitty)webkit.messageHandlers.deskitty.postMessage(s);else if(window.chrome?.webview)chrome.webview.postMessage(s);else window.enviado?.(m)}
// Los ajustes propios de cada gato llevan un 2 detrás cuando son del segundo.
const PROPIOS={color:1,nombre:1,cuello:1,gorro:1};let cualG=0,S={};
const clave2=a=>a+(PROPIOS[a]&&cualG?'2':'');
const ajusta=(ajuste,valor)=>{S[clave2(ajuste)]=valor;envia({ajuste:clave2(ajuste),valor});estado(S)};

function opciones(caja,nombre,filas,alPintar){caja.replaceChildren(...filas.map(([v,t])=>{const l=document.createElement('label'),i=document.createElement('input');i.type='radio';i.name=nombre;i.value=v;
  i.onchange=()=>ajusta(nombre,typeof v=='number'?v:i.value);l.append(i);if(alPintar)alPintar(l,v,t);else l.append(t);return l}))}
// Las muestras de pelo son cabezas de verdad, dibujadas con cada color.
const caras={};
function cara(v){P=PIEL[v];texturas();const e=document.createElement('canvas');e.width=264;e.height=224;const c=e.getContext('2d');c.translate(132,124);c.scale(3.5,3.5);
 for(const s of[-1,1]){c.save();c.translate(s*14.5,-13);c.scale(s,1);c.rotate(.2);c.drawImage(orj,-15,-29,30,40);c.restore()}
 c.drawImage(cab,-50,-40,100,80);c.drawImage(hoc,-50,-40,100,80);for(const s of[-1,1])ojo(c,s*9.6,.12,0,0,0);return e}
for(const v in PIEL)caras[v]=cara(v);
let colorAhora='';
function pinta2(v){if(v==colorAhora)return;colorAhora=v;document.documentElement.dataset.color=v;P=PIEL[v];texturas()}

let idiomaAhora='';
window.estado=s=>{const r=ROT[s.idioma]||ROT.en;
 if(idiomaAhora!=s.idioma){idiomaAhora=s.idioma;document.documentElement.lang=s.idioma;for(const e of $$('[data-t]'))e.textContent=r[e.dataset.t];elN.setAttribute('aria-label',r.nombre);
  opciones($('#pelos'),'color',Object.keys(PIEL).map((v,i)=>[v,r.colores[i]]),(l,v,t)=>{l.append(caras[v]);l.title=t;l.firstChild.setAttribute('aria-label',t)});
  opciones($('#cuello'),'cuello',['nada','collar','pajarita','bufanda'].map((v,i)=>[v,r.cuellos[i]]));
  opciones($('#talla'),'talla',[.6,.85,1.25].map((v,i)=>[v,r.tallas[i]]));
  opciones($('#descanso'),'descanso',[0,25,45,60].map(v=>[v,v?v+' min':r.nunca]))}
 S=s;if(!s.dos)cualG=0;const v=n=>s[clave2(n)];
 pinta2(PIEL[v('color')]?v('color'):'naranja');cuello=v('cuello')=='nada'?'':v('cuello')||'';gorro=!!v('gorro');
 for(const n of['color','talla','descanso','cuello'])for(const i of $$(`input[name=${n}]`))i.checked=i.value==String(v(n)||(n=='cuello'?'nada':0));
 for(const i of $$('[data-ajuste]'))i.checked=!!v(i.dataset.ajuste);
 $('#filaInicio').hidden=s.inicio==null;
 if(document.activeElement!=elN)elN.value=v('nombre')||'';
 const nv=[8,25,50,80].filter(n=>(s.carino||0)>=n).length;$('#corazones').innerHTML=[0,1,2,3,4].map(i=>`<svg viewBox="0 0 20 18" class="${i<=nv?'si':''}"><path d="M10 17C-4 8 3-2 10 4c7-6 14 4 0 13z"/></svg>`).join('');$('#corazones').setAttribute('aria-label',r.carino+' '+(nv+1)+'/5');$('#nivel').textContent=r.niveles[nv];
 // selector de gato, arriba a la derecha
 const mini=c=>{const e=document.createElement('canvas');e.width=78;e.height=66;e.getContext('2d').drawImage(caras[c]||caras.naranja,0,0,78,66);return e},bot=(hijos,fn,o={})=>{const b=document.createElement('button');b.append(...hijos);b.onclick=fn;for(const k in o)b.setAttribute(k,o[k]);return b};
 $('#gatos').replaceChildren(...(s.dos?[0,1].map(i=>bot([mini(s[i?'color2':'color']),s[i?'nombre2':'nombre']||''],()=>{elN.blur();cualG=i;estado(S)},{'aria-pressed':cualG==i})).concat(cualG?[bot(['×'],()=>{cualG=0;ajusta('dos',false)},{'aria-label':r.quitaGato+' '+s.nombre2,title:r.quitaGato+' '+s.nombre2})]:[]):[bot(['+ '+r.otroGato],()=>{cualG=1;ajusta('dos',true)})]))};
for(const i of $$('[data-ajuste]'))i.onchange=()=>ajusta(i.dataset.ajuste,i.checked);
elN.onchange=()=>{const n=elN.value.trim();if(n)ajusta('nombre',n);else envia({accion:'listo'})};
elN.onkeydown=e=>{if(e.key=='Enter')elN.blur()};

// --- el gato de la ventana: sentado en el borde, reacciona a lo que pulses ---
const GESTO={comer:['lava',3],pelota:['zarpa',.42],laser:['acecha',2],rascar:['estira',1.7],dormir:['duerme',5],ven:['mimos',1.5],caja:['bosteza',1.8],esconder:['acecha',1.6]};
for(const b of $$('[data-accion]'))b.onclick=()=>{const a=b.dataset.accion;envia({accion:a});if(GESTO[a]){pon(...GESTO[a]);sacV=3}};
cv.onclick=()=>{pon('mimos',2.2);for(let i=0;i<3;i++)part.push({k:'c',x:az(-14,26),y:az(-112,-96),l:1.7,m:1.7,g:az(-.3,.3)})};
K=.95;dir=-1;ang=Math.PI;x=0;y=0;pon('sentado',1e9);
addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();M.x=e.clientX-r.left-r.width/2;M.y=r.bottom-PIE*K-e.clientY});
const nadaSuena=()=>{};var suena=nadaSuena,ronronea=nadaSuena;
let antes2=performance.now();
function vive(){const a=performance.now(),dt=Math.min(.1,(a-antes2)/1000);antes2=a;
 if(!document.hidden){t+=dt;tc+=dt;par-=dt;if(par<-.16)par=az(2,5.5);ore=Math.max(0,ore-dt);if(Math.random()<dt*.25)ore=.35;sacV+=(-sacude*120-sacV*7)*dt;sacude+=sacV*dt;
  if(t>fin)pon('sentado',1e9);part=part.filter(p=>(p.l-=dt)>0);for(const p of part)p.y-=20*dt;pinta(dt)}
 const quieto=est=='sentado'&&!resto&&!part.length&&Math.abs(sacV)<.1;setTimeout(()=>requestAnimationFrame(vive),document.hidden?500:quieto?40:8)}
vive();envia({accion:'listo'});
