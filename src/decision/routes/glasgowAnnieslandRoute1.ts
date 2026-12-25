import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ANNIESLAND_CAR,CHAMBERLAIN_CAR,CYCLIST,ONCOMING_CAR,SEGGIELEA_CAR,STEP_PEDESTRIAN} from './glasgowAnnieslandRoute1Paths';

/**
 * Glasgow (Anniesland), Chamberlain Road and Southbrae Drive: eight challenges from the test centre on Ryvra Road:
 * down Ryvra Road, right from Helensburgh Drive into Seggielea Road, right out of Jordanhill Drive on to Chamberlain
 * Road, ahead at the Westbrae Drive lights on Southbrae Drive, pulling up and moving off on Southbrae Drive, right on to
 * Anniesland Road, someone stepping out on Anniesland Road, and right back into Ryvra Road. Chosen from the map and the
 * published evidence (content/packs/glasgow-anniesland/ROUTES.md). Scene glasgow-anniesland-route-1 (OpenStreetMap). A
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
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'leave-test-centre':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(221.6,-198.2)},when:{actor:'seggielea-car',at:p(261.6,-204.4)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Helensburgh Drive to turn right into Seggielea Road.'}},
  // (At the line: the walls on the corner hide Chamberlain Road to the right until there.)
  'chamberlain-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(414.6,-68.5)},when:{actor:'chamberlain-car',at:p(429.8,-53.9)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Jordanhill Drive, at the edge of Chamberlain Road.'}},
  'southbrae-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(439.1,388.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Westbrae Drive lights on Southbrae Drive. They are red.'}},
  // (At the line: the trees on the corner hide Anniesland Road to the right until there.)
  'anniesland-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-520,98.6)},when:{actor:'anniesland-car',at:p(-506.3,80.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Southbrae Drive, at the edge of Anniesland Road.'}},
  'test-centre-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(83.1,-322.8)},when:{actor:'oncoming-car',at:p(124.3,-320.9)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Anniesland Road to turn right into Ryvra Road.'}}
};

export const GLASGOW_ANNIESLAND_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'glasgow-anniesland-1',
  title:'Glasgow (Anniesland): Chamberlain Road and Southbrae Drive',
  scene:'glasgow-anniesland-route-1',
  briefing:'Glasgow (Anniesland), Chamberlain Road and Southbrae Drive: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:96,z:-294,headingDeg:175},
  // Ryvra Road, Helensburgh Drive, Seggielea Road, Jordanhill Drive, Chamberlain Road south, Southbrae Drive west through
  // the Westbrae Drive lights, Anniesland Road north-east, and back into Ryvra Road.
  through:pts([[110.2,-230],[240,-130],[344.1,-52.6],[466.6,94.8],[228.9,424.6],[-233.5,331.6],[-368.8,-42.2],[-19.3,-295.9],[95.9,-300.1],[102,-270]]),
  // Pulled in to the kerb on Southbrae Drive (no side roads along it here: room for the cyclist to pass).
  shifts:[{from:p(27.4,425.9),to:p(9.8,422.1),left:0.5}],
  actors:[
    {id:'seggielea-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(SEGGIELEA_CAR)},
    {id:'chamberlain-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(CHAMBERLAIN_CAR)},
    // Behind the car along Southbrae Drive, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'anniesland-car',name:'black car',colour:'#1f2328',speed:10,path:pts(ANNIESLAND_CAR)},
    {id:'step-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(STEP_PEDESTRIAN)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: right turn into a side road',
      where:'Helensburgh Drive, right into Seggielea Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(157.4,-183.2),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'seggielea-car',at:p(157.4,-183.2),delay:0}],
      endAt:p(238.3,-162.4),
      // The junction, Second Avenue ahead, where the grey car comes from, and the arm to the test centre.
      // (And the kink in Seggielea Road further on.)
      quietUntil:p(259,-63),
      quiet:[{x:254,z:-72,radius:14},{x:229,z:-199,radius:14},{x:262,z:-206,radius:22},{x:233,z:-180,radius:14},{x:196,z:-191,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(196.4,-191.9)},frame:{yaw:0,pitch:20},state:'On Helensburgh Drive at 20 mph.'},
        centre:{pause:{kind:'stop',at:p(221.6,-198.2)},when:{actor:'seggielea-car',at:p(261.6,-204.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Seggielea Road.'},
        clear:{pause:{kind:'stop',at:p(221.6,-198.2)},when:{actor:'seggielea-car',at:p(197.3,-190.6)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming blue car',
              message:'The blue car was coming along Helensburgh Drive towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming along Helensburgh Drive towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Seggielea Road',
              message:'Look into Seggielea Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Seggielea Road is clear, then turn: the blue car had gone by.'
        }
      ]
    },
    {
      id:'chamberlain-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Jordanhill Drive, right on to Chamberlain Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(344.3,-52.7),
      // (Set going as the car comes along Jordanhill Drive, so it comes up Chamberlain Road as the car reaches the end.)
      starts:[{actor:'chamberlain-car',at:p(385.7,-60.2),delay:1.5}],
      endAt:p(432.7,-46.6),
      // The end of Jordanhill Drive, Chamberlain Road to the right, where the white car comes from, and to the left, where
      // it goes.
      quiet:[{x:398,z:-63,radius:20},{x:428,z:-68,radius:14},{x:438,z:-30,radius:22},{x:420,z:-105,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(403.3,-64.1)},frame:{yaw:0,pitch:22},state:'On Jordanhill Drive, Chamberlain Road ahead.'},
        line:{pause:{kind:'stop',at:p(414.6,-68.5)},when:{actor:'chamberlain-car',at:p(429.8,-53.9)},frame:{yaw:-70,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(414.6,-68.5)},when:{actor:'chamberlain-car',at:p(419.2,-103.5)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Chamberlain Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Chamberlain Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Chamberlain Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Chamberlain Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes down Chamberlain Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Chamberlain Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'southbrae-lights',
      title:'Traffic lights, ahead',
      where:'Southbrae Drive at the Westbrae Drive lights, ahead',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(472.6,382.9),
      starts:[],
      lights:p(385.2,399.2),lightsAll:true,
      endAt:p(364.1,401),
      // The stop line, the junction, and Westbrae Drive.
      quiet:[{x:390,z:398,radius:20},{x:420,z:391,radius:16},{x:388,z:418,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(439.1,388.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Westbrae Drive lights on Southbrae Drive.'},
        line:{pause:{kind:'stop',at:p(403.5,394.2)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(403.5,394.2)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}},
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
              message:'The lights were red, with Westbrae Drive traffic and people on the crossings. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossings and the junction for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'southbrae-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Southbrae Drive, on the straight past Southbrae Gardens',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(106.8,435.1),
      starts:[{actor:'cyclist',at:p(106.8,435.1),delay:0}],
      endAt:p(9.7,422.6),
      selfCancel:false,
      // The pull-up, and First Avenue behind it.
      quiet:[{x:9.7,z:422.6,radius:34},{x:51.1,z:429.8,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(35.3,427.4)},frame:{yaw:-15,pitch:28},state:'On Southbrae Drive at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(9.7,422.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Southbrae Gardens and the lights.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junctions; mirrors, then signal left.'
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
      id:'southbrae-move-off',
      turn:'right',
      title:'Moving off',
      where:'Southbrae Drive, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(9.7,422.6),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(106.8,435.1),delay:0}],
      endAt:p(-28.7,411.4),
      quiet:[{x:9.7,z:422.6,radius:40},{x:51.1,z:429.8,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(9.7,422.6)},when:{actor:'cyclist',at:p(28,424.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(9.7,422.6)},when:{actor:'cyclist',at:p(-23,413.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Southbrae Drive, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'anniesland-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Southbrae Drive, right on to Anniesland Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-509.6,145.4),
      // (Set going as the car comes up Southbrae Drive, so it comes along Anniesland Road as the car reaches the end.)
      starts:[{actor:'anniesland-car',at:p(-509.6,145.4),delay:0}],
      endAt:p(-498.8,58.6),
      // The end of Southbrae Drive, Anniesland Road to the right, where the black car comes from, and to the left, where
      // it goes.
      quiet:[{x:-522,z:88,radius:14},{x:-500,z:70,radius:22},{x:-548,z:101,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-513.4,123.7)},frame:{yaw:0,pitch:22},state:'On Southbrae Drive, Anniesland Road ahead.'},
        line:{pause:{kind:'stop',at:p(-520,98.6)},when:{actor:'anniesland-car',at:p(-506.3,80.4)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-520,98.6)},when:{actor:'anniesland-car',at:p(-544.2,103.8)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Anniesland Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Anniesland Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming along Anniesland Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming along Anniesland Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes along Anniesland Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and Anniesland Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the black car had gone by.'
        }
      ]
    },
    {
      id:'anniesland-pedestrian',
      title:'Pedestrian stepping out',
      where:'Anniesland Road, someone stepping out to cross to the central reservation',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-287.1,-108.9),
      starts:[{actor:'step-pedestrian',at:p(-287.1,-108.9),delay:0}],
      endAt:p(-129.2,-231.4),
      // The crossing place, and the Alderman Road merge just past it (in traffic the car stood there for a minute and a half).
      quiet:[{x:-212,z:-168,radius:26},{x:-143,z:-221,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-232.3,-152.3)},when:{actor:'step-pedestrian',at:p(-209.5,-171.9)},frame:{yaw:0,pitch:28},
          state:'On Anniesland Road at 30 mph.'},
        held:{pause:{kind:'stop',at:p(-218,-163.3)},when:{actor:'step-pedestrian',at:p(-205.8,-167.2)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead, crossing to the central reservation. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across, on the central reservation: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across, on the central reservation.'
        }
      ]
    },
    {
      id:'test-centre-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Anniesland Road, right into Ryvra Road to the test centre',
      instruction:'Take the next road on the right, please.',
      instructAt:p(30.3,-311.4),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(30.3,-311.4),delay:0}],
      endAt:p(101.4,-273.6),
      // The junction, Second Avenue ahead, where the grey car comes from, and the arm to the test centre.
      quiet:[{x:89,z:-320,radius:14},{x:125,z:-322,radius:22},{x:96,z:-295,radius:14},{x:60,z:-312,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(59.6,-318)},frame:{yaw:0,pitch:20},state:'On Anniesland Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(83.1,-322.8)},when:{actor:'oncoming-car',at:p(124.3,-320.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Ryvra Road.'},
        clear:{pause:{kind:'stop',at:p(83.1,-322.8)},when:{actor:'oncoming-car',at:p(60,-307.7)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car was coming along Anniesland Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Anniesland Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Ryvra Road',
              message:'Look into Ryvra Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Ryvra Road is clear, then turn: the grey car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
