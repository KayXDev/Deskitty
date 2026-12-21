// Simula horas de vida del gato sin pantalla. Uso: node --test tests/*.test.js
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),path=require('path');
function gato(){
 const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:k=='createImageData'||k=='getImageData'?()=>({data:[0,0,0,255]}):()=>({addColorStop(){}}),set:(o,k,v)=>(o[k]=v,true)});
 const el=()=>({style:{},offsetWidth:80,remove(){},appendChild(){},removeAttribute(){},after(){},cloneNode:()=>el(),width:0,height:0,getContext:()=>ctx});
 const g={document:{getElementById:el,createElement:el},innerWidth:1200,innerHeight:800,location:{hash:'#manual'},performance:{now:()=>0},requestAnimationFrame(){},setTimeout(){},console,Math,isFinite};
 g.window=g;vm.createContext(g);
 for(const f of['pelaje','posturas','sonido','cerebro','dibujo','principal'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../web',f+'.js'),'utf8'),g);
 const r=c=>vm.runInContext(c,g);r('var hasta=(e,s)=>{for(let i=0;i<s*60;i++){avanza(1/60);if(est==e)return true}return false};var corre_=(s,f)=>{for(let i=0;i<s*60;i++){if(f)f(i);avanza(1/60)}}');return r}
test('vive una hora sin salirse ni romperse',()=>{const r=gato();
 const o=JSON.parse(r(`ventanas([[1,200,420,600,300],[2,100,600,500,300]]);raton(600,9000,false);var v={},mal=0,alto_=0;
  for(let i=0;i<60*3600;i++){if(i%600==0)raton(600+i%7,9000,false);avanza(1/60);v[est]=(v[est]||0)+1;if(!isFinite(x+y)||x<0||x>1200||y<0||y>800)mal++;if(enc)alto_++;if(i%500==0)pinta(1/60)}JSON.stringify({v,mal,alto_})`));
 console.log(o.v);assert.equal(o.mal,0);assert.ok(o.alto_>0,'sube a ventanas');for(const e of['anda','sentado','duerme','estira','salta','lava'])assert.ok(o.v[e],'hace '+e)});
test('come',()=>{const r=gato();r('comer();var vio=false;corre_(14,()=>{vio=vio||est=="come"})');assert.ok(r('vio&&!com'))});
test('juega con la pelota',()=>{const r=gato();r('raton(0,9000,false);pelota();var g=0;corre_(40,()=>{if(est=="zarpa"&&golpe)g++})');assert.ok(r('g>0'))});
test('persigue el láser y se apaga',()=>{const r=gato();r('punteroLaser();raton(1000,300,false);var v=false;corre_(30,()=>{v=v||est=="zarpa"})');assert.ok(r('v&&laser<=0'))});
test('se deja coger y cae sobre una ventana',()=>{const r=gato();
 r('ventanas([[5,300,300,600,250]]);pon("sentado",99);raton(x,40,false)');assert.ok(r('raton(x,40,true)>=10000'));
 r('avanza(1/60);corre_(1,()=>raton(600,600,true));raton(600,600,false);corre_(.8)');assert.equal(r('y'),300);assert.equal(r('enc.id'),5);
 r('pon("sentado",99);ventanas([[5,340,320,600,250]])');assert.equal(r('y'),320,'sigue a la ventana');
 r('ventanas([]);corre_(2)');assert.equal(r('y'),0,'cae si la ventana se cierra')});
test('no roba clics lejos del gato',()=>{const r=gato();r('pon("sentado",99)');assert.ok(r('raton(x+400,300,false)<10000'));r('raton(x+400,300,true);avanza(1/60)');assert.ok(r('raton(x,40,true)<10000'))});
test('gasta menos al descansar',()=>{const r=gato();r('resto=null;est="duerme"');assert.equal(r('ritmo()'),15);r('quietoRaton=9');assert.equal(r('ritmo()'),10);r('est="corre"');assert.equal(r('ritmo()'),60);r('ahorro(true)');assert.equal(r('ritmo()'),30)});
test('araña una ventana, para si se mueve y los arañazos se acumulan',()=>{const r=gato();
 r('ventanas([[7,500,400,500,380]]);rascar();hasta("rasca",25)');assert.equal(r('est'),'rasca');assert.equal(r('ras.id'),7);
 r('for(let i=0;i<120;i++)cuadro(1/60)');const n=r('paredesM[0].n');assert.ok(n>=8,'surcos '+n);
 r('ventanas([[7,560,400,500,380]])');assert.equal(r('est'),'sentado');assert.equal(r('paredesM.length'),1,'siguen ahí');
 r('limpiar()');assert.equal(r('paredesM.length'),0)});
test('gira con el cuerpo y acaba mirando al otro lado',()=>{const r=gato();r('x=600;ir("anda",200);var medio=false;for(let i=0;i<120;i++){cuadro(1/60);if(ang>1.2&&ang<1.9)medio=true}');assert.ok(r('medio'));assert.equal(r('ang'),Math.PI);assert.ok(r('x<600'))});
test('sin ventanas araña el borde de la pantalla',()=>{const r=gato();r('rascar();var v=false;corre_(30,()=>{v=v||est=="rasca"})');assert.ok(r('v'))});
test('tira la planta y vuelve a su sitio',()=>{const r=gato();
 r('ventanas([[7,300,300,600,280]]);enc=plats[0];x=600;y=300;irAPlanta();var c=false;corre_(14,()=>{c=c||!pla.q})');assert.ok(r('c'));
 r('corre_(14)');assert.ok(r('pla.id==7||!pla.q'));r('planta(false)');assert.equal(r('pla'),null)});
test('dos gatos viven juntos sin mezclarse',()=>{const r=gato();
 r('configura({color:"naranja",nombre:"A",dos:true,color2:"siames",nombre2:"B",gorro2:true,talla:.85,ventanas:true,planta:true,descanso:0,idioma:"es"})');assert.equal(r('gatos.length'),2);
 const o=JSON.parse(r(`raton(600,9000,false);var mal=0,juntos_=0,x2=[];for(let i=0;i<60*3600;i++){if(i%600==0)raton(600+i%7,9000,false);if(i==20000)ventanas([[1,200,420,600,400]]);avanza(1/60);cada(()=>{if(!isFinite(x+y)||x<0||x>1200||y>800)mal++;if(nombre!=(cual?'B':'A'))mal++});if(est=='mimos'&&con(1,()=>est)=='mimos')juntos_++;if(i%400==0)cuadro(1/60)}JSON.stringify({mal,juntos_})`));
 assert.equal(o.mal,0);assert.ok(o.juntos_>0,'se saludan');assert.equal(r('cual'),0);r('configura({color:"gris",nombre:"A",talla:.85,ventanas:true,planta:true,descanso:0,idioma:"es"})');assert.equal(r('gatos.length'),1);r('corre_(5)')});
test('se mete en la caja y sale',()=>{const r=gato();r('caja()');assert.ok(r('hasta("caja",25)'));assert.ok(r('tapa&&tapa.tipo=="abajo"'));r('for(let i=0;i<1500&&est=="caja";i++)avanza(1/60);corre_(2)');assert.equal(r('tapa'),null);r('caj.l=0;pon("sentado",99);corre_(20)');assert.equal(r('caj'),null,'la caja desaparece');assert.equal(r('y'),0)});
test('se esconde detrás de una ventana y acaba saliendo',()=>{const r=gato();
 for(let n=0;n<12;n++){r('ventanas([[7,500,400,500,380]]);tapa=null;enc=null;y=0;pon("sentado",9);x=300;escondite()');assert.ok(r('(()=>{for(let i=0;i<60*40;i++){avanza(1/60);if(est=="asoma"||est=="arriba")return true}return false})()'),'asoma');r('(()=>{for(let i=0;i<60*60&&tapa;i++)avanza(1/60)})()');assert.equal(r('tapa'),null)}
 r('tapa=null;enc=null;y=0;pon("sentado",9);x=300;escondite();hasta("asoma",30);ventanas([])');assert.equal(r('tapa'),null);r('corre_(3)');assert.equal(r('y'),0)});
test('el cariño sube, avisa a la app y cambia su conducta',()=>{const r=gato();r('var av=[];avisaApp=m=>av.push(m);carino=7.9;quiere(.3)');assert.equal(r('nivel()'),1);assert.equal(r('av[0].ajuste'),'carino');
 r('carino=100;raton(700,200,false);avanza(1/60);raton(700,200,false);quietoRaton=60;pon("sentado",.1);var d=false;for(let i=0;i<60*90&&!d;i++){avanza(1/60);d=est=="duerme"&&Math.abs(x-700)<120}');assert.ok(r('d'),'duerme junto al ratón')});
test('una orden en pleno salto no lo deja a medias',()=>{const r=gato();
 r('ventanas([[7,500,400,500,380]]);x=300;saltar(700,400,plats[0]);esconder();corre_(3)');assert.notEqual(r('est=="salta"&&!sal'),true);
 r('corre_(20)');assert.ok(r('isFinite(x+y)'))});
test('pedirle algo dentro de la caja lo saca de un salto',()=>{const r=gato();
 r('caja()');assert.ok(r('hasta("caja",25)'));r('duerme();corre_(3)');assert.equal(r('est'),'duerme');assert.equal(r('y'),0);
 // con dos gatos: uno en la caja y el otro cayendo cuando llega la orden
 r('configura({color:"naranja",nombre:"A",dos:true,color2:"gris",nombre2:"B",talla:.85,ventanas:true,planta:true,descanso:0,idioma:"es"});caj={x:600,y:0,vy:0,l:120,g:null,s:0};con(1,()=>{pon("sentado",99);alaCaja()})');
 r('for(let i=0;i<60*25&&con(1,()=>est)!="caja";i++)avanza(1/60)');assert.equal(r('con(1,()=>est)'),'caja');
 r('y=400;vy=0;pon("cae");esconder();corre_(4)');assert.ok(r('con(1,()=>est!="caja"||!!tapa)'),'sin caja a medias')});
test('se va a la pantalla de al lado y entra por el otro borde',()=>{const r=gato();
 r('var av=[];avisaApp=m=>av.push(m);vecinas(false,true);x=1000;pon("sentado",99)');assert.ok(r('viaja(1)'));
 r('for(let i=0;i<60*30&&!av.length;i++)avanza(1/60)');assert.equal(r('JSON.stringify(av)'),'{"accion":"cruza","lado":1}'.replace(/^/,'[').replace(/$/,']'));assert.ok(r('x>1200'),'ha salido');
 r('llega(1);corre_(.5)');assert.ok(r('x<0||(est=="anda"&&x<400)'),'entra por la izquierda');
 r('corre_(25)');assert.ok(r('x>=50*K&&x<=1200-50*K&&!sale'),'acaba dentro');
 // si la app no lo mueve, vuelve
 r('av=[];viajando=0;x=1000;pon("sentado",99);viaja(1);corre_(40)');assert.ok(r('x>=50*K&&x<=1200-50*K'),'vuelve si no pasa nada');
 r('vecinas(false,false)');assert.equal(r('viaja(1)'),false)});
