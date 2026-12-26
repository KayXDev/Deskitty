// Juguetes nuevos: la caña con pluma, la mariposa y la hierba gatera.
let plu=null,mar=null,hie=null;
const elPl=document.getElementById('pluma'),elHi=document.getElementById('hilo'),elMa=document.getElementById('mariposa'),elHb=document.getElementById('hierba');
const HILO=80;   // largo del hilo de la caña

function ponPluma(){if(plu){plu=null;return}plu={x:M.x,y:Math.max(0,Math.min(M.y,alto())-HILO*K),vx:0,vy:0,l:45};quiere(.5);cada(()=>pedir(()=>cazar('pluma')))}
function sueltaMariposa(){if(mar)return false;const s=x<ancho()/2?1:-1;mar={x:s>0?ancho()+20:-20,y:180*K,tx:x+s*160*K,ty:120*K,t:0,l:38,huye:false,g:0};cada(()=>{if(TRANQUILO[est]&&!tapa)pedir(()=>cazar('mariposa'))});return true}
function ponHierba(){if(hie)return;const s=x<ancho()/2?1:-1;hie={x:lim(x+s*170*K,110*K,Math.max(110*K,ancho()-110*K)),l:45};
 cada(()=>pedir(()=>{if(!hie)return elegir();const d=Math.sign(hie.x-x)||1,k=cual?-1:1;ir('corre',hie.x-d*k*88*K,'',()=>{if(!hie){pon('sentado',2);return}dir=Math.sign(hie.x-x)||1;pon('acecha',1.6);luego=()=>{loco=28;entretiene(25);quiere(1);corazon();pon('panza',4)}})}))}

const juguete=()=>seguir=='pluma'?plu:seguir=='mariposa'?mar:null;
// Llega debajo del juguete: si está bajo le da con la pata; si está alto, salta a por él.
function ataca(que){const j=que=='pluma'?plu:mar;if(!j){pon('sentado',1);return}
 const h=j.y-y;dir=Math.sign(j.x-x)||dir;
 if(h<=70*K){golpe=true;pon('zarpa',.42);return}
 if(h>250*K||enc){pon('sentado',az(.6,1.4));if(que=='mariposa')suena('trina');return}
 pon('acecha',az(.25,.5));luego=()=>{const q=que=='pluma'?plu:mar;if(!q){pon('sentado',1);return}saltar(lim(q.x,50*K,ancho()-50*K),0,null);sal.h=lim(q.y-60*K,45*K,190*K);sal.T=.46+sal.h/(620*K)}}

function mueveJuguetes(dt){
 if(plu){const p=plu;if((p.l-=dt)<=0)plu=null;else{
  p.vy-=1500*dt;const f=Math.exp(-dt*1.6);p.vx*=f;p.vy*=f;p.x+=p.vx*dt;p.y+=p.vy*dt;
  const L=HILO*K,ax=lim(M.x,0,ancho()),ay=lim(M.y,0,alto()),dx=p.x-ax,dy=p.y-ay,d=Math.hypot(dx,dy);
  if(d>L){const nx=dx/d,ny=dy/d,v=p.vx*nx+p.vy*ny;p.x=ax+nx*L;p.y=ay+ny*L;if(v>0){p.vx-=v*nx;p.vy-=v*ny}p.vx+=(movRaton>.5?(ax-pmx)/dt*.12:0)}
  p.vx=lim(p.vx,-1500,1500);p.vy=lim(p.vy,-1500,1500);if(p.y<5*K){p.y=5*K;p.vy=Math.abs(p.vy)*.2;p.vx*=Math.exp(-dt*6)}}}
 if(mar){const m=mar;m.t-=dt;m.l-=dt;m.g+=dt;if(m.l<=0)m.huye=true;
  if(m.huye){m.tx=m.x+Math.cos(m.g*2)*80*K;m.ty=alto()+80}
  else if(m.t<=0){m.t=az(.7,1.8);m.tx=lim(m.x+az(-240,240)*K,40*K,ancho()-40*K);m.ty=az(35,205)*K}
  const k=1-Math.exp(-dt*(m.huye?1.1:1.5));m.x+=lim((m.tx-m.x)*k,-260*K*dt,260*K*dt);m.y+=lim((m.ty-m.y)*k,-190*K*dt,260*K*dt)+Math.sin(m.g*9)*28*K*dt;
  if(m.huye&&m.y>alto()+30)mar=null}
 if(hie&&(hie.l-=dt)<=0)hie=null;
 // ¿lo ha tocado alguien?
 if(plu||mar)cada(()=>{if(est!='salta'&&(est!='zarpa'||t<.12))return;const cerca=j=>Math.hypot(x+dir*26*K-j.x,y+(est=='salta'?62:34)*K-j.y)<46*K;
  if(plu&&!(plu.no>0)&&cerca(plu)){plu.no=.5;plu.vx=dir*az(500,900);plu.vy=az(200,700);suena('toque');cuentan('plumas');entretiene(5);quiere(.3)}
  if(mar&&!mar.huye&&cerca(mar)){mar.huye=true;mar.l=0;cuentan('mariposas');entretiene(20);quiere(1.5);dice(vt().casi);suena('trina')}});
 if(plu&&plu.no>0)plu.no-=dt}
