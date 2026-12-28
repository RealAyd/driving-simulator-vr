import {describe,expect,it} from 'vitest';
import {assessStage,summarise,type ChallengeLogic} from '../../src/decision/assess';
import {BRENTWOOD_ROUTE_1} from '../../src/decision/routes/brentwoodRoute1';
import {BRENTWOOD_ROUTE_2} from '../../src/decision/routes/brentwoodRoute2';
import {ALL_ROUTES,DECISION_ROUTES} from '../../src/decision/routes';
import {everyButtonPasses} from './everyButton';
import {TURN_BUTTONS} from '../../src/decision/turnButtons';

const challenge=(route:typeof BRENTWOOD_ROUTE_1,id:string)=>route.challenges.find(c=>c.id===id)!;
// An emerging left turn (approach, line, clear), the mini-roundabout ahead (one decision, on the move), meeting
// traffic behind a parked van.
const C1=challenge(BRENTWOOD_ROUTE_1,'king-edward-emerge'),C2=challenge(BRENTWOOD_ROUTE_2,'the-drive-mini'),
  C3=challenge(BRENTWOOD_ROUTE_1,'queens-road-meeting');
const levels=(v:{faults:{level:string}[]})=>v.faults.map(f=>f.level);

describe('decision challenges as authored',()=>{
  it('a red light at a crossing: interior mirror, then Stop; on green: the interior mirror, then go (no look asked)',()=>{
    const c=DECISION_ROUTES.find(r=>r.id==='sheffield-middlewood-road-1')!.challenges.find(x=>x.id==='middlewood-crossing')!;
    const [red,green]=c.stages;
    expect(red!.accepted[0]).toEqual(['mirror-interior','give-way']);
    expect(red!.labels?.['give-way']).toBe('Stop');
    expect(green!.accepted[0]).toEqual(['mirror-interior','go']);
    expect(assessStage(c,green!.id,['mirror-interior','go']).faults).toEqual([]);
    expect(assessStage(c,green!.id,['mirror-interior','mirror-left','mirror-right','go']).faults).toEqual([]);
    expect(assessStage(c,green!.id,['go']).faults.map(f=>f.ruleId)).toContain('check-crossing');
  });
  it('at traffic lights the choice is Stop or Continue; waiting in the junction on green for an oncoming car stays Give way',()=>{
    const c=(id:string)=>DECISION_ROUTES.find(r=>r.id==='bredbury-manchester-1')!.challenges.find(x=>x.id===id)!;
    for(const st of c('lingard-lights').stages)expect([st.labels?.[st.wait!],st.labels?.[st.go!]],st.id).toEqual(['Stop','Continue']);
    for(const st of c('ashton-lights').stages.filter(x=>c('ashton-lights').place[x.id]?.when&&x.wait))expect(st.labels?.[st.wait!],st.id).toBeUndefined();
    // (Every route: wherever the lights are red for the car, the wait reads Stop.)
    for(const r of DECISION_ROUTES)for(const x of r.challenges)for(const st of x.stages)
      if(x.lights&&st.wait&&x.place[st.id]?.lights==='red')expect(st.labels?.[st.wait],`${r.id} ${x.id}/${st.id}`).toBe('Stop');
  });
  it('what is said at lights is true at all of them: no traffic crossing in front, no junction, where there may be none; right on green speaks of traffic coming',()=>{
    let right=0;
    for(const r of DECISION_ROUTES)for(const c of r.challenges)if(c.lights)for(const st of c.stages)for(const x of st.rules){
      const said=x.fault.message,where=`${r.id} ${c.id}/${st.id} ${x.id}`;
      expect(said,where).not.toMatch(/red, with traffic crossing in front|junction was clear|the crossing for anyone late across, before/);
      if(c.turn==='right'&&/^Green means go only if the way is clear: turning right/.test(said)){right++;expect(said,where).toContain('give way to anyone coming towards you')}
      if(c.turn==='right')expect(said,where).not.toBe('Green means go only if the way is clear. Check the junction for anyone late through before you move off.');
    }
    expect(right).toBeGreaterThan(60);
  });
  it('straight over a roundabout by its first way out, a left signal is no fault; with an exit on the left before it, it is',async()=>{
    const {FIRST_EXITS}=await import('../../src/decision/firstExits');
    const level=(id:string)=>{
      const [route,name]=id.split('/'),c=ALL_ROUTES.find(r=>r.id===route)!.challenges.find(x=>x.id===name)!,st=c.stages[0]!;
      return assessStage(c,st.id,['mirror-interior','signal-left',...st.accepted[0]!.filter(b=>b!=='mirror-interior')]).faults.map(f=>f.level);
    };
    for(const id of FIRST_EXITS)expect(level(id),id).toEqual(['feedback']);
    expect(FIRST_EXITS.has('hereford-1/yazor-mini')).toBe(true);
    // (A first way out that is to the left, not straight over, asks for the left signal.)
    expect(FIRST_EXITS.has('lanark-1/ladyacre-roundabout')).toBe(false);
    expect(ALL_ROUTES.find(r=>r.id==='lanark-1')!.challenges.find(c=>c.id==='ladyacre-roundabout')!.stages[0]!.accepted[0]).toContain('signal-left');
    expect(FIRST_EXITS.has('brentwood-4/drive-mini')).toBe(false);
    expect(['minor','serious']).toContain(level('brentwood-4/drive-mini')[0]);
  });
  it('a right turn never asks to position to the right, on any route',()=>{
    for(const r of DECISION_ROUTES)for(const c of r.challenges)for(const st of c.stages)
      expect(st.accepted[0],`${r.id} ${c.id}/${st.id}`).not.toContain('position-right');
  });
  it('moving off is always signalled, after the mirrors; pulling up, a signal before the place is chosen is no fault',()=>{
    const route=DECISION_ROUTES.find(r=>r.id==='brentwood-1')!;
    const off=route.challenges.find(x=>x.id==='rose-valley-move-off')!;
    // (The owner, 16 December 2026: every mirror and both blind spots, across from the kerb side, then the signal.)
    expect(off.stages[0]!.accepted[0]).toEqual(['drive','mirror-interior','mirror-left','blind-spot-left','blind-spot-right','mirror-right','signal-right','give-way']);
    for(const r of DECISION_ROUTES)for(const c of r.challenges)if(/move-off$/.test(c.id))expect(c.stages[0]!.accepted[0],`${r.id} ${c.id}`).toContain(`signal-${c.turn}`);
    const unsignalled=new Map([['check',['drive','mirror-interior','mirror-right','blind-spot-right','give-way']]]);
    const allRound=['mirror-interior','mirror-left','blind-spot-left','blind-spot-right','mirror-right'];
    expect(assessStage(off,'clear',[...allRound,'go'],unsignalled).faults.map(f=>f.ruleId)).toEqual(['no-signal']);
    expect(assessStage(off,'clear',[...allRound,'signal-right','go'],unsignalled).faults).toEqual([]);
    // Not in Drive: a serious fault. Pulled up: Park and cancel the signal (an automatic: no handbrake or neutral).
    expect(assessStage(off,'clear',[...allRound,'signal-right','go']).faults.map(f=>f.ruleId)).toEqual(['drive']);
    const stopped=route.challenges.find(x=>x.id==='rose-valley-pull-up')!.stages.find(st=>st.id==='stopped')!;
    expect(stopped.buttons).not.toContain('handbrake');
    expect(stopped.buttons).not.toContain('neutral');
    expect(stopped.accepted[0]).toEqual(['park','signal-off']);
    // Missing the left side, or out of order: minor faults.
    expect(assessStage(off,'clear',['mirror-right','blind-spot-right','signal-right','go'],unsignalled).faults.map(f=>f.ruleId).sort())
      .toEqual(['all-round-blind-spot-left','all-round-mirror-interior','all-round-mirror-left','all-round-order-blind-spot-right','all-round-order-mirror-right'].sort());
    const up=route.challenges.find(x=>x.id==='rose-valley-pull-up')!;
    const v=assessStage(up,'approach',['mirror-interior','mirror-left','signal-left','stop-past-junction']);
    expect(v.faults.every(f=>f.level==='feedback')).toBe(true);
  });
  it('every turn that signals: interior mirror, the mirror on that side, the signal, then the looks and the decision',()=>{
    for(const route of DECISION_ROUTES)for(const c of route.challenges){
      const signal=`signal-${c.turn}`;
      if(!c.turn||!c.stages.some(st=>st.accepted[0]!.includes(signal)))continue;
      const first=c.stages[0]!.accepted[0]!,at=(a:string)=>first.indexOf(a);
      expect(at(signal),`${route.id} ${c.id}`).toBeGreaterThan(at(`mirror-${c.turn}`));
      expect(at(`mirror-${c.turn}`),`${route.id} ${c.id}`).toBeGreaterThan(at('mirror-interior'));
      expect(at('mirror-interior'),`${route.id} ${c.id}`).toBeGreaterThanOrEqual(0);
      for(const look of ['look-left','look-right'])if(first.includes(look))expect(at(look),`${route.id} ${c.id}`).toBeGreaterThan(at(signal));
    }
  });
  it('leaving Brentwood: the signal at the first stop, after the mirrors; given at the road\'s edge instead it still counts',()=>{
    const c=DECISION_ROUTES.find(r=>r.id==='brentwood-1')!.challenges.find(x=>x.id==='leave-test-centre')!;
    // (The pedestrian is in view from the seat: mirrors, signal, then give way to them; the looks come at the road.)
    expect(c.stages[0]!.accepted[0]).toEqual(['mirror-interior','mirror-left','signal-left','give-way']);
    expect(c.stages[1]!.accepted[0]![0]).toBe('look-right');
    // (No interior mirror at all, and a signal without it: two slips. marks.ts)
    expect(assessStage(c,'footway',['signal-left','give-way']).faults.map(f=>f.ruleId)).toEqual(['mirrors-before-signal','no-interior']);
    const late=new Map([['footway',['look-left','give-way']]]);
    expect(assessStage(c,'line',['look-right','signal-left','give-way'],late).faults).toEqual([]);
    expect(assessStage(c,'line',['look-right','give-way'],late).faults.map(f=>f.ruleId)).toEqual(['no-signal']);
  });
  for(const route of DECISION_ROUTES)for(const c of route.challenges){
    it(`${route.id} ${c.id}: every accepted sequence is fault-free`,()=>{
      // (Each stage after the earlier stages' answers: a signal given at the first stop counts at the later ones.)
      const history=new Map<string,readonly string[]>();
      for(const st of c.stages){
        for(const seq of st.accepted){
          const v=assessStage(c,st.id,seq,history);
          expect(v.faults,`${st.id}: ${seq.join(', ')}`).toEqual([]);
        }
        history.set(st.id,st.accepted[0]!);
      }
    });
    it(`${route.id} ${c.id}: pressing every button does not pass`,()=>{
      expect(everyButtonPasses(c)).toBe(false);
    });
    it(`${route.id} ${c.id}: every button is one the rules, neutral list or answers know`,()=>{
      for(const st of c.stages)for(const b of st.buttons){
        const v=assessStage(c,st.id,[b]);
        expect(v.faults.some(f=>f.ruleId.startsWith('unnecessary-')),`${st.id}: ${b}`).toBe(false);
      }
    });
    if(c.turn)it(`${route.id} ${c.id}: turning ${c.turn}, every decision shows both signals and all three mirrors`,()=>{
      for(const st of c.stages.filter(x=>x.id!=='stopped'))for(const b of TURN_BUTTONS)expect(st.buttons,`${st.id}: ${b}`).toContain(b);
    });
    it(`${route.id} ${c.id}: the scene is set up for each stage`,()=>{
      for(const st of c.stages)expect(c.place[st.id],st.id).toBeTruthy();
    });
  }
});

