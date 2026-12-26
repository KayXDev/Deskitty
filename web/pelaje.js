// Dibujo del pelo: miles de mechones sobre tubos flexibles, más la cabeza pregenerada.
"use strict";
const UW=250,UH=200,PIE=34; // lienzo en unidades del gato; PIE = hueco bajo el suelo
let cv=document.getElementById('c'),cx=cv.getContext('2d');
let sem=7;const rnd=()=>{sem=(sem*16807)%2147483647;return sem/2147483647},R=(a,b)=>a+(b-a)*rnd();
const az=(a,b)=>a+Math.random()*(b-a),lim=(v,a,b)=>v<a?a:v>b?b:v,mez=(a,b,t)=>a+(b-a)*t,sua=t=>{t=lim(t,0,1);return t*t*(3-2*t)};
const PIEL={
 naranja:{sm:'#5a1e10',a:['#f09a3a','#f7ac50','#e78a2c','#fbbd68'],b:['#cf6a1c','#bf5b15','#dc7a28'],p:['#fffaf2','#f6ead9','#ffffff'],o:['#d17d2a','#c06c20','#dc8a36'],s:['#d8832e','#cc7526'],oreja:'#f3b9a6',nariz:'#e58a86',ojo:['#d5e06a','#7fa63c'],l:'#4b2a17'},
 gris:{sm:'#20283a',a:['#97a1ae','#a8b2be','#8791a0','#b7c0ca'],b:['#5f6978','#556070','#6d7787'],p:['#fbfcfe','#e9edf2','#ffffff'],o:['#76808f','#6b7584','#828c9a'],s:['#7d8796','#727c8b'],oreja:'#e3b4b2',nariz:'#d78b8f',ojo:['#f3d766','#c08a26'],l:'#2a303a'},
 negro:{sm:'#08070c',a:['#3a3741','#47434f','#312e38','#544f5d'],b:['#262430','#201e28','#2d2a36'],p:['#faf7f4','#e8e3df','#ffffff'],o:['#2b2832','#25222c','#33303a'],s:['#2c2933','#27242e'],oreja:'#8a6a72',nariz:'#b9787e',ojo:['#f6df62','#b99a22'],l:'#121016'},
 blanco:{sm:'#6a5546',a:['#f7f2ea','#fffdf9','#ebe3d7','#ffffff'],b:['#e2d3be','#d9c8b0','#eadfce'],p:['#ffffff','#faf6f0','#ffffff'],o:['#d9cfc1','#cfc4b4','#e2d9cc'],s:['#ddd3c5','#d3c8b8'],oreja:'#f3bdbb',nariz:'#e8959b',ojo:['#a9dcf5','#3f86c0'],l:'#5b4a42'},
 siames:{tipo:'siames',sm:'#3a2418',a:['#efe2cf','#f7eddd','#e4d3bc','#faf3e7'],b:['#e0cdb4','#d8c3a8','#e8d8c2'],p:['#f9f1e4','#f1e5d3','#fdf8ef'],o:['#d3bfa5','#c8b298','#dccab2'],s:['#dcc9b0','#d2bda2'],m:['#4b3427','#5a4032','#3e2a1f','#664a3a'],oreja:'#a9807a',nariz:'#8a5a58',ojo:['#8fd0ff','#2f74c9'],l:'#241711'},
 tricolor:{tipo:'tricolor',sm:'#4a2a1a',a:['#fffaf3','#f7efe4','#ffffff','#f1e7d9'],b:['#3a3136','#2c252a','#463c42'],p:['#fffdf9','#f5eee4','#ffffff'],o:['#e6dccd','#dccfbe','#efe6d9'],s:['#ece2d4','#e2d6c6'],m:['#e8913a','#f2a24b','#d97f2c','#f6b05c'],oreja:'#f0b7ad',nariz:'#e58f90',ojo:['#c9dc72','#7a9a3a'],l:'#3a2a22'},
 atigrado:{tipo:'atigrado',sm:'#2a1c12',a:['#a78e6f','#b59c7c','#988062','#c2aa8a'],b:['#43352a','#362a21','#524135'],p:['#f3e9da','#e9dcc8','#fbf4e9'],o:['#836d53','#776249','#8f785c'],s:['#927a5d','#877053'],oreja:'#d9a596',nariz:'#c47a6c',ojo:['#cfe07a','#6f9440'],l:'#241a13'},
 crema:{sm:'#6b452c',a:['#f3d6ab','#f9e2bf','#e9c795','#fdecd0'],b:['#dcb07a','#d2a46c','#e6bd8a'],p:['#fffdf8','#f8f1e6','#ffffff'],o:['#d9b88c','#cfac7e','#e2c39a'],s:['#e2c294','#d8b688'],oreja:'#f3bcae',nariz:'#e59a93',ojo:['#f0c66a','#b5752a'],l:'#54382a'},
 plata:{tipo:'atigrado',sm:'#1f232b',a:['#b9bfc8','#c8cdd5','#a9b0ba','#d7dbe1'],b:['#3f4550','#333843','#4d5461'],p:['#fcfdfe','#eceff3','#ffffff'],o:['#8f97a3','#838b98','#9ba3ae'],s:['#9da5b0','#929aa6'],oreja:'#e6b6b2',nariz:'#cf8580',ojo:['#b9e27c','#4f8f43'],l:'#1e222a'},
 carey:{tipo:'tricolor',sm:'#120b08',a:['#3b2c28','#46342e','#302320','#523d35'],b:['#2a1f1e','#221918','#33272a'],p:['#c9773a','#b8682e','#d98a4c'],o:['#2c211f','#251b1a','#352825'],s:['#4a352c','#3f2d26'],m:['#c96f2c','#d9823c','#b86024','#e29550'],oreja:'#a87a70',nariz:'#5d3c38',ojo:['#f3cf5c','#b7791f'],l:'#120c0a'},
 pantera:{sm:'#040308',a:['#26232d','#312d39','#1f1c25','#3c3745'],b:['#1b1922','#17151d','#211f29'],p:['#2f2b37','#27242e','#3a3543'],o:['#1d1a23','#18161d','#24212b'],s:['#201d27','#1b1922'],oreja:'#5e4a54',nariz:'#2f2830',ojo:['#ffe45c','#c98f12'],l:'#0a080d'}};
