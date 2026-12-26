// Sombreros, gafas y color de ojos. Todo en coordenadas de la cabeza: (0,0) es el centro de la cara.
const SOMBREROS=['nada','navidad','fiesta','bruja','corona','copa','flor'],GAFAS=['nada','sol','redondas','corazon'];
const OJOS={auto:null,verde:['#cfe86a','#5f9a35'],ambar:['#ffd35c','#c07f1c'],azul:['#a9dcf5','#3f86c0'],cobre:['#f2a25a','#a8481c']};
let sombrero='nada',gafas='nada',iris=null;   // lo que lleva puesto el gato con el que se trabaja

// El de cada ojo: 'impar' es un ojo de cada color, como tienen algunos gatos blancos.
const colorOjo=lado=>iris=='impar'?OJOS[lado<0?'azul':'ambar']:OJOS[iris]||P.ojo;

function figura(c,color,...puntos){c.fillStyle=color;c.beginPath();for(const[x,y]of puntos)c.lineTo(x,y);c.closePath();c.fill()}
function bola(c,color,x,y,r,r2=r){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,r2,0,0,7);c.fill()}
function cinco(c,color,x,y,r,g=0){c.fillStyle=color;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+g+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()}
function corazonEn(c,x,y,k){c.beginPath();c.moveTo(x,y+5*k);c.bezierCurveTo(x-10*k,y-2*k,x-5*k,y-8*k,x,y-3*k);c.bezierCurveTo(x+5*k,y-8*k,x+10*k,y-2*k,x,y+5*k)}

const DIBUJA_SOMBRERO={
 navidad:(c,pf)=>gorroNavidad(c,pf),
 fiesta(c){const lados=[[-9,0],[9,0],[1.5,-24]];
  figura(c,'#5b6ee1',...lados);
  c.save();c.beginPath();for(const[x,y]of lados)c.lineTo(x,y);c.clip();c.strokeStyle='#ffd75e';c.lineWidth=2.6;for(let i=-2;i<4;i++){c.beginPath();c.moveTo(-12,i*8);c.lineTo(12,i*8-9);c.stroke()}
  figura(c,'#0000001c',[4,0],[9,0],[1.5,-24]);c.restore();
  for(let i=0;i<7;i++)bola(c,i%2?'#ff9bb3':'#ff7f9d',-9+i*3,.4-Math.sin(i/6*Math.PI)*1.2,2.3);
  for(let i=0;i<8;i++){c.save();c.translate(1.5+sacude*3,-24.5);c.rotate(i*Math.PI/4);bola(c,i%2?'#fff':'#ff7f9d',0,-2.2,1.3,2.8);c.restore()}},
 bruja(c){const k=sacude*7;
  bola(c,'#241a38',0,1,21,4.6);bola(c,'#35284f',0,-.2,20.4,3.9);
  c.fillStyle='#35284f';c.beginPath();c.moveTo(-11,-1);c.quadraticCurveTo(-6,-14,-2,-23);c.quadraticCurveTo(3,-29,11+k,-27);c.quadraticCurveTo(6+k*.5,-23,6,-19);c.quadraticCurveTo(8,-9,11,-1);c.quadraticCurveTo(0,2.5,-11,-1);c.fill();
  c.fillStyle='#4a3a6b';c.beginPath();c.moveTo(-9.5,-1.5);c.quadraticCurveTo(-4,-14,-1,-22);c.quadraticCurveTo(-1,-12,-2.5,-.4);c.fill();
  c.strokeStyle='#ff8d3a';c.lineWidth=3.4;c.lineCap='butt';c.beginPath();c.moveTo(-10.4,-3.2);c.quadraticCurveTo(0,.4,10.4,-3.2);c.stroke();
  c.strokeStyle='#ffd75e';c.lineWidth=1.2;c.strokeRect(-2.4,-4.2,4.8,4)},
 corona(c){const p=[[-11.5,0],[-13,-12],[-6.6,-6.4],[0,-15],[6.6,-6.4],[13,-12],[11.5,0]];
  figura(c,'#c98a14',...p.map(([x,y])=>[x,y+1.2]));figura(c,'#f6c640',...p);
  figura(c,'#ffe48a',[-10.5,-3],[-11.4,-9.6],[-6.3,-4.9],[0,-12.6],[0,-3]);
  for(const[x,y]of[[-13,-12.6],[0,-15.8],[13,-12.6]])bola(c,'#fff3c4',x,y,1.7);
  bola(c,'#d63c5e',0,-3,2,1.7);bola(c,'#3f86d6',-6.8,-2.6,1.5,1.3);bola(c,'#3f9a5f',6.8,-2.6,1.5,1.3)},
 copa(c){bola(c,'#15131c',0,.8,16.5,3.7);bola(c,'#2b2836',0,-.3,16,3.1);
  c.fillStyle='#2b2836';c.beginPath();c.moveTo(-10,-1);c.quadraticCurveTo(-9.4,-11,-11.2,-19);c.lineTo(11.2,-19);c.quadraticCurveTo(9.4,-11,10,-1);c.quadraticCurveTo(0,2,-10,-1);c.fill();
  c.fillStyle='#45415a';c.beginPath();c.moveTo(-8.2,-1);c.quadraticCurveTo(-7.8,-11,-9.4,-18.6);c.lineTo(-5,-18.6);c.quadraticCurveTo(-4.6,-9,-5,0);c.fill();
  bola(c,'#3a3648',0,-19,11.2,2.2);
  c.strokeStyle='#d63c49';c.lineWidth=4;c.lineCap='butt';c.beginPath();c.moveTo(-9.8,-4);c.quadraticCurveTo(0,-1,9.8,-4);c.stroke()},
 flor(c){c.save();c.translate(12.5,1.5);c.rotate(sacude*.4);
  c.fillStyle='#57b877';c.beginPath();c.ellipse(-6,2.6,4.6,2,-.4,0,7);c.ellipse(5.4,4,4.2,1.9,.6,0,7);c.fill();
  for(let i=0;i<5;i++){c.save();c.rotate(i*1.2566);bola(c,'#ff7fa5',0,-4.6,3.5,4.4);bola(c,'#ffa9c2',0,-4,1.7,2.8);c.restore()}
  bola(c,'#f7c83c',0,0,2.7);bola(c,'#fbe08a',-.7,-.7,1.1);c.restore()}};
