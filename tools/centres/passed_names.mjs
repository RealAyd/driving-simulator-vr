// Words that name a road or a roundabout already behind the car as the question comes: in the line under the question, its answer
// and what a wrong answer is told. (The direction itself: done_words.mjs.) A line is a place to look at, not always a fault. Not
// listed: where traffic comes from or goes on to, and a road just gone by ("past Kiln Road") up to JUST metres back.
//
//   node tools/centres/passed_names.mjs <route ids or all>      (about 3 minutes for all)
import {engine,cumOf,at,dist,hdg,sceneFeatures} from './draft/lib.mjs';
import {inOrder} from './word_checks.mjs';

const ids=process.argv.slice(2),E=await engine(),{ALL_ROUTES}=await E.L('/src/decision/routes/index.ts');
/** On a road within ON metres of its middle; ahead unless it is more than BEHIND metres back; named from as far as REACH. */
const ON=9,BEHIND=9,REACH=250,JUST=120;
/** Named for where someone comes from or is going, or as an exit not taken: it can be anywhere. */
const FROM=/(?:from|towards|on to|to|via|leaving on|leaving for|out of)(?: the| its)?(?: [\w'-]+){0,3} $/;
/** Named as gone by. */
const PAST=/\b(?:past|behind|after|short of|south of|north of|east of|west of|turned (?:in|off))\b/i;
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');let found=0;
for(const r of ALL_ROUTES.filter(r=>ids.includes('all')||ids.includes(r.id))){
  const place=E.loadRoads(r),path=E.decisionPath(place,r,[]);if(!path)continue;
  const cum=cumOf(path),where=inOrder(path,cum,r),F=sceneFeatures(E,place),byName=new Map();
  for(const q of place.roads)if(q.name)byName.set(q.name,[...byName.get(q.name)??[],q]);
  const rounds=[...F.minis.map(m=>({...m,mini:true})),...F.rings.filter(g=>!F.minis.some(m=>dist(m,g)<4))];
  r.challenges.forEach((c,n)=>{for(const st of c.stages){
    const s=where[n][st.id],car=at(path,cum,s),a=at(path,cum,Math.max(0,s-3)),b=at(path,cum,s+3),h=hdg(b.x-a.x,b.z-a.z)*Math.PI/180;
    const ahead=q=>(q.x-car.x)*Math.sin(h)-(q.z-car.z)*Math.cos(h);
    /** Of points: how far the nearest one ahead is, and the nearest of all. */
    const look=pts=>({front:Math.min(Infinity,...pts.filter(q=>ahead(q)>-BEHIND).map(q=>dist(q,car))),near:Math.min(...pts.map(q=>dist(q,car)))});
    const dense=q=>{const u=cumOf(q.centreline),out=[];for(let i=0;i<=u.at(-1);i+=4)out.push(at(q.centreline,u,i));return out};
    const texts=[['under it',c.place[st.id].state],['answer',st.explain],...st.rules.map(x=>['told',x.fault.message])],told=new Set();
    for(const [what,text] of texts){
      for(const [name,roads] of byName){
        if(told.has(name)||!new RegExp(`\\b${escape(name)}\\b(?! roundabout)`).test(text)||[...byName.keys()].some(o=>o.length>name.length&&o.includes(name)&&text.includes(o)))continue;
        const {front,near}=look(roads.flatMap(dense));
        if(FROM.test(text.slice(0,text.indexOf(name)))||PAST.test(text)&&near<JUST)continue;
        if(near>ON&&front>REACH){told.add(name);found++;console.log(`${r.id}/${c.id}/${st.id}\t${name} (${Math.round(near)} m, behind)\t${what}\t${text}`)}
      }
      const ring=text.search(/roundabout/i);
      if(ring>=0&&!told.has('ring')&&!FROM.test(text.slice(0,ring).replace(/\S*$/,''))&&!PAST.test(text)){
        const g=rounds.map(g=>({far:dist(g,car)-g.r,front:ahead(g)+g.r})).filter(g=>g.far<REACH),to=g.filter(q=>q.front>0);
        if(!to.length){told.add('ring');found++;console.log(`${r.id}/${c.id}/${st.id}\ta roundabout (${g.length?`${Math.round(Math.min(...g.map(q=>q.far)))} m, behind`:'none near'})\t${what}\t${text}`)}
      }
    }
  }});
}
console.log(`${found} names of what is behind the car`);
await E.vite.close();process.exit(0);
