import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ASHES_CAR,CLAYLANDS_RING_CAR,CYCLIST,GATEFORD_CAR,KINGFISHER_CAR,ONCOMING_CAR,RING_CAR} from './worksopRoute2Paths';

/**
 * Worksop, Gateford Road and Gateford Park: eight challenges from the test centre at The Point, Coach Road, north:
 * left at the A57 roundabout on Shireoaks Common, the A57 to the Gateford roundabout, Gateford Road east, right into
 * Lady Walk (pulling up and moving off), Fulmar Way and Kingfisher Walk through Gateford Park, out on to Gateford Road,
 * through the Raymoth Lane lights, right into Claylands Avenue, right at the A57 roundabout and back by Coach Road. Chosen from the
 * map and the published evidence (content/packs/worksop/ROUTES.md).
 * Scene worksop-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the island and the bend hide the traffic coming round until there.)
  'a57-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-516.7,-700.2)},when:{actor:'ring-car',at:p(-511.9,-667.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the give way line of the A57 roundabout.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'lady-walk-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(303,-1071)},when:{actor:'gateford-car',at:p(346.9,-1070.2)},frame:{yaw:0,pitch:40,shift:-3},
    state:'Waiting on Gateford Road to turn right into Lady Walk.'}},
  // (At the line: the houses on the corner hide Kingfisher Walk until there.)
  'fulmar-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(534.9,-629.5)},when:{actor:'kingfisher-car',at:p(539.3,-594.9)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Fulmar Way.'}},
  // (At the line: the corner hides Gateford Road to the east until there.)
  'kingfisher-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(738.3,-977.7)},when:{actor:'ashes-car',at:p(782,-961.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Kingfisher Walk.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'claylands-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(1037.1,-163.3)},when:{actor:'oncoming-car',at:p(1043,-113.8)},frame:{yaw:0,pitch:40,shift:-3},
    state:'Waiting on Gateford Road to turn right into Claylands Avenue.'}},
  // (At the line: the island and the bend hide the traffic coming round until there.)
  'claylands-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-436.9,-668.9)},when:{actor:'claylands-ring-car',at:p(-444,-687.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the A57 roundabout.'}}
};

export const WORKSOP_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'worksop-2',
  title:'Worksop: Gateford Road and Gateford Park',
  scene:'worksop-route-2',
  briefing:'Worksop, Gateford Road and Gateford Park: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-780.85,z:-618.71,headingDeg:298.8},
  // The way out and Coach Road, Shireoaks Common and the A57 roundabout, the A57 north and the Gateford
  // roundabout, Gateford Road, Lady Walk, Fulmar Way, Kingfisher Walk, Gateford Road through the Raymoth Lane lights,
  // Claylands Avenue, the A57 roundabout, Shireoaks Common, Coach Road and the way in.
  through:pts([[-750,-755],[-506,-1000],[-340,-1220],[-180,-1123],[250,-1066],[305,-900],[305,-650],[450,-655],[590,-760],[790,-955],[966,-600],[600,-225],[45.8,-257],[-750,-755],[-800,-631]]),
  // Pulled in to the kerb on Lady Walk, between Mosgrove Close and The Mallards (the cars parked along it are on the other side);
  // kept out from the inside corner turning from Lady Walk into Fulmar Way (the car crossed the kerb).
  shifts:[{from:p(311.8,-832.5),to:p(318.6,-815.7),left:0.5},{from:p(301.8,-654.9),to:p(310.3,-645.1),left:-0.8}],
  actors:[
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    {id:'gateford-car',name:'silver car',colour:'#9ca3af',speed:11,path:pts(GATEFORD_CAR)},
    // Behind the car down Lady Walk, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'kingfisher-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(KINGFISHER_CAR)},
    {id:'ashes-car',name:'red car',colour:'#b91c1c',speed:11,path:pts(ASHES_CAR)},
    {id:'oncoming-car',name:'orange car',colour:'#cc5a14',speed:11,path:pts(ONCOMING_CAR)},
    {id:'claylands-ring-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(CLAYLANDS_RING_CAR)}
  ],
  challenges:[
    {
      id:'a57-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Shireoaks Common at the A57 roundabout, left on to the A57 north',
      instruction:'At the roundabout, turn left, please.',
      instructAt:p(-578.5,-782.7),
      // (Set going as the car comes down Shireoaks Common, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-570.7,-755.2),delay:0}],
      endAt:p(-493.7,-740.2),
      // The entry, the roundabout's south and west sides, where the black car comes round from the A57, and the A57 north.
      quiet:[{x:-514,z:-700,radius:14},{x:-512,z:-670,radius:16},{x:-490,z:-648,radius:16},{x:-470,z:-615,radius:22},{x:-497,z:-735,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-534.1,-696.4)},frame:{yaw:0,pitch:22},state:'On Shireoaks Common, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-516.7,-700.2)},when:{actor:'ring-car',at:p(-511.9,-667.2)},frame:{yaw:-80,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-516.7,-700.2)},when:{actor:'ring-car',at:p(-493.5,-741.3)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Turning left at a roundabout, signal left on the approach, so everyone at it knows you are taking the first way off.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from your right was close, going the same way off on to the A57. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on to the A57 and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on.'
        }
      ]
    },
    {
      id:'lady-walk-turn',
      turn:'right',
      title:'Right turn into a side road',
      where:'Gateford Road, right into Lady Walk',
      instruction:'Take the next road on the right, please.',
      instructAt:p(227.3,-1066.2),
      // (Set going as the car comes along Gateford Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'gateford-car',at:p(227.3,-1066.2),delay:0}],
      endAt:p(315.3,-1034),
      // The junction, Gateford Road to the east where the silver car comes from, and Lady Walk.
      quiet:[{x:310,z:-1068,radius:20},{x:360,z:-1070,radius:34},{x:420,z:-1069,radius:30},{x:314,z:-1040,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(268.4,-1069.3)},frame:{yaw:0,pitch:20},state:'On Gateford Road, the turn into Lady Walk ahead.'},
        centre:{pause:{kind:'stop',at:p(303,-1071)},when:{actor:'gateford-car',at:p(346.9,-1070.2)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Lady Walk.'},
        clear:{pause:{kind:'stop',at:p(303,-1071)},when:{actor:'gateford-car',at:p(269.3,-1066)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
            {kind:'required',id:'no-position',anyOf:['position-right'],fault:{level:'minor',heading:'Positioning - normal driving',title:'Not positioned for the right turn',
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The silver car coming along Gateford Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Gateford Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Lady Walk',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Lady Walk is clear to turn into, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'lady-walk-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Lady Walk, between Mosgrove Close and The Mallards',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(303,-854.6),
      starts:[{actor:'cyclist',at:p(303,-854.6),delay:0}],
      endAt:p(318.6,-815.7),
      selfCancel:false,
      // The pull-up, and Mosgrove Close behind it.
      quiet:[{x:318.6,z:-815.7,radius:34},{x:296,z:-886,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(311.8,-832.5)},frame:{yaw:-15,pitch:28},state:'On Lady Walk at 20 mph.'},
        stopped:{pause:{kind:'stop',at:p(318.6,-815.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so anyone behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight past Mosgrove Close, well short of The Mallards.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Mosgrove Close or The Mallards could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the side roads; mirrors, then signal left.'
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
              message:'Cancel the signal once you have stopped: left on, others may wait, thinking you are about to turn.'}},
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
      id:'lady-walk-move-off',
      turn:'right',
      title:'Moving off',
      where:'Lady Walk, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(318.6,-815.7),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(303,-854.6),delay:0}],
      endAt:p(326,-750.3),
      quiet:[{x:318.6,z:-815.7,radius:50}],
      place:{
        check:{pause:{kind:'stop',at:p(318.6,-815.7)},when:{actor:'cyclist',at:p(311.4,-832.7)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(318.6,-815.7)},when:{actor:'cyclist',at:p(324.6,-786.5)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-cyclist',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
              message:'The cyclist was just behind you, coming past. Let them go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the cyclist behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the cyclist was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: another cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The cyclist had gone by, on down Lady Walk, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'fulmar-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Fulmar Way, left on to Kingfisher Walk',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(464.3,-642.2),
      // (Set going as the car comes along Fulmar Way, so it is there whatever held the car up on the way.)
      starts:[{actor:'kingfisher-car',at:p(464.3,-642.2),delay:0}],
      endAt:p(549.4,-647.1),
      // The junction, Kingfisher Walk to the right, where the blue car comes from, and to the left.
      quiet:[{x:542,z:-630,radius:20},{x:536,z:-590,radius:30},{x:560,z:-665,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(502.8,-636.2)},frame:{yaw:0,pitch:22},state:'Approaching the end of Fulmar Way at 20 mph.'},
        line:{pause:{kind:'stop',at:p(534.9,-629.5)},when:{actor:'kingfisher-car',at:p(539.3,-594.9)},frame:{yaw:-70,pitch:26},state:'At the end of Fulmar Way.'},
        clear:{pause:{kind:'stop',at:p(534.9,-629.5)},when:{actor:'kingfisher-car',at:p(552.4,-652.8)},frame:{yaw:-30,pitch:26},state:'Still at the end of Fulmar Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Kingfisher Walk knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of Kingfisher Walk, which you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Kingfisher Walk from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Kingfisher Walk from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming the other way may be turning into Fulmar Way, and someone may be crossing its end on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Kingfisher Walk was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Kingfisher Walk was clear.'
        }
      ]
    },
    {
      id:'kingfisher-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Kingfisher Walk, right on to Gateford Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(667,-905.8),
      // (Set going as the car comes up Kingfisher Walk, so it is there whatever held the car up on the way.)
      starts:[{actor:'ashes-car',at:p(667,-905.8),delay:0}],
      endAt:p(769.5,-973.9),
      // The junction, Gateford Road to the right, where the red car comes from, and to the left.
      quiet:[{x:745,z:-986,radius:20},{x:785,z:-960,radius:30},{x:715,z:-1004,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(719.2,-954.8)},frame:{yaw:0,pitch:22},state:'Approaching the end of Kingfisher Walk at 20 mph.'},
        line:{pause:{kind:'stop',at:p(738.3,-977.7)},when:{actor:'ashes-car',at:p(782,-961.5)},frame:{yaw:-60,pitch:28},state:'At the end of Kingfisher Walk.'},
        clear:{pause:{kind:'stop',at:p(738.3,-977.7)},when:{actor:'ashes-car',at:p(724.4,-999.2)},frame:{yaw:-20,pitch:28},state:'Still at the end of Kingfisher Walk.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Gateford Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of Gateford Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Gateford Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Gateford Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left, out of the Ashes Park Avenue lights.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Gateford Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Gateford Road was clear.'
        }
      ]
    },
    {
      id:'claylands-turn',
      turn:'right',
      title:'Right turn into a side road',
      where:'Gateford Road, right into Claylands Avenue',
      instruction:'Take the next road on the right, please.',
      instructAt:p(1029.6,-234.7),
      // (Set going as the car comes down Gateford Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(1029.6,-234.7),delay:0}],
      endAt:p(998.4,-146.2),
      // The junction, Gateford Road to the south where the orange car comes from, and Claylands Avenue.
      quiet:[{x:1036,z:-156,radius:20},{x:1045,z:-110,radius:34},{x:1015,z:-149,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(1033.3,-196)},frame:{yaw:0,pitch:20},state:'On Gateford Road, the turn into Claylands Avenue ahead.'},
        centre:{pause:{kind:'stop',at:p(1037.1,-163.3)},when:{actor:'oncoming-car',at:p(1043,-113.8)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Claylands Avenue.'},
        clear:{pause:{kind:'stop',at:p(1037.1,-163.3)},when:{actor:'oncoming-car',at:p(1029.4,-201.1)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
            {kind:'required',id:'no-position',anyOf:['position-right'],fault:{level:'minor',heading:'Positioning - normal driving',title:'Not positioned for the right turn',
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The orange car coming up Gateford Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the orange car coming up Gateford Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Claylands Avenue',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Claylands Avenue is clear to turn into, then go: the orange car had gone by.'
        }
      ]
    },
    {
      id:'claylands-roundabout',
      title:'Roundabout, second exit',
      where:'Claylands Avenue at the A57 roundabout, second exit, ahead on to Shireoaks Common',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-396,-676.6),
      // (Set going as the car comes along Claylands Avenue, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'claylands-ring-car',at:p(-317.2,-671.5),delay:0}],
      endAt:p(-537.5,-686.6),
      // The entry, the roundabout's east side, where the white car comes round from the A57 north, and the A57 south.
      quiet:[{x:-438,z:-668,radius:16},{x:-446,z:-690,radius:18},{x:-465,z:-718,radius:22},{x:-454,z:-645,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-415.2,-674.4)},frame:{yaw:0,pitch:22},state:'On Claylands Avenue, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-436.9,-668.9)},when:{actor:'claylands-ring-car',at:p(-444,-687.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-436.9,-668.9)},when:{actor:'claylands-ring-car',at:p(-455.9,-641.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know what is behind.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal on the approach says you are taking the first exit, on to the A57 south. For the second exit, give none until you pass it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round past the second exit: everyone waiting at the other entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no signal yet: for the second exit, ahead, signal left only once you pass the first.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming round the roundabout from your right was close, crossing your way in to leave on the A57 south. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone off on the A57 and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone off on the A57.'
        }
      ]
    }
  ]
},BEFORE));
