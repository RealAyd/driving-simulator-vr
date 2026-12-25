import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {LEFT_CAR,ONCOMING_CAR,PASSING_CAR,RING_CAR,TURNING_CAR} from './birminghamKingstandingRoute2Paths';

/**
 * Birmingham (Kingstanding), Old Oscott Lane and Aldridge Road: eight challenges from the test centre on Birdbrook Road:
 * out by Rodlington Avenue and right on to Birdbrook Road, left into Old Oscott Lane with someone crossing it, ahead at
 * the Dyas Road roundabout, right at the Aldridge Road lights, right off Aldridge Road into Dyas Road, pulling up and
 * moving off on Dyas Road, and left (first exit) at the Birdbrook Road roundabout, back to Rodlington Avenue. Different
 * roads and decisions from route 1 (content/packs/birmingham-kingstanding/ROUTES.md). Scene
 * birmingham-kingstanding-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the houses on the corner hide Birdbrook Road to the left until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(382.7,-224.5)},when:{actor:'left-car',at:p(374.3,-205)},frame:{yaw:60,pitch:40,shift:4},
    state:'At the end of Rodlington Avenue, at the edge of Birdbrook Road.'}},
  // (Stopped at the mouth: the person crossing is in view as the car comes to turn.)
  'old-oscott-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(216.8,-495.7)},when:{actor:'side-pedestrian',at:p(201.4,-502.4)},frame:{yaw:-30,pitch:40,shift:-2},
    state:'Turning left into Old Oscott Lane. Someone is crossing it.'}},
  // (At the line: the island hides the traffic coming round from Dyas Road until there.)
  'old-oscott-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(114.9,-231.9)},when:{actor:'ring-car',at:p(103.7,-218)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Old Oscott Lane roundabout.'}},
  'aldridge-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-79.5,228.3)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Aldridge Road lights. They are red.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'dyas-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-414.5,-109)},when:{actor:'oncoming-car',at:p(-425.1,-139.6)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Aldridge Road to turn right into Dyas Road.'}},
};

export const BIRMINGHAM_KINGSTANDING_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'birmingham-kingstanding-2',
  title:'Birmingham (Kingstanding): Old Oscott Lane and Aldridge Road',
  scene:'birmingham-kingstanding-route-2',
  briefing:'Birmingham (Kingstanding), Old Oscott Lane and Aldridge Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:412,z:-200,headingDeg:354},
  // The test centre's way out, Rodlington Avenue, Birdbrook Road north, Old Oscott Lane, the Dyas Road roundabout, Old
  // Oscott Lane south, the Aldridge Road lights, Aldridge Road, Dyas Road, the roundabout again (left), Old Oscott Lane
  // north, Birdbrook Road and Rodlington Avenue.
  through:pts([[371,-264],[316,-357],[190,-490],[106,-394],[113,-148],[10,140],[-245,195],[-356,36],[-335,-153],[-69,-227],[60,-225],[106,-300],[106,-394],[316,-357],[371,-264],[430,-229]]),
  // Old Oscott Lane into the Dyas Road roundabout, narrow: 1.5 m right past a car parked on the left, then 0.8 m left
  // between the entry's bollard and the kerb, and 0.4 m right off the exit (the car's body crossed the pavement's edge
  // on the outside of it). Then pulled in to the kerb on Dyas Road (no cars parked along it there: room for the car
  // behind to pass).
  shifts:[{from:p(112.4,-266.8),to:p(113.8,-248.9),left:-1.5},{from:p(114.8,-236.9),to:p(115.1,-228.9),left:.8},{from:p(117.8,-202.2),to:p(115.4,-194.9),left:-.4},
    {from:p(-162.3,-215.1),to:p(-137.6,-218.5),left:.5},
    // (Left of the hatched island into the bend, then out from the inside of it: the car cuts it, and its middle went over the pavement.)
    {from:p(90,-218.4),to:p(99,-217.6),left:.6},{from:p(104.9,-220.6),to:p(107.1,-223.2),left:-1.1}],
  actors:[
    {id:'left-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(LEFT_CAR)},
    // Across the mouth of Old Oscott Lane, a few metres in, from the far kerb.
    {id:'side-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[199.6,-504],[205,-498],[206.5,-497]])},
    {id:'ring-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(RING_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    {id:'passing-car',name:'black car',colour:'#1f2328',speed:8,yields:true,path:pts(PASSING_CAR)},
    {id:'turning-car',name:'blue car',colour:'#1e3a8a',speed:7,waits:true,yields:true,path:pts(TURNING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The end of Rodlington Avenue, right on to Birdbrook Road',
      instruction:'When you\'re ready, drive out of the test centre, and at the end of the road turn right, please.',
      instructAt:p(410.9,-199.9),
      // (Set going as the car moves off, so it comes up Birdbrook Road as the car reaches the line.)
      starts:[{actor:'left-car',at:p(410.9,-199.9),delay:1}],
      endAt:p(372.8,-248.3),
      // The end of Rodlington Avenue, Birdbrook Road to the left, where the white car comes from, and to the right, where
      // it goes.
      quiet:[{x:378,z:-225,radius:14},{x:372,z:-190,radius:20},{x:373,z:-255,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(403,-225.4)},frame:{yaw:0,pitch:22},state:'Coming to the end of Rodlington Avenue.'},
        line:{pause:{kind:'stop',at:p(382.7,-224.5)},when:{actor:'left-car',at:p(374.3,-205)},frame:{yaw:60,pitch:28},state:'At the end of Rodlington Avenue.'},
        clear:{pause:{kind:'stop',at:p(382.7,-224.5)},when:{actor:'left-car',at:p(372.4,-254.8)},frame:{yaw:20,pitch:28},state:'Still at the end of Rodlington Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Birdbrook Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left too: turning right, you join the far lane of Birdbrook Road, and its traffic comes from the left.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Birdbrook Road from the left was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-left','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Birdbrook Road from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go: you cross the near lane of Birdbrook Road, and its traffic comes from the right.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the white car went by. Look left again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Birdbrook Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white car had gone by and Birdbrook Road was clear.'
        }
      ]
    },
    {
      id:'old-oscott-left',
      turn:'left',
      title:'Emerging left, someone crossing',
      where:'The end of Birdbrook Road, left on to Old Oscott Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(256.9,-438.6),
      // (Set going as the car comes up to the turn, so they are crossing as it arrives.)
      starts:[{actor:'side-pedestrian',at:p(237.1,-467.4),delay:0}],
      endAt:p(183.5,-482.9),
      // The junction, and Old Oscott Lane just in.
      quiet:[{x:209,z:-505,radius:16},{x:195,z:-490,radius:16},{x:230,z:-478,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(231.8,-475.8)},frame:{yaw:0,pitch:22},state:'On Birdbrook Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(216.8,-495.7)},when:{actor:'side-pedestrian',at:p(201.4,-502.4)},frame:{yaw:-30,pitch:28},state:'At the end of Birdbrook Road, turning left on to Old Oscott Lane.'},
        clear:{pause:{kind:'stop',at:p(216.8,-495.7)},when:{actor:'side-pedestrian',at:p(205,-498)},frame:{yaw:-30,pitch:28},state:'Still waiting to turn.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the drivers behind know you are slowing to turn.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','give-way','go','horn'],
          neutral:['look-left','look-right'],
          rules:[
            {kind:'unsafe',id:'turned-into-pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned into someone crossing',
              message:'Someone was crossing Old Oscott Lane, the road you were turning into: they have priority once they are crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was crossing Old Oscott Lane, the road you turn into, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Old Oscott Lane',
              message:'Look into the road again before you turn: make sure the person is across and no one else has stepped out.'}},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right too before you go: at the end of Birdbrook Road, the traffic coming down Old Oscott Hill from the right has priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across and the mouth of Old Oscott Lane was clear: this was the time to turn.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right along Old Oscott Hill and into Old Oscott Lane again, then turn: the pedestrian was across and nothing was coming.'
        }
      ]
    },
    {
      id:'old-oscott-roundabout',
      title:'Roundabout, ahead',
      where:'Old Oscott Lane at the Dyas Road roundabout, ahead (second exit) on to Old Oscott Lane',
      instruction:'At the roundabout, follow the road ahead, the second exit, please.',
      instructAt:p(111.8,-292.8),
      // (Set going as the car comes down Old Oscott Lane, from 120 m back along Dyas Road: paced to come round as the car
      // stops at the line.)
      starts:[{actor:'ring-car',at:p(109.5,-332.7),delay:0}],
      endAt:p(115.1,-179.9),
      // The roundabout, the car's approach, Dyas Road west, where the red car comes from, Dyas Road east, where it goes, and
      // Old Oscott Lane south, the way off.
      quiet:[{x:115,z:-215,radius:20},{x:113,z:-245,radius:12},{x:80,z:-221,radius:18},{x:145,z:-210,radius:16},{x:115,z:-188,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(113.4,-252.9)},frame:{yaw:0,pitch:22},state:'Approaching the Old Oscott Lane roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(114.9,-231.9)},when:{actor:'ring-car',at:p(103.7,-218)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(114.9,-231.9)},when:{actor:'ring-car',at:p(127.8,-216.6)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead: a right signal says you are going on round past Old Oscott Lane.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead: a left signal on the approach says you are leaving at Dyas Road, the first exit.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round from Dyas Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Dyas Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Dyas Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off along Dyas Road.'
        }
      ]
    },
    {
      id:'aldridge-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Old Oscott Lane at the Aldridge Road lights, right on to Aldridge Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-47.5,197),
      starts:[],
      lights:p(-100.5,248.4),lightsAll:true,
      endAt:p(-148.1,253.2),
      // The junction, the car's approach, Aldridge Road north-west, the way on, and Beeches Road opposite.
      quiet:[{x:-104,z:252,radius:22},{x:-82,z:230,radius:14},{x:-140,z:255,radius:16},{x:-115,z:275,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-79.5,228.3)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Aldridge Road lights on red.'},
        line:{pause:{kind:'stop',at:p(-97.3,245.9)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-97.3,245.9)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the drivers behind know where you are going.'}},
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
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'mirror-right',anyOf:['mirror-right'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No right mirror before turning',
              message:'Check the right mirror just before you turn: a motorcyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green, Aldridge Road was clear and nothing was coming towards you from Beeches Road: this was the time to go.'}}
          ],
          accepted:[['mirror-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Right mirror, then go: the lights were green and nothing was coming towards you from Beeches Road. Turning right, you give way to oncoming traffic.'
        }
      ]
    },
    {
      id:'dyas-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Aldridge Road, right into Dyas Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-395.5,-64.9),
      // (Set going before the direction is given, so it comes down Aldridge Road as the car comes up to wait.)
      starts:[{actor:'oncoming-car',at:p(-379.7,-28.2),delay:0}],
      endAt:p(-387.1,-132.5),
      // The junction, Aldridge Road to the north, where the grey car comes from, and the mouth of Dyas Road, where it goes.
      quiet:[{x:-417,z:-120,radius:18},{x:-432,z:-160,radius:26},{x:-395,z:-128,radius:16},{x:-410,z:-95,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-407.4,-92.5)},frame:{yaw:0,pitch:20},state:'On Aldridge Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(-414.5,-109)},when:{actor:'oncoming-car',at:p(-425.1,-139.6)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Dyas Road.'},
        clear:{pause:{kind:'stop',at:p(-414.5,-109)},when:{actor:'oncoming-car',at:p(-389.2,-131.7)},frame:{yaw:40,pitch:32},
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
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car coming down Aldridge Road towards you was turning into Dyas Road too, on its left, across the mouth you were turning into. It has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming towards you was turning left into Dyas Road, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Dyas Road',
              message:'Before you turn, look into Dyas Road: the grey car has just gone in, and someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had turned in ahead of you and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Dyas Road is clear to turn into, then go: the grey car had turned in ahead of you.'
        }
      ]
    },
    {
      id:'dyas-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Dyas Road, east of Aldridge Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-171.1,-212.3),
      starts:[{actor:'passing-car',at:p(-171.1,-212.3),delay:0}],
      endAt:p(-137.6,-218.5),
      selfCancel:false,
      // The pull-up, and Dyas Road behind it.
      quiet:[{x:-138,z:-218,radius:34},{x:-185,z:-208,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-152.5,-216.4)},frame:{yaw:-15,pitch:28},state:'On Dyas Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-137.6,-218.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the car behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, well past the side road.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight; mirrors, then signal left.'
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
      instructAt:p(-137.6,-218.5),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'passing-car',at:p(-171.1,-212.3),delay:0}],
      endAt:p(-102.1,-223.6),
      quiet:[{x:-138,z:-218,radius:40},{x:-185,z:-208,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(-137.6,-218.5)},when:{actor:'passing-car',at:p(-152.2,-214.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-137.6,-218.5)},when:{actor:'passing-car',at:p(-112.9,-221.8)},frame:{yaw:-170,pitch:26},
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
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the black car',
              message:'The black car was coming up behind you, pulling out to pass. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the black car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The black car had gone by, on along Dyas Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the black car had gone by.'
        }
      ]
    },
    {
      id:'rodlington-left',
      turn:'left',
      title:'Left turn, a car waiting to turn across',
      where:'Birdbrook Road, left into Rodlington Avenue',
      instruction:'Take the second road on the left, please.',
      instructAt:p(348.7,-312.7),
      // (Seen waiting in the road from the approach; set going once the car is in Rodlington Avenue.)
      starts:[{actor:'turning-car',at:p(396.8,-227.9),delay:2}],
      endAt:p(396.8,-227.9),
      // The junction, Birdbrook Road south, where the blue car waits, and Rodlington Avenue.
      quiet:[{x:378,z:-226,radius:14},{x:375,z:-205,radius:18},{x:395,z:-228,radius:14},{x:374,z:-250,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(374.7,-246.5)},frame:{yaw:0,pitch:28,shift:-2},
          state:'On Birdbrook Road, coming to Rodlington Avenue. A car coming the other way waits to turn right into it.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','look-right','look-left','give-way','go'],
          neutral:['mirror-right','look-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the blue car waiting to turn knows you are turning in ahead of it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Rodlington Avenue',
              message:'Look into the road you are turning into before you turn: someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'Turning left, you have priority over the blue car waiting to turn right across your way: it was waiting for you.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','look-left','go'],['mirror-left','mirror-interior','signal-left','look-left','go'],['mirror-interior','mirror-left','signal-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior and left mirrors, signal left, look into Rodlington Avenue, then turn without stopping: the blue car turning right across your way gives way to you.'
        }
      ]
    }
  ]
},BEFORE));
