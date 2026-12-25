import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ADMIRALTY_CAR,ESSEX_CAR,FERRY_CAR,PASS_CAR,WHITES_CAR} from './pembrokeDockRoute2Paths';

/**
 * Pembroke Dock route 2, Llanion and Waterloo Road: eight challenges from the test centre on Admiralty Way, left at the
 * Admiralty Way mini-roundabout into Meyrick Owen Way, Commercial Row and Western Way over its signal crossing, the Pier
 * Road roundabout, right at the Tremeyrick Street mini-roundabout on to Essex Road, right (third exit) at the Pembroke
 * Ferry roundabout on to Waterloo Road, pulling up and moving off on Waterloo Road, the Waterloo roundabout, the London
 * Road signal crossing, and home by the Pier Road roundabout, Western Way, Commercial Row and Meyrick Owen Way, right at
 * the mini-roundabout into Admiralty Way. Chosen from the map and the published evidence
 * (content/packs/pembroke-dock/ROUTES.md). Scene pembroke-dock-route-2 (OpenStreetMap). A practice route, not a confirmed
 * test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** A mini-roundabout or roundabout: the approach (mirrors, signal), the line (give way to the right) and going. */
function giveWayRight(o:{turn:'left'|'right';who:string;from:string;going:string;roundabout?:boolean;exitNote?:string}){
  const signal=`signal-${o.turn}` as const,mirror=`mirror-${o.turn}` as const,other=o.turn==='left'?'mirror-right':'mirror-left';
  const kind=o.roundabout?'roundabout':'mini-roundabout';
  return [
    {
      id:'approach',safe:'approach' as const,
      buttons:['mirror-interior',mirror,other,'signal-left','signal-right','speed-up'],
      neutral:[other],
      rules:[
        {kind:'before' as const,id:'mirrors-before-signal',action:signal,needs:['mirror-interior',mirror],fault:MIRRORS_FIRST},
        {kind:'required' as const,id:'no-signal',anyOf:[signal],fault:{level:'minor' as const,heading:'Signals - necessary',title:`No signal for the ${o.turn} turn`,
          message:`Signal ${o.turn} on the approach, so everyone at the ${kind} knows where you are going${o.exitNote??''}.`}},
        {kind:'distractor' as const,id:'wrong-signal',action:o.turn==='left'?'signal-right':'signal-left',fault:o.turn==='left'?WRONG_LEFT:WRONG_RIGHT},
        {kind:'distractor' as const,id:'speed-up',action:'speed-up',fault:{level:'serious' as const,heading:'Junctions - approach speed',title:`Sped up to the ${kind}`,
          message:`Slow down for a ${kind}: ${o.who} was coming ${o.from}, on your right.`}}
      ],
      accepted:[['mirror-interior',mirror,signal],[mirror,'mirror-interior',signal]],
      next:{then:'line'},
      explain:`Interior and ${o.turn} mirrors, then signal ${o.turn}.`
    },
    {
      id:'line',safe:'wait' as const,go:'go',wait:'give-way',
      buttons:['look-right','look-left','creep','give-way','go'],
      neutral:['look-left'],
      rules:[
        {kind:'before' as const,id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor' as const,heading:'Junctions - observation',title:'Waited without looking right',
          message:`Look right first: at a ${kind} you give way to traffic coming from the right.`}},
        {kind:'unsafe' as const,id:'pulled-out',action:'go',fault:{level:'dangerous' as const,heading:'Junctions - observation',title:`Pulled out in front of ${o.who}`,
          message:`${o.who[0]!.toUpperCase()}${o.who.slice(1)} coming ${o.from}, on your right, was at the ${kind}, ${o.going} across your way. The examiner had to stop the car.`}},
        {kind:'distractor' as const,id:'creep',action:'creep',fault:{level:'serious' as const,heading:'Junctions - observation',title:`Crept out into ${o.who}'s way`,
          message:`The view right was already clear: creeping forward only puts the front of the car into ${o.who}'s way.`}}
      ],
      accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
      next:{wait:'clear',go:'clear'},
      explain:`Give way: ${o.who} coming ${o.from}, on your right, was there first, ${o.going} in front of you.`
    },
    {
      id:'clear',safe:'go' as const,go:'go',wait:'give-way',
      buttons:['look-right','look-left','give-way','go'],
      neutral:['look-left'],
      rules:[
        {kind:'required' as const,id:'fresh-look-right',anyOf:['look-right'],when:'go' as const,fault:{level:'minor' as const,heading:'Junctions - observation',title:'Out-of-date look right',
          message:`Your last look right was before ${o.who} went across. Look right again just before you go.`}},
        {kind:'hesitation' as const,id:'hesitation',fault:{level:'minor' as const,heading:'Progress - undue hesitation',title:'Missed a safe gap',
          message:`${o.who[0]!.toUpperCase()}${o.who.slice(1)} had gone and nothing more was coming: this was the time to go.`}}
      ],
      accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','go']],
      next:{go:'done'},
      explain:`Look both ways again, then go: ${o.who} had gone.`
    }
  ];
}

