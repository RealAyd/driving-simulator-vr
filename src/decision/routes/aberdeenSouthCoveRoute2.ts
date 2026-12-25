import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,RING_CAR,SOUTH_RING_CAR,WELLINGTON_CAR} from './aberdeenSouthCoveRoute2Paths';

/**
 * Aberdeen South (Cove), the A956 and Charleston Road: eight challenges from the test centre on Moss Road, Gateway
 * Business Park: out by Gateway Drive and right (second exit) at the Wellington Road roundabout, right at the A956
 * lights, right at the Charleston Road North lights, pulling up and moving off on Charleston Road North, the zebra
 * crossing on Charleston Road, left from Cove Road on to Wellington Road, and ahead (second exit) at the Wellington Road
 * roundabout on to Wellington Road south-west. Chosen from the map and the published evidence
 * (content/packs/aberdeen-south-cove/ROUTES.md). Scene aberdeen-south-cove-route-2 (OpenStreetMap). A practice route,
 * not a confirmed test route.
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
  // (At the line: the roundabout's north side, where the blue car comes down Wellington Road, is in view only close in.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-347.7,635.2)},when:{actor:'ring-car',at:p(-360.4,598.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Wellington Road roundabout.'}},
  'a956-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-185,-15.2)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Coming up to the A956 lights on Wellington Road. They are red.'}},
  'charleston-north-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(247.7,-879.9)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Charleston Road North lights on the A956. They are red.'}},
  'charleston-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(363.3,45.4)},when:{actor:'zebra-pedestrian',at:p(378.1,70.6)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Charleston Road, the zebra crossing just ahead.'}},
  'wellington-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-295.4,375.4)},when:{actor:'wellington-car',at:p(-293.8,342.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Cove Road, at the edge of Wellington Road.'}},
  // (At the line: the roundabout's west side, where the grey car comes round, is in view only close in.)
  'wellington-roundabout-ahead':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-359.9,596.7)},when:{actor:'south-ring-car',at:p(-384.5,598.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Wellington Road roundabout.'}}
};

export const ABERDEEN_SOUTH_COVE_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'aberdeen-south-cove-2',
  title:'Aberdeen South (Cove): the A956 and Charleston Road',
  scene:'aberdeen-south-cove-route-2',
  briefing:'Aberdeen South (Cove), the A956 and Charleston Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-236.5,z:696.3,headingDeg:304},
  // Gateway Drive, the Wellington Road roundabout, Wellington Road north to the A956 lights, the A956 north-east
  // to the Charleston Road North lights, Charleston Road North and Charleston Road south over the zebra, Cove Road west,
  // Wellington Road south, and ahead at the roundabout on to Wellington Road south-west.
  through:pts([[-250,160],[56,-490],[390,-875],[338,-290],[390,95],[-110,398],[-345,485],[-405,646]]),
  // Kept clear of the splitter island's bollard going on to the Wellington Road roundabout and its kerb corner coming off it, and
  // pulled in to the kerb on Charleston Road North, past Charleston Park (room for the cyclist to pass).
  shifts:[{from:p(-342.5,638.7),to:p(-356.7,631.4),left:.8},
    {from:p(390.2,-560.6),to:p(366.1,-535.3),left:.85}],
  actors:[
    {id:'ring-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(RING_CAR)},
    // South down Charleston Road North behind the car, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the zebra on Charleston Road, from the pavement on the car's left across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[381.4,68.5],[378.1,70.6],[374.6,72.9],[372.2,74.5]])},
    {id:'wellington-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(WELLINGTON_CAR)},
    {id:'south-ring-car',name:'grey car',colour:'#6b7280',speed:9,path:pts(SOUTH_RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Roundabout, turn right (second exit)',
      where:'Gateway Drive, second exit at the Wellington Road roundabout on to Wellington Road north',
      instruction:'When you\'re ready, drive on, and at the roundabout take the second exit, please.',
      instructAt:p(-236.5,696.3),
      // (Set going as the car turns into Gateway Drive, 110 m back up Wellington Road: paced to come round as the car
      // stops at the line, whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-236.5,696.3),delay:0}],
      endAt:p(-368.5,580.1),
      // The entry, the roundabout's north side, where the blue car comes in from Wellington Road, the south-west exit,
      // where it goes, and Wellington Road north, where the car leaves.
      quiet:[{x:-351,z:634,radius:14},{x:-360,z:605,radius:18},{x:-395,z:645,radius:18},{x:-377,z:590,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-326.8,646.5)},frame:{yaw:0,pitch:22},state:'Approaching the Wellington Road roundabout on Gateway Drive.'},
        line:{pause:{kind:'stop',at:p(-347.7,635.2)},when:{actor:'ring-car',at:p(-360.4,598.6)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-347.7,635.2)},when:{actor:'ring-car',at:p(-400.3,643.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'The second exit, Wellington Road north, is to the right of straight ahead: signal right on the approach, so the traffic round it knows you are not leaving for Wellington Road south, then left once you pass that exit.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the second exit is to the right of straight ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming in from Wellington Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming in from Wellington Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off on to Wellington Road south and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off on to Wellington Road south.'
        }
      ]
    },
    {
      id:'a956-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Wellington Road, right at the A956 lights',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-193.7,50.3),
      starts:[],
      lights:p(-218.3,-59.3),lightsAll:true,
      endAt:p(-184.3,-106.3),
      // The junction, and the A956 both ways, whose traffic crosses in front.
      quiet:[{x:-218,z:-60,radius:24},{x:-250,z:-40,radius:22},{x:-190,z:-90,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-185,-15.2)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the A956 lights on Wellington Road. They are red.'},
        line:{pause:{kind:'stop',at:p(-207.4,-45.9)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-207.4,-45.9)},lights:'red',frame:{yaw:20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with the A956 traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look both ways along the A956 for anyone late through the lights before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the A956, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'charleston-north-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'The A956, right at the Charleston Road North lights',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(209.5,-808.4),
      starts:[],
      lights:p(288,-941.1),lightsAll:true,
      endAt:p(328.4,-915.8),
      // The crossroads, the A956 coming the other way, and Charleston Road North, where the car goes.
      quiet:[{x:288,z:-941,radius:26},{x:310,z:-975,radius:22},{x:320,z:-920,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(247.7,-879.9)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Charleston Road North lights on the A956. They are red.'},
        line:{pause:{kind:'stop',at:p(279.7,-928)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(279.7,-928)},lights:'red',frame:{yaw:20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with traffic crossing the A956 in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look at the A956 coming the other way, and into Charleston Road North, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look at the traffic coming the other way and into Charleston Road North, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'charleston-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Charleston Road North, past Charleston Park',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(436.2,-704.9),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(366.5,-534.9),
      selfCancel:false,
      // The pull-up, and the Charleston Park crossroads behind.
      quiet:[{x:366,z:-535,radius:34},{x:404,z:-578,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(392.1,-562.9)},frame:{yaw:-15,pitch:28},state:'On Charleston Road North at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(366.5,-534.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well past Charleston Park.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Charleston Park could not see past you.'}},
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
      id:'charleston-move-off',
      turn:'right',
      title:'Moving off',
      where:'Charleston Road North, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(366.5,-534.9),
      // (Set going as the car stops at the kerb, 70 m behind it.)
      starts:[{actor:'cyclist',at:p(366.5,-534.9),delay:0}],
      endAt:p(339.4,-503.5),
      quiet:[{x:366,z:-535,radius:40},{x:404,z:-578,radius:24}],
      place:{
        check:{pause:{kind:'stop',at:p(366.5,-534.9)},when:{actor:'cyclist',at:p(377.8,-547.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(366.5,-534.9)},when:{actor:'cyclist',at:p(348.7,-515.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Charleston Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'charleston-zebra',
      title:'Zebra crossing',
      where:'Charleston Road, the zebra crossing by Charlestown Circle',
      instruction:'Follow the road ahead, please.',
      instructAt:p(353.2,-18.5),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(363.3,45.4),delay:0}],
      endAt:p(398.4,100.2),
      // (The zebra and the approach the car comes along.)
      quiet:[{x:377,z:72,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(363.3,45.4)},frame:{yaw:0,pitch:22},state:'On Charleston Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(374.4,65)},when:{actor:'zebra-pedestrian',at:p(378.1,70.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(374.4,65)},when:{actor:'zebra-pedestrian',at:p(374.6,72.9)},frame:{yaw:0,pitch:30},
          state:'Still at the zebra crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Pedestrian crossings',title:'Did not slow for the crossing',
              message:'Someone was stepping on to the zebra crossing. Slow down in good time to stop for them.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a zebra crossing',
              message:'The pedestrian was stepping on to the zebra. Speeding up to get over first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'zebra'},
          explain:'Interior mirror, then slow down: the pedestrian was stepping on to the zebra crossing.'
        },
        {
          id:'zebra',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'zebra',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on to the zebra with someone crossing',
              message:'The pedestrian was on the zebra crossing in front of you. Give way to anyone on a zebra. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was on the zebra crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Before you drive over the crossing, look both ways along it for anyone else about to step on.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a clear crossing',
              message:'The pedestrian was across and no one else was waiting: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'wellington-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Cove Road, left at its end on to Wellington Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-131.8,391.2),
      // (Set going as the car comes along Cove Road, 165 m back, so it is there whatever held the car up on the way.)
      starts:[{actor:'wellington-car',at:p(-131.8,391.2),delay:0}],
      endAt:p(-316.8,413.9),
      // The junction, Wellington Road to the right, where the silver car comes from, and to the left, where it goes.
      quiet:[{x:-305,z:375,radius:20},{x:-291,z:335,radius:26},{x:-315,z:410,radius:22},{x:-335,z:370,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-273.1,377.7)},frame:{yaw:0,pitch:22},state:'Approaching the end of Cove Road.'},
        line:{pause:{kind:'stop',at:p(-295.4,375.4)},when:{actor:'wellington-car',at:p(-293.8,342.2)},frame:{yaw:-70,pitch:26},state:'At the end of Cove Road.'},
        clear:{pause:{kind:'stop',at:p(-295.4,375.4)},when:{actor:'wellington-car',at:p(-312.9,401.6)},frame:{yaw:30,pitch:26},state:'Still at the end of Cove Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Wellington Road knows where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane of Wellington Road, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming down Wellington Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming down Wellington Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic may be coming out of Cove Road opposite, or someone crossing the end of Cove Road on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and Wellington Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the silver car had gone by and Wellington Road was clear.'
        }
      ]
    },
    {
      id:'wellington-roundabout-ahead',
      title:'Roundabout, ahead',
      where:'Wellington Road, ahead (second exit) at the Wellington Road roundabout',
      instruction:'At the roundabout, follow the road ahead, the second exit, please.',
      instructAt:p(-353,529.7),
      // (Set going as the car comes down Wellington Road, 70 m back: paced to come round as the car stops at the line,
      // whatever held the car up on the way.)
      starts:[{actor:'south-ring-car',at:p(-353,529.7),delay:0}],
      endAt:p(-402.9,644.4),
      // The entry, the roundabout's west side, where the grey car comes round from Wellington Road south-west, Gateway
      // Drive, where it goes, and Wellington Road south-west, where the car leaves.
      quiet:[{x:-359,z:600,radius:14},{x:-385,z:598,radius:18},{x:-400,z:645,radius:18},{x:-345,z:632,radius:18},{x:-418,z:654,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-361.6,562.4)},frame:{yaw:0,pitch:22},state:'Approaching the Wellington Road roundabout on Wellington Road.'},
        line:{pause:{kind:'stop',at:p(-359.9,596.7)},when:{actor:'south-ring-car',at:p(-384.5,598.1)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-359.9,596.7)},when:{actor:'south-ring-car',at:p(-341.2,635.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A left signal on the approach says you are leaving by the first exit, into Gateway Drive. Going ahead, signal left only once you pass it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A right signal says you are going round past the second exit. Going ahead, give no signal on the approach.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming round from Wellington Road south-west, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from Wellington Road south-west, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone off into Gateway Drive and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the grey car had gone off into Gateway Drive.'
        }
      ]
    }
  ]
},BEFORE));
