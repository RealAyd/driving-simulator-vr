import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {PARKFIELD_CYCLIST,SPRING_CAR} from './wolverhamptonRoute2Paths';

/**
 * Wolverhampton, Parkfield Road and Birmingham New Road: eight challenges from the test centre on Spring Road, Ettingshall:
 * left out of the estate on to Spring Road, left at the Parkfield Road lights over a crossing, pulling up on Parkfield Road and
 * moving off, left at the Birmingham New Road lights over a crossing, the Walton Road lights and the signal crossing on
 * Birmingham New Road, and left at the Manor Road lights over a crossing. Chosen from the map and the published evidence
 * (content/packs/wolverhampton/ROUTES.md). Scene wolverhampton-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
const SPEED_UP={kind:'distractor' as const,id:'speed-up',action:'speed-up',fault:{level:'serious' as const,heading:'Junctions - approach speed',title:'Sped up into the roundabout',
  message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}};
void PED_HORN;void HORN;void WRONG_LEFT;void WRONG_RIGHT;void SPEED_UP;void MIRRORS_FIRST;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), taken where the junction and
 * what is coming are both in view. */
const BEFORE:Record<string,BeforeMerge>={
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-295.5,58.0)},when:{actor:'spring-car',at:p(-291.4,86.1)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the estate road, at the edge of Spring Road.'}},
  'parkfield-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-304.5,-221.5)},lights:'red',when:{actor:'parkfield-pedestrian',at:p(-309.8,-258.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Manor Road, the Parkfield Road lights just ahead, at red.'}},
  'birmingham-new-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-1230.9,-311.2)},lights:'red',when:{actor:'bnr-pedestrian',at:p(-1267.7,-290.3)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Parkfield Road, the Birmingham New Road lights just ahead, at red.'}},
  'walton-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-1096.3,168.8)},lights:'red',when:{actor:'walton-pedestrian',at:p(-1083.4,188.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Birmingham New Road, the Walton Road lights just ahead, at red.'}},
  'birmingham-new-road-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-459.1,898.9)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-439.0,911.6)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Birmingham New Road, the crossing just ahead, at red.'}},
  'rookery-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-289.4,987.9)},lights:'red',when:{actor:'manor-pedestrian',at:p(-266.7,978.1)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Birmingham New Road, the Manor Road lights just ahead, at red.'}}
};

