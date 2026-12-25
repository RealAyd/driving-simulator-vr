import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {COSELEY_CAR,HIGH_CAR,SPRING_CAR,SPRING_CYCLIST} from './wolverhamptonRoute1Paths';

/**
 * Wolverhampton, Coseley and Bilston: eight challenges from the test centre on Spring Road, Ettingshall: right out of the
 * estate on to Spring Road, pulling up on Spring Road and moving off, left at the Birmingham New Road lights over a crossing, the
 * first exits at Coseley Road Island and the Bilston roundabout, the signal crossing on Millfields Road and left at the Manor
 * Road lights over a crossing. Chosen from the map and the published evidence (content/packs/wolverhampton/ROUTES.md). Scene
 * wolverhampton-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-295.5,58.0)},when:{actor:'spring-car',at:p(-292.1,97.5)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the estate road, at the edge of Spring Road.'}},
  'rookery-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-263.0,979.7)},lights:'red',when:{actor:'rookery-pedestrian',at:p(-237.6,1024.7)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Manor Road, the Birmingham New Road lights just ahead, at red.'}},
  'coseley-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(923.0,243.8)},when:{actor:'coseley-car',at:p(935.8,246.0)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of Coseley Road Island.'}},
  'bilston-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(905.9,70.0)},when:{actor:'high-car',at:p(916.9,73.4)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Bilston roundabout.'}},
  'millfields-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(192.2,-85.5)},lights:'red',when:{actor:'millfields-pedestrian',at:p(169.0,-91.1)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Millfields Road, the crossing just ahead, at red.'}},
  'manor-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-253.7,-245.5)},lights:'red',when:{actor:'manor-pedestrian',at:p(-302.1,-219.9)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Millfields Road, the Manor Road lights just ahead, at red.'}}
};

export const WOLVERHAMPTON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'wolverhampton-1',
  title:'Wolverhampton: Coseley and Bilston',
  scene:'wolverhampton-route-1',
  briefing:'Wolverhampton, Coseley and Bilston: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-388.41,z:55.54,headingDeg:93.44},
  // Out of the estate and right on to Spring Road, Manor Road south, left on to Birmingham New Road, the Black Country Route east past Spring Vale, Coseley Road Island, Coseley Road, the Bilston roundabout, Millfields Road west, left at the Manor Road lights, Spring Road and back into the estate.
  through:pts([[-288,120],[-296,743],[-265,983],[-150,1125],[-40,1290],[200,1195],[600,915],[920,300],[915,125],[882,44],[700,25],[500,-10],[170,-94],[-200,-230],[-300,-150],[-288,40],[-380,60]]),
  shifts:[{from:p(-300.0,418.5),to:p(-300.0,438.5),left:0.6}],
  actors:[
    {id:'spring-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(SPRING_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(SPRING_CYCLIST)},
    {id:'rookery-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-235.8,1022.3],[-237.0,1023.9],[-238.2,1025.5],[-239.4,1027.1],[-240.6,1028.7],[-240.9,1029.1]])},
    {id:'coseley-car',name:'grey car',colour:'#6b7280',speed:8,path:pts(COSELEY_CAR)},
    {id:'high-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(HIGH_CAR)},
    {id:'millfields-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[171.2,-97.9],[170.8,-96.8],[170.2,-94.9],[169.6,-93.0],[169.0,-91.1],[168.4,-89.2],[167.8,-87.3]])},
    {id:'manor-pedestrian',name:'pedestrian',colour:'#0f766e',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-296.2,-219.3],[-298.1,-219.5],[-300.1,-219.7],[-302.1,-219.9],[-304.1,-220.1],[-306.1,-220.3],[-308.8,-220.6]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The estate road\'s way out, right on to Spring Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(-387.9,55.6),
      // (Set going as the examiner speaks, so it comes along Spring Road as the car reaches the end.)
      starts:[{actor:'spring-car',at:p(-387.9,55.6),delay:0}],
      endAt:p(-287.6,80.5),
      quiet:[{x:-296,z:58,radius:14},{x:-321,z:64,radius:24},{x:-288,z:80,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-325.5,58.7)},frame:{yaw:0,pitch:22},state:'Driving out along the estate road.'},
        line:{pause:{kind:'stop',at:p(-295.5,58.0)},when:{actor:'spring-car',at:p(-292.1,97.5)},frame:{yaw:-70,pitch:28},state:'At the edge of Spring Road.'},
        clear:{pause:{kind:'stop',at:p(-295.5,58.0)},when:{actor:'spring-car',at:p(-289,50)},frame:{yaw:-15,pitch:28},state:'Still at the edge of Spring Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Spring Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Spring Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Spring Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Spring Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane of Spring Road, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Spring Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Spring Road was clear both ways.'
        }
      ]
    },
    {
      id:'spring-road-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Spring Road, south of the estate',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-302.2,276.6),
      // (The road user is set going by the move-off, once the car is stopped.)
      starts:[],
      selfCancel:false,
      endAt:p(-300.0,438.5),
      quiet:[{x:-300,z:439,radius:34},{x:-300,z:412,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-300.0,411.5)},frame:{yaw:-15,pitch:28},state:'On Spring Road, past the estate.'},
        stopped:{pause:{kind:'stop',at:p(-300.0,438.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the estate\'s way out and Lanesfield Drive.'}},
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
      id:'spring-road-move-off',
      turn:'right',
      title:'Moving off',
      where:'Spring Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-300.0,438.5),
      // (Set going as the car stops at the kerb, from well behind it.)
      starts:[{actor:'cyclist',at:p(-300.0,438.5),delay:0}],
      endAt:p(-300.0,464.5),
      quiet:[{x:-300,z:439,radius:40},{x:-300,z:389,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-300.0,438.5)},when:{actor:'cyclist',at:p(-301.8,421.6)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb on Spring Road, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-300.0,438.5)},when:{actor:'cyclist',at:p(-302.0,454.5)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on along Spring Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'rookery-lights',
      turn:'left',
      title:'Traffic lights, left turn, someone crossing',
      where:'Manor Road at the Birmingham New Road lights, left on to Birmingham New Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-281.5,826.9),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'rookery-pedestrian',at:p(-266.3,956.0),delay:0}],
      lights:p(-261.7,1000.7),lightsAll:true,
      endAt:p(-225.8,1034.7),
      quiet:[{x:-246,z:1018,radius:16},{x:-265,z:968,radius:18},{x:-226,z:1035,radius:18},{x:-262,z:1009,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-264.7,967.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Birmingham New Road lights on Manor Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-260.6,995.6)},lights:'red',when:{actor:'rookery-pedestrian',at:p(-237.6,1024.7)},frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-260.6,995.6)},lights:'red',when:{actor:'rookery-pedestrian',at:p(-240.3,1028.3)},frame:{yaw:0,pitch:30},state:'Still at the stop line.'}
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
      id:'coseley-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'The Black Country Route at Coseley Road Island, first exit, on to Coseley Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(840.9,464.1),
      // (Set going as the examiner speaks, so it comes whatever held the car up.)
      starts:[{actor:'coseley-car',at:p(840.9,464.1),delay:0}],
      endAt:p(913.4,192.3),
      quiet:[{x:950,z:212,radius:44},{x:955,z:250,radius:18},{x:913,z:192,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(924.7,269.7)},frame:{yaw:0,pitch:22},state:'On the Black Country Route, Coseley Road Island ahead.'},
        line:{pause:{kind:'stop',at:p(923.0,243.8)},when:{actor:'coseley-car',at:p(935.8,246.0)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(923.0,243.8)},when:{actor:'coseley-car',at:p(915.5,226.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Coseley Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Coseley Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming round Coseley Road Island from Coseley Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The grey car was already coming round: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from Coseley Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone off up Coseley Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone off up Coseley Road, the way you are going.'
        }
      ]
    },
    {
      id:'bilston-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Coseley Road at the Bilston roundabout, first exit, on to Millfields Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(913.1,185.3),
      // (Set going as the examiner speaks, so it comes whatever held the car up.)
      starts:[{actor:'high-car',at:p(913.1,185.3),delay:0}],
      endAt:p(860.4,54.6),
      quiet:[{x:924,z:49,radius:34},{x:936,z:67,radius:18},{x:860,z:55,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(903.2,95.7)},frame:{yaw:0,pitch:22},state:'On Coseley Road, the Bilston roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(905.9,70.0)},when:{actor:'high-car',at:p(916.9,73.4)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(905.9,70.0)},when:{actor:'high-car',at:p(891.9,62.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Millfields Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Millfields Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round the Bilston roundabout from High Street, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The red car was already coming round: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from High Street, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Millfields Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off along Millfields Road, the way you are going.'
        }
      ]
    },
    {
      id:'millfields-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Millfields Road, the signal crossing by Ward Street',
      instruction:'Follow the road ahead, please.',
      instructAt:p(338.9,-40.8),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'millfields-pedestrian',at:p(215.2,-79.0),delay:0}],
      lights:p(172.5,-92.9),lightsAll:true,
      endAt:p(144.4,-100.1),
      quiet:[{x:169,z:-92,radius:16},{x:204,z:-83,radius:18},{x:144,z:-100,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(203.8,-82.8)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the signal crossing on Millfields Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(176.7,-89.8)},lights:'red',when:{actor:'millfields-pedestrian',at:p(169.0,-91.1)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(176.7,-89.8)},lights:'red',when:{actor:'millfields-pedestrian',at:p(167.8,-87.3)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
              message:'The lights at the Millfields Road crossing were red. Slow down in good time to stop at the line.'}},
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
      id:'manor-road-lights',
      turn:'left',
      title:'Traffic lights, left turn, someone crossing',
      where:'Millfields Road at the Manor Road lights, left into Manor Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-106.8,-199.6),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'manor-pedestrian',at:p(-230.6,-239.3),delay:0}],
      lights:p(-273.7,-252.6),lightsAll:true,
      endAt:p(-303.6,-193.9),
      quiet:[{x:-301,z:-220,radius:16},{x:-242,z:-242,radius:18},{x:-304,z:-194,radius:18},{x:-300,z:-250,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-242.1,-242.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Manor Road lights on Millfields Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-269.2,-249.6)},lights:'red',when:{actor:'manor-pedestrian',at:p(-302.1,-219.9)},frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-269.2,-249.6)},lights:'red',when:{actor:'manor-pedestrian',at:p(-306.1,-220.3)},frame:{yaw:0,pitch:30},state:'Still at the stop line.'}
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
