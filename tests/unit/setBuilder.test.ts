import {describe,expect,it} from 'vitest';
import type {RouteLeg} from '../../src/test/route';

/** The set builder (tools/centres/sets): faults it had, each found in sets it made. */
const node=(m:string)=>import(/* @vite-ignore */ m);

interface Offered{key:string;kind:string;where:string;states:string[];names:Record<string,string>;quiet:number[][];clear:number}
/** All the builder would offer at a centre, on some thirty ways round its real streets (half a minute). */
async function offered(key:string):Promise<Offered[]>{
  const {spawnSync}=await node('node:child_process'),r=spawnSync('node',['--max-old-space-size=2500','tools/centres/sets/offered.mjs',key],{encoding:'utf8',maxBuffer:1<<28});
  expect(r.status,r.stderr).toBe(0);
  return r.stdout.trim().split('\n').map((l:string)=>JSON.parse(l));
}

describe('the set builder',()=>{
  it('knows which scenario a failed check names, so that it is not made again',async()=>{
    const {spawnSync}=await node('node:child_process'),{readFileSync}=await node('node:fs');
    // (What check.mjs keeps of what vitest prints, as run.mjs reads it: the first three lines. Taken from the file as it stands, wherever it is written.)
    const text=" × southampton-maybush-4 4523ms\nAssertionError: expected [ Array(1) ] to deeply equal []\n- Expected\n+ Received\n- []\n+ [\n+   \"upper-brownhill-pedestrian: wall bus-stop-39: 0.22 m\",\n+ ]\n";
    const line=/^const wrong=.*$/m.exec(readFileSync('tools/centres/sets/check.mjs','utf8'))?.[0]??"import {wrong} from './tools/centres/sets/wrong.mjs';";
    const r=spawnSync('node',['--input-type=module','-e',`${line}\nconsole.log(JSON.stringify(wrong(${JSON.stringify(text)}).slice(0,3)))`],{encoding:'utf8'});
    expect(r.stdout,r.stderr).toContain('upper-brownhill-pedestrian');
  });
  it('has no way on by a turn the map bans, nor a way round that makes one',async()=>{
    const {RoadNetwork}=await import('../../src/test/route'),{parseLocation}=await import('../../src/contracts'),B=await import('../../tools/centres/bannedTurns.mjs'),{withoutBans}=await node('../../tools/centres/sets/centre.mjs'),{graphOf}=await node('../../tools/centres/sets/loops.mjs');
    // (Goodmayes, with a ban made up for this: at a junction with two ways on and room before and after it, one of them.)
    const place={...parseLocation((await import('../../content/locations/goodmayes.json')).default),description:'Made up (51.5, 0.1), 900 m'},start={x:place.spawn.position.x,z:place.spawn.position.z,headingDeg:place.spawn.headingDeg};
    type Pos={road:RouteLeg['road'];dir:1|-1;along:number};type On={k:string;d:{along:number};o:{road:RouteLeg['road'];dir:1|-1;from:number}};type Graph={nodes:Map<string,{pos:Pos;on:On[]}>};
    const free=new RoadNetwork(place),all=graphOf({net:free,start}) as Graph,room=(e:On)=>e.o.dir>0?free.length(e.o.road)-e.o.from:e.o.from;
    const [from,there]=[...all.nodes].find(([,n])=>{const same=n.on.filter(e=>e.d.along===n.on[0]?.d.along);return same.length>1&&Math.abs(same[0]!.d.along-n.pos.along)>45&&same.every(e=>room(e)>45)})!;
    const [one,other]=there.on.filter(e=>e.d.along===there.on[0]!.d.along) as [On,On],{pos}=there;
    const legs=(e:On,before=45):RouteLeg[]=>[{road:pos.road,dir:pos.dir,from:e.d.along-pos.dir*before,to:e.d.along},{road:e.o.road,dir:e.o.dir,from:e.o.from,to:e.o.from+e.o.dir*45}];
    const deg=(p:{x:number;z:number})=>[51.5-p.z/111320,.1+p.x/(111320*Math.cos(51.5*Math.PI/180))],[into,on]=legs(one,25) as [RouteLeg,RouteLeg];
    const data={bans:[{id:1,kind:'no_left_turn',from:B.middleOf([into]).map(deg),via:[deg(B.middleOf([on])[0]!)],to:B.middleOf([on]).map(deg)}]};
    const {net,banned}=withoutBans(B,RoadNetwork,place,data),ways=(graphOf({net,start}) as Graph).nodes.get(from)!.on.map(e=>e.k);
    expect(there.on.map(e=>e.k)).toContain(one.k);expect(ways).not.toContain(one.k);expect(ways).toContain(other.k);
    expect(banned(legs(one))).toHaveLength(1);expect(banned(legs(other))).toEqual([]);
    // (Nor one that is right as it was meant, and by the points the set has of it comes out over the ban: Leeds (Colton Mill), Selby Road.)
    const {bannedAsWritten}=await node('../../tools/centres/sets/loops.mjs'),by=(plan:RouteLeg[]|null)=>bannedAsWritten({start,end:start,banned,written:{locate:()=>({}),planThrough:()=>plan&&{legs:plan}}},{legs:legs(other)});
    expect([by(legs(one)),by(legs(other)),by(null),bannedAsWritten({written:null},{legs:[]})]).toEqual([true,false,true,false]);
  },120_000);
  it('sees the sets of a centre opened again that the commit it works on still has as finished',async()=>{
    const {finishedThere}=await node('../../tools/centres/sets/number.mjs'),files=['made','results','leeds-1.json','leeds-old-fire-station-2.json','leeds-10.json','leeds-3.json','leeds-2.json'];
    expect(finishedThere(files,'leeds',1)).toEqual(['leeds-2','leeds-3','leeds-10']);expect(finishedThere(files,'leeds-old-fire-station',2)).toEqual([]);
  });
  it('reads a question that comes 2.8 km after the one before where it is (Carmarthen 4)',async()=>{
    const {spawnSync}=await node('node:child_process'),{mkdtempSync,readFileSync}=await node('node:fs'),{tmpdir}=await node('node:os'),dir=mkdtempSync(`${tmpdir()}/sheet-`);
    const r=spawnSync('node',['tools/centres/review_sheet.mjs','carmarthen-4','--out',dir],{encoding:'utf8',maxBuffer:1<<26});expect(r.status,r.stderr).toBe(0);
    // (Looked for 2,500 m ahead at most, it was put by another road, and "said ahead, the car goes right".)
    expect((readFileSync(`${dir}/carmarthen-4.md`,'utf8') as string).split('\n').filter(l=>l.startsWith('?? ')&&!/Select Drive/.test(l))).toEqual([]);
  },120_000);
  it('gives up a turn for every road user where the car would wait at the wrong place (Maidstone)',async()=>{
    const {sameTurn}=await node('../../tools/centres/sets/keys.mjs'),there=['right|3,4|Tonbridge Road|Oakwood Road|2','right-cyclist|3,4|Tonbridge Road|Oakwood Road|2','right-walker|3,4|Tonbridge Road|Oakwood Road|2'],others=['right|3,4|Tonbridge Road|Oakwood Road|8','emerge-right|5,4|Tonbridge Road|Oakwood Road|2','walker|3,4|2','pull|3,4|2'];
    expect(sameTurn([there[0]],[...there,...others])).toEqual(there);expect(sameTurn(['walker|3,4|2'],[...there,...others]),'along a straight').toEqual([]);
  });
  it('measures how far off a car waited for is from where the app asks about it, nearer than it is written (Horsforth 1; Oxford Cowley 3 as it was)',async()=>{
    const {asAsked}=await node('../../tools/centres/asked.mjs'),{loadScene}=await import('./decisionDrive'),{decisionPath}=await import('../../src/decision/plan'),kit={...await import('../../src/decision/stopLines'),...await import('../../src/decision/passing')},{ALL_ROUTES}=await import('../../src/decision/routes');
    const route=ALL_ROUTES.find(r=>r.id==='horsforth-1')!,{place,keepClear}=await loadScene(route),path=decisionPath(place,route,keepClear)!,off=(r:typeof route)=>{const c=r.challenges.find(c=>c.id==='broadgate-right')!,q=c.place[c.stages[0]!.id]!;return Math.hypot(q.when!.at.x-q.pause.at.x,q.when!.at.z-q.pause.at.z)};
    expect(off(route)).toBeGreaterThan(48);expect(off(asAsked(kit,place,route,path) as typeof route)).toBeLessThan(30);
    // (What a reader could not make out is still found: 38 m off across the oncoming lane.)
    const {spawnSync}=await node('node:child_process'),r=spawnSync('node',['tools/centres/sets/fair.mjs','horsforth-1','tools/centres/sets/cases/oxford-cowley-3-first.json'],{encoding:'utf8'});
    expect(r.stdout).toMatch(/glebelands-right \[too far off\].* 38 m off/);expect(r.stdout).not.toMatch(/broadgate-right \[too far off/);
  },120_000);
  it('names the cars parked just past a junction where a stream past them held the learner (Leicester Wigston 3)',async()=>{
    const {parkedPast,sayParked,spotOf}=await node('../../tools/centres/sets/parkedPast.mjs'),{loadScene}=await import('./decisionDrive'),{decisionPath}=await import('../../src/decision/plan'),G=await import('../../src/world/roadGeometry'),{ALL_ROUTES}=await import('../../src/decision/routes');
    // (As the streets were: nothing taken away from the kerb.)
    const route=ALL_ROUTES.find(r=>r.id==='leicester-wigston-3')!,{place,kerb,keepClear}=await loadScene(route,false),path=decisionPath(place,route,keepClear)!,at=(text:string)=>parkedPast(place,kerb,G,path,spotOf(text)) as Array<{x:number;z:number}>;
    const l=at('stands 50 s: 525.1 s (-775.3, 954.5) held by traffic traffic-6: car at (-882.7, 1014.9)');
    expect(l.map(p=>[p.x,p.z])).toEqual([[-765.5,949.2],[-745.7,942.3]]);expect(sayParked(l)).toBe('2 cars parked just past a junction on Wigston Road, with room for one beside');
    // (Past them there is nobody to name.)
    expect(at('stands 50 s: 540 s (-735, 938.5) held by traffic traffic-6').some(p=>p.x<-745)).toBe(false);
  },120_000);
  it('has the third exit of a roundabout and the fourth, from one give way line, as one question (Lichfield 4)',async()=>{
    const {askOf,sameAsk}=await node('../../tools/centres/sets/number.mjs'),{readFileSync}=await node('node:fs'),read=(f:string)=>JSON.parse(readFileSync(`${f}.json`,'utf8')) as {challenges:Array<{id:string;title:string;turn?:string;place:Record<string,{pause:[string,number,number]}>}>};
    const asks=(f:string)=>read(f).challenges.map(c=>{const [,x,z]=Object.values(c.place).at(-1)!.pause;return {id:c.id,...askOf(c,{x,z})}}),three=asks('content/sets/lichfield-3'),four=asks('tools/centres/sets/cases/lichfield-4');
    expect(four.flatMap(a=>three.filter(b=>sameAsk(a,b)).map(b=>`${a.id}, ${b.id}`))).toEqual(['friary-roundabout, sainte-foy-roundabout']);
    // (A car from the left is another question than one from the right; so is a cyclist.)
    const c={title:'Emerging, right turn',turn:'right'},at={x:0,z:0};expect(sameAsk(askOf(c,at),askOf(c,at))).toBe(true);expect(sameAsk(askOf(c,at),askOf(c,at,'car',true))).toBe(false);expect(sameAsk(askOf(c,at),askOf(c,at,'cyclist'))).toBe(false);
    // (Nor has one way round two such: a way that comes to that line twice, 1 km on, and leaves by another exit.)
    const {choose}=await node('../../tools/centres/sets/choose.mjs'),W={length:3000,road:()=>({speedLimitMph:30}),turned:()=>0,at:(s:number)=>({x:0,z:-(s%1000)})};
    const offer=(key:string,said:number,title='Roundabout, turn right (third exit)')=>({key,kind:'ring',street:key,known:'k',said,stops:[said+100],first:said+100,end:said+140,actors:[{}],challenge:{title,turn:'right',starts:[['c']]}});
    const two=(second:ReturnType<typeof offer>)=>(choose(W,[offer('ring|1',400),second],{count:2,pull:false}) as {l:unknown[]}|null)?.l.length;
    expect(two(offer('ring|2',1400,'Roundabout, turn right (fourth exit)'))).toBeUndefined();expect(two(offer('ring|2',1460,'Roundabout, turn right (fourth exit)')),'another line').toBe(2);
  });
  it('tries what cured such faults by hand, each no more often than it says (Cardigan 5, Inverness 3, Yeading 2, Grantham 4)',async()=>{
    const {remedy}=await node('../../tools/centres/sets/remedies.mjs'),W={length:2000,at:(s:number)=>({x:0,z:-s,dx:0,dz:-1}),near:(p:{z:number})=>({s:-p.z,d:0})};
    // (A straight way north; the car asked 1,000 m on.)
    const offer=(title:string,more:object={})=>({challenge:{title,starts:[['c',0,-900,0]],quiet:[[0,-1010,14]],place:{q:{pause:['stop',0,-1000]}}},actors:[{id:'c',path:Array.from({length:21},(_,i)=>[50-5*i,-1010])}],...more}) as {challenge:{starts:unknown[];quiet:number[][]};clear?:number[][];tried?:object};
    const van=offer('Meeting traffic'),front={check:'traffic',text:'approach: bus traffic-1 in front, 5 m on in its junction'};
    expect(remedy(van,W,front)).toMatch(/road ahead/);expect(Math.max(...van.clear!.map(c=>-c[1]!))).toBeLessThan(1000);expect(Math.min(...van.clear!.map(c=>-c[1]!))).toBeLessThan(500);
    expect(van.clear!.every(c=>c[4]===-360&&c[6]===-1000),'from 640 m before, to where it is asked').toBe(true);expect(remedy(van,W,front),'once').toBeNull();
    const held=(who:string)=>({check:'traffic',text:`stands 53 s: 207.4 s (303.1, 414.9) held by stop (waiting for ${who})`}),end=offer('Emerging, left turn');
    expect(remedy(end,W,held('c'))).toMatch(/45 m later/);expect(end.challenge.starts).toEqual([['c',0,-945,0]]);expect(remedy(end,W,held('c')),'too near the question').toBeNull();expect(remedy(offer('Emerging, left turn'),W,held('another'))).toBeNull();
    const mini=offer('Mini-roundabout, ahead');expect(remedy(mini,W,{check:'at go',text:'clear: bus'})).toMatch(/on the right/);
    // (They come along from the right, x from 50 down to -50: the circles go on straight back past where that way begins.)
    expect(mini.challenge.quiet.slice(1).map(q=>q[0])).toEqual([25,60,95,130]);
    expect(remedy(mini,W,{check:'at go',text:'clear: bus'})).toMatch(/on the right/);expect(mini.challenge.quiet).toHaveLength(8);expect(remedy(mini,W,{check:'at go',text:'clear: bus'})).toBeNull();
    expect(remedy(offer('Emerging, left turn'),W,{check:'at go',text:'clear: car'}),'that one has its lane kept clear instead').toBeNull();
  });
  it('aims for no long ride before, between and after the questions, and names a set that has one',async()=>{
    const {clockOf,longWaits}=await node('../../tools/centres/sets/waits.mjs'),{choose}=await node('../../tools/centres/sets/choose.mjs'),q=(id:string,t:number)=>({id,t});
    // (Crawley 3: 391 s to its first; Farnborough 2: 568 s between two; Grantham 3: 433 s after the last. Two questions of one scenario are no wait.)
    expect(longWaits([q('a',391),q('b',500),q('b',800),q('c',1368)],1801)).toEqual(['391 s to the first question, a (at most 120)','568 s from b to c (at most 180)','433 s after the last question (at most 120)']);
    expect(longWaits([q('a',120),q('b',300)],420)).toEqual([]);
    const W=()=>({length:5200,road:()=>({speedLimitMph:30}),turned:()=>0,at:(s:number)=>({x:0,z:-s})}),secs=clockOf(W());
    expect(secs(1340)).toBeGreaterThan(110);expect(secs(1340)).toBeLessThan(140);
    // (Seven places a set must have; for the first, one soon after the start, or one at a junction from a real test after three minutes' driving.)
    const offer=(kind:string,n:number,at:number,known=false)=>({id:`${kind}${at}`,kind,key:`${kind}|${n},${at}|A|B|0`,said:at-90,first:at,stops:[at],end:at+40,street:`Street ${n}`,known:known?'a junction':null,challenge:{id:`${kind}${at}`,title:kind}});
    const all=['walker','meeting','ring','mini','emerge-left','pull'].map((k,i)=>offer(k,i,2450+i*330)),near=offer('right',9,600),far=offer('right',9,2050,true);
    const got=choose(W(),[...all,near,far],{atKnown:0,count:8}) as {l:object[]};expect(got.l).toContain(near);expect(got.l).not.toContain(far);
  });
  it('refuses a question that takes a minute to come, practised by itself among traffic (Southampton Maybush 4)',async()=>{
    const {comesLate}=await node('../../tools/centres/sets/judge.mjs');
    expect(comesLate('q',[{t:24},{t:70}])).toEqual([]);expect(comesLate('q',[{t:63}])).toMatchObject([{challenge:'q',check:'comes late'}]);expect(comesLate('q',[])).toHaveLength(1);
  });
  it('keeps enough clear round a car at the kerb, and the lane beside it on a road of two (Farnborough)',async()=>{
    const all=await offered('farnborough'),pull=all.filter(o=>o.kind==='pull'),rings=all.filter(o=>o.kind==='ring');
    expect(pull.length).toBeGreaterThan(0);expect(pull.flatMap(o=>o.quiet.flat()).every(r=>r>=46)).toBe(true);
    // (Its big roundabouts are come to in two lanes, its small ones in one.)
    expect(new Set(rings.map(o=>o.clear))).toEqual(new Set([0,3]));expect(pull.every(o=>!o.clear)).toBe(true);
  },300_000);
  it('has one key for one turn, due north too',async()=>{
    // (The mini-roundabout on Brunel Road, gone over northwards: the same cyclist was in two sets, by 359 degrees and by 1.)
    const keys=new Set((await offered('newton-abbot')).map(o=>o.key)),there=[...keys].filter(k=>k.startsWith('mini-cyclist|5,15|')&&/\|(?:0|12)$/.test(k));
    expect(there).toEqual(['mini-cyclist|5,15|Brunel Road|Brunel Road|0']);
    expect([...keys].filter(k=>/^[^|]*\|[^|]*\|[^|]*\|[^|]*\|12$/.test(k))).toEqual([]);
  },300_000);
  it('names no road twice where one is turned into from another of its name',async()=>{
    // (Longman Drive goes off Longman Drive: "Look into Longman Drive and along Longman Drive, then go".)
    const all=await offered('inverness-longman-drive'),roads=(o:Offered)=>/^(?:The end of )?(.+?), (?:left|right)(?: at the (?:lights|crossroads))? (?:into|on to) (.+)$/.exec(o.where)?.slice(1)??[];
    expect(all.filter(o=>roads(o)[0]!==undefined&&roads(o)[0]===roads(o)[1]).map(o=>o.where)).toEqual([]);
    const off=all.filter(o=>/^Longman Drive, (?:left|right) into the side road$/.test(o.where));
    expect(off.length).toBeGreaterThan(0);
    for(const o of off){
      expect(o.states[0]).toMatch(/into the side road\.$/);
      const put=Object.values(o.names).filter(n=>/Longman Drive|side road/.test(n));
      expect(new Set(put).size,`${o.key} ${put}`).toBe(put.length);
    }
  },300_000);
  it('says who is in the way as the answer is "go", and whether the app sees them',async()=>{
    const {inTheWay}=await node('../../tools/centres/sets/atGo.mjs'),{comingNear}=await import('../../src/decision/comingNear');
    // (Out of a road going north, left into one going west: its near lane is at z -4, the far one at -7.5.)
    const car={x:0,z:0,heading:0},at=(d:number)=>d<4?{x:0,z:-d}:{x:-(d-4),z:-4},run=(x:number,z:number,dx:number)=>Array.from({length:20},(_,i)=>({x:x+dx*i*2,z}));
    const one=(o:object)=>inTheWay(car,at,[{id:'t',kind:'car',halfLength:2.2,why:'',...o}],comingNear) as Array<{seen:boolean;secs:number}>;
    const west=-Math.PI/2,east=Math.PI/2;
    expect(one({x:35,z:-4,heading:west,speed:11,way:run(35,-4,-1)}),'from the right, 3 s off').toMatchObject([{seen:true}]);
    expect(one({x:12,z:-4,heading:west,speed:3,kind:'cycle',halfLength:.9,way:run(12,-4,-1)}),'a bicycle').toHaveLength(1);
    expect(one({x:-2,z:-5,heading:Math.PI,speed:.4,way:[]}),'at its nose, hardly moving').toMatchObject([{seen:false,secs:0}]);
    // (It turns off just short of the car: nobody at the line can know.)
    expect(one({x:30,z:-4,heading:west,speed:10,way:[{x:24,z:-4},{x:16,z:-4},{x:8,z:-4},{x:6,z:-8},{x:6,z:-20}]}),'coming, and turning off before').toHaveLength(1);
    expect(one({x:34,z:-4,heading:west,speed:10,way:[{x:28,z:-4},{x:22,z:-4},{x:20,z:-8},{x:20,z:-20}]}),'in that lane, and turning off 16 m short (Omagh 3)').toHaveLength(1);
    expect(one({x:34,z:-8,heading:west+.1,speed:10,way:[{x:28,z:-6},{x:22,z:-4},{x:20,z:-8},{x:20,z:-20}]}),'not in it yet, and turning off as far short').toEqual([]);
    expect(one({x:36,z:-6,heading:west+.4,speed:9,way:Array.from({length:20},(_,i)=>({x:36-1.8*i,z:-6-.8*i}))}),'on another street that crosses the line of the lane').toEqual([]);
    expect(one({x:38,z:-4,heading:west+.22,speed:11,way:Array.from({length:26},(_,i)=>({x:38-1.9*i,z:-4-.42*i}))}),'on a road alongside, 10 m off as it comes by').toEqual([]);
    // (One letting the car go, and the next come up behind it: "go" is right. Not one that has only begun to slow for it.)
    const two=(speed:number)=>inTheWay(car,at,[{id:'a',kind:'van',halfLength:2.6,x:12,z:-4,heading:west,speed,why:'learner',way:run(12,-4,-1)},{id:'b',kind:'car',halfLength:2.2,x:22,z:-4,heading:west,speed:5,why:'behind a',way:run(22,-4,-1)}],comingNear);
    expect(two(.9)).toEqual([]);expect(two(5).length).toBeGreaterThan(0);
    // (Right off a road going north, into one going east; out of the road opposite that, going east too, comes a car with a give way line still before it: Dorchester 6.)
    const off=(d:number)=>d<4?{x:0,z:-d}:{x:d-4,z:-4},out={id:'t',kind:'car',halfLength:2.2,why:'',x:-22,z:-4,heading:east,speed:7,way:run(-22,-4,1)},line={x:-6,z:-4,heading:east},go=(lines:object[])=>(inTheWay(car,off,[out],comingNear,lines) as object[]).length;
    expect(go([])).toBe(1);expect(go([line]),'it waits at its line').toBe(0);expect(go([line,{x:0,z:-1,heading:0}]),'the learner has one as well').toBe(1);
    expect(one({x:90,z:-4,heading:west,speed:11,way:run(90,-4,-1)}),'8 s off').toEqual([]);
    expect(one({x:-35,z:-7.5,heading:east,speed:11,way:run(-35,-7.5,1)}),'in the far lane').toEqual([]);
    // (An older app takes that one for coming: the lists' branches have it.)
    let asked=0;expect(inTheWay(car,at,[{id:'t',kind:'car',halfLength:2.2,why:'',x:-35,z:-7.5,heading:east,speed:11,way:run(-35,-7.5,1)}],(_c:unknown,_a:unknown,l:object[])=>asked++?null:l[0])).toEqual([]);
    expect(one({x:-14,z:-4,heading:west,speed:9,way:run(-14,-4,-1)}),'going on ahead').toEqual([]);
    expect(one({x:0,z:9,heading:0,speed:2,way:[{x:0,z:7},{x:0,z:5}]}),'behind the car').toEqual([]);
    const bend=(end:number,n=20)=>Array.from({length:n},(_,i)=>{const d=30-2*i;return {x:end-(d>10?(d-10)*.4:0),z:d}});
    expect(one({x:-8,z:32,heading:.4,speed:9,way:bend(0)}),'behind it, round a bend').toEqual([]);
    expect(one({x:-8+2.2,z:32,heading:.4,speed:9,way:[...bend(2.2,16),{x:1.6,z:-2},{x:.6,z:-4},{x:0,z:-6}]}),'coming past it, and in before it').toHaveLength(1);
  });
  it('refuses a car of the set on its way through where Skip ahead puts the learner down (Birmingham Kingstanding 5)',async()=>{
    const {setDownOn}=await node('../../tools/centres/sets/skipAhead.mjs');
    // (A straight way north, 600 m: a question at 100 m, the next in hand at 500 m, so the car is put down 320 m on. The other sets off as the question comes.)
    const path=Array.from({length:301},(_,i)=>({x:0,z:-2*i})),p=(m:number)=>({x:0,z:-m});
    const one=(speed:number,x:number,more:object={},quiet?:number,later=false)=>{
      const a={id:'a',speed,path:Array.from({length:121},(_,i)=>({x,z:-100-4*i})),...more},s=(id:string,at:number,when:object|undefined,rest:object)=>({id,starts:[],instructAt:p(at),endAt:p(at+20),stages:[{id:'q'}],place:{q:{pause:{at:p(at)},when}},...rest});
      const challenges=[s('k',100,{actor:'a',at:{x,z:-100}},{starts:[{actor:'a',at:p(60)}],...(quiet?{quietUntil:p(quiet)}:{})}),...(later?[s('m',240,undefined,{starts:[]})]:[]),s('n',later?600:500,undefined,{starts:[]})],points=new Map<object,number>();
      for(const c of challenges)for(const q of [c.instructAt,c.endAt,(c as {quietUntil?:object}).quietUntil??c.endAt,c.place.q.pause.at,...c.starts.map(t=>(t as {at:object}).at)])points.set(q,-(q as {z:number}).z);
      return setDownOn({challenges,actors:[a]},path,points) as object[];
    };
    expect(one(12,.5),'there as it is pressed, 18 s after').toMatchObject([{challenge:'k',actor:'a'}]);
    expect(one(12,8),'on the other side').toEqual([]);
    expect(one(60,.5,{},160),'long gone').toEqual([]);
    expect(one(4,.5),'not there yet').toEqual([]);
    // (Skipped after the question that follows: 11 s after its own the car is there, 9 s before the button is. Nottingham Colwick 4.)
    expect(one(30,.5,{},undefined,true),'of the question before').toEqual([]);
    expect(one(12,.5,{parks:true}),'one that stays where it is').toEqual([]);
  });
  it('lets a place through that drives have shown clear, as long as the plan of it is the same',async()=>{
    const {skipOn}=await node('../../tools/centres/sets/skipAhead.mjs'),path=Array.from({length:301},(_,i)=>({x:0,z:-2*i})),p=(m:number)=>({x:0,z:-m});
    // (Edinburgh Currie 4, by its own line in skipDriven.json: 3.8 m, 13 s.)
    const found=(id:string,x:number)=>{
      const q=p(100),n=p(500),c=(cid:string,at:object,when?:object)=>({id:cid,starts:when?[{actor:'a',at:q}]:[],instructAt:at,endAt:at===q?p(120):n,stages:[{id:'q'}],place:{q:{pause:{at},when}}});
      const route={id,actors:[{id:'a',speed:220/13,path:Array.from({length:121},(_,i)=>({x,z:-100-4*i}))}],challenges:[c('lanark-road-west-right',q,{actor:'a',at:{x,z:-100}}),c('n',n)]};
      const K={withStops:(_:unknown,r:unknown)=>r,overKit:{placeRoutePoints:(r:typeof route)=>new Map<object,number>(r.challenges.flatMap(k=>[k.instructAt,k.endAt,k.place.q.pause.at]).map(o=>[o,-(o as {z:number}).z]))}};
      return (skipOn(K,route,null,path) as {planned:string;driven?:object}[]).map(f=>[f.planned,!!f.driven]);
    };
    expect(found('edinburgh-currie-4',3.8)).toEqual([['3.8 m, 13 s',true]]);
    expect(found('edinburgh-currie-4',2)).toEqual([['2.0 m, 13 s',false]]);
    expect(found('edinburgh-currie-5',3.8)).toEqual([['3.8 m, 13 s',false]]);
  });
  it('refuses somebody "still crossing" on green who has gone by to the side of the car (Loughborough 5)',async()=>{
    const {gonePast,pauseWrong}=await node('../../tools/centres/sets/judge.mjs'),car={x:0,z:0,heading:0};
    // (The car heads north; they walk west, over in front of it.)
    expect(gonePast(car,{x:-1.3,z:-6},{x:-2.3,z:-6})).toBeCloseTo(1.3);
    expect(gonePast(car,{x:-.5,z:-6},{x:-1.5,z:-6}),'still before it').toBeNull();
    expect(gonePast(car,{x:2.1,z:-6},{x:1.1,z:-6}),'still coming').toBeNull();
    const K={D:{misplaced:()=>null,miscoloured:()=>null}},walk=[{x:4,z:-6},{x:-6,z:-6}],path=[{x:0,z:0},{x:0,z:-50}],route={actors:[{id:'w',kind:'pedestrian',path:walk}]};
    const at=(x:number,state='Stopped at the lights. They have just turned green.')=>(pauseWrong(K,{at:{challenge:{id:'q'},stage:{id:'green',safe:'wait'},place:{state,pause:{kind:'stop'},when:{actor:'w'}}},car:{position:{x:0,y:0,z:0},heading:0,speed:0},actors:{w:{x,z:-6}},quiet:[]},false,path,route) as {check:string}[]).map(f=>f.check);
    expect(at(-1.3)).toEqual(['gone by']);expect(at(.4)).toEqual([]);expect(at(-1.3,'On Teindhill Green.')).toEqual([]);
  });
  it('refuses everyday traffic between the car and what the question is about, and a question on the move asked of a car that stands',async()=>{
    // (A bus before the parked van: Widnes 6, Cardigan 5. Held up on the way to a parked van: Grantham Somerby 5 and 6, Lowestoft 6. The test drive says who is in front.)
    const {pauseWrong}=await node('../../tools/centres/sets/judge.mjs'),K={D:{misplaced:()=>null,miscoloured:()=>null}};
    const at=(speed:number,quiet:string[])=>(pauseWrong(K,{at:{challenge:{id:'q'},stage:{id:'approach',safe:'wait'},place:{state:'On Gwbert Road, a van parked on your side ahead.',pause:{kind:'moving'}}},car:{position:{x:0,y:0,z:0},heading:0,speed},actors:{},quiet},true,[{x:0,z:0},{x:0,z:-50}],{actors:[]}) as {check:string;text:string}[]).map(f=>`${f.check}: ${f.text}`);
    expect(at(5,['bus traffic-1 in front, 5 m on'])).toEqual(['traffic: approach: bus traffic-1 in front, 5 m on in its junction']);
    expect(at(0,[])).toEqual(['pause: approach: at 0.00 m/s']);expect(at(5,[])).toEqual([]);
  });
  it('finds again what was wrong in old sets, and nothing in good ones (cases.mjs has each)',async()=>{
    const {spawnSync}=await node('node:child_process'),r=spawnSync('node',['--max-old-space-size=2500','tools/centres/sets/cases.mjs'],{encoding:'utf8',maxBuffer:1<<26});
    expect(r.stdout.split('\n').filter((l:string)=>/WRONG/.test(l)),r.stderr).toEqual([]);expect(r.status,r.stdout+r.stderr).toBe(0);
  },600_000);
  it('refuses a turn with one after another coming, and has it with the lane kept clear (Grantham Somerby 5)',async()=>{
    const {spawnSync}=await node('node:child_process'),go=(...a:string[])=>spawnSync('node',['--max-old-space-size=2500','tools/centres/sets/practise.mjs','tools/centres/sets/cases/grantham-somerby-5.json','hill-left','--patterns','app,1,2',...a],{encoding:'utf8'});
    const as=go(),clear=go('--clear');
    // (In whichever of the three the car comes: with which pattern it does changes with the traffic's rules.)
    expect(as.status,as.stdout+as.stderr).toBe(1);expect(as.stdout).toMatch(/^(app|1|2): .* s, .* m off at \d+ mph/m);
    expect(clear.stdout,clear.stderr).toBe('app: nobody\n1: nobody\n2: nobody\n');expect(clear.status).toBe(0);
  },400_000);
  it('sees who stands before what a question is about, practised by itself (Cookstown 2: a bus before the parked van), and nobody in a good one (Brentwood 2)',async()=>{
    const {spawnSync}=await node('node:child_process'),{mkdtempSync,readFileSync}=await node('node:fs'),{tmpdir}=await node('node:os'),{join}=await node('node:path'),dir=mkdtempSync(join(tmpdir(),'straights-'));
    const go=(set:string,name:string)=>{const r=spawnSync('node',['--max-old-space-size=2500','tools/centres/sets/straights.mjs',set,'--out',join(dir,name),'--patterns','2,5'],{encoding:'utf8'});return {status:r.status,said:r.stdout+r.stderr,lines:readFileSync(join(dir,name),'utf8') as string}};
    // (In either of the two: with which pattern it comes changes with the traffic's rules.)
    const wrong=go('tools/centres/sets/cases/cookstown-2.json','wrong');expect(wrong.status,wrong.said).toBe(1);
    expect(wrong.lines).toMatch(/^FOUND cookstown-2 drum-meeting [25]: \[at a stand\] approach: meant on the move, asked at 0 mph, behind bus /m);expect(wrong.lines).toMatch(/^FOUND cookstown-2 drum-meeting [25]: \[hidden\] approach: bus \S+ stands before the parked van/m);
    const good=go('brentwood-2','good');expect(good.lines).not.toMatch(/FOUND/);expect(good.status,good.said).toBe(0);
  },400_000);
});
