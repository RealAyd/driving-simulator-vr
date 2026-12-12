import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,ESSEX_CAR,LINGARD_CAR,LINGARD_WEST_CAR} from './bredburyRoute2Paths';

/**
 * Bredbury (Manchester), Brinnington: eight challenges from the test centre on Lingard Lane: right out of the test
 * centre on to Lingard Lane, ahead at the Essex Road mini-roundabout, ahead at the Northumberland Road lights, pulling up
 * and moving off on Brinnington Road, left at the same lights coming back along Northumberland Road over the signal
 * crossing, ahead at the Brinnington Road mini-roundabout back on to Lingard Lane, and left into the test centre. Chosen
 * from the map and the published evidence (content/packs/bredbury-manchester/ROUTES.md). Scene bredbury-manchester-route-2
 * (OpenStreetMap). A practice route, not a confirmed test route.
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
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the hedge and the units on the corner hide Lingard Lane to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(379,-270.3)},when:{actor:'lingard-car',at:p(356.4,-256.5)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Lingard Lane.'}},
  // (At the line: the houses on the corner hide Essex Road until there.)
  'essex-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(107.3,-211.7)},when:{actor:'essex-car',at:p(97.7,-210)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'At the give way line of the Essex Road mini-roundabout.'}},
  'brinnington-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-137.4,-95.9)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Northumberland Road lights. They are red.'}},
  'northumberland-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-206.6,-56.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Brinnington Road lights. They are red, with someone on the crossing.'}},
  // (At the line: the houses on the corner hide Lingard Lane until there.)
  'middlesex-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(14.5,-203.2)},when:{actor:'lingard-west-car',at:p(40.8,-205.1)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'centre-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(358.9,-256.5)},when:{actor:'home-pedestrian',at:p(382,-266.4)},panel:'right',frame:{yaw:30,pitch:40,shift:4},
    state:'At the corner of the test centre\'s road.'}}
};

export const BREDBURY_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bredbury-manchester-2',
  title:'Bredbury (Manchester): Brinnington',
  scene:'bredbury-manchester-route-2',
  briefing:'Bredbury (Manchester), Brinnington: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:325.1,z:-431.9,headingDeg:170},
  // The car park and the test centre's service road, Lingard Lane west over the M60 and the Essex Road mini-roundabout,
  // the Brinnington Road mini-roundabout, Brinnington Road south through the Northumberland Road lights and the crossing,
  // Truro Avenue, Exeter Road and Dawlish Avenue, Northumberland Road, Brinnington Road north from its lights, the
  // mini-roundabout, Lingard Lane east and back up the service road.
  through:pts([[150,-220.7],[-100,-109.7],[-200,52],[-198,-55],[-97,-166],[200,-230.7],[334,-395.2]]),
  // Pulled in to the kerb on Brinnington Road (no side roads along this stretch, and room for the cyclist to pass).
  shifts:[{from:p(-217.9,87),to:p(-231.4,113.7),left:.5}],
  actors:[
    {id:'lingard-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(LINGARD_CAR)},
    {id:'essex-car',name:'red car',colour:'#dc2626',speed:6,path:pts(ESSEX_CAR)},
    // Along Brinnington Road from behind the car at the kerb, past it, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the crossing over Northumberland Road at the lights, from the pavement on the car's left across to the far one.
    {id:'northumberland-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-172.7,-48.3],[-173.3,-46.8],[-173.9,-45.3],[-174.5,-43.8],[-175.1,-42.3],[-175.7,-40.8],[-176.3,-39.3]])},
    {id:'lingard-west-car',name:'white car',colour:'#f8fafc',speed:7,path:pts(LINGARD_WEST_CAR)},
    // Along the pavement of Lingard Lane, across the mouth of the test centre's road.
    {id:'home-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[392,-268],[387,-267.2],[382,-266.4],[377,-265.6],[372,-264.8],[367,-264]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The way out of the test centre, right on to Lingard Lane',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      // (The start of the car's planned line.)
      instructAt:p(325.1,-431.9),
      // (Set going as the car moves off, so it comes along Lingard Lane as the car reaches the end.)
      starts:[{actor:'lingard-car',at:p(325.1,-431.9),delay:0}],
      endAt:p(335.8,-249.6),
      // The end of the way out, Lingard Lane to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:380,z:-264,radius:14},{x:356,z:-256,radius:26},{x:400,z:-263,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(376.7,-277)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(379,-270.3)},when:{actor:'lingard-car',at:p(356.4,-256.5)},frame:{yaw:-70,pitch:26},state:'At the edge of Lingard Lane.'},
        clear:{pause:{kind:'stop',at:p(379,-270.3)},when:{actor:'lingard-car',at:p(415.7,-265.6)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Lingard Lane.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Lingard Lane know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Lingard Lane, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Lingard Lane from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Lingard Lane from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Lingard Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Lingard Lane was clear both ways.'
        }
      ]
    },
    {
      id:'essex-mini',
      title:'Mini-roundabout, ahead',
      where:'Lingard Lane at the Essex Road mini-roundabout, ahead on Lingard Lane',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(236.9,-234.6),
      // (Set going as the car comes along Lingard Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'essex-car',at:p(236.9,-234.6),delay:0}],
      endAt:p(56.4,-206.3),
      // The mini-roundabout, Essex Road, where the red car comes from, and Lingard Lane east, where it goes.
      quiet:[{x:97,z:-208,radius:16},{x:96,z:-185,radius:22},{x:118,z:-219,radius:18},{x:70,z:-207,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(147.9,-221.1)},frame:{yaw:0,pitch:22},state:'On Lingard Lane, the Essex Road mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(107.3,-211.7)},when:{actor:'essex-car',at:p(97.7,-210)},frame:{yaw:-20,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(107.3,-211.7)},when:{actor:'essex-car',at:p(125,-220.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
              message:'Going ahead on Lingard Lane, give no signal on the approach: a left signal says you are turning into Essex Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round the mini-roundabout past Lingard Lane: the drivers waiting in Essex Road would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: a car was coming out of Essex Road on to it.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead on Lingard Lane.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look at the car already on the mini-roundabout first, on your left from Essex Road, so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car from Essex Road was already on the mini-roundabout, turning right across your way on to Lingard Lane. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The red car was already going round: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car from Essex Road was already on the mini-roundabout, going across in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone along Lingard Lane behind you and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone off along Lingard Lane.'
        }
      ]
    },
    {
      id:'brinnington-lights',
      title:'Traffic lights, ahead',
      where:'Brinnington Road at the Northumberland Road lights, ahead',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-44.5,-178.6),
      starts:[],
      lights:p(-153.7,-58.9),
      endAt:p(-174.2,-3),
      quiet:[{x:-160,z:-45,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-137.4,-95.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-150.2,-63.4)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-150.2,-63.4)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Northumberland Road, and anyone crossing, at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead: a left signal says you are turning into Northumberland Road.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red.'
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
              message:'Green means go only if the way is clear. Look across the junction for anyone late through the lights, or still crossing, before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look across the junction both ways, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'brinnington-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Brinnington Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-208.8,69.1),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-231.4,113.7),
      selfCancel:false,
      // The pull-up, and the stretch of Brinnington Road behind it.
      quiet:[{x:-231,z:114,radius:30},{x:-218,z:88,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-217.9,87)},frame:{yaw:-15,pitch:28},state:'On Brinnington Road.'},
        stopped:{pause:{kind:'stop',at:p(-231.4,113.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and driveways.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of a side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of junctions; mirrors, then signal left.'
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
      id:'brinnington-move-off',
      turn:'right',
      title:'Moving off',
      where:'Brinnington Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-231.4,113.7),
      // (Set going as the car stops at the kerb, about 90 m behind it.)
      starts:[{actor:'cyclist',at:p(-231.4,113.7),delay:0}],
      endAt:p(-238.1,127.1),
      quiet:[{x:-231,z:114,radius:30},{x:-218,z:88,radius:24}],
      place:{
        check:{pause:{kind:'stop',at:p(-231.4,113.7)},when:{actor:'cyclist',at:p(-222.5,91.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-231.4,113.7)},when:{actor:'cyclist',at:p(-242.9,131.4)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Brinnington Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'northumberland-lights',
      turn:'left',
      title:'Traffic lights and pedestrian crossing, left turn',
      where:'Northumberland Road, left at the Brinnington Road lights over the signal crossing',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-247,-76.5),
      // (Set going as the car comes along Northumberland Road, so they are on the crossing as the car arrives.)
      starts:[{actor:'northumberland-pedestrian',at:p(-247,-76.5),delay:0}],
      lights:p(-181.4,-46.6),lightsAll:true,
      endAt:p(-150.1,-72.2),
      // The crossing, the junction, and Brinnington Road both ways.
      quiet:[{x:-175,z:-44,radius:14},{x:-165,z:-40,radius:18},{x:-170,z:-12,radius:20},{x:-150,z:-70,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-206.6,-56.7)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the lights at the end of Northumberland Road.'},
        line:{pause:{kind:'stop',at:p(-184.5,-47.5)},lights:'red',when:{actor:'northumberland-pedestrian',at:p(-173.9,-45.3)},frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-184.5,-47.5)},lights:'red',when:{actor:'northumberland-pedestrian',at:p(-176.3,-39.3)},frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red, with someone on the crossing. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was on the crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Check the crossing and Brinnington Road both ways for anyone late through, before you turn.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror',
              message:'Check the left mirror before you turn: a cyclist can come up on your left while you wait.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['mirror-left','look-left','look-right','go'],['look-right','look-left','mirror-left','go'],['look-left','look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Left mirror and look both ways, then turn left: the lights were green and the crossing was clear.'
        }
      ]
    },
    {
      id:'middlesex-mini',
      title:'Mini-roundabout, ahead',
      where:'Brinnington Road at the Lingard Lane and Middlesex Road mini-roundabout, second exit, ahead on to Lingard Lane',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-30.1,-197.2),
      // (Set going as the car comes up Brinnington Road, so it is there whatever traffic held the car up on the way. It
      // starts just west of the Essex Road mini-roundabout, not through it: in traffic, a bus waiting there met it.)
      starts:[{actor:'lingard-west-car',at:p(-30.1,-197.2),delay:14}],
      endAt:p(63.2,-210.3),
      // The mini-roundabout, Lingard Lane ahead, where the white car comes from, and Brinnington Road, where it goes.
      quiet:[{x:26,z:-207,radius:16},{x:50,z:-206,radius:22},{x:2,z:-199,radius:20},{x:22,z:-230,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-0.4,-201.3)},frame:{yaw:0,pitch:22},state:'Coming up Brinnington Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(14.5,-203.2)},when:{actor:'lingard-west-car',at:p(40.8,-205.1)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(14.5,-203.2)},when:{actor:'lingard-west-car',at:p(-8.6,-197)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Middlesex Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: the drivers waiting in Middlesex Road would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the white car was coming along Lingard Lane on to it.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead, the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Lingard Lane was on the mini-roundabout, going round across your way into Brinnington Road. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Lingard Lane was on the mini-roundabout first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone off down Brinnington Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone off down Brinnington Road.'
        }
      ]
    },
    {
      id:'centre-left',
      turn:'left',
      title:'Turning left into the test centre',
      where:'Lingard Lane, left into the test centre\'s service road',
      instruction:'Turn left into the test centre, please.',
      instructAt:p(266.0,-242.1),
      // (Set going as the car comes along Lingard Lane, so they are crossing as it gets there.)
      starts:[{actor:'home-pedestrian',at:p(342.2,-253.7),delay:0}],
      endAt:p(371.4,-287.3),
      quiet:[{x:380,z:-266,radius:16},{x:362,z:-257,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(342.2,-253.7)},frame:{yaw:0,pitch:22},state:'Coming along Lingard Lane, the test centre\'s road ahead on the left.'},
        line:{pause:{kind:'stop',at:p(358.9,-256.5)},when:{actor:'home-pedestrian',at:p(382,-266.4)},panel:'right',frame:{yaw:30,pitch:30},state:'At the corner of the test centre\'s road.'},
        clear:{pause:{kind:'stop',at:p(358.9,-256.5)},when:{actor:'home-pedestrian',at:p(367,-264)},panel:'right',frame:{yaw:20,pitch:30},state:'Still at the corner.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so anyone behind and anyone about to cross knows you are turning in.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into the road you are turning into first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in with someone crossing',
              message:'The pedestrian was crossing the mouth of the test centre\'s road, and they have priority over you turning in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['look-left','look-right','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the pedestrian was crossing the mouth of the road you were turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Look into the test centre\'s road again just before you turn: someone else may be about to cross.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across and no one else was crossing: this was the time to turn in.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into the road again, then turn in: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