/** The sets written as data (content/sets): each of their challenges, and the one it is made after. */
const MADE_AFTER=new Map<string,string>(Object.values(import.meta.glob<{id:string;challenges:Array<{id:string;like?:string}>}>('../../content/sets/*-*[0-9].json',{eager:true,import:'default'}))
  .flatMap(s=>s.challenges.map(c=>[`${s.id}:${c.id}`,(c.like??'').replace('/',':')] as const)));

describe('before and after',()=>{
  it('one decision before and one after at each challenge, more only where two hazards meet at one place',()=>{
    const overlap=new Set(['leave-test-centre','brook-street-lights','primrose-emerge','sheffield-middlewood-road-2:parkside-lights',
      'loughborough-1:station-lights']);
    // (A set written as data says which scenario each of its own is made after: it may have as many as that one.)
    const two=(k:string)=>overlap.has(k)||overlap.has(k.split(':')[1]!);
    for(const route of DECISION_ROUTES)for(const c of route.challenges){const k=`${route.id}:${c.id}`,like=MADE_AFTER.get(k);expect(c.stages.length,k).toBeLessThanOrEqual(two(k)||like&&two(like)?3:2)}
  });
});

describe('turn buttons',()=>{
  it('every stage where the car slows or gives way offers the interior mirror',()=>{
    for(const route of DECISION_ROUTES)for(const c of route.challenges)for(const st of c.stages)
      if(st.wait==='give-way'||st.buttons.includes('slow-down')||c.place[st.id]?.pause.kind==='moving')expect(st.buttons,`${c.id}/${st.id}`).toContain('mirror-interior');
  });
  it('the decision to hold back is always Give way',()=>{
    for(const route of DECISION_ROUTES)for(const c of route.challenges)for(const st of c.stages){
      if(st.wait)expect(st.wait,`${c.id}/${st.id}`).toBe('give-way');
      expect(st.buttons,`${c.id}/${st.id}`).not.toContain('wait');
    }
  });
  it('every challenge that turns or pulls out says which way',()=>{
    const ahead=new Set(['station-crossing','the-drive-mini','brentwood-1:chatham-mini','westway-lights','moulsham-zebra','melbourne-zebra',
      'salisbury-2:castle-street-lights','salisbury-2:castle-street-mini',
      'morden-london-1:leave-test-centre','hendon-london-1:aerodrome-lights','morden-london-1:sutton-zebra',
      'morden-london-2:tudor-zebra','morden-london-2:beverley-roundabout','morden-london-2:churston-mini',
      'sheffield-middlewood-road-1:middlewood-crossing','sheffield-middlewood-road-1:leppings-lights',
      'gillingham-1:bowater-roundabout','gillingham-1:sovereign-lights','gillingham-2:twydall-zebra','gillingham-2:london-road-lights',
      'loughborough-1:beacon-roundabout',
      'isleworth-fleming-way-1:mogden-roundabout',
      'isleworth-fleming-way-2:bridge-road-mini','isleworth-fleming-way-2:london-road-zebra',
      'birmingham-garretts-green-1:radleys-crossing','birmingham-garretts-green-2:sheldon-roundabout',
      'grantham-somerby-1:harrowby-zebra','grantham-somerby-2:bridge-end-zebra',
      'chesterfield-1:highfield-crossing',
      'pembroke-dock-1:leave-test-centre',
      'enfield-innova-1:ordnance-zebra',
      'wood-green-london-1:boreham-crossing','wood-green-london-1:awlfield-mini','wood-green-london-1:risley-roundabout',
      'kettering-1:pytchley-crossing',
      'bletchley-1:rickley-mini','bletchley-1:jemima-crossing','chertsey-london-1:curfew-mini','chertsey-london-1:heriot-crossing',
      'northampton-1:mill-lane-crossing','preston-1:blackpool-crossing','west-wickham-london-1:addington-crossing','west-wickham-london-2:station-crossing','west-wickham-london-2:glebe-crossroads','west-wickham-london-4:station-lights','west-wickham-london-3:station-mini','west-wickham-london-3:leave-test-centre','west-wickham-london-3:croydon-crossing','west-wickham-london-4:high-crossing','west-wickham-london-4:glebe-ahead',
      'northampton-1:mill-lane-crossing','northampton-2:gladstone-zebra','upton-2:arrowe-crossing','upton-2:houghton-lights','enfield-innova-2:britannia-crossing','enfield-innova-2:hertford-zebra','chesterfield-2:holywell-mini','chesterfield-2:saltergate-crossing','preston-1:blackpool-crossing','west-wickham-london-1:addington-crossing',
      'derby-alvaston-1:raynesway-roundabout','derby-alvaston-1:shardlow-crossing','durham-1:langley-crossing',
      'northampton-1:mill-lane-crossing','preston-1:blackpool-crossing','west-wickham-london-1:addington-crossing',
      'derby-alvaston-1:raynesway-roundabout','derby-alvaston-1:shardlow-crossing','derby-alvaston-2:harvey-crossing','derby-alvaston-2:blue-peter-crossing','durham-1:langley-crossing',
      'herne-bay-1:flyover-roundabout','pontefract-1:colorado-crossing','sidcup-london-1:sidcup-hill-zebra',
      'sidcup-london-2:crittalls-roundabout','sidcup-london-2:sevenoaks-crossing',
      'wood-green-london-2:lordship-lights','wood-green-london-2:mayes-mini','wood-green-london-2:lordship-zebra',
      'bodmin-1:priory-crossing','bodmin-4:westheath-crossing','colchester-1:old-heath-zebra','colchester-1:haven-roundabout',
      'leeds-old-fire-station-1:oak-tree-crossing','warrington-1:capesthorne-zebra',
      'belvedere-london-1:woolwich-zebra','belvedere-london-1:knee-hill-roundabout','belvedere-london-1:picardy-mini',
      'worksop-1:claylands-roundabout','worksop-1:babbage-crossing',
      'birmingham-garretts-green-2:meadway-crossing',
      'hendon-london-2:colindale-crossing','hendon-london-2:heywood-mini',
      'chertsey-london-2:bell-bridge-crossing',
      'loughborough-2:belton-zebra',
      'cardiff-llanishen-2:tyglas-crossing','preston-2:pedders-crossing','kettering-2:london-road-crossing','bodmin-2:gilbert-roundabout','bodmin-3:college-mini','tolworth-london-3:ewell-crossing','tolworth-london-4:broadway-crossing','tolworth-london-4:ewell-lights','birmingham-kingstanding-3:kingstanding-crossing','birmingham-kingstanding-4:hawthorn-crossing','birmingham-kingstanding-4:kingstanding-lights',
      'birmingham-south-yardley-2:station-zebra','birmingham-south-yardley-2:castle-roundabout','colchester-2:mersea-zebra',
      'warrington-2:poplars-zebra','warrington-2:poplars-crossing',
      'pembroke-dock-2:western-crossing','pembroke-dock-2:london-crossing','pembroke-dock-3:links-mini','pembroke-dock-3:admiralty-mini','pembroke-dock-4:pembroke-crossing',
      'tottenham-2:roundway-crossing','tottenham-2:creighton-zebra',
      'bletchley-2:princes-crossing','bletchley-2:queensway-mini',
      'leeds-old-fire-station-2:killingbeck-crossing','leeds-old-fire-station-2:highways-crossing','leeds-old-fire-station-2:selby-crossing',
      'stafford-1:north-avenue-crossing',
      'tolworth-london-1:ewell-toucan','tolworth-london-2:brighton-crossing','tolworth-london-2:red-lion-zebra','tolworth-london-2:ewell-zebra',
      'chadderton-1:greengate-crossing',
      'chadderton-2:broadgate-roundabout','chadderton-2:eaves-crossing',
      
      'durham-3:stone-bridge-roundabout','durham-3:nevilles-cross-crossing','enfield-innova-3:bullsmoor-lights','enfield-innova-3:hertford-mini','enfield-innova-3:green-street-zebra','enfield-innova-4:goldsdown-mini','enfield-innova-4:carterhatch-mini',
      'burton-on-trent-1:shobnall-roundabout','stevenage-1:high-street-zebra','glasgow-baillieston-1:parkway-roundabout','glasgow-baillieston-1:easterhouse-crossing','burton-on-trent-1:fourth-avenue-roundabout',
      'burton-on-trent-2:first-avenue-lights','stevenage-2:sish-crossing','stevenage-2:high-street-zebra','pontefract-2:colorado-roundabout','pontefract-2:colorado-crossing',
      'bristol-avonmouth-1:long-cross-roundabout','bristol-avonmouth-1:high-street-zebra','bristol-avonmouth-2:crowley-crossing',
      'bredbury-manchester-1:lower-bents-ahead','bredbury-manchester-2:essex-mini','bredbury-manchester-2:brinnington-lights','bredbury-manchester-2:brinnington-crossing',
      'leicester-wigston-1:thomas-crossing','leicester-wigston-1:westminster-mini','leicester-wigston-2:stonesby-crossing',
      'hull-1:sutton-crossing','hull-2:beverley-crossing',
      'bedford-1:brickhill-lights','bedford-2:manton-crossing',
      'brecon-1:heol-gouesnou-mini',
      'aylesbury-1:bicester-crossing',
      'brentwood-3:hunter-zebra','brentwood-3:weald-crossing','brentwood-3:queens-roundabout','brentwood-4:drive-mini',
      'cardiff-llanishen-3:heol-hir-roundabout','cardiff-llanishen-3:avenue-crossing',
      'cardiff-llanishen-4:thornhill-zebra','cardiff-llanishen-4:beulah-roundabout',
      'birmingham-garretts-green-3:east-meadway-crossing','birmingham-garretts-green-4:mickleton-mini-south',
      'gillingham-3:hempstead-mini',
      'chelmsford-3:waterhouse-crossing','chelmsford-3:victoria-crossing','chelmsford-3:london-road-crossing','chelmsford-3:forest-crossing',
      'chelmsford-4:southborough-crossing','chelmsford-4:van-diemans-crossing','chelmsford-4:princes-roundabout','chelmsford-4:princes-crossing',
      'grantham-somerby-3:kfc-lights','grantham-somerby-3:barrowby-crossing','grantham-somerby-3:asda-roundabout',
      'grantham-somerby-4:sandon-lights','grantham-somerby-4:new-beacon-mini','grantham-somerby-4:harrowby-lane-zebra',
      'gillingham-4:london-road-crossing','gillingham-4:woodside-zebra',
      'chichester-1:westhampnett-roundabout','huddersfield-2:bradford-roundabout','farnborough-1:aerospace-zebra','farnborough-1:queens-gate-lights',
      'farnborough-2:sulzers-roundabout','farnborough-2:arrow-mini','farnborough-2:aerospace-zebra',
      'st-helens-liverpool-1:higher-parr-crossing','st-helens-liverpool-2:phoenix-lights','st-helens-liverpool-2:linkway-crossing','st-helens-liverpool-2:parr-lights',
      'chichester-2:longacres-crossing','chichester-2:portfield-roundabout',
      'kings-lynn-1:elvington-mini','kings-lynn-1:gayton-road-crossing',
      'kings-lynn-2:goodwins-mini','kings-lynn-2:elvington-mini',
      'clacton-on-sea-1:high-street-lights','clacton-on-sea-1:carnarvon-crossing',
      'clacton-on-sea-2:old-road-zebra','clacton-on-sea-2:rosemary-lights',
      'swindon-1:roughmoor-crossing','swindon-1:hillmead-roundabout',
      'tilbury-1:calcutta-mini','tilbury-1:st-chads-mini','tilbury-1:st-chads-zebra','tilbury-1:thurrock-park-way-roundabout','tilbury-1:russell-mini',
      'wolverhampton-1:millfields-crossing',
      'tilbury-2:st-chads-mini','tilbury-2:dock-road-zebra',
      'wolverhampton-2:walton-lights','wolverhampton-2:birmingham-new-road-crossing',
      'knaresborough-1:grimbald-bridge-lights','knaresborough-2:king-james-crossing','knaresborough-2:chain-lane-mini',
      'norris-green-liverpool-2:broadway-roundabout',
      'norris-green-liverpool-2:lorenzo-lights','birmingham-kingstanding-1:dyas-crossing','birmingham-kingstanding-2:old-oscott-roundabout',
      'cambridge-brookmount-court-1:hedges-bus','coventry-1:stephenson-roundabout','guildford-1:woking-roundabout','paisley-1:burnbrae-saturn-roundabout','portsmouth-1:western-road-lights','barra-1:housing-pedestrian','barra-1:horgh-pedestrian','barra-1:west-pedestrian','barra-1:square-pedestrian','isles-of-scilly-1:old-town-pedestrian','isles-of-scilly-1:church-pedestrian','ullapool-1:terrace-pedestrian','mallaig-1:shore-pedestrian','mallaig-1:east-bay-zebra','mallaig-1:bay-pedestrian','inveraray-1:avenue-pedestrian','inveraray-1:main-pedestrian','golspie-1:back-pedestrian','golspie-1:main-crossing','golspie-1:main-pedestrian','campbeltown-1:dalaruan-pedestrian','campbeltown-1:millknowe-pedestrian','campbeltown-1:quay-roundabout','crieff-1:broich-pedestrian','crieff-1:box-mini','crieff-1:burrell-crossing','isle-of-skye-portree-1:woodpark-pedestrian','kingussie-1:east-terrace-pedestrian','duns-1:winterfield-pedestrian','isle-of-skye-portree-1:home-farm-pedestrian','isle-of-skye-portree-1:dunvegan-pedestrian','callander-1:stirling-pedestrian','callander-1:murdiston-pedestrian','lochgilphead-1:argyll-mini','lochgilphead-1:bishopton-pedestrian','lochgilphead-1:oban-mini','grantown-on-spey-1:woodside-leaving-pedestrian','ballater-1:bridge-pedestrian','ballater-1:invercauld-pedestrian','thurso-1:traill-lights','thurso-1:castlegreen-pedestrian','thurso-1:pennyland-pedestrian','grantown-on-spey-1:woodside-pedestrian','dunoon-1:ferry-pedestrian','newton-stewart-1:couan-mini','newton-stewart-1:victoria-crossing','stranraer-1:london-roundabout','stranraer-1:lewis-mini','stranraer-1:harbour-crossing','huntly-1:depot-pedestrian','huntly-1:king-pedestrian','wick-1:coach-pedestrian','girvan-1:coalpots-pedestrian','girvan-1:avenue-pedestrian','banff-1:high-crossing','banff-1:bellevue-pedestrian','banff-1:tannery-roundabout','oban-1:combie-crossing','oban-1:glenshellach-pedestrian','arbroath-1:westway-crossing','arbroath-1:viewfield-pedestrian','arbroath-1:infirmary-mini','arbroath-1:dundee-crossing','fort-william-1:inverness-pedestrian','fort-william-1:glen-nevis-mini','fort-william-1:belford-crossing','orkney-1:burgh-mini','orkney-1:pickaquoy-zebra','orkney-1:grainshore-roundabout','orkney-1:grainshore-pedestrian','forfar-1:high-crossing','stornoway-1:beach-crossing','stornoway-1:matheson-lights','kelso-1:jedburgh-mini','kelso-1:rose-lane-mini','kelso-1:rotary-crossing','hawick-1:burnfoot-crossing','hawick-1:mansfield-pedestrian','lerwick-1:south-crossing','lerwick-1:lochside-crossing','lerwick-1:north-roundabout','inverurie-1:burghmuir-zebra','alnwick-1:bondgate-without-zebra','alnwick-1:bondgate-without-roundabout','alnwick-1:bondgate-without-crossing','alnwick-1:clayport-crossing','peterhead-1:kinmundy-roundabout','peterhead-1:meethill-pedestrian','whitby-1:helredale-crossing','whitby-1:larpool-lights','whitby-1:abbots-lights','berwick-on-tweed-1:northumberland-crossing','berwick-on-tweed-1:ord-mini','berwick-on-tweed-1:etal-pedestrian','montrose-1:basin-view-roundabout','montrose-1:george-pedestrian','louth-1:kenwick-pedestrian','malton-1:wheelgate-lights','malton-1:town-street-old-malton-pedestrian','peebles-1:high-crossing','peebles-1:rosetta-pedestrian','alness-1:high-zebra','alness-1:high-crossing','alness-1:novar-pedestrian','hexham-1:allendale-lights','hexham-1:hencotes-crossing','hexham-1:corbridge-mini','hexham-1:station-zebra','fraserburgh-1:mid-lights','fraserburgh-1:high-crossing','wallasey-1:brighton-lights','wallasey-1:brighton-crossing','wallasey-1:king-lights','monmouth-1:dixton-mini','monmouth-1:monnow-crossing','monmouth-1:rockfield-zebra','castle-douglas-1:b736-pedestrian','cardigan-1:north-crossing','cardigan-1:north-crossing-2','penzance-1:alverton-zebra','penzance-1:alverton-mini','bala-1:y-stryd-fawr-crossing','wellingborough-1:queensway-lights','wellingborough-1:northampton-crossing','wellingborough-1:northampton-mini','cumnock-1:auchinleck-crossing','cumnock-1:terringzean-view-lights','pwllheli-1:ffordd-caerdydd-mini','pwllheli-1:yr-ala-crossing','pwllheli-1:ffordd-y-cob-zebra','pwllheli-1:y-prom-pedestrian','brecon-1:heol-gouesnou-zebra','barry-1:trinity-pedestrian','barry-1:colcot-crossing','barry-1:broad-lights','llanelli-1:pembrey-crossing','bangor-1:glan-pedestrian','hereford-1:roman-crossing','hereford-1:yazor-mini','dumbarton-1:main-pedestrian','dumbarton-1:stirling-crossing','carmarthen-1:spilman-crossing','carmarthen-1:priory-crossing','carmarthen-1:bronwydd-roundabout','haddington-1:hospital-zebra','haddington-1:court-crossing','barrow-in-furness-1:schneider-roundabout','barrow-in-furness-1:abbey-crossing','barrow-in-furness-1:ramsden-zebra','oswestry-1:shrewsbury-crossing','oswestry-1:salop-pedestrian','barry-1:ceiniog-roundabout','canterbury-1:watling-zebra','barry-1:mileniwm-crossing','barry-1:mileniwm-lights','canterbury-1:rhodaus-roundabout','canterbury-1:dover-pedestrian','newtown-1:canal-pedestrian','newtown-1:new-road-lights','newtown-1:canal-zebra','ayr-1:heathfield-crossing','ayr-1:marchfield-lights','ayr-1:heathfield-roundabout','skegness-1:wainfleet-crossing','kendal-oxenholme-road-1:burton-zebra','kendal-oxenholme-road-1:whinlatter-mini','canterbury-1:brymore-pedestrian','canterbury-1:georges-crossing','canterbury-1:dover-lights','canterbury-1:chaucer-roundabout','canterbury-1:military-crossing','canterbury-1:georges-roundabout','rhyl-1:vale-crossing','rhyl-1:trellewelyn-zebra','hereford-1:edgar-roundabout','hereford-1:newtown-crossing','buxton-1:london-crossing','hinckley-1:rugby-crossing','ashford-kent-1:wellesley-crossing','ashford-kent-1:magazine-roundabout','belfast-1:lisburn-road-lights','belfast-1:stockmans-lights','belfast-1:boucher-crossing','armagh-1:hamiltonsbawn-pedestrian','armagh-1:barrack-hill-crossing','armagh-1:barrack-hill-pedestrian','armagh-1:hamiltonsbawn-pedestrian-back','craigavon-1:charlestown-pedestrian-two','craigavon-1:charlestown-pedestrian-three','cookstown-1:drum-road-pedestrian-two','cookstown-1:sandholes-pedestrian','cookstown-1:westland-mini','cookstown-1:drum-road-pedestrian','cookstown-1:killymoon-lights','cookstown-1:dungannon-pedestrian','cookstown-1:sandholes-pedestrian-back','craigavon-1:carn-pedestrian','craigavon-1:carn-pedestrian-two','omagh-1:gortrush-pedestrian','omagh-1:gortrush-pedestrian-two','omagh-1:gortrush-pedestrian-three','enniskillen-1:coa-roundabout','enniskillen-1:chanterhill-pedestrian','enniskillen-1:irvinestown-pedestrian','enniskillen-1:coa-roundabout-back','larne-1:ballyboley-pedestrian','larne-1:pound-street-pedestrian','larne-1:antiville-pedestrian','newtownards-1:circular-pedestrian','newtownards-1:circular-crossing-lights','newtownards-1:circular-pedestrian-back','belfast-1:boucher-lights-crossing','belfast-1:boucher-lights','belfast-1:boucher-pedestrian-back','belfast-1:boucher-crescent-lights','ballymena-1:ballykeel-roundabout','ballymena-1:link-lights','ballymena-1:bridge-street-lights','ballymena-1:larne-road-crossing','newry-1:hilltown-roundabout','newry-1:crieve-roundabout','newry-1:rathfriland-pedestrian','newry-1:rathfriland-lights','downpatrick-1:glebetown-mini','downpatrick-1:killough-pedestrian','downpatrick-1:ardglass-pedestrian','redhill-aerodrome-1:bushfield-pedestrian','ashfield-1:hamilton-pedestrian','ashfield-1:sherwood-way-lights','ashfield-1:coxmoor-pedestrian','sunderland-1:castletown-pedestrian','sunderland-1:wessington-roundabout','sevenoaks-1:london-road-zebra','sevenoaks-1:high-street-crossing','llantrisant-1:school-road-pedestrian','llantrisant-1:school-road-pedestrian-back','poole-1:hatch-pond-pedestrian','poole-1:fleetsbridge-lights','exeter-1:homburg-pedestrian','bishopbriggs-1:crosshill-crossing','bishopbriggs-1:cole-road-roundabout','bishopbriggs-1:crosshill-lights','tunbridge-wells-1:upper-grosvenor-pedestrian','tunbridge-wells-1:quarry-zebra','tunbridge-wells-1:meadow-lights','basildon-1:paycocke-mini','basildon-1:paycocke-zebra','southend-on-sea-1:sutton-zebra','redditch-1:hewell-roundabout','redditch-1:unicorn-crossing','abergavenny-1:cross-street-crossing','abergavenny-1:lion-street-pedestrian','abergavenny-1:monmouth-pedestrian','heysham-1:rothesay-pedestrian','heysham-1:middleton-crossing','merthyr-tydfil-1:merthyr-crossing','merthyr-tydfil-1:retail-pedestrian','carlisle-1:newtown-crossing','carlisle-1:wigton-crossing','carlisle-1:raffles-pedestrian','barnstaple-1:pilton-pedestrian','ludlow-1:sheet-zebra','ludlow-1:temeside-pedestrian','ludlow-1:foldgate-pedestrian','ludlow-1:sheet-roundabout','skipton-1:keighley-pedestrian','skipton-1:carleton-pedestrian','wrexham-1:croesnewydd-crossing','wrexham-1:centenary-lights','wrexham-1:western-gateway-lights','high-wycombe-1:crest-road-lights','high-wycombe-1:cressex-zebra','high-wycombe-1:marlow-hill-lights','newport-isle-of-wight-1:manners-pedestrian','steeton-1:halsteads-pedestrian','winchester-1:college-pedestrian','winchester-1:christchurch-pedestrian','winchester-1:st-cross-zebra','livingston-1:cousland-mini','livingston-1:grange-pedestrian','livingston-1:cousland-crossing','livingston-1:houstoun-east-roundabout','boston-1:queen-street-lights','boston-1:market-zebra','boston-1:spalding-crossing','dunfermline-vine-1:scotland-mini','dunfermline-vine-1:old-kirk-mini','dunfermline-vine-1:halbeath-crossing','folkestone-1:cheriton-crossing','stirling-1:clifford-mini','stirling-1:snowdon-lights','galashiels-1:paton-roundabout','galashiels-1:currie-pedestrian','elgin-1:north-street-crossing','elgin-1:north-street-pedestrian','crewe-1:edleston-crossing','crewe-1:oak-street-lights','heckmondwike-1:birkhead-pedestrian','heckmondwike-1:westgate-crossing','heckmondwike-1:union-mini','heckmondwike-1:market-place-lights','dorchester-1:bridport-crossing','west-didsbury-manchester-1:princess-lights-east','west-didsbury-manchester-1:barlow-moor-crossing','west-didsbury-manchester-1:burton-pedestrian','west-didsbury-manchester-1:princess-lights-west','perth-arran-road-1:bute-crossing','perth-arran-road-1:bute-zebra','trowbridge-1:bythesea-crossing','trowbridge-1:county-way-crossing','trowbridge-1:hilperton-roundabout','melton-mowbray-1:scalford-pedestrian','melton-mowbray-1:tennyson-zebra','melton-mowbray-1:nottingham-pedestrian','northallerton-1:valley-mini','northallerton-1:high-street-crossing','northallerton-1:link-lights','loughton-london-1:church-hill-pedestrian','loughton-london-1:borders-crossing','chorley-1:harpers-zebra','chorley-1:clifford-crossing','grimsby-coldwater-1:estate-road-pedestrian','yeovil-1:larkhill-crossing','hartlepool-1:mainsforth-pedestrian','hartlepool-1:burn-road-roundabout','hartlepool-1:burn-road-crossing','telford-1:trench-lock-lights','telford-1:trench-lock-crossing','telford-1:orchard-farm-roundabout','dundee-1:harefield-crossing','scunthorpe-1:mulgrave-pedestrian','scunthorpe-1:frodingham-crossing','scunthorpe-1:warren-mini','eastbourne-1:royal-parade-zebra','eastbourne-1:seaside-crossing','eastbourne-1:lottbridge-pedestrian','hamilton-1:graham-mini','hamilton-1:union-pedestrian','irvine-1:greenwood-south','irvine-1:riverside-pedestrian','yeading-london-1:parkway-roundabout','yeading-london-1:willow-tree-pedestrian','yeading-london-1:parkway-roundabout-back','blackpool-1:common-edge-pedestrian','blackpool-1:amy-johnson-roundabout','newton-abbot-1:station-zebra','newton-abbot-1:quay-pedestrian','camborne-1:agar-crossing','gloucester-1:bristol-crossing','gloucester-1:olympus-mini','gloucester-1:olympus-pedestrian','gloucester-1:olympus-lights','nelson-1:hargreaves-pedestrian','lincoln-1:kingsley-pedestrian','lincoln-1:whisby-crossing','maidstone-1:sheals-pedestrian','maidstone-1:tovil-pedestrian','maidstone-1:armstrong-zebra','hornchurch-london-1:station-pedestrian','hornchurch-london-1:billet-crossing','hornchurch-london-1:north-street-lights','hornchurch-london-1:arm-pedestrian','cheltenham-1:hewlett-pedestrian','cheltenham-1:prestbury-crossing','blyth-1:louise-pedestrian','blyth-1:plessey-zebra','stoke-on-trent-cobridge-1:waterloo-crossing','stoke-on-trent-cobridge-1:waterloo-pedestrian','stoke-on-trent-cobridge-1:waterloo-second-pedestrian','darlington-1:harris-pedestrian','darlington-1:mcmullen-roundabout','darlington-1:yarm-crossing','bishops-stortford-1:london-road-pedestrian','bishops-stortford-1:london-road-south-pedestrian','glasgow-shieldhall-1:langlands-zebra','airdrie-1:alexander-lights','airdrie-1:alexander-pedestrian','airdrie-1:deedes-crossing','nuneaton-1:black-a-tree-mini','nuneaton-1:earls-pedestrian','stoke-on-trent-newcastle-under-lyme-1:clayton-lane-zebra','stoke-on-trent-newcastle-under-lyme-1:clayton-roundabout','stoke-on-trent-newcastle-under-lyme-1:seabridge-lights','speke-liverpool-1:banks-mini','speke-liverpool-1:york-pedestrian','taunton-1:priorswood-pedestrian','bridgend-1:park-pedestrian','st-albans-1:lattimore-lights','st-albans-1:london-road-pedestrian','st-albans-1:st-peters-crossing','st-albans-1:victoria-lights','edinburgh-currie-1:bryce-pedestrian','edinburgh-currie-1:curriehill-pedestrian','edinburgh-currie-1:lanark-pedestrian','edinburgh-currie-1:riccarton-avenue-pedestrian','southport-liverpool-1:eastbank-pedestrian','southport-liverpool-1:portland-pedestrian','southport-liverpool-1:scarisbrick-pedestrian','rugby-1:addison-pedestrian','rugby-1:bilton-pedestrian','rugby-1:somers-pedestrian','york-1:jockey-pedestrian','york-1:monks-cross-crossing','newport-gwent-1:avenue-pedestrian','newport-gwent-1:corporation-zebra','newport-gwent-1:corporation-zebra-south','worthing-1:shaftesbury-crossing','worthing-1:trent-pedestrian','barnsley-1:intake-pedestrian','barnsley-1:pogmoor-pedestrian','wakefield-1:dewsbury-pedestrian','wakefield-1:flanshaw-lane-pedestrian','wakefield-1:flanshaw-way-pedestrian','wakefield-1:goldsmith-pedestrian','chippenham-1:bristol-road-east-pedestrian','chippenham-1:bristol-road-pedestrian','chippenham-1:bristol-road-west-pedestrian','chippenham-1:bumpers-way-pedestrian','leighton-buzzard-stanbridge-road-1:leighton-road-pedestrian','leighton-buzzard-stanbridge-road-1:lywood-pedestrian','leighton-buzzard-stanbridge-road-1:stanbridge-pedestrian','leighton-buzzard-stanbridge-road-1:stanbridge-west-pedestrian','gateshead-1:dunston-bank-lights','gateshead-1:ellison-zebra','gateshead-1:wellington-pedestrian','chester-1:chester-gates-pedestrian','crawley-1:bellevue-pedestrian','crawley-1:grace-holland-pedestrian','crawley-1:horsham-road-return','crawley-1:horsham-road-roundabout','doncaster-1:thorne-pedestrian','edinburgh-musselburgh-1:clayknowes-lights','edinburgh-musselburgh-1:newhailes-pedestrian','ballachulish-1:loanfern-pedestrian','ballachulish-1:loan-fern-pedestrian','lairg-1:savel-pedestrian','lairg-1:saval-pedestrian','lairg-1:laundry-pedestrian','isle-of-skye-broadford-1:main-crossing','isle-of-skye-broadford-1:main-pedestrian','islay-island-1:moss-pedestrian','islay-island-1:school-pedestrian','brodick-isle-of-arran-1:shore-pedestrian','rothesay-1:princes-pedestrian','rothesay-1:battery-pedestrian','pitlochry-1:st-colm-mini','pitlochry-1:east-moulin-pedestrian','pitlochry-1:delta-pedestrian','pitlochry-1:atholl-crossing','ashford-london-middlesex-1:church-crossing','ashford-london-middlesex-1:fordbridge-zebra','medway-ambley-road-1:sovereign-crossing','leeds-colton-mill-1:colton-pedestrian','leeds-colton-mill-1:school-lane-mini','birmingham-cocks-moors-woods-1:alcester-crossing','birmingham-cocks-moors-woods-1:alcester-pedestrian','lanark-1:high-street-crossing','lanark-1:woodstock-zebra','sale-1:marsland-zebra','sale-1:derbyshire-pedestrian','gosforth-1:sandy-crossing','lee-on-the-solent-1:gosport-crossing','nottingham-chilwell-1:barton-lane-lights','nottingham-chilwell-1:swiney-crossing','nottingham-chilwell-1:ranson-roundabout','swansea-1:fabian-lights','bristol-kingswood-1:station-roundabout','bristol-kingswood-1:bridge-mini','slough-london-1:spencer-roundabout','slough-london-1:trelawney-zebra','aberystwyth-park-avenue-1:parc-y-llyn-roundabout','aberystwyth-park-avenue-1:quebec-zebra','aberystwyth-park-avenue-1:northgate-crossing','watford-1:aldenham-pedestrian','watford-1:hartspring-lights','plymouth-1:victoria-lights','plymouth-1:roman-zebra','featherstone-1:legs-pedestrian','cambridge-brookmount-court-1:hedges-crossing','cambridge-brookmount-court-1:park-pedestrian','chingford-london-1:station-zebra','chingford-london-1:four-wents-mini','chingford-london-1:whitehall-zebra','chingford-london-1:station-pedestrian','horsforth-1:low-lane-pedestrian','horsforth-1:broadgate-pedestrian','bolton-manchester-1:weston-pedestrian','bolton-manchester-1:bradford-road-lights','bolton-manchester-1:manchester-crossing','bolton-manchester-1:grecian-pedestrian','portsmouth-1:compass-pedestrian','portsmouth-1:southampton-road-lights','portsmouth-1:southampton-crossing','portsmouth-1:northern-crossing','burgess-hill-1:charles-pedestrian','burgess-hill-1:jane-murray-pedestrian','burgess-hill-1:york-pedestrian','burgess-hill-1:albert-pedestrian','peterborough-1:fengate-pedestrian','peterborough-1:bishops-crossing','peterborough-1:boongate-pedestrian','peterborough-1:newark-pedestrian','warwick-wedgenock-house-1:cape-pedestrian','warwick-wedgenock-house-1:saltisford-lights','warwick-wedgenock-house-1:wedgnock-pedestrian','bromley-london-1:burnt-ash-pedestrian','bromley-london-1:plaistow-pedestrian','bromley-london-1:edward-pedestrian','bromley-london-1:burnt-ash-north-pedestrian','bromley-london-1:burnt-ash-hill-pedestrian','cheetham-hill-manchester-1:elizabeth-zebra','cheetham-hill-manchester-1:cheetham-hill-crossing','cheetham-hill-manchester-1:waterloo-pedestrian','cheetham-hill-manchester-1:alderglen-pedestrian','ipswich-1:central-pedestrian','ipswich-1:central-west-pedestrian','ipswich-1:bluestem-pedestrian','ipswich-1:bluestem-east-pedestrian','ipswich-1:bluestem-north-pedestrian','worcester-1:berkeley-crossing','worcester-1:berkeley-east-crossing','worcester-1:wainwright-pedestrian','worcester-1:wainwright-west-pedestrian','worcester-1:wainwright-north-pedestrian','worcester-1:brindley-pedestrian','rochdale-manchester-1:kingsway-pedestrian','rochdale-manchester-1:milnrow-crossing','barnet-london-1:station-pedestrian','barnet-london-1:underhill-crossing','birmingham-shirley-1:stratford-crossing','birmingham-shirley-1:foxcote-roundabout','middlesbrough-1:sotherby-east-pedestrian','middlesbrough-1:sotherby-pedestrian','middlesbrough-1:south-bank-pedestrian','middlesbrough-1:telford-pedestrian','blackburn-with-darwen-1:anchor-pedestrian','blackburn-with-darwen-1:blackburn-road-pedestrian','blackburn-with-darwen-1:commercial-pedestrian','blackburn-with-darwen-1:commercial-return-pedestrian','lichfield-1:friary-crossing','lichfield-1:friary-pedestrian','lichfield-1:swan-road-roundabout','birmingham-kings-heath-1:ars-crossing','birmingham-kings-heath-1:ars-pedestrian','bury-st-edmunds-1:tayfen-roundabout','bury-st-edmunds-1:parkway-crossing','wednesbury-1:woden-mini','wednesbury-1:wood-green-crossing','wednesbury-1:wood-green-pedestrian','luton-1:castle-lights','luton-1:dallow-crossing','banbury-1:broughton-pedestrian','banbury-1:woodgreen-roundabout','bury-manchester-1:parsonage-mini','bury-manchester-1:wash-lane-crossing','dudley-1:second-avenue-pedestrian','reading-1:basingstoke-crossing','reading-1:hartland-zebra','reading-1:northumberland-zebra','reading-1:whitley-crossing','southall-london-1:allenby-pedestrian','southall-london-1:ruislip-crossing','southall-london-1:ruislip-pedestrian','wanstead-london-1:high-street-zebra','wanstead-london-1:hollybush-pedestrian','mill-hill-london-1:broadway-crossing','mill-hill-london-1:broadway-north-crossing','mill-hill-london-1:bunns-east-pedestrian','mill-hill-london-1:bunns-pedestrian','coventry-1:bayton-pedestrian','coventry-1:coventry-road-pedestrian','nottingham-colwick-1:loop-road-lights','nottingham-colwick-1:victoria-zebra','nottingham-colwick-1:loop-road-crossroads-lights','norwich-peachman-way-1:cranley-pedestrian','norwich-peachman-way-1:maple-pedestrian','norwich-peachman-way-1:maple-north-pedestrian','norwich-peachman-way-1:poppy-pedestrian','norwich-peachman-way-1:peachman-pedestrian','norwich-peachman-way-1:peachman-north-pedestrian','sheffield-handsworth-1:beaver-pedestrian','sheffield-handsworth-1:retford-crossing','oxford-cowley-1:dene-pedestrian','oxford-cowley-1:dene-second-pedestrian','oxford-cowley-1:slade-crossing','erith-london-1:crabtree-pedestrian','erith-london-1:norman-lights','erith-london-1:picardy-crossing','erith-london-1:anderson-pedestrian','lowestoft-mobbs-way-1:gorleston-crossing','macclesfield-1:hibel-crossing','macclesfield-1:silk-road-lights','grangemouth-1:newlands-lights','grangemouth-1:station-crossing','halifax-1:pellon-new-pedestrian','halifax-1:stretchgate-pedestrian','letchworth-1:baldock-crossing','letchworth-1:pixmore-way-roundabout','letchworth-1:hillshott-mini','kirkcaldy-1:rosslyn-crossing','kirkcaldy-1:miller-pedestrian','shrewsbury-1:stafford-pedestrian','shrewsbury-1:archers-roundabout','shrewsbury-1:knights-pedestrian','weston-super-mare-1:sunnyside-pedestrian','weston-super-mare-1:hildesheim-crossing','weston-super-mare-1:drove-roundabout','widnes-1:marshgate-mini','widnes-1:st-michaels-pedestrian','widnes-1:ditchfield-road-lights','basingstoke-1:sullivan-pedestrian','basingstoke-1:brighton-way-crossing','northwich-1:castle-street-crossing','northwich-1:castle-street-lights','hastings-ore-1:ridge-zebra','hastings-ore-1:ochiltree-pedestrian','hastings-ore-1:ridge-pedestrian','inverness-longman-drive-1:longman-pedestrian','inverness-longman-drive-1:henderson-pedestrian','dumfries-1:lockerbie-pedestrian','dumfries-1:brooms-pedestrian','scarborough-1:seamer-pedestrian','scarborough-1:hinderwell-pedestrian','bridlington-1:bessingby-pedestrian','bridlington-1:quay-road-crossing','bradford-heaton-1:heaton-road-pedestrian','bradford-heaton-1:lilycroft-pedestrian','bradford-heaton-1:scotchman-pedestrian','bradford-heaton-1:toller-lane-pedestrian','bradford-thornbury-1:dick-lane-zebra','greenford-horsenden-lane-1:greenford-zebra','greenford-horsenden-lane-1:whitton-crossing','southampton-maybush-1:green-lane-pedestrian','southampton-maybush-1:romsey-crossing','borehamwood-london-1:furzehill-roundabout','glasgow-anniesland-1:southbrae-lights','glasgow-anniesland-1:anniesland-pedestrian','leicester-cannock-street-1:waterside-pedestrian','pinner-london-1:joel-pedestrian','pinner-london-1:joel-zebra','huddersfield-1:ashbrow-mini','huddersfield-2:long-hill-mini','uxbridge-london-1:greenway-zebra','atherton-manchester-1:nelson-mini','atherton-manchester-1:wigan-roundabout','atherton-manchester-2:mealhouse-crossing','uxbridge-london-2:rockingham-zebra','aberdeen-south-cove-2:charleston-zebra','aberdeen-south-cove-2:wellington-roundabout-ahead','aberdeen-north-1:ellon-crossing','aberdeen-north-1:scotstown-crossing','goodmayes-london-1:high-road-crossing','wrexham-1:croesnewydd-roundabout','kendal-oxenholme-road-1:burton-lights','heysham-1:trumacar-roundabout','newport-isle-of-wight-1:river-mini',
      'derby-alvaston-3:shardlow-crossing','tolworth-london-3:ditton-lights','derby-alvaston-3:raynesway-park-lights',
      'worksop-2:claylands-roundabout','chelmsford-2:north-avenue-roundabout','chelmsford-4:odeon-roundabout','birmingham-garretts-green-4:sheldon-roundabout-back','kings-lynn-1:goodwins-mini','st-helens-liverpool-2:cannington-roundabout','st-helens-liverpool-2:peasley-roundabout']);
    for(const route of DECISION_ROUTES)for(const c of route.challenges)
      if(!ahead.has(c.id)&&!ahead.has(`${route.id}:${c.id}`)&&!MADE_AFTER.has(`${route.id}:${c.id}`))expect(c.turn,`${route.id}:${c.id}`).toBeTruthy();
  });
  it('in a set written as data, a challenge without a way says that it goes ahead, and names no side',()=>{
    let ahead=0;
    for(const route of DECISION_ROUTES)for(const c of route.challenges)if(!c.turn&&MADE_AFTER.has(`${route.id}:${c.id}`)){
      ahead++;
      expect(`${c.title}. ${c.instruction}`,`${route.id}:${c.id}`).toMatch(/\bahead\b/);
      expect(c.instruction,`${route.id}:${c.id}`).not.toMatch(/\b(left|right)\b/);
    }
    expect(ahead).toBeGreaterThan(50);
  });
  it('a wrong-way signal at a later stage is serious; the right way and the mirrors are harmless',()=>{
    const c=BRENTWOOD_ROUTE_2.challenges.find(x=>x.id==='kavanaghs-emerge')!;
    const before=new Map([[c.stages[0]!.id,c.stages[0]!.accepted[0]!]]);
    expect(assessStage(c,'clear',['look-right','look-left','signal-right','go'],before).faults.map(f=>f.level)).toEqual(['serious']);
    expect(assessStage(c,'clear',['mirror-left','mirror-right','signal-left','look-right','look-left','go']).faults).toEqual([]);
  });
});

