import {it} from 'vitest';
import {parseLocation} from '../../src/contracts';
import {drivingView,prepareRoundabouts} from '../../src/world/roundabouts';
import {centralReservations} from '../../src/world/dualCarriageway';
import {insidePolygon} from '../../src/world/roadGeometry';
// zz-ringcmp: the roundabouts found with the old maps and the new ones (all places): PART=i/n OUT=file OLD=dir
const node=(m:string)=>import(/* @vite-ignore */ m),env=(globalThis as any).process.env;
it('rings',async()=>{
  const {gunzipSync}=await node('node:zlib'),fs=await node('node:fs');
  const [part,of]=(env.PART??'0/1').split('/').map(Number);
  const files=['public/scenes','public/centres'].flatMap(d=>fs.readdirSync(d).filter((f:string)=>f.endsWith('.gz')).map((f:string)=>`${d}/${f}`)).filter((_:any,i:number)=>i%of===part);
  for(const f of files){
    const row:any={file:f};
    try{
      const read=(dir:string)=>{const place=parseLocation(JSON.parse(gunzipSync(fs.readFileSync(dir+f)).toString()).location);prepareRoundabouts(place);centralReservations(place);return {place,j:drivingView(place).junctions}};
      const a=read(env.OLD+'/'),b=read(''),key=(j:any)=>`${j.position.x.toFixed(0)},${j.position.z.toFixed(0)}`;
      const ka=new Map(a.j.map((j:any)=>[key(j),j])),kb=new Map(b.j.map((j:any)=>[key(j),j]));
      row.n=[a.j.length,b.j.length];
      row.lost=[...ka].filter(([k])=>!kb.has(k)).map(([k,j]:any)=>({at:k,r:+j.radius.toFixed(0),in:b.place.buildings.filter(x=>Math.hypot(x.footprint[0]!.x-j.position.x,x.footprint[0]!.z-j.position.z)<j.radius+2&&(j.outline?insidePolygon({x:x.footprint.reduce((s:number,p:any)=>s+p.x,0)/x.footprint.length,z:x.footprint.reduce((s:number,p:any)=>s+p.z,0)/x.footprint.length},j.outline):true)).map(x=>[x.id,x.use,x.height])}));
      row.won=[...kb].filter(([k])=>!ka.has(k)).map(([k,j]:any)=>({at:k,r:+j.radius.toFixed(0)}));
      if(env.SMALL)row.small=b.j.filter((j:any)=>j.outline).map((j:any)=>({at:key(j),r:+j.radius.toFixed(0),area:Math.round(b.place.buildings.filter(x=>x.source!=="approximate"&&x.footprint.some((p:any)=>insidePolygon(p,j.outline))).reduce((s:number,x:any)=>s+Math.abs(x.footprint.reduce((q:number,p:any,i:number)=>{const w=x.footprint[(i+1)%x.footprint.length];return q+p.x*w.z-w.x*p.z},0))/2,0))})).filter((x:any)=>x.area>0);
    }catch(e){row.error=String(e).slice(0,160)}
    fs.appendFileSync(env.OUT,JSON.stringify(row)+'\n');
  }
},3600000);