let P,K=.85,cab,hoc,orj,TX={},version=0,versiones=0;

// ---- pelo sobre tubos flexibles (cuerpo, cola, patas) ----
// Cada mechón vive en la superficie 3D del tubo: u a lo largo, v de lomo a tripa, s lado cercano o lejano.
// Se agrupan por tramos (de atrás hacia delante) y por color, para pintar pocos trazos grandes.
function tubo(n,largo,ancho,color,av,tramos){const s=[];for(let i=0;i<n*1.6;i++){const lado=i<n?1:-1,z=i%6==0?-R(.1,1):tramos!=-2&&i%(tramos>0?9:23)==0?R(.1,1):0,u=z<0?0:z>0?1:rnd(),v=R(-1,1),m=Math.sqrt(1-v*v);
  const T=Math.abs(tramos),k=Math.min(T-1,u*T|0);
  s.push({u,v,z:z*m,s:lado*Math.sqrt(Math.max(0,m*m-z*z*m*m)),l:R(.65,1.25)*largo,w:R(.7,1.25)*ancho,j:R(-.35,.35),c:color(u,v),k:(tramos>0?k:T-1-k)*2+i%2,av})}
 const G={};for(const q of s)(G[String(q.k).padStart(2,'0')+q.c]??=[]).push(q);return Object.keys(G).sort((a,b)=>a.slice(0,2)-b.slice(0,2)).map(k=>[k.slice(2),G[k]])}
