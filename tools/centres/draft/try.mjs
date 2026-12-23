// node try.mjs <scene> <x,z,hdg> "<x,z;x,z;...>" ["alt;..."]...  : does each through list plan? prints length and end
import {engine,cumOf} from './lib.mjs';
const [scene,st,...lists]=process.argv.slice(2);const [x,z,h]=st.split(',').map(Number);
const E=await engine();const base={id:'t',scene,start:{x,z,headingDeg:h},through:[],actors:[],challenges:[]};
const {place,keepClear}=await E.loadScene(base);
for(const l of lists){const through=l.split(';').map(q=>{const [a,b]=q.split(',').map(Number);return {x:a,z:b}});
  const p=E.decisionPath(place,{...base,through},keepClear);console.log(l,'=>',p?`${Math.round(cumOf(p).at(-1))} m end (${p.at(-1).x.toFixed(0)},${p.at(-1).z.toFixed(0)})`:'FAILS')}
await E.vite.close();process.exit(0);
