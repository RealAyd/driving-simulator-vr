// Whether the learner can see what a question is about as it comes among everyday traffic: nobody of it between the car and that, none before it in the
// picture, and a question on the move asked on the move. For a scenario practised by itself (straights.mjs), where the whole drives seldom show it.
import {dist} from '../draft/lib.mjs';
import {comesLate,linesIn,pauseWrong} from './judge.mjs';

/** A phone on its side and a computer, and what the panel leaves free: as judge.mjs has them. */
const SCREENS=[['phone',844,390,381],['computer',1280,720,345]].map(([name,w,h,panel])=>[name,{left:2*panel/w-1,right:1,bottom:-1,top:1-120/h},{halfAcross:95*Math.PI/360,halfUp:Math.atan(Math.tan(95*Math.PI/360)*h/w)}]);
/** How high an everyday vehicle is, and half across (metres). */
const SIZE={bus:{height:4.3,halfWidth:1.27},cycle:{height:1.8,halfWidth:.3},car:{height:1.5,halfWidth:.9}};
/** The set's own parked vehicle a question speaks of is this near the learner, and ahead (metres). */
const NEAR=70;
/** Slower than this a question on the move is asked at a stand (m/s), as judge.mjs has it. */
const STANDS=1.5;
/** What is hidden: every one of these heights of it (metres). */
const HEIGHTS={foot:[.6,1.1,1.6],car:[.5,.9,1.3],van:[.7,1.3,1.9],bus:[1,2,3.2]};

/** What a question is about besides who comes: the vehicle the set itself has parked there, or the bus it is to pass. */
export function besides(route,p){
  const c=p.at.challenge,says=`${p.at.place.state} ${p.at.stage.explain??''}`,car=p.car.position,fx=Math.sin(p.car.heading),fz=-Math.cos(p.car.heading),ahead=q=>(q.x-car.x)*fx+(q.z-car.z)*fz>0&&dist(q,car)<NEAR;
  const out=[];
  if(/\b(?:van|lorry|parked)\b/i.test(says)){const v=(route.parked??[]).filter(ahead).sort((a,b)=>dist(a,car)-dist(b,car))[0];if(v)out.push({x:v.x,z:v.z,what:`the parked ${v.kind??'car'}`,kind:v.kind==='van'?'van':'car'})}
  const bus=c.passes&&p.actors[c.passes];if(bus&&ahead(bus))out.push({x:bus.x,z:bus.z,what:`the ${route.actors.find(a=>a.id===c.passes)?.name??'bus'} it is to pass`,kind:'bus'});
  return out;
}
/** Who of the everyday traffic stands between the camera, as the app puts it, and what the question is about: {id,kind,what,screen}, those without whom it would be seen. */
export function hiders(F,route,p,tall){
  if(!p.subject||p.subject.gone||p.at.stage.safe==='go')return [];
  const pose={position:{x:p.car.position.x,y:0,z:p.car.position.z},heading:p.car.heading},out=[];
  const near=p.traffic.filter(q=>dist(q,p.car.position)<90),boxes=near.map(q=>({x:q.x,z:q.z,heading:q.heading,halfLength:q.halfLength,...SIZE[q.kind]??SIZE.car}));
  const abroad=F.inTheWay(boxes),seen=F.fromCar(pose,p.subject,[...tall,...abroad]),alone=boxes.map(b=>F.fromCar(pose,p.subject,F.inTheWay([b])).tall);
  const who=p.at.place.when?.actor,a=who&&p.actors[who],own=route.actors.find(x=>x.id===who);
  const about=[...(a?.present&&!p.subject.up?[{x:p.subject.at.x,z:p.subject.at.z,what:own?.name??who,kind:p.subject.foot?'foot':'car'}]:[]),...besides(route,p)].map(q=>({...q,...F.fromCar(pose,{at:{x:q.x,z:q.z},way:[]},[]).subject.at}));
  for(const [screen,free,lens] of SCREENS){
    const shot=F.frameQuestion(p.at.place.frame,seen.subject,free,lens,seen.tall)??F.ownShot(p.at.place.frame),eye=F.shotEye(shot);
    for(const q of about)for(const [i,v] of near.entries())if(!out.some(o=>o.id===v.id&&o.what===q.what)&&HEIGHTS[q.kind].every(y=>F.standsBetween(eye,{x:q.x,y,z:q.z},alone[i])))out.push({id:v.id,kind:v.kind,what:q.what,screen,at:{x:v.x,z:v.z}});
  }
  return out;
}
/** What is wrong as a question of a scenario practised by itself comes: as in the drives, and what the learner cannot see. */
export function straightWrong(K,F,p,route,path,lines,tall){
  const id=p.at.challenge.id,stage=p.at.stage.id,still=p.at.place.pause.kind==='moving'&&p.car.speed<=STANDS,f=(check,text)=>out.push({challenge:id,check,text:`${stage}: ${text}`}),where=q=>`p(${q.x.toFixed(1)},${q.z.toFixed(1)})`;
  // (Told once, with what it stands behind.)
  const out=pauseWrong(K,p,true,path,route,lines).filter(x=>!still||!/^[\w-]+: at [\d.]+ m\/s$/.test(x.text)&&!/ in front, /.test(x.text)),front=p.front.map(q=>({...q,at:p.traffic.find(t=>t.id===q.id)}));
  if(still)f('at a stand',`meant on the move, asked at ${(p.car.speed*2.237).toFixed(0)} mph${front.length?`, behind ${front.map(q=>`${q.kind} ${q.id} (${q.why||'free'})`).join(', ')}`:`, held by ${p.held}`}`);
  for(const q of front)if(q.on===null)f('hidden',`${q.kind} ${q.id} is between the car and who comes, ${where(q.at??p.car.position)}`);
  for(const q of hiders(F,route,p,tall))f('hidden',`${q.kind} ${q.id} stands before ${q.what} in the picture (${q.screen}), ${where(q.at)}`);
  return out;
}
/** One scenario practised by itself among everyday traffic (`seed`: its pattern; none: the one the app begins with): what is wrong, to its last question. */
export async function practisedStraight(K,route,id,seed){
  const {E,D}=K,F=await E.L('/src/decision/framing.ts'),{place,layout,signs,keepClear}=await D.loadScene(route),path=E.decisionPath(place,route,keepClear),as=await D.asDriven(route),i=as.challenges.findIndex(c=>c.id===id),n=K.asked(as.challenges[i]).length;
  const r=await D.drive({},i,D.EVERYDAY,seed,as,false,undefined,s=>s.pauses.length>=n),tall=F.tallThings(place,layout,signs),lines=linesIn(K,place);
  return [...comesLate(id,r.pauses),...r.pauses.flatMap(p=>straightWrong(K,F,p,route,path,lines,tall))];
}