const de=a=>a[rnd()*a.length|0];
// manchas del tricolor: un mapa suave que decide si cada mechón es blanco, naranja o negro
const mancha=(u,v)=>{const n=Math.sin(u*9+v*1.7+1)+Math.sin(u*15-v*2.6+4)*.7+R(-.12,.12);return n>.75?P.m:n<-.8?P.b:null};
function texturas(){sem=7;TX={};const T=P.tipo,atig=T=='atigrado'?.25:0;
 const banda=(u,f,g)=>T!='siames'&&T!='tricolor'&&Math.sin(u*f+Math.sin(u*9)*.5)>g-atig;
 TX.cuerpo=tubo(1200,10,2.45,(u,v)=>{const b=v+R(-.16,.16); // v<0 lomo, v>0 tripa
  if(T=='tricolor'&&b<.45){const q=mancha(u,v);if(q)return de(q)}
  if(T=='siames'&&u<.12+R(-.05,.05)&&b<.5)return de(P.b);
  if(u>.8&&b>.15+(1-u)*1.2)return de(P.p);if(b>.8)return de(P.p);
  if(banda(u+Math.abs(v)*.05+R(-.012,.012),33,.35)&&b<.5&&u<.88)return de(P.b);
  if(b>.45)return de(P.s);if(b<-.82)return de(P.o);return de(P.a)},.55,5);
 TX.cola=tubo(500,11,2.2,(u,v)=>T=='siames'?de(u<.12+R(-.06,.06)?P.b:P.m):T=='tricolor'?de(u<.35+R(-.04,.04)?P.m:u<.75+R(-.04,.04)?P.b:P.p):T=='atigrado'&&u>.88?de(P.b):u>.9?de(P.p):banda(u+R(-.02,.02),30,.2)?de(P.b):v>.5?de(P.s):de(P.a),.8,-4);
 const pa=(A,B,w)=>tubo(210,7.5,2.1,(u,v)=>T=='siames'&&u>.42+R(-.1,.1)?de(P.m):T=='tricolor'&&u<.6?de(mancha(u*.5+w,v)||A):u>.8+R(-.05,.05)?de(P.p):banda(u+R(-.02,.02),24,.45)&&u>.25?de(B):de(A),.45,-2);
 TX.cerca=pa(P.a,P.b,.2);TX.lejos=pa(P.o,P.b,.75);
 cab=horneaCabeza(false);hoc=horneaCabeza(true);orj=horneaOreja();version=++versiones}
const NS=32,tx=new Float32Array(NS+1),ty=tx.slice(),nx=tx.slice(),ny=tx.slice(),tr=tx.slice();
function curva(p,o,n){ // puntos de control x,y,r -> muestras
 for(let i=0;i<=NS;i++){const f=i/NS*(n-1),k=Math.min(n-2,f|0),t=f-k,g=(j,d)=>p[o+lim(j,0,n-1)*3+d];
  for(const d of[0,1,2]){const a=g(k-1,d),b=g(k,d),c=g(k+1,d),e=g(k+2,d);
   (d==0?tx:d==1?ty:tr)[i]=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t*t*t)}}
 for(let i=0;i<=NS;i++){const a=Math.max(0,i-1),b=Math.min(NS,i+1),dx=tx[b]-tx[a],dy=ty[b]-ty[a],h=Math.hypot(dx,dy)||1;nx[i]=-dy/h;ny[i]=dx/h}}
// Giro en 3D: gir = ángulo del cuerpo (0 de perfil, 90° de frente), dobla = cuánto se adelanta la cabeza al girar.
let gir=0,dobla=0;
const angulo=X=>gir+dobla*lim(X/50,-1.3,1.3);
function punto(X,Y,Z){const a=angulo(X),D=X*Math.sin(a)+Z*Math.cos(a);return[X*Math.cos(a)-Z*Math.sin(a),Y+D*.07,D]}
function pelo(c,tex,p,o,n,base,haciaFin,z0=0,z1=z0){curva(p,o,n);const lado=!gir&&!dobla;
 c.fillStyle=base;c.beginPath();const suave=haciaFin&&base==P.a[0]&&tr[0]>10;
 for(let i=suave?3:0;i<=NS;i+=2){const q=punto(tx[i],ty[i],mez(z0,z1,i/NS));c.moveTo(q[0]+tr[i]*.96,q[1]);c.arc(q[0],q[1],tr[i]*.96,0,7)}c.fill();
 const sg=haciaFin?1:-1;
 for(const [col,qs] of tex){c.fillStyle=col;c.beginPath();
  for(const q of qs){if(lado&&q.s<-.15)continue;
   const f=q.u*NS,i=Math.min(NS-1,f|0),t=f-i,N=nx[i]+(nx[i+1]-nx[i])*t,M=ny[i]+(ny[i+1]-ny[i])*t,r=(tr[i]+(tr[i+1]-tr[i])*t)*.97;
   let X=tx[i]+(tx[i+1]-tx[i])*t+N*r*q.v,Y=ty[i]+(ty[i+1]-ty[i])*t+M*r*q.v;
   if(q.z){X+=M*r*q.z;Y-=N*r*q.z}
   const g=q.v*q.av+q.j;let dx=M*sg+N*g,dy=-N*sg+M*g;
   if(!lado){const a=angulo(X),S=Math.sin(a),C=Math.cos(a),nX=N*q.v+M*q.z;if(nX*S+q.s*C<-.2)continue;
    const Z=mez(z0,z1,q.u)+q.s*r,D=X*S+Z*C,dz=q.s*q.av;X=X*C-Z*S;Y+=D*.07;dx=dx*C-dz*S}
   let h=Math.hypot(dx,dy)||1;dx/=h;dy/=h;const L=q.l*lim(h,.5,1);
   X-=dx*L*.45;Y-=dy*L*.45;const wx=-dy*q.w*.5,wy=dx*q.w*.5;
   c.moveTo(X+wx,Y+wy);c.lineTo(X-wx,Y-wy);c.lineTo(X+dx*L,Y+dy*L)}
  c.fill()}}