function ponSombrero(c,pf){const f=DIBUJA_SOMBRERO[sombrero];if(!f)return;if(sombrero=='navidad'){f(c,pf);return}
 c.save();c.translate(-pf*1.2,-14.5);c.rotate(-.05);c.lineJoin='round';f(c);c.restore()}

// Van sobre los ojos y se mueven con la cara; pf es cuánto se ha girado la cabeza (de -1 a 1).
function ponGafas(c,pf){if(gafas=='nada')return;c.save();c.translate(pf*4.2,-1.4);c.lineCap='round';c.lineJoin='round';
 const montura=gafas=='sol'?'#17151d':gafas=='corazon'?'#c92f55':'#8a5a2b';
 c.strokeStyle=montura;c.lineWidth=1.6;c.beginPath();c.moveTo(-3.2,-1);c.quadraticCurveTo(0,-2.8,3.2,-1);c.moveTo(-16.5,-1.6);c.lineTo(-23,-4);c.moveTo(16.5,-1.6);c.lineTo(23,-4);c.stroke();
 for(const s of[-1,1]){c.save();c.translate(s*9.8,0);c.scale(1-s*pf*.14,1);
  c.beginPath();
  if(gafas=='sol'){c.moveTo(-7.4,-4.2);c.lineTo(7.4,-4.2);c.quadraticCurveTo(7.6,5.8,s*.8,6);c.quadraticCurveTo(-7.6,5.8,-7.4,-4.2)}
  else if(gafas=='corazon')corazonEn(c,0,1.4,1.42);
  else c.arc(0,.2,7.1,0,7);
  c.closePath();c.fillStyle=gafas=='sol'?'#23202cf0':gafas=='corazon'?'#ff6f91d8':'#ffffff26';c.fill();c.lineWidth=gafas=='sol'?1.4:1.5;c.stroke();
  c.clip();figura(c,gafas=='redondas'?'#ffffff40':'#ffffff38',[-6,5],[-1,-6],[2,-6],[-3,5]);c.restore()}
 c.restore()}
