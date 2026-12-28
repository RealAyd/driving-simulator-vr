import {expect,it} from 'vitest';
import {ALL_ROUTES} from '../../src/decision/routes';
import {roadHalfWidth,roadsNear,sampleRoad} from '../../src/world/roadGeometry';
import {layoutSignage,type SignPanel} from '../../src/world/signage';
import {loadScene} from './decisionDrive';

const ALL=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env.PLATES;
const SCENES=ALL==='all'?[...new Set(ALL_ROUTES.map(r=>r.scene))]:['chertsey-london-route-1','dumfries-route-1','sale-route-1','chadderton-route-1','chadderton-route-2','sheffield-middlewood-road-route-1','redhill-aerodrome-route-1','airdrie-route-1',
  'morden-route-1','hendon-london-route-1','hendon-london-route-2','preston-route-2','warrington-route-2','goodmayes-london-route-1','barnsley-route-1'];

/** On their own pavement still, by a tight corner, with no other place clear of the light. */
const NO_OTHER=['chadderton-route-2 Broadway (488.4, -51.2)','goodmayes-london-route-1 Cameron Road (-402.0, 127.6)'];

// (Chertsey 1: to clear a light, "Chertsey Road" went on to Eastworth Road, past that street's own name. `PLATES=all`: every scene, a quarter of an hour.)
it('a street\'s name that makes way for a light stays on its own street, or as near it as it was',async()=>{
  let moved=0;const strayed:string[]=[];
  for(const scene of SCENES){
    const {place,signs,layout}=await loadScene(ALL_ROUTES.find(r=>r.scene===scene)!);
    if(!place.signals.length)continue;
    /** How much nearer the plate is to another street with a name than to its own (metres); 0: its own is the nearest. */
    const astray=(p:SignPanel)=>{
      const near=roadsNear(place.roads,p.x,p.z).filter(r=>r.name).map(r=>({own:p.face.kind==='street-name'&&r.name===p.face.text,far:sampleRoad(r,p.x,p.z).distance-roadHalfWidth(r)}));
      const to=(own:boolean)=>Math.min(...near.filter(n=>n.own===own).map(n=>n.far));
      return Math.max(0,to(true)-to(false));
    };
    const names=(panels:readonly SignPanel[])=>panels.filter(p=>p.face.kind==='street-name'),bare=names(layoutSignage({...place,signals:[]},layout).panels);
    for(const p of names(signs.panels)){
      const text=(q:SignPanel)=>q.face.kind==='street-name'&&q.face.text,off=(q:SignPanel)=>Math.hypot(q.x-p.x,q.z-p.z);
      const was=bare.filter(q=>text(q)===text(p)).reduce<SignPanel|null>((a,b)=>a&&off(a)<=off(b)?a:b,null);if(!was)continue;
      if(Math.hypot(p.x-was.x,p.z-was.z)<.01)continue;
      moved++;
      if(astray(p)>astray(was)+.01)strayed.push(`${scene} ${text(p)} (${p.x.toFixed(1)}, ${p.z.toFixed(1)})`);
    }
  }
  expect(moved).toBeGreaterThan(5);
  expect(strayed.filter(s=>!NO_OTHER.includes(s))).toEqual([]);
},1_800_000);