// Hacia dónde miran los ojos: un juguete en el aire interesa más que el ratón.
const mirada=()=>plu||(mar&&!enFoco()?mar:null)||M;

function dibujaJuguetes(d){
 let c=lienzoDe(elPl,22,44,d);c.lineCap='round';   // la pluma cuelga de (11,2)
 for(const[a,q,l]of[[-.42,'#4fb6c9',30],[.42,'#ffd75e',30],[0,'#ff6f91',38]]){c.save();c.translate(11,5);c.rotate(a*.6);
  c.fillStyle=q;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-6.5,l*.35,-5,l*.8,0,l);c.bezierCurveTo(5,l*.8,6.5,l*.35,0,0);c.fill();
  c.strokeStyle='#ffffff90';c.lineWidth=.9;c.beginPath();c.moveTo(0,1);c.lineTo(0,l-3);c.stroke();
  c.strokeStyle='#00000022';c.lineWidth=.7;c.beginPath();for(let i=8;i<l-6;i+=4){c.moveTo(0,i);c.lineTo(-4,i+4);c.moveTo(0,i);c.lineTo(4,i+4)}c.stroke();c.restore()}
 c.fillStyle='#b9821c';c.beginPath();c.arc(11,4.5,3.4,0,7);c.fill();c.fillStyle='#f5c443';c.beginPath();c.arc(10.6,4,2.6,0,7);c.fill();
 c=lienzoDe(elHb,48,46,d);c.lineCap='round';       // maceta de hierba gatera
 for(let i=0;i<13;i++){const a=(i-6)/6,X=24+a*10,h=17+((i*7)%5)*2.2;c.strokeStyle=i%2?'#4f9e54':'#6fbf62';c.lineWidth=2.1;c.beginPath();c.moveTo(24+a*7,31);c.quadraticCurveTo(X,31-h*.6,X+a*8,31-h);c.stroke();
  c.fillStyle=i%2?'#7ccb6e':'#5fb05a';c.beginPath();c.ellipse(X+a*4,31-h*.62,3.4,1.8,a-.7,0,7);c.fill()}
 for(const[a,b]of[[10,11],[24,6.5],[38,12]])for(let i=0;i<4;i++){c.fillStyle=i%2?'#a583e0':'#c5abf0';c.beginPath();c.arc(a+(i%2?.9:-.9),b+i*2.1,1.7,0,7);c.fill()}
 c.fillStyle='#b8623c';c.beginPath();c.moveTo(12,31);c.lineTo(36,31);c.lineTo(33,46);c.lineTo(15,46);c.fill();c.fillStyle='#d47a4e';c.beginPath();c.roundRect(10.5,28.5,27,5.4,1.6);c.fill();
 elMa.style.width=34*K+'px';elMa.style.height=29*K+'px'}
function pintaJuguetes(){
 ver(elPl,plu);ver(elHi,plu);
 if(plu){const ax=lim(M.x,0,ancho()),ay=lim(M.y,0,alto()),dx=plu.x-ax,dy=plu.y-ay,L=Math.hypot(dx,dy)||1;
  elHi.style.width=L.toFixed(1)+'px';en(elHi,ax,ay,` rotate(${Math.atan2(-dy,dx).toFixed(3)}rad)`);
  en(elPl,plu.x-11*K,plu.y-40*K,` rotate(${lim(-plu.vx*.0011+Math.atan2(-dx,Math.max(20,-dy))*.5,-1.3,1.3).toFixed(3)}rad)`)}
 ver(elMa,mar);if(mar)en(elMa,mar.x-17*K,mar.y-14*K,` rotate(${lim((mar.tx-mar.x)*.002,-.35,.35).toFixed(2)}rad)`);
 ver(elHb,hie);if(hie)en(elHb,hie.x-24*K,0)}