describe('judging a decision',()=>{
  it('records a fault when it is committed: a later mirror check does not undo it',()=>{
    const v=assessStage(C1,'approach',['signal-left','mirror-interior','mirror-left']);
    expect(v.faults.map(f=>[f.ruleId,f.at])).toEqual([['mirrors-before-signal',0]]);
  });
  it('accepts another safe order (the door mirror before the interior one)',()=>{
    expect(assessStage(C1,'approach',['mirror-left','mirror-interior','signal-left']).faults).toEqual([]);
  });
  it('marks omissions when submitted',()=>{
    const v=assessStage(C1,'approach',['mirror-interior','mirror-left']);
    expect(v.faults.map(f=>f.ruleId)).toEqual(['no-signal']);
  });
  it('waiting with traffic coming is right, never hesitation',()=>{
    const v=assessStage(C1,'approach',['mirror-interior','mirror-left','signal-left','look-right','give-way']);
    expect(v.faults).toEqual([]);expect(v.decision).toBe('wait');expect(v.next).toBe('clear');
  });
  it('going in front of the grey car is dangerous and the car is held',()=>{
    const v=assessStage(C1,'approach',['mirror-interior','mirror-left','signal-left','look-right','go']);
    expect(levels(v)).toEqual(['dangerous']);expect(v.intervened).toBe(true);expect(v.next).toBe('clear');
  });
  it('waiting when the way is clear is hesitation (only there), and the drive goes on',()=>{
    const v=assessStage(C1,'clear',['look-right','give-way']);
    expect(v.faults.map(f=>f.ruleId)).toEqual(['hesitation']);expect(v.next).toBe('done');
  });
  it('a look before waiting is out of date once the traffic has passed',()=>{
    const history=new Map([['approach',['mirror-interior','mirror-left','signal-left','look-right','give-way']]]);
    expect(assessStage(C1,'clear',['look-left','go'],history).faults.map(f=>f.ruleId)).toEqual(['fresh-look-right']);
  });
  it('the first decision counts: a second one is ignored',()=>{
    const v=assessStage(C2,'approach',['look-right','look-left','go','give-way']);
    expect(v.decision).toBe('go');expect(v.faults).toEqual([]);
  });
  it('grades a misleading signal by what the picture shows',()=>{
    // At a mini-roundabout going ahead, a right signal says the car is going round: with no turn to make, a minor (marks.ts).
    expect(assessStage(C2,'approach',['look-right','signal-right','go']).faults.map(f=>f.level)).toEqual(['minor']);
    // Waiting behind a parked van, it says little more than that the car will pull out: minor.
    expect(assessStage(C3,'approach',['mirror-interior','signal-right','give-way']).faults.map(f=>f.level)).toEqual(['minor']);
  });
  it('waiting at a mini-roundabout with no one to give way to is hesitation',()=>{
    expect(assessStage(C2,'approach',['look-right','give-way']).faults.map(f=>f.ruleId)).toEqual(['hesitation']);
  });
  it('a pull-up: the place, then the signal, then the stopping sequence in order',()=>{
    const P=challenge(BRENTWOOD_ROUTE_1,'rose-valley-pull-up');
    expect(assessStage(P,'approach',['mirror-interior','mirror-left','signal-left','stop-past-junction']).faults.map(f=>f.ruleId)).toEqual(['signal-junction']);
    expect(assessStage(P,'approach',['mirror-interior','mirror-left','stop-at-junction','signal-left']).faults.map(f=>[f.ruleId,f.level])).toEqual([['at-junction','serious'],['place','serious']]);
    expect(assessStage(P,'stopped',['neutral','handbrake']).faults.map(f=>f.ruleId)).toEqual(['handbrake-first','cancel']);
  });
  it('anything no rule names is an unnecessary action (feedback only)',()=>{
    const c:ChallengeLogic={id:'t',stages:[{id:'s',safe:'go',go:'go',wait:'give-way',buttons:['look-right','horn','go','give-way'],rules:[],accepted:[['look-right','go']],next:{go:'done'},explain:''}]};
    const v=assessStage(c,'s',['horn','look-right','go']);
    expect(v.faults.map(f=>[f.ruleId,f.level])).toEqual([['unnecessary-horn','feedback']]);
  });
  it('sums the test: no serious or dangerous fault passes (how many minor ones: marks.test.ts)',()=>{
    const ok=summarise(['a'],[{challengeId:'a',verdict:assessStage(C1,'clear',['look-right','give-way'])}]);
    expect(ok.passed).toBe(true);expect(ok.minor).toBe(1);
    const bad=summarise([C1.id],[{challengeId:C1.id,verdict:assessStage(C1,'approach',['go'])}]);
    expect(bad.passed).toBe(false);expect(bad.interventions).toBe(1);expect(bad.challenges[0]!.worst).toBe('dangerous');
  });
});

