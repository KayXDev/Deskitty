// Un gato sin pantalla para las pruebas: carga los mismos scripts que la app con un lienzo de mentira.
const fs=require('fs'),vm=require('vm'),path=require('path');
function gato(){
 const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:k=='createImageData'||k=='getImageData'?()=>({data:[0,0,0,255]}):()=>({addColorStop(){}}),set:(o,k,v)=>(o[k]=v,true)});
 const el=()=>({style:{},classList:{toggle(){}},offsetWidth:80,remove(){},appendChild(){},removeAttribute(){},after(){},cloneNode:()=>el(),width:0,height:0,getContext:()=>ctx});
 const g={document:{getElementById:el,createElement:el},innerWidth:1200,innerHeight:800,location:{hash:'#manual'},performance:{now:()=>0},requestAnimationFrame(){},setTimeout(){},console,Math,isFinite};
 g.window=g;vm.createContext(g);
 for(const f of['pelaje','ropa','posturas','sonido','cerebro','vida','juguetes','dibujo','principal'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../web',f+'.js'),'utf8'),g);
 const r=c=>vm.runInContext(c,g);r('var hasta=(e,s)=>{for(let i=0;i<s*60;i++){avanza(1/60);if(est==e)return true}return false};var corre_=(s,f)=>{for(let i=0;i<s*60;i++){if(f)f(i);avanza(1/60)}}');return r}
module.exports={gato};
