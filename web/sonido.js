// Sonidos hechos al momento, sin archivos. El audio se apaga solo a los pocos segundos de silencio.
let audio=null,sonidoOn=false,ruido=null,ronr=null,cierre=0,ultimoSon={},maestro=null,fuerza=.7;
function sonidos(v){sonidoOn=!!v;if(!v)ronronea(false)}
function mesa(){if(!audio){audio=new AudioContext();maestro=audio.createGain();maestro.connect(audio.destination);const b=ruido=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 maestro.gain.value=fuerza/.7;
 if(audio.state=='suspended')audio.resume();clearTimeout(cierre);cierre=setTimeout(()=>{if(!ronr)audio.suspend()},4000);return audio}
function curva2(p,t,pts){p.setValueAtTime(pts[0][1],t);for(const[a,v]of pts.slice(1))p.linearRampToValueAtTime(v,t+a)}
function nodo(a,tipo,f,q,salida){const n=a.createBiquadFilter();n.type=tipo;n.frequency.value=f;n.Q.value=q;n.connect(salida);return n}
const SON={
 // maullido: una voz que sube y baja pasando por dos resonancias, como una boca que se abre y se cierra
 miau(a,t,s){const k=az(.9,1.15),D=az(.45,.65),v=a.createGain();v.connect(s);curva2(v.gain,t,[[0,0],[.06,.5],[D*.5,.42],[D,0]]);
  const o=a.createOscillator();o.type='sawtooth';curva2(o.frequency,t,[[0,470*k],[D*.35,760*k],[D*.6,700*k],[D,400*k]]);
  for(const[pts,q,g]of[[[[0,500],[D*.4,1150],[D,480]],5,1],[[[0,2300],[D*.4,1750],[D,1000]],8,.55],[[[0,3300],[D,2900]],8,.14]]){const h=a.createGain();h.gain.value=g;h.connect(v);const f=nodo(a,'bandpass',1000,q,h);curva2(f.frequency,t,pts);o.connect(f)}
  o.start(t);o.stop(t+D+.05)},
 // gorjeo corto, de saludo
 prrp(a,t,s){const D=.28,v=a.createGain(),m=a.createGain(),l=a.createOscillator();v.connect(s);curva2(v.gain,t,[[0,0],[.04,.3],[D,0]]);m.gain.value=.5;m.connect(v);l.frequency.value=27;const p=a.createGain();p.gain.value=.5;l.connect(p);p.connect(m.gain);
  const o=a.createOscillator();o.type='triangle';curva2(o.frequency,t,[[0,360],[D,720]]);o.connect(nodo(a,'lowpass',1800,1,m));o.start(t);l.start(t);o.stop(t+D);l.stop(t+D)},
 // campanitas: un logro, un recordatorio o el final de la concentración
 logro(a,t,s){[784,988,1319].forEach((f,i)=>{const o=a.createOscillator(),v=a.createGain(),q=t+i*.11;o.type='triangle';o.frequency.value=f;curva2(v.gain,q,[[0,0],[.015,.34],[.5,0]]);o.connect(v);v.connect(s);o.start(q);o.stop(q+.55)})},
 // castañeteo: lo que hacen al ver un pájaro o una mariposa
 trina(a,t,s){for(let i=0;i<5;i++){const o=a.createOscillator(),v=a.createGain(),q=t+i*az(.07,.1);o.type='sawtooth';curva2(o.frequency,q,[[0,900],[.04,620]]);curva2(v.gain,q,[[0,0],[.008,.22],[.045,0]]);o.connect(nodo(a,'bandpass',1500,3,v));v.connect(s);o.start(q);o.stop(q+.06)}},
 rasca(a,t,s){soplo(a,t,s,'bandpass',2600,1.1,.3,.1)},
 toque(a,t,s){golpe2(a,t,s,300,150,.09,.25)},
 salto(a,t,s){soplo(a,t,s,'bandpass',900,.8,.16,.05)},
 cae(a,t,s){golpe2(a,t,s,140,60,.12,.4)},
 caja(a,t,s){golpe2(a,t,s,190,80,.14,.5);soplo(a,t,s,'lowpass',900,.7,.12,.22)}};
function soplo(a,t,s,tipo,f,q,D,g){const n=a.createBufferSource(),v=a.createGain();n.buffer=ruido;curva2(v.gain,t,[[0,0],[D*.15,g],[D,0]]);v.connect(s);n.connect(nodo(a,tipo,f,q,v));n.start(t,Math.random());n.stop(t+D)}
function golpe2(a,t,s,f0,f1,D,g){const o=a.createOscillator(),v=a.createGain();curva2(o.frequency,t,[[0,f0],[D,f1]]);curva2(v.gain,t,[[0,0],[.006,g],[D,0]]);o.connect(v);v.connect(s);o.start(t);o.stop(t+D)}
function suena(n){if(!sonidoOn||!window.AudioContext)return;const h=performance.now();if(h-(ultimoSon[n]||-1e4)<(n=='miau'?1200:n=='trina'?2500:90))return;ultimoSon[n]=h;const a=mesa(),v=a.createGain();v.gain.value=({miau:.5,rasca:.6,salto:.7})[n]||.25;v.connect(maestro);SON[n](a,a.currentTime+.01,v)}
// ronroneo: ruido grave que late 25 veces por segundo y respira
function ronronea(si){if(!sonidoOn||!window.AudioContext)si=false;
 if(si)ronr&&(ronr.hasta=performance.now()+250);
 if(si&&!ronr){const a=mesa(),s=a.createGain(),m=a.createGain(),r=a.createGain(),n=a.createBufferSource(),l=a.createOscillator(),lg=a.createGain(),b=a.createOscillator(),bg=a.createGain();
  s.gain.setValueAtTime(0,a.currentTime);s.gain.linearRampToValueAtTime(.34,a.currentTime+.5);s.connect(maestro);r.gain.value=.7;r.connect(s);m.gain.value=.45;m.connect(r);n.buffer=ruido;n.loop=true;n.connect(nodo(a,'lowpass',260,.8,m));
  l.type='sawtooth';l.frequency.value=25;lg.gain.value=.5;l.connect(lg);lg.connect(m.gain);b.frequency.value=.55;bg.gain.value=.28;b.connect(bg);bg.connect(r.gain);for(const q of[n,l,b])q.start();
  ronr={s,q:[n,l,b],hasta:performance.now()+250,v:setInterval(()=>{if(performance.now()<ronr.hasta)return;const z=ronr;clearInterval(z.v);ronr=null;z.s.gain.setTargetAtTime(0,audio.currentTime,.12);setTimeout(()=>z.q.forEach(o=>o.stop()),600);cierre=setTimeout(()=>{if(!ronr)audio.suspend()},1500)},120)}}}
