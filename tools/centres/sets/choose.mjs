// Which scenarios of a way round make its set: eight (or seven) far enough apart, a varied mix, two at junctions known
// from real tests, none another set of the centre has, and the kinds the centre's sets have had least of first.
import {KINDS} from './kinds.mjs';

/** From one scenario's direction to the next one's, at least (metres): check_route.mjs asks for 300. */
const APART=304;
const MOST={pull:1,meeting:1,walker:2,zebra:1,crossing:1,ring:3,mini:2,lights:2,'side-walker':2};
/** Skip ahead needs one stretch this long between scenarios, or after the last (metres). */
const SKIP=200;

export const family=o=>KINDS[o.kind].family;

/**
 * The best set of `count` (pulling up and moving off are two) from a way's offers. `used`: keys taken; `had`: how many
 * of each family the centre's sets have so far; `banned`: keys not to use on any way; `scarce`: how many known-junction
 * scenarios there are in all for the sets still to come (each); `rare`: the families the streets have few of, and how
 * many of those a set may have for them to go round. Null when none fits.
 */
export function choose(W,offers,{count=8,used=new Set(),had={},banned=new Set(),knownEach=9,width=700,exclude=new Set(),rare={each:9,families:new Set()},sets=0}={}){
  const list=offers.filter(o=>!used.has(o.key)&&!banned.has(o.key)&&!exclude.has(o.key)).sort((a,b)=>a.said-b.said),slots=count-1;
  const most=Math.max(1,...Object.values(had)),// (In more than half the centre's sets already, there being places for it on any street: the others' turn.)
    often=f=>f!=='pull'&&sets>1&&(had[f]??0)/sets>.5,want=o=>{const f=family(o),h=had[f]??0;return KINDS[o.kind].worth*(1+.55*(1-h/most))*(often(f)?.35:1)};
  let layer=[{l:[],sc:0,n:{},known:0,few:0,from:-Infinity,end:0,gap:false}];
  for(let k=0;k<slots;k++){
    const next=new Map();
    for(const b of layer)for(const o of list){
      if(o.said<b.from+APART||o.said<b.end+5)continue;
      if(o.twice?.some(s=>s>b.end-64))continue;
      const f=family(o),n=b.n[f]??0;if(n>=(MOST[f]??2))continue;
      // (Room for those still to come.)
      if(o.said+(slots-k-1)*APART+60>W.length)break;
      const known=b.known+(o.known?1:0),worth=want(o)*[1,.42,.12][n]+(o.known?known<=2?4.5:knownEach<3?-3:0:0)-(o.over?.3:0)-(rare.families.has(f)&&b.few>=rare.each?4:0);
      const e={l:[...b.l,o],sc:b.sc+worth,n:{...b.n,[f]:n+1},known,few:b.few+(rare.families.has(f)?1:0),from:o.moveSaid??o.said,end:o.end,gap:b.gap||(b.l.length>0&&o.said-b.end>SKIP)};
      const key=`${o.key}|${Object.entries(e.n).sort().map(q=>q.join('')).join()}|${Math.min(2,known)}|${e.gap}|${Math.min(e.few,3)}`,was=next.get(key);
      if(!was||was.sc<e.sc)next.set(key,e);
    }
    layer=[...next.values()].sort((a,b)=>b.sc-a.sc);
    // (Kept: the best, and among them some of each number at known junctions.)
    layer=[0,1,2].flatMap(q=>layer.filter(b=>Math.min(2,b.known)===q).slice(0,width/3));
    if(!layer.length)return null;
  }
  const whole=layer.filter(b=>b.n.pull&&b.known>=2&&(b.gap||W.length-b.end>SKIP+20)).sort((a,b)=>b.sc-a.sc)[0];
  return whole??null;
}
