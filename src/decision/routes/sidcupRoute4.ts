import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BEXLEY_CAR,CYCLIST,ONCOMING_CAR,RING_CAR} from './sidcupRoute4Paths';

/**
 * Sidcup, Rectory Lane and Bexley Lane: eight challenges from the test centre at Five Arches Business Estate, Maidstone
 * Road: right out on to Maidstone Road, right at the Foots Cray lights into Rectory Lane, right into Bexley Lane, over
 * its zebra crossing by Heatherside Road, Longmead Drive, right at the Kimberley Drive roundabout on to Maylands Drive,
 * Royal Road, left on to Bexley Lane, back along Rectory Lane (pulling up and moving off), left at the Foots Cray lights
 * and Maidstone Road back to the way in. Chosen from the map and the published evidence
 * (content/packs/sidcup-london/ROUTES.md). Scene sidcup-london-route-4 (OpenStreetMap). A practice route, not a
 * confirmed test route.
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
  'rectory-lane-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-257.4,880.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Foots Cray High Street, the Foots Cray lights ahead. They are red.'}},
  // (In the road: the oncoming grey car, not the map, sets when the car gets there.)
  'bexley-lane-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-601.8,131.9)},when:{actor:'oncoming-car',at:p(-624.3,113)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Just left of the middle of Rectory Lane, waiting to turn right into Bexley Lane.'}},
  'bexley-lane-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-158.2,-537.9)},when:{actor:'zebra-pedestrian',at:p(-144.2,-566.1)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Bexley Lane, the zebra crossing just ahead.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'kimberley-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(338,-656.5)},when:{actor:'ring-car',at:p(333.2,-644.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Kimberley Drive roundabout.'}},
  // (At the line: the houses on the corner hide Bexley Lane to the right until there.)
  'royal-road-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-97.4,-640.8)},when:{actor:'bexley-car',at:p(-104.6,-668.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Royal Road.'}},
  'foots-cray-lights-left':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-267.7,791.6)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Rectory Lane, the Foots Cray lights ahead. They are red.'}}
};

export const SIDCUP_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'sidcup-london-4',
  title:'Sidcup: Rectory Lane and Bexley Lane',
  scene:'sidcup-london-route-4',
  briefing:'Sidcup, Rectory Lane and Bexley Lane: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:14.9,z:841.1,headingDeg:119.5},
  // The estate road, Maidstone Road west, the Foots Cray lights, Rectory Lane, Bexley Lane, Longmead Drive, Kimberley Drive,
  // Maylands Drive, Royal Road, Bexley Lane and Rectory Lane back, the Foots Cray lights, Maidstone Road and the way in.
  through:pts([[-143,938],[-312,838],[-177,692],[-110,586],[-297,328],[-467,236],[-560,60],[-419,-154],[-262,-372],[-175,-503],[-112,-645],[-85,-739],[-117,-849],
    [-138,-883],[41,-929],[184,-948],[290,-963],[316,-787],[322,-753],[291,-645],[195,-600],[145,-548],[94,-481],[40,-540],[-2,-587],[-42,-632],
    [-80,-639],[-136,-576],[-175,-503],[-262,-372],[-419,-154],[-560,60],[-467,236],[-297,328],[-110,586],[-177,692],[-312,838],[-143,938],[-38.8,1006.2],
    [14.2,950.2]]),
  shifts:[
    // Out of the way out and round on to Maidstone Road, kept off the footway on the corner.
    {from:p(-23.5,1007.5),to:p(-46.8,1003),left:1.0},
    // Down Kimberley Drive to the roundabout, kept to the left of the splitter island.
    {from:p(333.2,-689.1),to:p(338,-656.5),left:1.5},
    // Round the roundabout and out on to Maylands Drive, between the splitter island and the kerb.
    {from:p(344.9,-636.7),to:p(266,-640.4),left:0.6},
    // Out of Bexley Lane and left into Rectory Lane, kept off the kerb on the inside of the corner.
    {from:p(-599.5,114.8),to:p(-598.5,133.5),left:-1.0},
    // Round the S-bend on Rectory Lane, kept in the middle of the narrow carriageway.
    {from:p(-121.2,488.5),to:p(-118,531.5),left:1.3},
    // Round the next bend on Rectory Lane, kept in the middle of the narrow carriageway.
    {from:p(-112.4,582.5),to:p(-110.6,606.2),left:1.3},
    // Pulled in to the kerb on Rectory Lane (nothing parked along this stretch: room for the cyclist to pass).
    {from:p(-520.9,197.8),to:p(-480,226.6),left:0.4}],
  actors:[
    {id:'oncoming-car',name:'grey car',colour:'#6b7280',speed:8,path:pts(ONCOMING_CAR)},
    // On the zebra on Bexley Lane, from the pavement on the car's side across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-146.4,-567.3],[-144.2,-566.1],[-142.1,-564.9],[-139.9,-563.7],[-137.7,-562.5]])},
    // Behind the car along Rectory Lane, past it at the kerb, and on towards Foots Cray.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'blue car',colour:'#2563eb',speed:7,path:pts(RING_CAR)},
    {id:'bexley-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(BEXLEY_CAR)}
  ],
  challenges:[
    {
      id:'rectory-lane-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Foots Cray High Street, right at the Foots Cray lights into Rectory Lane',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-206.6,912.6),
      starts:[],
      lights:p(-296.9,849),lightsAll:true,
      endAt:p(-278.6,798),
      // (Kept clear until the car is past the narrow bends on Rectory Lane: with traffic, pattern 4, a car coming the other way crept past it on the bend 300 m short of Bexley Lane 0.1 m away.)
      quietUntil:p(-350.5,283.1),
      // The Foots Cray lights, Sidcup Hill and Cray Road opposite, whose traffic comes through, and Rectory Lane, where the car goes; and Rectory Lane's narrow bends, where the carriageway is too narrow for two cars.
      quiet:[{x:-310.4,z:843.1,radius:24},{x:-290.4,z:811.1,radius:22},{x:-330.4,z:866.1,radius:22},{x:-330.4,z:826.1,radius:18},{x:-118,z:540,radius:35},{x:-110,z:595,radius:25},{x:-302,z:312,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-257.4,880.7)},lights:'red',frame:{yaw:0,pitch:22},state:'On Foots Cray High Street, the Foots Cray lights ahead.'},
        line:{pause:{kind:'stop',at:p(-287.8,856.2)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-287.8,856.2)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red, with Rectory Lane and Cray Road traffic crossing in front. The examiner had to stop the car.'}}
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
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look across to Sidcup Hill for anything coming through, and into Rectory Lane, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look across to Sidcup Hill and into Rectory Lane, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'bexley-lane-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Rectory Lane, right into Bexley Lane',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-510.5,206),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-510.5,206),delay:0}],
      endAt:p(-558.8,46),
      // The mouth of Bexley Lane, where the car goes (not Rectory Lane ahead, where the grey car comes from).
      quiet:[{x:-590,z:97,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-574.4,158.2)},frame:{yaw:0,pitch:20},state:'On Rectory Lane, Bexley Lane coming up on the right.'},
        centre:{pause:{kind:'stop',at:p(-601.8,131.9)},when:{actor:'oncoming-car',at:p(-624.3,113)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Bexley Lane.'},
        clear:{pause:{kind:'stop',at:p(-601.8,131.9)},when:{actor:'oncoming-car',at:p(-584.8,145.1)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming grey car',
              message:'The grey car coming along Rectory Lane the other way was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Rectory Lane the other way has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Bexley Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Bexley Lane is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'bexley-lane-zebra',
      title:'Zebra crossing',
      where:'Bexley Lane, the zebra crossing by Heatherside Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-196.4,-467.7),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-165.7,-524.9),delay:0}],
      endAt:p(-130.1,-590.9),
      // The zebra and the approach the car comes along.
      quiet:[{x:-147,z:-560,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-158.2,-537.9)},frame:{yaw:0,pitch:22},state:'On Bexley Lane, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-149.1,-555.7)},when:{actor:'zebra-pedestrian',at:p(-144.2,-566.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-149.1,-555.7)},when:{actor:'zebra-pedestrian',at:p(-139.9,-563.7)},frame:{yaw:0,pitch:30},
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
      id:'kimberley-roundabout',
      turn:'right',
      title:'Roundabout, third exit',
      where:'Kimberley Drive at its roundabout with Maylands Drive, third exit on to Maylands Drive',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(323.8,-748.4),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(323.8,-748.4),delay:0}],
      endAt:p(266,-640.4),
      // St Andrew's Road's mouth (not the roundabout, where traffic already on it when the car skips ahead cannot be kept out, nor Maylands Drive to the right, where the blue car comes from).
      quiet:[{x:335,z:-624,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(333.2,-689.1)},frame:{yaw:0,pitch:22},state:'On Kimberley Drive, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(338,-656.5)},when:{actor:'ring-car',at:p(333.2,-644.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(338,-656.5)},when:{actor:'ring-car',at:p(354.7,-640.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Taking the third exit, signal right on the approach, so the traffic round it knows you are not leaving by an earlier exit.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round from Maylands Drive on the right, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Maylands Drive on the right, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Maylands Drive and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Maylands Drive.'
        }
      ]
    },
    {
      id:'royal-road-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Royal Road, left on to Bexley Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-9,-592.6),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'bexley-car',at:p(-9,-592.6),delay:0}],
      endAt:p(-125.7,-594.5),
      // (Kept clear until the car is out of Bexley Lane and along Rectory Lane: with traffic, pattern 14, a car waiting to turn into Bexley Lane and the car turning out of it held each other up.)
      quietUntil:p(-544.5,181),
      // The junction and Royal Road behind the car (nothing kept out of Bexley Lane to the right, where the red car comes from); and the end of Bexley Lane at Rectory Lane.
      quiet:[{x:-109,z:-643,radius:10},{x:-75,z:-636,radius:14},{x:-605,z:122,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-51.6,-633)},frame:{yaw:0,pitch:22},state:'Approaching the end of Royal Road.'},
        line:{pause:{kind:'stop',at:p(-97.4,-640.8)},when:{actor:'bexley-car',at:p(-104.6,-668.7)},frame:{yaw:-60,pitch:30},state:'At the end of Royal Road.'},
        clear:{pause:{kind:'stop',at:p(-97.4,-640.8)},when:{actor:'bexley-car',at:p(-116.6,-621.2)},frame:{yaw:-20,pitch:30},state:'Still at the end of Royal Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Bexley Lane knows where you are going.'}},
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
              message:'Look right first: the red car coming down Bexley Lane from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming down Bexley Lane from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car\'s nose into the red car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming down Bexley Lane from the right, in the lane you were joining was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Bexley Lane was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the red car had gone by and Bexley Lane was clear.'
        }
      ]
    },
    {
      id:'rectory-lane-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Rectory Lane, south-east of Bexley Lane',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-520.9,197.8),
      // (Set going as the direction is given, behind the car.)
      starts:[{actor:'cyclist',at:p(-520.9,197.8),delay:0}],
      endAt:p(-480,226.6),
      selfCancel:false,
      // The pull-up, and the road behind it.
      quiet:[{x:-480,z:227,radius:34},{x:-521,z:198,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-492.1,217.7)},frame:{yaw:-15,pitch:28},state:'On Rectory Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-480,226.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, clear of Bexley Lane behind you.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Bexley Lane behind you could not see past you.'}},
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
      id:'rectory-lane-move-off',
      turn:'right',
      title:'Moving off',
      where:'Rectory Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-480,226.6),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-520.9,197.8),delay:0}],
      endAt:p(-418.5,259.7),
      // (Kept clear until the car is past the narrow bends on Rectory Lane: with traffic, pattern 14, a cyclist coming the other way crept past it on the S-bend 0.25 m away.)
      quietUntil:p(-118.1,617.9),
      quiet:[{x:-480,z:227,radius:40},{x:-418,z:260,radius:18},{x:-302,z:312,radius:30},{x:-118,z:540,radius:35},{x:-110,z:595,radius:25}],
      place:{
        check:{pause:{kind:'stop',at:p(-480,226.6)},when:{actor:'cyclist',at:p(-486.6,224.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-480,226.6)},when:{actor:'cyclist',at:p(-439.8,248.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Rectory Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'foots-cray-lights-left',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Rectory Lane, left at the Foots Cray lights on to Foots Cray High Street',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-204.9,727.3),
      starts:[],
      lights:p(-299.6,823.3),lightsAll:true,
      endAt:p(-244.8,884.2),
      // The Foots Cray lights, Sidcup Hill and Cray Road, whose traffic crosses in front, and Foots Cray High Street, where the car goes.
      quiet:[{x:-310,z:840,radius:24},{x:-330,z:866,radius:22},{x:-272,z:866,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-267.7,791.6)},lights:'red',frame:{yaw:0,pitch:22},state:'On Rectory Lane, the Foots Cray lights ahead.'},
        line:{pause:{kind:'stop',at:p(-294.5,818.8)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-294.5,818.8)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Foots Cray High Street traffic crossing in front. The examiner had to stop the car.'}}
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
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing over Foots Cray High Street and your left mirror for a cyclist before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Check the crossing and your left side, then turn left: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
