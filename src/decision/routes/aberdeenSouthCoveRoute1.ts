import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CHARLESTON_CAR,COVE_CAR,COVE_WEST_CAR,CYCLIST,RING_CAR,WELLINGTON_CAR} from './aberdeenSouthCoveRoute1Paths';

/**
 * Aberdeen South (Cove), Wellington Road, Cove Road and Charleston: eight challenges from the test centre on Moss Road,
 * Gateway Business Park: out by Gateway Drive and right (second exit) at the Wellington Road roundabout, right into
 * Cove Road, pulling up and moving off on Cove Road past Blackhill Road, out of Charlestown Circle right on to
 * Charleston Road, right from Cove Road into Charleston Drive, right from its far end back on to Cove Road, and left from
 * Cove Road on to Wellington Road, back towards the roundabout. Chosen from the map and the published evidence
 * (content/packs/aberdeen-south-cove/ROUTES.md). Scene aberdeen-south-cove-route-1 (OpenStreetMap). A practice
 * route, not a confirmed test route.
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
  // (At the line: the roundabout's north side, where the blue car comes down Wellington Road, is in view only close in.)
  'wellington-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-363.5,150.6)},when:{actor:'ring-car',at:p(-375.6,116.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Wellington Road roundabout.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'cove-road-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-325.2,-102.4)},when:{actor:'oncoming-car',at:p(-309.9,-139.3)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Wellington Road to turn right into Cove Road.'}},
  // (At the line: the houses on the corner hide Charleston Road to the right until there.)
  'charlestown-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(366.9,-394.1)},when:{actor:'charleston-car',at:p(392.9,-365.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Charlestown Circle, at the edge of Charleston Road.'}},
  'charleston-drive-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(200.5,-109.6)},when:{actor:'cove-car',at:p(159.9,-92.2)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Cove Road to turn right into Charleston Drive.'}},
  // (At the line: the houses on the corner hide Cove Road to the right until there.)
  'charleston-drive-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-197.7,-108.9)},when:{actor:'cove-west-car',at:p(-229.3,-104.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Charleston Drive, at the edge of Cove Road.'}},
  'wellington-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-310.4,-109.6)},when:{actor:'wellington-car',at:p(-309.9,-139.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Cove Road, at the edge of Wellington Road.'}}
};

export const ABERDEEN_SOUTH_COVE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'aberdeen-south-cove-1',
  title:'Aberdeen South (Cove): Wellington Road, Cove Road and Charleston',
  scene:'aberdeen-south-cove-route-1',
  briefing:'Aberdeen South (Cove), Wellington Road, Cove Road and Charleston: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-251.5,z:211.3,headingDeg:304},
  // Gateway Drive, the Wellington Road roundabout, Wellington Road north, Cove Road east, Charleston Road and round
  // Charlestown Circle, Cove Road west, the Charleston Drive loop back to Cove Road, and Wellington Road south towards
  // the roundabout and the test centre.
  through:pts([[-370,25],[-150,-104],[400,-355],[287,-357],[337,-302],[390,-288],[170,-160],[124,-390],[-22,-427],[-100,-295],[-190,-125],[-376,90]]),
  // Kept clear of the splitter island's bollard going on to the Wellington Road roundabout, round the tight
  // corner of Charlestown Circle, and
  // pulled in to the kerb on Cove Road, past Blackhill Road (room for the cyclist to pass).
  shifts:[{from:p(-357.5,153.7),to:p(-371.7,146.4),left:.8},
    {from:p(247.6,-285.3),to:p(250.1,-273.3),left:-.6},
    {from:p(-19,-83.4),to:p(19.6,-79.2),left:.6}],
  actors:[
    {id:'ring-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(RING_CAR)},
    {id:'oncoming-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(WELLINGTON_CAR)},
    // East along Cove Road behind the car, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'charleston-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(CHARLESTON_CAR)},
    {id:'cove-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(COVE_CAR)},
    {id:'cove-west-car',name:'black car',colour:'#1f2328',speed:9,path:pts(COVE_WEST_CAR)},
    {id:'wellington-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(WELLINGTON_CAR)}
  ],
  challenges:[
    {
      id:'wellington-roundabout',
      turn:'right',
      title:'Roundabout, turn right (second exit)',
      where:'Gateway Drive, second exit at the Wellington Road roundabout on to Wellington Road north',
      instruction:'When you\'re ready, drive on, and at the roundabout take the second exit, please.',
      instructAt:p(-251.5,211.3),
      // (Set going as the car turns into Gateway Drive, 110 m back up Wellington Road: paced to come round as the car
      // stops at the line, whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-251.5,211.3),delay:0}],
      endAt:p(-383.7,95.8),
      // The entry, the roundabout's north side, where the blue car comes in from Wellington Road, the south-west exit,
      // where it goes, and Wellington Road north, where the car leaves.
      quiet:[{x:-366,z:149,radius:14},{x:-375,z:120,radius:18},{x:-410,z:160,radius:18},{x:-392,z:105,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-341.5,161.4)},frame:{yaw:0,pitch:22},state:'Approaching the Wellington Road roundabout on Gateway Drive.'},
        line:{pause:{kind:'stop',at:p(-363.5,150.6)},when:{actor:'ring-car',at:p(-375.6,116.4)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-363.5,150.6)},when:{actor:'ring-car',at:p(-415.4,159.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
      id:'cove-road-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Wellington Road, right into Cove Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-364.4,18.6),
      // (Set going as the car comes up Wellington Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-364.4,18.6),delay:0}],
      endAt:p(-282,-109.8),
      // The junction, Wellington Road north, where the white car comes from, and Cove Road both ways.
      quiet:[{x:-322,z:-110,radius:20},{x:-305,z:-150,radius:26},{x:-290,z:-110,radius:18},{x:-350,z:-115,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-340.1,-55)},frame:{yaw:0,pitch:20},state:'On Wellington Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(-325.2,-102.4)},when:{actor:'oncoming-car',at:p(-309.9,-139.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Cove Road.'},
        clear:{pause:{kind:'stop',at:p(-325.2,-102.4)},when:{actor:'oncoming-car',at:p(-331.7,-71.4)},frame:{yaw:-40,pitch:32},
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
              message:'The white car coming down Wellington Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming down Wellington Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Cove Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Cove Road is clear to turn into, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'cove-road-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Cove Road, past Blackhill Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-122.9,-93.7),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(19.5,-79.8),
      selfCancel:false,
      // The pull-up, and the mouth of Blackhill Road behind.
      quiet:[{x:20,z:-80,radius:34},{x:-48,z:-86,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-25,-84.1)},frame:{yaw:-15,pitch:28},state:'On Cove Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(19.5,-79.8)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well past Blackhill Road.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Blackhill Road could not see past you.'}},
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
      id:'cove-road-move-off',
      turn:'right',
      title:'Moving off',
      where:'Cove Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(19.5,-79.8),
      // (Set going as the car stops at the kerb, 65 m behind it.)
      starts:[{actor:'cyclist',at:p(19.5,-79.8),delay:0}],
      endAt:p(55.2,-75.7),
      quiet:[{x:20,z:-80,radius:40},{x:-48,z:-86,radius:24}],
      place:{
        check:{pause:{kind:'stop',at:p(19.5,-79.8)},when:{actor:'cyclist',at:p(4.6,-79.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(19.5,-79.8)},when:{actor:'cyclist',at:p(40.3,-76.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Cove Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'charlestown-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Charlestown Circle, right at its end on to Charleston Road',
      instruction:'At the end of the road, turn right, then at the end of the road, turn right again, please.',
      // (Given as the car goes round Charlestown Circle, so the way in and out is kept clear of other traffic from there.)
      instructAt:p(333.2,-299.3),
      // (Set going as the car comes round Charlestown Circle, so it is there whatever held the car up on the way.)
      starts:[{actor:'charleston-car',at:p(351.8,-352),delay:4.5}],
      endAt:p(397.4,-364.6),
      // The junction, Charleston Road to the right, where the red car comes from, and to the left, where it goes; and the
      // Cove Road junction it comes up from.
      quiet:[{x:371,z:-394,radius:20},{x:392,z:-366,radius:24},{x:358,z:-414,radius:22},{x:428,z:-316,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(353.1,-383.5)},frame:{yaw:0,pitch:22},state:'Approaching the end of Charlestown Circle.'},
        line:{pause:{kind:'stop',at:p(366.9,-394.1)},when:{actor:'charleston-car',at:p(392.9,-365.4)},frame:{yaw:-70,pitch:26},state:'At the end of Charlestown Circle.'},
        clear:{pause:{kind:'stop',at:p(366.9,-394.1)},when:{actor:'charleston-car',at:p(365.5,-404)},frame:{yaw:-20,pitch:26},state:'Still at the end of Charlestown Circle.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Charleston Road knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane of Charleston Road, and its traffic comes up from Cove Road on the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up Charleston Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up Charleston Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes down Charleston Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Charleston Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Charleston Road was clear both ways.'
        }
      ]
    },
    {
      id:'charleston-drive-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Cove Road, right into Charleston Drive',
      instruction:'Take the next road on the right, please.',
      instructAt:p(262.8,-171.1),
      // (Set going as the car comes back along Cove Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'cove-car',at:p(262.8,-171.1),delay:0}],
      endAt:p(169.1,-133.8),
      // The junction, Cove Road to the west, where the orange car comes from, Charleston Drive, and Lochinch Road behind.
      quiet:[{x:190,z:-106,radius:20},{x:160,z:-92,radius:26},{x:180,z:-125,radius:18},{x:117,z:-128,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(229,-133)},frame:{yaw:0,pitch:20},state:'On Cove Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(200.5,-109.6)},when:{actor:'cove-car',at:p(159.9,-92.2)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Charleston Drive.'},
        clear:{pause:{kind:'stop',at:p(200.5,-109.6)},when:{actor:'cove-car',at:p(213.4,-122.8)},frame:{yaw:-40,pitch:32},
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
              message:'The orange car coming along Cove Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the orange car coming along Cove Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Charleston Drive',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Charleston Drive is clear to turn into, then go: the orange car had gone by.'
        }
      ]
    },
    {
      id:'charleston-drive-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Charleston Drive, right at its end on to Cove Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-92.8,-351),
      // (Set going as the car comes round the end of the Charleston Drive loop, so it is there whatever held the car up.)
      starts:[{actor:'cove-west-car',at:p(-169.1,-178.9),delay:0}],
      endAt:p(-226.7,-101.3),
      // The junction, Cove Road to the right, where the black car comes from, and to the left, where it goes.
      quiet:[{x:-200,z:-102,radius:20},{x:-232,z:-105,radius:24},{x:-170,z:-99,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-193.3,-135.2)},frame:{yaw:0,pitch:22},state:'Approaching the end of Charleston Drive.'},
        line:{pause:{kind:'stop',at:p(-197.7,-108.9)},when:{actor:'cove-west-car',at:p(-229.3,-104.8)},frame:{yaw:-70,pitch:26},state:'At the end of Charleston Drive.'},
        clear:{pause:{kind:'stop',at:p(-197.7,-108.9)},when:{actor:'cove-west-car',at:p(-173.5,-99)},frame:{yaw:-20,pitch:26},state:'Still at the end of Charleston Drive.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Cove Road knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane of Cove Road, and its traffic comes from Wellington Road on the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming along Cove Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming along Cove Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes along Cove Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and Cove Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the black car had gone by and Cove Road was clear both ways.'
        }
      ]
    },
    {
      id:'wellington-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Cove Road, left at its end on to Wellington Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-252,-103.9),
      // (Set going as the car comes back along Cove Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'wellington-car',at:p(-252,-103.9),delay:0}],
      endAt:p(-331.8,-71.1),
      // The junction, Wellington Road to the right, where the silver car comes from, and to the left, where it goes.
      quiet:[{x:-320,z:-110,radius:20},{x:-306,z:-150,radius:26},{x:-330,z:-75,radius:22},{x:-350,z:-115,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-288.1,-107.3)},frame:{yaw:0,pitch:22},state:'Approaching the end of Cove Road.'},
        line:{pause:{kind:'stop',at:p(-310.4,-109.6)},when:{actor:'wellington-car',at:p(-309.9,-139.3)},frame:{yaw:-70,pitch:26},state:'At the end of Cove Road.'},
        clear:{pause:{kind:'stop',at:p(-310.4,-109.6)},when:{actor:'wellington-car',at:p(-328.1,-82.7)},frame:{yaw:30,pitch:26},state:'Still at the end of Cove Road.'}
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
    }
  ]
},BEFORE));
