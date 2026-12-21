import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BICESTER_VAN,BRUNEL_CAR,BRUNSWICK_CAR,CYCLIST,JACKSON_CAR,MEADOW_CAR,RABANS_CAR} from './aylesburyRoute3Paths';

/**
 * Aylesbury, Jackson Road and Meadowcroft: eight challenges from the test centre at Bell Business Park, Smeaton Close:
 * right out of Smeaton Close's arm on to Brunel Road, left at the Bicester Road mini-roundabout, right at the Jackson
 * Road lights, pulling up and moving off on Jackson Road, right at the Brunswick Close mini-roundabout on to Meadowcroft,
 * right at the Meadowcroft roundabout back on to Bicester Road, and left at the Brunel Road mini-roundabout. Chosen from
 * the map and the published evidence (content/packs/aylesbury/ROUTES.md). Scene aylesbury-route-3 (OpenStreetMap). A
 * practice route, not a confirmed test route.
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the fence and the trees on the corner hide Brunel Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-306.6,454.3)},when:{actor:'brunel-car',at:p(-342.2,440.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line at the end of Smeaton Close, Brunel Road ahead.'}},
  // (At the line: the trees on the corner hide Bicester Road to the right until there.)
  'bicester-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-64.8,-41.5)},when:{actor:'bicester-van',at:p(-33.6,-46.4)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'jackson-lights':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-391.3,-271.7)},when:{actor:'jackson-car',at:p(-442.4,-337.9)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting in the junction to turn right into Jackson Road. The lights are green.'}},
  // (At the line: the hedges on the corner hide Meadowcroft to the right until there.)
  'brunswick-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(424.7,-363.2)},when:{actor:'brunswick-car',at:p(457.4,-365.5)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the planting on the island hides the traffic coming round from Bicester Road west until there.)
  'meadowcroft-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(180.9,1.0)},when:{actor:'meadow-car',at:p(142.4,14.3)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Meadowcroft roundabout.'}},
  // (At the line: the hedge on the corner hides Rabans Lane west to the right until there.)
  'rabans-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-494.4,302.9)},when:{actor:'rabans-car',at:p(-528.7,323.7)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}}
};

export const AYLESBURY_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'aylesbury-3',
  title:'Aylesbury: Jackson Road and Meadowcroft',
  scene:'aylesbury-route-3',
  briefing:'Aylesbury, Jackson Road and Meadowcroft: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-328.66,z:362.27,headingDeg:46.55},
  // The business park's service way, Smeaton Close to its arm, the arm to Brunel Road, Brunel Road north-west to the
  // mini-roundabout, Rabans Lane north-east to Bicester Road, Bicester Road (the A41) north-west to the Jackson Road
  // lights, Jackson Road east, Brunswick Close to Meadowcroft, Meadowcroft south-west to the Meadowcroft roundabout,
  // Bicester Road west to the Rabans Lane mini-roundabout, Rabans Lane south-west, Brunel Road south-east, the arm into
  // Smeaton Close, and the service way.
  through:pts([[-277.7,401.6],[-289.5,420.7],[-408.9,398.3],[-308.1,152.2],[-106.1,0.5],[-259.7,-148.6],[-23.2,-505.3],[316.9,-484.6],[412.6,-378.8],[389.5,-312.6],[264,-135.5],[196.2,-35.1],[-3,-37],[-106.1,0.5],[-308.1,152.2],[-370.6,422.4],[-289.5,420.7],[-337.5,376]]),
  // Pulled in to the kerb on Jackson Road (between Lander Road and Vincent Road, room for the cyclist to pass); and kept
  // off the near corner turning left from Smeaton Close into the service way at the end (its centre touched the pavement).
  shifts:[{from:p(-158.4,-507.5),to:p(-130.6,-511.1),left:.5},{from:p(-297.7,356.2),to:p(-317.5,355.6),left:-.8}],
  actors:[
    {id:'brunel-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(BRUNEL_CAR)},
    {id:'bicester-van',name:'red car',colour:'#dc2626',speed:9,path:pts(BICESTER_VAN)},
    {id:'jackson-car',name:'grey car',colour:'#6b7280',speed:10,path:pts(JACKSON_CAR)},
    // Along Jackson Road from behind the car at the kerb, past it, and on east.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'brunswick-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(BRUNSWICK_CAR)},
    {id:'meadow-car',name:'green car',colour:'#16a34a',speed:8,path:pts(MEADOW_CAR)},
    {id:'rabans-car',name:'yellow car',colour:'#eab308',speed:8,path:pts(RABANS_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The end of Smeaton Close\'s arm, right on to Brunel Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-272.2,395.6),
      // (Set going as the car comes down the arm, so it comes down Brunel Road as the car reaches the end.)
      starts:[{actor:'brunel-car',at:p(-272.2,395.6),delay:0}],
      endAt:p(-332.0,451.4),
      // The end of the arm, Brunel Road to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:-311,z:459,radius:14},{x:-345,z:437,radius:24},{x:-285,z:481,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-295.5,434.1)},frame:{yaw:0,pitch:22},state:'Driving down Smeaton Close\'s arm to Brunel Road.'},
        line:{pause:{kind:'stop',at:p(-306.6,454.3)},when:{actor:'brunel-car',at:p(-342.2,440.3)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-306.6,454.3)},when:{actor:'brunel-car',at:p(-278.3,486.7)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Brunel Road know where you are going.'}},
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
              message:'Look right first: the traffic coming down Brunel Road from the right is in the lane you cross to turn right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Brunel Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Brunel Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again, up Brunel Road, just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right you join the lane of the traffic coming up Brunel Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Brunel Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Brunel Road was clear.'
        }
      ]
    },
    {
      id:'bicester-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Rabans Lane at the Bicester Road mini-roundabout, left on to Bicester Road (the A41)',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-140.7,21.9),
      // (Set going as the car comes up Rabans Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'bicester-van',at:p(-140.7,21.9),delay:0}],
      endAt:p(-84.1,-66.0),
      // The mini-roundabout, Bicester Road east, where the red car comes from, and Bicester Road west, where it and the
      // car go.
      quiet:[{x:-57,z:-50,radius:14},{x:-25,z:-40,radius:24},{x:-90,z:-68,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-79.8,-21.8)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-64.8,-41.5)},when:{actor:'bicester-van',at:p(-33.6,-46.4)},frame:{yaw:-50,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-64.8,-41.5)},when:{actor:'bicester-van',at:p(-96.5,-71.7)},frame:{yaw:10,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to turn left at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for Bicester Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right, here along Bicester Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Bicester Road from the right was close, going on through the mini-roundabout into the road you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Bicester Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior','look-left'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again, along Bicester Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on west and nothing more was coming from the right: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on west.'
        }
      ]
    },
    {
      id:'jackson-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Bicester Road at the Jackson Road lights, right into Jackson Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-273.0,-156.2),
      // (Set going as the car comes up to the lights, so it comes over the junction as the car waits to turn.)
      starts:[{actor:'jackson-car',at:p(-281.0,-162.2),delay:0}],
      lights:p(-397.6,-282.5),lightsAll:true,
      endAt:p(-372.8,-304.3),
      // The junction, Bicester Road north-west, where the grey car comes from, Bicester Road behind the car, where it
      // goes, Dickens Way and Jackson Road.
      quiet:[{x:-397,z:-282,radius:24},{x:-440,z:-334,radius:30},{x:-360,z:-238,radius:24},{x:-420,z:-262,radius:16},{x:-372,z:-305,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-371.5,-247.8)},frame:{yaw:0,pitch:20},state:'Approaching the Jackson Road lights on green.'},
        centre:{pause:{kind:'stop',at:p(-391.3,-271.7)},when:{actor:'jackson-car',at:p(-442.4,-337.9)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(-391.3,-271.7)},when:{actor:'jackson-car',at:p(-354.2,-233.1)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction. The lights are green.'}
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
              message:'Move to just left of the middle of the road to turn right: traffic behind can pass on your left.'}},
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
              message:'The grey car coming down Bicester Road towards you, going straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Bicester Road towards you was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Jackson Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming down Bicester Road and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Jackson Road is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'jackson-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Jackson Road, between Lander Road and Vincent Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-219.4,-485.6),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-133.6,-510.8),
      selfCancel:false,
      // The pull-up, and the stretch of Jackson Road behind it.
      quiet:[{x:-133.6,z:-510.8,radius:34},{x:-177.7,z:-502.2,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-177.7,-502.2)},frame:{yaw:-15,pitch:28},state:'On Jackson Road.'},
        stopped:{pause:{kind:'stop',at:p(-133.6,-510.8)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'jackson-move-off',
      turn:'right',
      title:'Moving off',
      where:'Jackson Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-133.6,-510.8),
      // (Set going 2 s after the car reaches the kerb, 100 m behind it: set going as it stops, after Skip ahead the
      // cyclist was 10 m past its point before the car had stood still.)
      starts:[{actor:'cyclist',at:p(-133.6,-510.8),delay:2}],
      endAt:p(-103.7,-512.5),
      quiet:[{x:-133.6,z:-510.8,radius:40},{x:-177.7,z:-502.2,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-133.6,-510.8)},when:{actor:'cyclist',at:p(-146.3,-507.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-133.6,-510.8)},when:{actor:'cyclist',at:p(-110.7,-511)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Jackson Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'brunswick-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Brunswick Close at the Meadowcroft mini-roundabout, right on to Meadowcroft',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(359.6,-456.3),
      // (Set going as the car comes round into Brunswick Close, so it is there whatever traffic held the car up.)
      starts:[{actor:'brunswick-car',at:p(359.6,-456.3),delay:0}],
      endAt:p(408.9,-327.7),
      // The mini-roundabout, Meadowcroft east, where the blue car comes from, and Meadowcroft south-west, where it and the
      // car go.
      quiet:[{x:431,z:-350,radius:14},{x:462,z:-368,radius:24},{x:405,z:-325,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(409.0,-387.6)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(424.7,-363.2)},when:{actor:'brunswick-car',at:p(457.4,-365.5)},frame:{yaw:-50,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(424.7,-363.2)},when:{actor:'brunswick-car',at:p(393.0,-313.6)},frame:{yaw:-10,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to turn right at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for Meadowcroft.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right, here along Meadowcroft.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Meadowcroft from the right was close, going round the mini-roundabout across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Meadowcroft from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again, along Meadowcroft, just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right you cross the way of anything coming down Meadowcroft from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone on down Meadowcroft and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone on down Meadowcroft.'
        }
      ]
    },
    {
      id:'meadowcroft-roundabout',
      turn:'right',
      title:'Roundabout, right turn (third exit)',
      where:'Meadowcroft at the Meadowcroft roundabout, third exit, Bicester Road west',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(238.3,-94.6),
      // (Set going as the car comes down Meadowcroft, so it comes round whatever held the car up on the way.)
      starts:[{actor:'meadow-car',at:p(238.3,-94.6),delay:0}],
      endAt:p(100.5,7.6),
      // The entry, the roundabout's west and north sides, where the green car comes round from Bicester Road west, and
      // Bicester Road east, where it goes.
      quiet:[{x:165,z:22,radius:24},{x:130,z:12,radius:22},{x:205,z:42,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(192.1,-23.4)},frame:{yaw:0,pitch:22},state:'On Meadowcroft, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(180.9,1.0)},when:{actor:'meadow-car',at:p(142.4,14.3)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(180.9,1.0)},when:{actor:'meadow-car',at:p(216.4,47.0)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Bicester Road west, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Bicester Road east: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit, Bicester Road west, is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Bicester Road west, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Bicester Road west, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off along Bicester Road east and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off along Bicester Road east. Keep the right signal on until you pass Devereux Place, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'rabans-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Rabans Lane at the Brunel Road mini-roundabout, left on to Brunel Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-399.7,226.3),
      // (Set going as the car comes down Rabans Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'rabans-car',at:p(-399.7,226.3),delay:0}],
      endAt:p(-478.9,339.7),
      // The mini-roundabout, Rabans Lane west, where the yellow car comes from, and Brunel Road, where it and the car go.
      quiet:[{x:-505,z:313,radius:14},{x:-535,z:328,radius:24},{x:-478,z:342,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-470.5,281.9)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-494.4,302.9)},when:{actor:'rabans-car',at:p(-528.7,323.7)},frame:{yaw:-50,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-494.4,302.9)},when:{actor:'rabans-car',at:p(-473.6,345.6)},frame:{yaw:10,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to turn left at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for Brunel Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right, here out of Rabans Lane west.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming out of Rabans Lane west, on your right, was close, going round the mini-roundabout into Brunel Road, the road you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car coming out of Rabans Lane west, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior','look-left'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went by. Look right again, along Rabans Lane west, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone off down Brunel Road and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone off down Brunel Road.'
        }
      ]
    }
  ]
},BEFORE));
