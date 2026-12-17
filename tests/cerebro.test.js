// Simula horas de vida del gato sin pantalla. Uso: node --test tests/
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),path=require('path');
function gato(){
 const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:k=='createImageData'||k=='getImageData'?()=>({data:[0,0,0,255]}):()=>({addColorStop(){}}),set:(o,k,v)=>(o[k]=v,true)});
 const el=()=>({style:{},offsetWidth:80,remove(){},appendChild(){},width:0,height:0,getContext:()=>ctx});
 const g={document:{getElementById:el,createElement:el},innerWidth:1200,innerHeight:800,location:{hash:'#manual'},performance:{now:()=>0},requestAnimationFrame(){},setTimeout(){},console,Math,isFinite};
 g.window=g;vm.createContext(g);
 for(const f of['pelaje','posturas','cerebro','dibujo','principal'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../web',f+'.js'),'utf8'),g);
 const r=c=>vm.runInContext(c,g);r('var corre_=(s,f)=>{for(let i=0;i<s*60;i++){if(f)f(i);avanza(1/60)}}');return r}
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
test('gasta menos al descansar',()=>{const r=gato();r('resto=null;est="duerme"');assert.equal(r('ritmo()'),10);r('est="corre"');assert.equal(r('ritmo()'),60);r('ahorro(true)');assert.equal(r('ritmo()'),30)});
test('araña una ventana, para si se mueve y los arañazos se acumulan',()=>{const r=gato();
 r('var hasta=()=>{for(let i=0;i<1500&&est!="rasca";i++)avanza(1/60)};ventanas([[7,500,400,500,380]]);rascar();hasta()');assert.equal(r('est'),'rasca');assert.equal(r('ras.id'),7);
 r('for(let i=0;i<120;i++)cuadro(1/60)');const n=r('paredesM[0].n');assert.ok(n>=8,'surcos '+n);
 r('ventanas([[7,560,400,500,380]])');assert.equal(r('est'),'sentado');assert.equal(r('paredesM.length'),1,'siguen ahí');
 r('limpiar()');assert.equal(r('paredesM.length'),0)});
test('gira con el cuerpo y acaba mirando al otro lado',()=>{const r=gato();r('x=600;ir("anda",200);var medio=false;for(let i=0;i<120;i++){cuadro(1/60);if(ang>1.2&&ang<1.9)medio=true}');assert.ok(r('medio'));assert.equal(r('ang'),Math.PI);assert.ok(r('x<600'))});
test('sin ventanas araña el borde de la pantalla',()=>{const r=gato();r('rascar();var v=false;corre_(30,()=>{v=v||est=="rasca"})');assert.ok(r('v'))});
test('tira la planta y vuelve a su sitio',()=>{const r=gato();
 r('ventanas([[7,300,300,600,280]]);enc=plats[0];x=600;y=300;irAPlanta();var c=false;corre_(14,()=>{c=c||!pla.q})');assert.ok(r('c'));
 r('corre_(14)');assert.ok(r('pla.id==7||!pla.q'));r('planta(false)');assert.equal(r('pla'),null)});
