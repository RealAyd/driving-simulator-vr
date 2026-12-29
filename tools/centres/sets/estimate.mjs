// How many more sets each centre's streets and evidence have room for, without driving any: a few ways round each, their
// scenarios, and the best sets one after another as the builder would choose them. A quick look (half a minute a centre)
// at which centres will fall short of six (number.mjs, MOST), and of what: two of a set's scenarios at known junctions, or one
// where two do not fit (`with_one`: how many of them), and three places at least that no earlier set of the centre has. Parked cars are not looked at, so a real build finds a little less.
//
//   node tools/centres/sets/estimate.mjs <centres or all> [--part 1/3] [--out <file.jsonl>] [--ways 24]
import fs from 'node:fs';
import {dist} from '../draft/lib.mjs';
import {setEngine,ready,survey} from './engine.mjs';
import {loops} from './loops.mjs';
import {choose,family,TWO} from './choose.mjs';
import {MOST,NEW_PLACES,newPlaces,placeOf} from './number.mjs';

/** Kept 60 m from the centre's other sets' of the same kind, as build.mjs does. */
const STRAIGHTS=new Set(['pull','walker','meeting']);
const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf(`--${k}`);return i<0?d:args.splice(i,2)[1]},[part,of]=opt('part','1/1').split('/').map(Number),OUT=opt('out',null),WAYS=+opt('ways',24);
const E=await setEngine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts'),keys=[...new Set(ALL_ROUTES.map(r=>r.id.replace(/-\d+$/,'')))].filter(k=>args.includes('all')||args.includes(k)).filter((_,i)=>i%of===part-1);
const did=new Set(OUT&&fs.existsSync(OUT)?fs.readFileSync(OUT,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l).key):[]);
for(const key of keys){
  if(did.has(key))continue;
  const t=Date.now(),row={key};
  try{
    const C=await ready(E,key,true),have=C.sets.length,want=MOST-have,known=[];
    const at=share=>loops(C,C.G,{want:WAYS,seed:7919,tries:WAYS*60,share});
    let L=at(.5);Object.assign(row,{have,km:Math.round(C.place.roads.reduce((n,r)=>n+r.centreline.slice(1).reduce((l,p,i)=>l+dist(p,r.centreline[i]),0),0)/1000),known_roads:C.knownRoads.size,known_junctions:C.known.length,ways:L.length});
    if(!L.length)row.any=at(0).length;
    const S=L.map(r=>survey(E,C,r)).filter(Boolean),every=new Map();
    for(const v of S)for(const o of v.offers)every.set(o.key,o);
    const used=new Set(),had={},places=new Set(C.sets.flatMap(r=>r.challenges.map(placeOf))),cs=b=>b.l.flatMap(o=>[o.challenge,...o.also?[o.also.challenge??o.also]:[]]);let made=0;
    for(const o of every.values())if(o.known)known.push(o);
    row.scenarios=every.size;row.at_junctions=[...every.values()].filter(o=>!['pull','walker','meeting'].includes(family(o))).length;row.at_known=known.length;
    // (By the owner's bar; then on from there without its two at known junctions, to say how many more there would be.)
    const stood=[],near=v=>new Set(v.offers.filter(o=>STRAIGHTS.has(family(o))&&stood.some(t=>t.f===family(o)&&dist(t.at,v.W.at(o.stops.at(-1)))<60)).map(o=>o.key));
    const more=atKnown=>{
      for(;made<want;made++){
        const left=want-made,knownEach=known.filter(o=>!used.has(o.key)).length/left;let best=null;
        for(const [size,most] of [[8,TWO],[7,TWO]]){for(const v of S){const b=choose(v.W,v.offers,{count:size,most,used,had,knownEach,atKnown,exclude:near(v),width:90,sets:have+made});if(b&&(!best||b.sc>best.sc)&&newPlaces(cs(b),places).length>=NEW_PLACES)best={...b,size,W:v.W}}if(best)break}
        if(!best)break;if(atKnown===1)row.with_one=(row.with_one??0)+1;for(const c of cs(best))places.add(placeOf(c));if(best.size===7)row.sevens=(row.sevens??0)+1;for(const o of best.l)if(STRAIGHTS.has(family(o)))stood.push({f:family(o),at:best.W.at(o.stops.at(-1))});
        for(const o of best.l){used.add(o.key);had[family(o)]=(had[family(o)]??0)+1}
      }
    };
    more(2);more(1);
    row.sets=have+made;
    if(row.sets<MOST){
      if(L.length){more(0);row.without_known=have+made}
      row.why=!C.ev?'no evidence file':!L.length?(row.any?'no way round with half on known roads':'no way round of this length'):row.without_known>row.sets?'too few scenarios at known junctions':'too few different scenarios on its streets';
    }
  }catch(e){row.failed=String(e.message).slice(0,160)}
  row.secs=Math.round((Date.now()-t)/1000);const line=JSON.stringify(row);console.log(line);if(OUT)fs.appendFileSync(OUT,line+'\n');
}
await E.vite.close();process.exit(0);
