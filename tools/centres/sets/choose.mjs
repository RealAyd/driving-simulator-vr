// Which scenarios of a way round make its set: eight (or seven) far enough apart, a varied mix, two at junctions known
// from real tests, none another set of the centre has, and the kinds the centre's sets have had least of first.
import {HELD,KINDS} from './kinds.mjs';
import {askOfOffer,sameAsk} from './number.mjs';
import {COSTS,clockOf,over} from './waits.mjs';

/** From one scenario's direction to the next one's, at least (metres): check_route.mjs asks for 300. */
const APART=304;
const MOST={pull:1,meeting:1,walker:1,zebra:1,crossing:1,bus:1,works:1,ring:3,mini:2,lights:2,'side-walker':2};
/** The same, where the streets have too little else: two people stepping out. */
export const TWO={...MOST,walker:2};
/** What a scenario loses right after one of its own kind: near what the best is worth, so only where the streets have little else. */
const ALIKE=4;
/** And on the same road as that one: more than any set is worth, so only where no way round makes a set without. */
const TWICE=60;
/** Skip ahead needs one stretch this long between scenarios, or after the last (metres). */
const SKIP=200;
/** Two of a kind along a straight, in one set, stop the car at least this far apart (metres; `fair.mjs` refuses them under 20). */
const NOT_THERE=60;

/** Any two sets of a centre share this many turns at the most (each with another road user), and no turn is in more sets than MANY. */
const SHARED=1,MANY=3;
const STRAIGHTS=new Set(['pull','walker','meeting','works','bus','zebra','crossing']);
export const family=o=>KINDS[o.kind].family;
/** A scenario at a turn (not along a straight): the same one again, with another road user, is the same place to a learner. */
export const atTurn=f=>!!f&&!STRAIGHTS.has(f);
/** Where a scenario is, whoever is met there; and what it is on which street: what a learner would know again. */
export const spots=o=>[o.key.slice(o.key.indexOf('|')+1),`${family(o)}|${o.street}`];

/**
 * The best set of `count` (pulling up and moving off are two) from a way's offers. `used`: keys taken; `had`: how many
 * of each family the centre's sets have so far; `banned`: keys not to use on any way; `scarce`: how many known-junction
 * scenarios there are in all for the sets still to come (each); `rare`: the families the streets have few of, and how
 * many of those a set may have for them to go round; `seen`: how often the centre's sets have been at each of `spots`;
 * `atKnown`: how many must be at known junctions (the owner's bar: two); `shares`: the centre's sets that have an offer's turn already; `shared`:
 * how many turns this set may share with any one of them.
 * Null when none fits.
 */
export function choose(W,offers,how={}){
  // (Pulling up is in every set but where half the centre's have it already and there are eight others: they are not to feel alike.)
  const {had={},sets=0}=how;
  return sets>1&&(had.pull??0)/sets>=.5&&best(W,offers,{...how,pull:false})||best(W,offers,how);
}
/** How far apart the car stands in two scenarios of a way (metres). */
const far=(W,a,b)=>{const p=W.at(a.stops.at(-1)),q=W.at(b.stops.at(-1));return Math.hypot(p.x-q.x,p.z-q.z)};
function best(W,offers,{pull=true,shares=()=>[],shared=SHARED,count=8,used=new Set(),had={},banned=new Set(),knownEach=9,width=700,exclude=new Set(),rare={each:9,families:new Set()},sets=0,most:many=MOST,seen=new Map(),atKnown=2}={}){
  const list=offers.filter(o=>!HELD.has(o.kind)&&!used.has(o.key)&&!banned.has(o.key)&&!exclude.has(o.key)&&(pull||family(o)!=='pull')&&shares(o).length<MANY).sort((a,b)=>a.said-b.said),slots=pull?count-1:count;
  const most=Math.max(1,...Object.values(had)),// (In more than half the centre's sets already, there being places for it on any street: the others' turn.)
    often=f=>f!=='pull'&&sets>1&&(had[f]??0)/sets>.5,want=o=>{const f=family(o),h=had[f]??0;return KINDS[o.kind].worth*(1+.55*(1-h/most))*(often(f)?.35:1)};
  // (Somewhere else than the centre's other sets, where there is somewhere else: the same turn with another road user is, to a learner, the same place again.)
  const again=new Map(list.map(o=>{const [place,street]=spots(o);return [o,6*Math.min(2,seen.get(place)??0)+.5*Math.min(4,seen.get(street)??0)]}));
  const clock=clockOf(W),asks=new Map(list.map(o=>[o,askOfOffer(W,o)]));
  let layer=[{l:[],sc:0,n:{},known:0,few:0,at:[],from:-Infinity,end:0,gap:false,sh:{}}];
  for(let k=0;k<slots;k++){
    const next=new Map();
    for(const b of layer)for(const o of list){
      if(o.said<b.from+APART||o.said<b.end+5)continue;
      if(o.twice?.some(s=>s>b.end-64))continue;
      // (Once in a set: a way that goes round a lap twice comes by the same place again.)
      if(b.l.some(q=>spots(q)[0]===spots(o)[0]||sameAsk(asks.get(q),asks.get(o))))continue;
      const f=family(o),n=b.n[f]??0;if(n>=(many[f]??2))continue;
      if(n&&STRAIGHTS.has(f)&&b.l.some(q=>family(q)===f&&far(W,q,o)<NOT_THERE))continue;
      // (Room for those still to come.)
      if(o.said+(slots-k-1)*APART+60>W.length)break;
      const with_=shares(o),sh=with_.length?{...b.sh}:b.sh;if(with_.some(i=>(sh[i]=(sh[i]??0)+1)>shared))continue;
      const known=b.known+(o.known?1:0),worth=want(o)*[1,.42,.12][n]+(o.known?known<=2?4.5:knownEach<3?-3:0:0)-(rare.families.has(f)&&b.few>=rare.each?4:0)-(b.last===f?b.at.at(-1)===o.street?TWICE:ALIKE:0)-1.1*b.at.filter(q=>q===o.street).length-again.get(o)-COSTS*over(b.l.length?'between':'first',clock(o.first)-clock(b.l.length?b.last_:0));
      const e={sh,l:[...b.l,o],sc:b.sc+worth,n:{...b.n,[f]:n+1},known,few:b.few+(rare.families.has(f)?1:0),at:[...b.at,o.street],last:f,last_:o.stops.at(-1),from:o.moveSaid??o.said,end:o.end,gap:b.gap||(b.l.length>0&&o.said-b.end>SKIP)};
      // (The kind it ends on goes with its key: the next one is weighed against it.)
      const key=`${o.key}|${Object.entries(e.n).sort().map(q=>q.join('')).join()}|${Math.min(2,known)}|${e.gap}|${Math.min(e.few,3)}|${Object.entries(sh).filter(q=>q[1]>=shared).map(q=>q[0]).join()}`,was=next.get(key);
      if(!was||was.sc<e.sc)next.set(key,e);
    }
    layer=[...next.values()].sort((a,b)=>b.sc-a.sc);
    // (Kept: the best, and among them some of each number at known junctions.)
    layer=[0,1,2].flatMap(q=>layer.filter(b=>Math.min(2,b.known)===q).slice(0,width/3));
    if(!layer.length)return null;
  }
  const whole=layer.filter(b=>(b.n.pull||!pull)&&b.known>=atKnown&&(b.gap||W.length-b.end>SKIP+20)).map(b=>({...b,sc:b.sc-COSTS*over('last',clock(W.length)-clock(b.last_))})).sort((a,b)=>b.sc-a.sc)[0];
  return whole??null;
}