export const WOLVERHAMPTON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'wolverhampton-2',
  title:'Wolverhampton: Parkfield Road and Birmingham New Road',
  scene:'wolverhampton-route-1',
  briefing:'Wolverhampton, Parkfield Road and Birmingham New Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-388.41,z:55.54,headingDeg:93.44},
  // Out of the estate and left on to Spring Road, Manor Road north, left at the Parkfield Road lights, Parkfield Road west, left on to Birmingham New Road, south-east past the Walton Road lights, left at the Manor Road lights, Manor Road and Spring Road north and back into the estate.
  through:pts([[-286,0],[-298,-180],[-400,-268],[-900,-318],[-1150,-300],[-1268,-250],[-1268,-200],[-1232,-60],[-1073,230],[-700,750],[-440,912],[-268,1010],[-296,743],[-300,400],[-288,120],[-380,60]]),
  shifts:[{from:p(-622.3,-302.2),to:p(-642.2,-304.3),left:0.6}],
  actors:[
    {id:'spring-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(SPRING_CAR)},
    {id:'parkfield-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-310.4,-252.4],[-310.2,-254.4],[-310.0,-256.4],[-309.8,-258.4],[-309.6,-260.4],[-309.3,-262.3],[-309.0,-265.2]])},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(PARKFIELD_CYCLIST)},
    {id:'bnr-pedestrian',name:'pedestrian',colour:'#0f766e',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-1262.3,-290.1],[-1264.1,-290.2],[-1265.9,-290.2],[-1267.7,-290.3],[-1269.5,-290.3],[-1271.3,-290.4],[-1273.3,-290.4]])},
    {id:'walton-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-1088.9,192.1],[-1088.0,191.6],[-1086.4,190.6],[-1084.9,189.7],[-1083.4,188.8],[-1081.8,187.8],[-1080.3,186.9]])},
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-436.4,906.8],[-437.3,908.4],[-438.2,910.0],[-439.0,911.6],[-439.9,913.1],[-440.8,914.7],[-441.4,915.8]])},
    {id:'manor-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-269.7,978.5],[-267.7,978.2],[-265.7,978.0],[-263.7,977.7],[-261.8,977.4],[-260.4,977.2]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The estate road\'s way out, left on to Spring Road',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(-387.9,55.6),
      // (Set going as the examiner speaks, so it comes along Spring Road as the car reaches the end.)
      starts:[{actor:'spring-car',at:p(-387.9,55.6),delay:0}],
      endAt:p(-287.7,33.3),
      quiet:[{x:-296,z:58,radius:14},{x:-292,z:96,radius:24},{x:-288,z:33,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-325.5,58.7)},frame:{yaw:0,pitch:22},state:'Driving out along the estate road.'},
        line:{pause:{kind:'stop',at:p(-295.5,58.0)},when:{actor:'spring-car',at:p(-291.4,86.1)},frame:{yaw:-70,pitch:28},state:'At the edge of Spring Road.'},
        clear:{pause:{kind:'stop',at:p(-295.5,58.0)},when:{actor:'spring-car',at:p(-287.9,37)},frame:{yaw:-15,pitch:28},state:'Still at the edge of Spring Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Spring Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Spring Road, which you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Spring Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Spring Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by, up Spring Road, and nothing more was coming from the right: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone by, up Spring Road.'
        }
      ]
    },
    {
      id:'parkfield-lights',
      turn:'left',
      title:'Traffic lights, left turn, someone crossing',
      where:'Manor Road at the Parkfield Road lights, left on to Parkfield Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-304.2,-150.7),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'parkfield-pedestrian',at:p(-306.3,-202.6),delay:0}],
      lights:p(-300.7,-242.2),lightsAll:true,
      endAt:p(-337.7,-260.7),
      quiet:[{x:-310,z:-257,radius:16},{x:-306,z:-210,radius:18},{x:-338,z:-261,radius:18},{x:-305,z:-250,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-305.6,-209.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Parkfield Road lights on Manor Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-302.9,-237.4)},lights:'red',when:{actor:'parkfield-pedestrian',at:p(-309.8,-258.4)},frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-302.9,-237.4)},lights:'red',when:{actor:'parkfield-pedestrian',at:p(-309.3,-262.3)},frame:{yaw:0,pitch:30},state:'Still at the stop line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Parkfield Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone crossing Parkfield Road. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing Parkfield Road, where you were turning. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing Parkfield Road.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check both ways for anyone still crossing Parkfield Road before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Parkfield Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'parkfield-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Parkfield Road, west of the lights',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-501.5,-285.3),
      // (The road user is set going by the move-off, once the car is stopped.)
      starts:[],
      selfCancel:false,
      endAt:p(-642.2,-304.3),
      quiet:[{x:-642,z:-304,radius:34},{x:-615,z:-301,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-615.4,-301.4)},frame:{yaw:-15,pitch:28},state:'On Parkfield Road, heading west.'},
        stopped:{pause:{kind:'stop',at:p(-642.2,-304.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Windsor Road and the side streets.'}},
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
      id:'parkfield-move-off',
      turn:'right',
      title:'Moving off',
      where:'Parkfield Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-642.2,-304.3),
      // (Set going as the car stops at the kerb, from well behind it.)
      starts:[{actor:'cyclist',at:p(-642.2,-304.3),delay:0}],
      endAt:p(-668.0,-307.8),
      quiet:[{x:-642,z:-304,radius:40},{x:-593,z:-299,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-642.2,-304.3)},when:{actor:'cyclist',at:p(-625.1,-304.2)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb on Parkfield Road, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-642.2,-304.3)},when:{actor:'cyclist',at:p(-657.8,-308.3)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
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
              message:'The cyclist had gone by, on along Parkfield Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'birmingham-new-road-lights',
      turn:'left',
      title:'Traffic lights, left turn, someone crossing',
      where:'Parkfield Road at the Birmingham New Road lights, left on to Birmingham New Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-1077.0,-313.8),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'bnr-pedestrian',at:p(-1206.9,-310.8),delay:0}],
      lights:p(-1251.9,-313.6),lightsAll:true,
      endAt:p(-1267.4,-264.3),
      quiet:[{x:-1267,z:-290,radius:16},{x:-1219,z:-311,radius:18},{x:-1267,z:-264,radius:18},{x:-1262,z:-305,radius:24},
        // (The side road on the left further down, where traffic turning in can stand across the way.)
        {x:-1268,z:-185,radius:18}],
      quietUntil:p(-1264.5,-168),
      place:{
        approach:{pause:{kind:'moving',at:p(-1218.9,-310.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Birmingham New Road lights on Parkfield Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-1246.9,-311.7)},lights:'red',when:{actor:'bnr-pedestrian',at:p(-1267.7,-290.3)},frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-1246.9,-311.7)},lights:'red',when:{actor:'bnr-pedestrian',at:p(-1271.3,-290.4)},frame:{yaw:0,pitch:30},state:'Still at the stop line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Birmingham New Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone crossing Birmingham New Road. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing Birmingham New Road, where you were turning. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing Birmingham New Road.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check both ways for anyone still crossing Birmingham New Road before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Birmingham New Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'walton-lights',
      title:'Pedestrian crossing at the traffic lights',
      where:'Birmingham New Road at the Walton Road and Lawnswood Avenue lights, ahead',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-1179.8,39.4),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'walton-pedestrian',at:p(-1109.1,148.5),delay:0}],
      lights:p(-1087.1,187.8),lightsAll:true,
      endAt:p(-1060.5,227.6),
      quiet:[{x:-1084,z:189,radius:16},{x:-1103,z:159,radius:18},{x:-1061,z:228,radius:18},{x:-1075,z:200,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1102.6,158.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Walton Road lights on Birmingham New Road at 40 mph.'},
        line:{pause:{kind:'stop',at:p(-1088.1,182.6)},lights:'red',when:{actor:'walton-pedestrian',at:p(-1083.4,188.8)},frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-1088.1,182.6)},lights:'red',when:{actor:'walton-pedestrian',at:p(-1080.3,186.9)},frame:{yaw:0,pitch:30},state:'Still at the stop line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Walton Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red, with someone crossing.'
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
      id:'birmingham-new-road-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Birmingham New Road, the signal crossing by Hill Avenue',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-617.4,789.4),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'crossing-pedestrian',at:p(-479.6,886.3),delay:0}],
      lights:p(-441.9,911.0),lightsAll:true,
      endAt:p(-413.7,923.6),
      quiet:[{x:-439,z:911,radius:16},{x:-469,z:893,radius:18},{x:-414,z:924,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-469.3,892.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the signal crossing on Birmingham New Road at 40 mph.'},
        line:{pause:{kind:'stop',at:p(-445.3,906.9)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-439.0,911.6)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-445.3,906.9)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-440.8,914.7)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at the Birmingham New Road crossing were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red, with someone crossing.'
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
      id:'rookery-lights',
      turn:'left',
      title:'Traffic lights, left turn, someone crossing',
      where:'Birmingham New Road at the Manor Road lights, left into Manor Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-352.8,953.2),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'manor-pedestrian',at:p(-305.9,978.5),delay:0}],
      lights:p(-273.2,1001.1),lightsAll:true,
      endAt:p(-269.0,960.9),
      quiet:[{x:-265,z:989,radius:16},{x:-300,z:982,radius:18},{x:-269,z:961,radius:18},{x:-266,z:1001,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-299.9,982.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Manor Road lights on Birmingham New Road at 40 mph.'},
        line:{pause:{kind:'stop',at:p(-275.6,995.9)},lights:'red',when:{actor:'manor-pedestrian',at:p(-266.7,978.1)},frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-275.6,995.9)},lights:'red',when:{actor:'manor-pedestrian',at:p(-262.2,977.5)},frame:{yaw:0,pitch:30},state:'Still at the stop line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Manor Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone crossing Manor Road. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing Manor Road, where you were turning. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing Manor Road.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check both ways for anyone still crossing Manor Road before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Manor Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then go: the lights were green and the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