function mechon(c,x,y,a,l,w,col){c.fillStyle=col;const dx=Math.cos(a),dy=Math.sin(a);c.beginPath();c.moveTo(x-dy*w/2,y+dx*w/2);c.lineTo(x+dy*w/2,y-dx*w/2);c.lineTo(x+dx*l,y+dy*l);c.fill()}
function lienzo(w,h){const e=document.createElement('canvas');e.width=w*5;e.height=h*5;const c=e.getContext('2d');c.scale(5,5);c.translate(w/2,h/2);return[e,c]}
function horneaOreja(){const[e,c]=lienzo(30,40); // base en (0,12), punta arriba
 c.fillStyle=P.a[0];c.beginPath();c.moveTo(-9,13);c.quadraticCurveTo(-7,-4,1,-15);c.quadraticCurveTo(8,-3,9.5,13);c.fill();
 for(let i=0;i<260;i++){const t=rnd(),y=mez(13,-13,t),w=mez(9,.6,Math.pow(t,.85));mechon(c,R(-w,w)+t,y,-Math.PI/2+R(-.35,.35),R(4,7)*(1-t*.5),1.3,de(P.tipo=='siames'?P.m:P.tipo=='tricolor'?P.b:t>.7?P.b:P.a))}
 c.fillStyle=P.oreja;c.beginPath();c.moveTo(-4.5,13);c.quadraticCurveTo(-3,0,1,-8);c.quadraticCurveTo(5.2,1,6,13);c.fill();
 for(let i=0;i<26;i++)mechon(c,R(-6,4),R(8,14),-1.2+R(-.35,.35),R(7,13),1,de(P.p));
 return e}