/** A signal crossing at red with someone crossing, going straight on: slow down and stop; on green, go. */
function signalCrossing(road:string){
  return [
    {
      id:'approach',safe:'approach' as const,
      buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
      neutral:['mirror-left','mirror-right'],
      rules:[
        {kind:'before' as const,id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor' as const,heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
          message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
        {kind:'before' as const,id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor' as const,heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
          message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
        {kind:'required' as const,id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious' as const,heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
          message:`The crossing's lights on ${road} were red. Slow down in good time to stop at the line.`}},
        {kind:'distractor' as const,id:'speed-up',action:'speed-up',fault:{level:'dangerous' as const,heading:'Response to signals - traffic lights',title:'Sped up at a red light',
          message:'The lights were red with someone stepping out to cross. Speeding up to get through would put them at risk.'}},
        {kind:'distractor' as const,id:'horn',action:'horn',fault:HORN}
      ],
      accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
      next:{then:'line'},
      explain:'Interior mirror, then slow down: the crossing was at red, with someone stepping out to cross.'
    },
    {
      id:'line',safe:'wait' as const,go:'go',wait:'give-way',
      buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
      neutral:['look-right','look-left','mirror-interior'],
      rules:[
        {kind:'unsafe' as const,id:'red-light',action:'go',fault:{level:'dangerous' as const,heading:'Response to signals - traffic lights',title:'Went through a red light',
          message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
        {kind:'distractor' as const,id:'horn',action:'horn',fault:PED_HORN}
      ],
      accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
      next:{wait:'clear',go:'clear'},
      explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
    },
    {
      id:'clear',safe:'go' as const,go:'go',wait:'give-way',
      buttons:['look-right','look-left','mirror-interior','give-way','go'],
      neutral:['mirror-interior'],
      rules:[
        {kind:'required' as const,id:'check-crossing',anyOf:['look-right','look-left'],when:'go' as const,fault:{level:'minor' as const,heading:'Pedestrian crossings',title:'No check before going',
          message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
        {kind:'hesitation' as const,id:'hesitation',fault:{level:'minor' as const,heading:'Progress - undue hesitation',title:'Waited at a green light',
          message:'The lights were green and the crossing was clear: this was the time to go.'}}
      ],
      accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
      next:{go:'done'},
      explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
    }
  ];
}

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the walls on the corner hide Whites Farm Way to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-795.81,314.54)},when:{actor:'whites-car',at:p(-819.7,319.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Admiralty Way mini-roundabout.'}},
  'western-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-101.46,220.49)},lights:'red',when:{actor:'western-pedestrian',at:p(-81.7,199.5)},panel:'right',frame:{yaw:0,pitch:50,shift:4},
    state:'Approaching the crossing. The lights are red.'}},
  // (At the line: the houses on the corner hide Essex Road to the right until there.)
  'tremeyrick-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(260.76,-122)},when:{actor:'essex-car',at:p(287.5,-139.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the black car is in view coming round only from there.)
  'ferry-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(679.48,-494.09)},when:{actor:'ferry-car',at:p(708,-478.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Pembroke Ferry roundabout.'}},
  'london-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(585.74,240.56)},lights:'red',when:{actor:'london-pedestrian',at:p(536.7,230.8)},panel:'right',frame:{yaw:0,pitch:50,shift:4},
    state:'Approaching the crossing. The lights are red.'}},
  // (At the line: the walls on the corner hide Admiralty Way to the right until there.)
  'admiralty-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-789.4,329.7)},when:{actor:'admiralty-car',at:p(-794.1,309)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Admiralty Way mini-roundabout.'}}
};