describe('a wait whose road user had already gone by when the decision came',()=>{
  it('going is not marked or held; waiting is (Bredbury 1, the Interchange roundabout)',()=>{
    const c=DECISION_ROUTES.find(r=>r.id==='bredbury-manchester-1')!.challenges.find(x=>x.id==='interchange-roundabout')!;
    const st=c.stages.find(s=>s.safe==='wait')!,seq=st.accepted[0]!.map(a=>a===st.wait?st.go!:a);
    const as=assessStage(c,st.id,seq);
    expect(as.intervened).toBe(true);
    expect(as.faults.some(f=>f.level==='dangerous')).toBe(true);
    const gone=assessStage(c,st.id,seq,new Map(),true);
    expect(gone.intervened).toBe(false);
    expect(gone.faults).toEqual([]);
    expect(gone.next).toBe(st.next.go??'done');
    expect(assessStage(c,st.id,st.accepted[0]!,new Map(),true).decision).toBe('wait');
  });
});

describe('pulling up: where to stop is asked only where there is a junction to stop past',()=>{
  it('Bredbury 1, Stockport Road East, has none: mirrors, then signal left; Brentwood 1, Rose Valley, asks it first as where to stop',async()=>{
    const {PLACE_ACTIONS,PULL_UP_JUNCTIONS}=await import('../../src/decision/pullUpJunctions');
    const {nextStep}=await import('../../src/decision/steps');
    const sre=DECISION_ROUTES.find(r=>r.id==='bredbury-manchester-1')!.challenges.find(c=>c.id==='sre-pull-up')!;
    const st=sre.stages[0]!;
    expect(st.buttons.some(b=>PLACE_ACTIONS.includes(b))).toBe(false);
    expect(st.accepted[0]).toEqual(['mirror-interior','mirror-left','signal-left']);
    expect(assessStage(sre,st.id,st.accepted[0]!).faults).toEqual([]);
    const rose=DECISION_ROUTES.find(r=>r.id==='brentwood-1')!.challenges.find(c=>c.id==='rose-valley-pull-up')!.stages[0]!;
    expect(rose.buttons).toContain('stop-past-junction');
    const step=nextStep(rose,['mirror-interior','mirror-left'])!;
    expect(step.ask).toBe('Where will you stop?');
    expect([...step.options].sort()).toEqual(['stop-at-junction','stop-past-junction']);
    for(const r of DECISION_ROUTES)for(const c of r.challenges)if(c.stages.some(s=>s.buttons.some(b=>PLACE_ACTIONS.includes(b))))
      expect(PULL_UP_JUNCTIONS.has(`${r.id}/${c.id}`),`${r.id}/${c.id}`).toBe(true);
  });
});
