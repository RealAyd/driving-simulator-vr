import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,ONCOMING_CAR,RING_CAR} from './birminghamKingstandingRoute4Paths';

/**
 * Birmingham (Kingstanding) route 4, Warren Road and College Road: eight challenges from the test centre on Birdbrook
 * Road: left out of Rodlington Avenue on to Birdbrook Road, first exit at the Dyas Road roundabout, pulling up and moving
 * off on Dyas Road, ahead at the Kingstanding Road lights into Hawthorn Road, right into Warren Road, first exit at the
 * College Road roundabout, left at the Perry Common Road lights into Hawthorn Road, the signal crossing at Warren Farm
 * Road, and ahead at the Kingstanding Road lights into Dyas Road. Chosen from the map and the published evidence
 * (content/packs/birmingham-kingstanding/ROUTES.md). Scene birmingham-kingstanding-route-4 (OpenStreetMap). A practice
 * route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them, and they have every right to be there.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'warren-road-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(391.1,-46.8)},when:{actor:'oncoming-car',at:p(425.7,-14)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Hawthorn Road to turn right into Warren Road.'}},
  // (At the line: the roundabout's island hides the traffic coming round until there.)
  'college-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(355.8,456)},when:{actor:'ring-car',at:p(344.6,468)},frame:{yaw:-55,pitch:40,shift:-4},
    state:'At the give way line of the College Road roundabout.'}},
  'perry-common-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(677.2,295.5)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Perry Common Road lights on College Road. They are red.'}},
  'hawthorn-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(371.7,-61.7)},lights:'red',when:{actor:'hawthorn-pedestrian',at:p(344.1,-97.1)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Hawthorn Road. The lights are red.'}},
  'kingstanding-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(120.8,-325.4)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Kingstanding Road lights on Hawthorn Road. They are red.'}}
};

export const BIRMINGHAM_KINGSTANDING_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'birmingham-kingstanding-4',
  title:'Birmingham (Kingstanding): Warren Road and College Road',
  scene:'birmingham-kingstanding-route-4',
  briefing:'Birmingham (Kingstanding), Warren Road and College Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-293.5,z:-696.8,headingDeg:354},
  // Rodlington Avenue, Birdbrook Road, the Dyas Road roundabout, Dyas Road, Hawthorn Road south-east, Warren Road,
  // College Road north-east, Hawthorn Road north-west and Dyas Road.
  through:pts([[-330,-692],[-255,-587],[-28,-434],[116,-333],[344,-94],[404,-35],[376,187],[354,461],[473,433],[653,332],[710,244],
    [581,125],[449,4],[344,-94],[116,-333],[-28,-434],[-255,-587]]),
  // Round the Dyas Road roundabout as route 1 (clear of the splitter and the kerb). Pulled in to the kerb on Dyas Road. And kept 0.6 m out from the car parked at the kerb on Warren Road before the
  // College Road roundabout.
  shifts:[{from:p(-338.4,-652.8),to:p(-340.5,-648.4),left:.45},{from:p(-333.7,-638.4),to:p(-332.7,-636.5),left:-1},{from:p(-165.4,-503.8),to:p(-135.3,-479.4),left:.35},{from:p(364.4,396.1),to:p(357.4,441.4),left:-.6}],
  actors:[
    {id:'leave-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(LEAVE_CAR)},
    // Behind the car along Dyas Road, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'oncoming-car',name:'grey car',colour:'#6b7280',speed:9,path:pts(ONCOMING_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // Across Hawthorn Road on the crossing, from the far kerb into the car's lane.
    {id:'hawthorn-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[346.7,-99.7],[342,-95],[338.9,-91.9]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre',
      where:'The end of Rodlington Avenue, left on to Birdbrook Road',
      instruction:'When you\'re ready, drive out of the test centre, and at the end of the road turn left, please.',
      instructAt:p(-294.3,-696.8),
      // (Set going as the car moves off, so it comes down Birdbrook Road as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(-294.3,-696.8),delay:0}],
      endAt:p(-330.3,-685.9),
      // The end of Rodlington Avenue, Birdbrook Road to the right, where the white car comes from, and to the left down
      // to the roundabout, where it goes.
      quiet:[{x:-328.3,z:-722.9,radius:14},{x:-332.3,z:-751.9,radius:18},{x:-330.3,z:-691.9,radius:16}],
      place:{
        line:{pause:{kind:'stop',at:p(-322.6,-721.4)},when:{actor:'leave-car',at:p(-330.4,-740.8)},frame:{yaw:-60,pitch:32},
          state:'At the end of Rodlington Avenue, at the edge of Birdbrook Road.'},
        clear:{pause:{kind:'stop',at:p(-322.6,-721.4)},when:{actor:'leave-car',at:p(-328.3,-693.5)},frame:{yaw:20,pitch:32},
          state:'Still at the edge of Birdbrook Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane of Birdbrook Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Birdbrook Road know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Birdbrook Road from the right was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the white car coming down Birdbrook Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be walking across the end of the road, or coming up Birdbrook Road on your side.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Birdbrook Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone by and Birdbrook Road was clear.'
        }
      ]
    },
    {
      id:'dyas-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Dyas Road, east of Birdbrook Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-187.4,-524.1),
      starts:[{actor:'cyclist',at:p(-187.4,-524.1),delay:0}],
      endAt:p(-135.3,-479.4),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:-135,z:-479,radius:34},{x:-165,z:-504,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-165.4,-503.8)},frame:{yaw:-15,pitch:28},state:'On Dyas Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-135.3,-479.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the junction.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in from the side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junction; mirrors, then signal left.'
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
      id:'dyas-move-off',
      turn:'right',
      title:'Moving off',
      where:'Dyas Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-135.3,-479.4),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-187.4,-524.1),delay:0}],
      endAt:p(-71,-449.3),
      quiet:[{x:-135,z:-479,radius:50},{x:-71,z:-449,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(-135.3,-479.4)},when:{actor:'cyclist',at:p(-148.4,-486.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-135.3,-479.4)},when:{actor:'cyclist',at:p(-112.1,-466.3)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on along Dyas Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'warren-road-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Hawthorn Road, right into Warren Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(354.3,-85.8),
      // (Set going before the direction is given, so it comes along Hawthorn Road as the car comes up to wait.)
      starts:[{actor:'oncoming-car',at:p(327.2,-113.7),delay:0}],
      endAt:p(377.9,16.9),
      // The junction, Hawthorn Road to the south-east, where the white car comes from, and Warren Road.
      quiet:[{x:404,z:-35,radius:20},{x:430,z:-10,radius:24},{x:385,z:-10,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(380.6,-57.4)},frame:{yaw:0,pitch:20},state:'On Hawthorn Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(391.1,-46.8)},when:{actor:'oncoming-car',at:p(425.7,-14)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Warren Road.'},
        clear:{pause:{kind:'stop',at:p(391.1,-46.8)},when:{actor:'oncoming-car',at:p(379.5,-53.7)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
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
              message:'The grey car coming along Hawthorn Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Hawthorn Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Warren Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Warren Road is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'college-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Warren Road at the College Road roundabout, first exit on to College Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(369.4,366.6),
      // (Set going as the car comes down Warren Road: paced to come round as the car stops at the line.)
      starts:[{actor:'ring-car',at:p(369.4,366.6),delay:0}],
      endAt:p(419.9,440.8),
      // The roundabout, College Road west, where the black car comes from, and College Road east, where it goes.
      quiet:[{x:355,z:470,radius:24},{x:310,z:488,radius:20},{x:395,z:452,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(362.1,407.8)},frame:{yaw:0,pitch:22},state:'Approaching the College Road roundabout.'},
        line:{pause:{kind:'stop',at:p(355.8,456)},when:{actor:'ring-car',at:p(344.6,468)},frame:{yaw:-55,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(355.8,456)},when:{actor:'ring-car',at:p(389.4,453.1)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so everyone at the roundabout knows you are leaving on to College Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round from College Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from College Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on along College Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on along College Road.'
        }
      ]
    },
    {
      id:'perry-common-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'College Road at the Perry Common Road lights, left into Hawthorn Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(647.6,320.5),
      starts:[],
      lights:p(731.1,256.5),lightsAll:true,
      endAt:p(698.9,235.5),
      // The junction, and Hawthorn Road north-west of it.
      quiet:[{x:731,z:256,radius:28},{x:700,z:236,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(677.2,295.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Perry Common Road lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(702.1,274.2)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(702.1,274.2)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning into Hawthorn Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming along Perry Common Road and Hawthorn Road at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-interior','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look into Hawthorn Road and at the crossings for anyone late through the lights before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way into Hawthorn Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into Hawthorn Road, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'hawthorn-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Hawthorn Road, the signal crossing at Warren Farm Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(403.2,-33.8),
      // (Set going as the car passes Warren Road, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'hawthorn-pedestrian',at:p(403.2,-33.8),delay:0}],
      lights:p(344.4,-94),
      endAt:p(324.8,-111.6),
      // The crossing, the approach to it, and Warren Farm Road past it.
      quiet:[{x:344,z:-94,radius:22},{x:372,z:-62,radius:18},{x:318,z:-118,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(371.7,-61.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(347.7,-88.2)},lights:'red',when:{actor:'hawthorn-pedestrian',at:p(344.1,-97.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(347.7,-88.2)},lights:'red',when:{actor:'hawthorn-pedestrian',at:p(338.9,-91.9)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'kingstanding-lights',
      title:'Traffic lights, ahead',
      where:'Hawthorn Road at the Kingstanding Road lights, ahead into Dyas Road',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(145.3,-299.3),
      starts:[],
      // (A crossroads of a dual carriageway: its stop lines and crossings are one set, held together.)
      lights:p(51.4,-394.3),lightsAll:true,
      endAt:p(28.2,-406),
      // The junction, and Dyas Road past it.
      quiet:[{x:51,z:-394,radius:30},{x:20,z:-415,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(120.8,-325.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Kingstanding Road lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(98.2,-349.3)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(98.2,-349.3)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic on Kingstanding Road, a dual carriageway, at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight ahead into Dyas Road: a left signal says you are turning on to Kingstanding Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight ahead into Dyas Road: a right signal says you are turning on to Kingstanding Road.'}}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down, no signal: the lights were red and you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-interior','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look both ways along Kingstanding Road for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way into Dyas Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along Kingstanding Road, then go: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