// hocico=false: cabeza sin cara; hocico=true: solo morro, nariz y bigotes, que se desplaza al mirar a un lado
function horneaCabeza(hocico){const[e,c]=lienzo(100,80);
 const L=[];for(let i=0;i<3400;i++){const a=R(0,Math.PI*2),d=Math.sqrt(rnd());let x=Math.cos(a)*d*25,y=Math.sin(a)*d*21;
   if(y>0){x*=1+.17*Math.sin(Math.min(1,y/13)*Math.PI*.75)}L.push([x,y,d])}
 if(!hocico){c.fillStyle=P.a[0];c.beginPath();c.ellipse(0,0,24,20,0,0,7);c.ellipse(0,6,27,13,0,0,7);c.fill()}
 L.sort((a,b)=>b[2]-a[2]);
 for(const[x,y,d]of L){let A=Math.atan2(y-5,x*.95);if(y<-2)A=mez(A,-Math.PI/2+x*.035,.55);
  if(Math.abs(x)>13&&y>0)A=Math.atan2(.45+y*.03,Math.sign(x));
  let q=P.a;const ax=Math.abs(x),n=R(-.8,.8);
  if(y<-7&&(ax+n<1.5||Math.abs(ax-5.6-(-7-y)*.12+n)<1.35||(Math.abs(ax-10.5-(-7-y)*.1+n)<1.2&&y<-9)))q=P.b;
  if(ax>14&&(Math.abs(y-1.5-(ax-14)*.25+n)<1.2||Math.abs(y-8-(ax-14)*.35+n)<1.3))q=P.b;
  if(d>.9&&y<4)q=P.o;if(y>13)q=P.s;
  if(Math.hypot((ax-4.6)/7.2,(y-9.5)/5.6)+n*.08<1||Math.hypot(x/6,(y-15)/5)+n*.08<1||(ax+n*.5<2.1-(y<0?.8:0)&&y>-3&&y<8))q=P.p;
  if(hocico?q!=P.p:q==P.p&&y<3)continue;
  if(ax>2.6&&Math.hypot((ax-9.5)/8,(y+1.2)/6)<1.12&&Math.hypot((ax-9.5)/8,(y+1.2)/6)>.75&&q!=P.p)q=[P.a[3],P.a[1]];
  if(P.tipo=='siames'&&Math.hypot((x)/15.5,(y-5.5)/13.5)+n*.06<1)q=P.m;
  if(P.tipo=='tricolor'&&q!=P.p&&y<7+n)q=x<-1.5+n?P.m:x>2.5+n?P.b:P.p;
  mechon(c,x,y,A+R(-.28,.28),(d>.85?R(5,9):R(3.5,6))*(ax>15&&y>0&&d>.8?1.25:1),R(1,1.7),de(q))}
 if(!hocico)return e;
 // hocico
 c.fillStyle=P.nariz;c.beginPath();c.moveTo(-2.7,5);c.quadraticCurveTo(0,4.2,2.7,5);c.quadraticCurveTo(1.6,7.6,0,7.9);c.quadraticCurveTo(-1.6,7.6,-2.7,5);c.fill();
 c.fillStyle='#ffffff66';c.beginPath();c.ellipse(-.7,5.4,.9,.4,0,0,7);c.fill();
 c.strokeStyle=P.l;c.lineWidth=.75;c.lineCap='round';c.globalAlpha=.8;c.beginPath();c.moveTo(0,7.9);c.lineTo(0,9.6);c.moveTo(-4.6,10);c.quadraticCurveTo(-2.4,12.6,0,9.6);c.quadraticCurveTo(2.4,12.6,4.6,10);c.stroke();
 c.fillStyle=P.l;c.globalAlpha=.35;for(const s of[-1,1])for(const[a,b]of[[5,8.4],[7,9.4],[5.6,10.4]]){c.beginPath();c.arc(s*a,b,.35,0,7);c.fill()}
 c.globalAlpha=.85;c.strokeStyle=P.l=='#121016'?'#e8e4ea':'#ffffff';c.lineWidth=.42;
 for(const s of[-1,1])for(const[y,yy,x]of[[8,4,36],[9.3,9,38],[10.4,14.5,35]]){c.beginPath();c.moveTo(s*7,y);c.quadraticCurveTo(s*21,y-2.5,s*x,yy);c.stroke()}
 return e}
function ojo(c,x,lid,feliz,px,py){const color=colorOjo(x);c.save();c.translate(x,-1.6);const s=Math.sign(x);
 if(lid>.8){c.strokeStyle=P.l;c.lineWidth=1.15;c.lineCap='round';c.beginPath();const k=feliz>.5?-3.4:2.6,y=feliz>.5?1.4:.2;c.moveTo(-4.4,y);c.quadraticCurveTo(0,y+k,4.4,y);c.stroke();c.restore();return}
 const forma=()=>{c.beginPath();c.moveTo(-5.3*s,1.6);c.bezierCurveTo(-4*s,-5.4,3.4*s,-6,5.6*s,-1.8);c.bezierCurveTo(4.6*s,4.4,-2.6*s,5.2,-5.3*s,1.6);c.closePath()};
 c.save();forma();c.clip();const g=c.createRadialGradient(0,.8,.5,0,0,6);g.addColorStop(0,color[0]);g.addColorStop(.6,color[0]);g.addColorStop(1,color[1]);c.fillStyle=g;c.fillRect(-7,-7,14,14);
 c.fillStyle='#14100e';c.beginPath();c.ellipse(px,py,mez(1.35,2.9,lim(-lid*2,0,1)),3.6,0,0,7);c.fill();
 c.fillStyle='#fff';c.beginPath();c.ellipse(px-1.5,py-1.5,.95,1.1,0,0,7);c.fill();
 const y=mez(-6,4.6,lid);c.fillStyle='#00000030';c.fillRect(-7,-8,14,y+9.2);c.fillStyle=P.a[2];c.fillRect(-7,-8,14,y+8);c.fillStyle=P.l;c.fillRect(-7,y-.45,14,.95);c.restore();
 forma();c.strokeStyle=P.l;c.lineWidth=.95;c.stroke();c.restore()}