export const PEMBROKE_DOCK_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'pembroke-dock-2',
  title:'Pembroke Dock: Llanion and Waterloo Road',
  scene:'pembroke-dock-route-2',
  briefing:'Pembroke Dock, Llanion and Waterloo Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-775.72,z:236.72,headingDeg:194.14},
  // Admiralty Way, the mini-roundabout, Meyrick Owen Way, Market Place, Commercial Row, Western Way, the Pier Road
  // roundabout, Tremeyrick Street, Essex Road, the Pembroke Ferry roundabout, Waterloo Road, the Waterloo roundabout,
  // London Road, the Pier Road roundabout, Western Way, Commercial Row, Market Place, Meyrick Owen Way, the
  // mini-roundabout and back up Admiralty Way past the start.
  through:pts([[-637,415.4],[-150.6,243.3],[213.2,-32.6],[434.3,-369.1],[765.7,-103.8],[348.7,185.6],[-150.6,243.3],[-637,415.4],[-760,230]]),
  shifts:[
    // Pulled in to the kerb on Waterloo Road.
    {from:p(744,-321),to:p(746,-313.4),left:1.75},
    // Market Place, left into Commercial Row: kept wide of the kerb's corner (the line cut over it).
    {from:p(-529.99,460.51),to:p(-504.74,454),left:-1},
    // Into and out of the Pier Road roundabout from Western Way, and out of the Pembroke Ferry roundabout on to Waterloo
    // Road: kept in from the splitter islands' bollards on the right.
    {from:p(76.8,54.78),to:p(100.72,55.64),left:.8},{from:p(711.17,-476.17),to:p(710.91,-459.34),left:.8},
    {from:p(99.89,62.69),to:p(73.68,57.11),left:.6},
    // Coming back along London Road into the Pier Road roundabout: taken wider before the left kink at the entry, which
    // the car cut on to the pavement.
    {from:p(105.3,70.6),to:p(100,64.5),left:-.6},
    // Pulled in to the kerb on Waterloo Road, short of Shropshire Road (no cars parked along it in the scene).
    {from:p(740.8,-333.7),to:p(746,-313.4),left:.5}],
  actors:[
    {id:'whites-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(WHITES_CAR)},
    // Across the Western Way signal crossing from the left, on the red.
    {id:'western-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-82.4,198.8],[-74.2,207.6]])},
    {id:'essex-car',name:'green car',colour:'#15803d',speed:8,path:pts(ESSEX_CAR)},
    {id:'ferry-car',name:'black car',colour:'#1f2328',speed:9,path:pts(FERRY_CAR)},
    // Behind the car down Waterloo Road, to its pull-up, out round it and on.
    {id:'pass-car',name:'grey car',colour:'#555b63',speed:10,yields:true,path:pts(PASS_CAR)},
    // Across the London Road signal crossing from the left, on the red.
    {id:'london-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[536.4,231.8],[539.6,220.2]])},
    {id:'admiralty-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(ADMIRALTY_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: mini-roundabout, left turn',
      where:'Admiralty Way at the mini-roundabout, left into Meyrick Owen Way',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-775.72,236.72),
      // (Not sooner: it came to its place long before the car, and stood there in the road.)
      starts:[{actor:'whites-car',at:p(-786.2,278.3),delay:0}],
      endAt:p(-761.19,333.29),
      // The mini-roundabout, Whites Farm Way to the right, where the red car comes from, and Melville Terrace, where it goes.
      quiet:[{x:-800,z:326,radius:16},{x:-840,z:314,radius:30},{x:-808,z:360,radius:22},{x:-770,z:332,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-787.57,283.78)},frame:{yaw:0,pitch:22},state:'Coming down Admiralty Way to the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-795.81,314.54)},when:{actor:'whites-car',at:p(-819.7,319.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-795.81,314.54)},when:{actor:'whites-car',at:p(-807.5,358.5)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:giveWayRight({turn:'left',who:'the red car',from:'along Whites Farm Way',going:'turning right into Melville Terrace',exitNote:' (Meyrick Owen Way)'})
    },
    {
      id:'western-crossing',
      title:'Pedestrian crossing',
      where:'Western Way, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-132.83,236.68),
      starts:[{actor:'western-pedestrian',at:p(-132.83,236.68),delay:0}],
      lights:p(-76.6,201.1),
      endAt:p(-65.7,184.8),
      // (Kept quiet past the turn from London Road into Tremeyrick Street, 14 m past the Pier Road roundabout: there is no
      // room for the car to turn in while traffic comes through the junction.)
      quietUntil:p(159.68,59.08),
      quiet:[{x:-78,z:203,radius:26},{x:-100,z:220,radius:20},{x:115,z:55,radius:24},{x:150,z:69,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-101.46,220.49)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-87.8,209.2)},lights:'red',when:{actor:'western-pedestrian',at:p(-78.3,203.2)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-87.8,209.2)},when:{actor:'western-pedestrian',at:p(-74.2,207.6)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
      },
      stages:signalCrossing('Western Way')
    },
    {
      id:'tremeyrick-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Tremeyrick Street at the mini-roundabout, right on to Essex Road',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(238.5,-76.99),
      starts:[{actor:'essex-car',at:p(238.5,-76.99),delay:0}],
      endAt:p(290.59,-144.31),
      // The mini-roundabout, Essex Road to the right, where the green car comes from; it goes round in front of the car and off to its right.
      quiet:[{x:264,z:-133,radius:16},{x:295,z:-150,radius:26},{x:320,z:-190,radius:26},{x:255,z:-105,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(252.82,-102.98)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(260.76,-122)},when:{actor:'essex-car',at:p(287.5,-139.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(260.76,-122)},when:{actor:'essex-car',at:p(259.4,-146)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:giveWayRight({turn:'right',who:'the green car',from:'down Essex Road',going:'turning right at the mini-roundabout',exitNote:' (Essex Road)'})
    },
    {
      id:'ferry-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Pembroke Ferry at the roundabout, right (third exit) on to Waterloo Road',
      instruction:'At the end of the road, turn right, please. Then at the roundabout, take the third exit, that\'s to the right.',
      instructAt:p(604.1,-439.9),
      starts:[{actor:'ferry-car',at:p(626.82,-469.09),delay:0}],
      endAt:p(713.85,-439.01),
      // The entry, the roundabout's south and west sides, where the black car comes round from Waterloo Road, and Waterloo
      // Road, where the car leaves.
      quiet:[{x:682,z:-494,radius:14},{x:709,z:-501,radius:32},{x:712,z:-440,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(651.65,-502.15)},frame:{yaw:0,pitch:22},state:'Approaching the Pembroke Ferry roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(679.48,-494.09)},when:{actor:'ferry-car',at:p(708,-478.2)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(679.48,-494.09)},when:{actor:'ferry-car',at:p(693.6,-523.4)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:giveWayRight({turn:'right',who:'the black car',from:'round from Waterloo Road',going:'going on round',roundabout:true,exitNote:' (the third exit, Waterloo Road)'})
    },
    {
      id:'waterloo-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Waterloo Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(735.31,-355.16),
      starts:[{actor:'pass-car',at:p(735.31,-355.16),delay:0}],
      endAt:p(746,-313.4),
      selfCancel:false,
      quiet:[{x:746,z:-313,radius:34}],
      place:{
        approach:{pause:{kind:'moving',at:p(739.6,-338.6)},frame:{yaw:15,pitch:28},state:'On Waterloo Road at 40 mph, a car behind.'},
        stopped:{pause:{kind:'stop',at:p(746,-313.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:{level:'serious',heading:'Use of mirrors - signalling',title:'Signalled before checking behind',
              message:'The grey car was behind. Check the mirrors before you signal and slow down, so you know how much warning it needs.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the grey car behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, well clear of the roundabout and of Warrior Way.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junctions; mirrors (the grey car was behind), then signal left.'
        },
        {
          id:'stopped',safe:'approach',
          buttons:['handbrake','neutral','signal-off','hazards','horn'],
          rules:[
            {kind:'required',id:'handbrake',anyOf:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Handbrake not on',
              message:'Put the handbrake on when you stop: the car must not roll.'}},
            {kind:'required',id:'neutral',anyOf:['neutral'],fault:{level:'minor',heading:'Control - gears',title:'Left in gear',
              message:'Select neutral once the handbrake is on.'}},
            {kind:'required',id:'cancel',anyOf:['signal-off'],fault:{level:'minor',heading:'Signals - correctly',title:'Signal left on',
              message:'Cancel the signal once you have stopped: left on, the grey car behind may wait, thinking you are about to turn.'}},
            {kind:'before',id:'handbrake-first',action:'neutral',needs:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Neutral before the handbrake',
              message:'Handbrake first, then neutral: in that order the car cannot roll.'}},
            {kind:'distractor',id:'hazards',action:'hazards',fault:{level:'feedback',heading:'Signals - correctly',title:'Hazard lights not needed',
              message:'Hazard lights are for warning of a hazard or an obstruction, not for a normal stop at the kerb.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['handbrake','neutral','signal-off'],['handbrake','signal-off','neutral'],['signal-off','handbrake','neutral']],
          next:{then:'done'},
          explain:'Handbrake on, neutral, and cancel the signal.'
        }
      ]
    },
    {
      id:'waterloo-move-off',
      turn:'right',
      title:'Moving off',
      where:'Waterloo Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(746,-313.4),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'pass-car',at:p(735.31,-355.16),delay:0}],
      endAt:p(755,-279.6),
      quiet:[{x:746,z:-313,radius:50}],
      place:{
        check:{pause:{kind:'stop',at:p(746,-313.4)},when:{actor:'pass-car',at:p(740,-325.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(746,-313.4)},when:{actor:'pass-car',at:p(751.5,-289)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-interior','mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirrors first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off in front of the grey car',
              message:'The grey car was just behind you, coming past. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the grey car behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirrors, then wait: the grey car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The grey car had gone by down Waterloo Road and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the grey car had gone by.'
        }
      ]
    },
    {
      id:'london-crossing',
      title:'Pedestrian crossing',
      where:'London Road, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(619.79,250.36),
      starts:[{actor:'london-pedestrian',at:p(619.79,250.36),delay:0}],
      lights:p(554.5,229.7),
      endAt:p(501.03,220.24),
      quiet:[{x:540,z:227,radius:26},{x:570,z:236,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(585.74,240.56)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(560.2,233.2)},lights:'red',when:{actor:'london-pedestrian',at:p(538,226)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(560.2,233.2)},when:{actor:'london-pedestrian',at:p(539.6,220.2)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
      },
      stages:signalCrossing('London Road')
    },
    {
      id:'admiralty-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Meyrick Owen Way at the Admiralty Way mini-roundabout, right into Admiralty Way',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-724.75,346.97),
      starts:[{actor:'admiralty-car',at:p(-724.75,346.97),delay:0}],
      endAt:p(-784.34,258.66),
      // The mini-roundabout, Admiralty Way to the right, where the blue car comes from, and Melville Terrace, where it goes.
      quiet:[{x:-800,z:326,radius:16},{x:-790,z:285,radius:28},{x:-808,z:360,radius:22},{x:-840,z:314,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-759.27,337.55)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-789.4,329.7)},when:{actor:'admiralty-car',at:p(-794.1,309)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-789.4,329.7)},when:{actor:'admiralty-car',at:p(-807.5,358.5)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:giveWayRight({turn:'right',who:'the blue car',from:'down Admiralty Way',going:'going on into Melville Terrace',exitNote:' (Admiralty Way)'})
    }
  ]
},BEFORE));
