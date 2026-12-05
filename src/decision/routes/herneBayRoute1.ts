import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,MILL_CAR,MINI_CAR,NORTH_RING_CAR,ONCOMING_CAR,SOUTH_RING_CAR} from './herneBayRoute1Paths';

/**
 * Herne Bay, Hunters Forstal Road and Kingsfield Road: eight challenges from the test centre at Altira Business Park:
 * right out of the test centre on to The Boulevard, over the Margate Road flyover and ahead at the Willow Farm Way
 * roundabout south of it, right into Kingsfield Road from Hunters Forstal Road, left out of Kingsfield Road on to Mill Lane, pulling up and
 * moving off on Hunters Forstal Road, left at the Margate Road mini-roundabout, and right at The Boulevard roundabout
 * north of the flyover; back by The Boulevard. Chosen from the map and the published evidence
 * (content/packs/herne-bay/ROUTES.md). Scene herne-bay-route-1 (OpenStreetMap). A practice route, not a confirmed test
 * route.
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
  // (At the line: the roundabout's island hides the traffic coming round until there.)
  'flyover-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(234.1,85.9)},when:{actor:'south-ring-car',at:p(219,79.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Willow Farm Way roundabout.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'kingsfield-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-58.3,292.3)},when:{actor:'oncoming-car',at:p(-81.6,283.7)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Hunters Forstal Road to turn right into Kingsfield Road.'}},
  // (At the line: Mill Lane is in view only from there.)
  'mill-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-271.1,121.4)},when:{actor:'mill-car',at:p(-270.8,108.6)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Kingsfield Road.'}},
  // (At the line: Margate Road to the right is in view only from there.)
  'hunters-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(246.6,206.2)},when:{actor:'mini-car',at:p(262.1,197)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the roundabout's island hides the traffic coming round until there.)
  'boulevard-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(129.7,-151.2)},when:{actor:'north-ring-car',at:p(116.2,-162)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of The Boulevard roundabout.'}}
};

export const HERNE_BAY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'herne-bay-1',
  title:'Herne Bay: Hunters Forstal Road and Kingsfield Road',
  scene:'herne-bay-route-1',
  briefing:'Herne Bay, Hunters Forstal Road and Kingsfield Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:232.1,z:-285.1,headingDeg:178},
  // The test centre's way out, The Boulevard, its roundabout, the link to the roundabout north of the flyover, the Margate
  // Road flyover, the roundabout south of it, Margate Road, the mini-roundabout, Hunters Forstal Road west, Kingsfield
  // Road, Mill Lane, Hunters Forstal Road east, the mini-roundabout again, and back by the flyover and The Boulevard.
  through:pts([[170,-266],[106,-200],[200,-166],[304,-40],[262,60],[230,160],[150,250],[-55,210],[-160,140],[-290,150],[-270,245],
    [20,300],[150,250],[226,160],[262,60],[304,-40],[200,-166],[106,-200],[170,-266],[200,-269]]),
  // Pulled in to the kerb on Hunters Forstal Road, between two pieces of street furniture on the kerb (no cars parked
  // along it: room for the cyclist to pass).
  shifts:[{from:p(-222.8,255.4),to:p(-216.8,256.3),left:.4}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'south-ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(SOUTH_RING_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    {id:'mill-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(MILL_CAR)},
    // Behind the car along Hunters Forstal Road, past it at the kerb, and on past Hawe Farm Way.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'mini-car',name:'green car',colour:'#15803d',speed:8,path:pts(MINI_CAR)},
    {id:'north-ring-car',name:'white car',colour:'#e8eaed',speed:9,path:pts(NORTH_RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to The Boulevard',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(232.1,-285.1),
      // (Set going as the car moves off, so it comes along as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(232.1,-285.1),delay:0}],
      endAt:p(206,-267.8),
      // (And the way on to the flyover kept quiet until the car is on it: The Boulevard's roundabout, the link, the
      // roundabout north of the flyover, and where the flyover's two one-way arms meet. With traffic, a bus coming
      // off the flyover there and the car going on to it each waited for the other, 45 s.)
      quietUntil:p(182.5,-167.3),
      // The way out, The Boulevard to the right, where the orange car comes from, and to the left, where it goes; the
      // way on to the flyover.
      quiet:[{x:232,z:-272,radius:16},{x:206,z:-268,radius:16},{x:185,z:-270,radius:26},{x:262,z:-268,radius:18},
        {x:98,z:-255,radius:22},{x:107,z:-205,radius:30},{x:110,z:-152,radius:26},{x:160,z:-164,radius:26}],
      place:{
        line:{pause:{kind:'stop',at:p(232.5,-274.1)},when:{actor:'leave-car',at:p(214.3,-270.4)},frame:{yaw:-60,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of The Boulevard.'},
        clear:{pause:{kind:'stop',at:p(232.5,-274.1)},when:{actor:'leave-car',at:p(260.2,-267.6)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of The Boulevard.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of The Boulevard, which you cross, comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on The Boulevard know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along The Boulevard from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the orange car coming along The Boulevard from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and The Boulevard was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and The Boulevard was clear.'
        }
      ]
    },
    {
      id:'flyover-roundabout',
      title:'Roundabout, ahead',
      where:'The Margate Road flyover at the Willow Farm Way roundabout, second exit, ahead on Margate Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(283.4,45),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'south-ring-car',at:p(277.4,52.4),delay:0}],
      endAt:p(207.9,134.1),
      // The entry, the roundabout's north side and Margate Road beyond it, where the black car comes from, Willow Farm
      // Way, where it goes, and the exit on to Margate Road. (And the A299 either side of the flyover, each carriageway
      // on its way in: the scene has the two roads on one level, so the A299's traffic waits short of the flyover while
      // the car goes over. Not the flyover itself: traffic held on it stood beside the car's way back, 45 s.)
      quiet:[{x:233,z:87,radius:14},{x:214,z:80,radius:16},{x:192,z:62,radius:18},{x:240,z:110,radius:16},{x:209,z:122,radius:14},
        {x:346,z:-33.5,radius:10},{x:291,z:-56,radius:8}],
      place:{
        approach:{pause:{kind:'moving',at:p(256,68.7)},frame:{yaw:0,pitch:22},state:'Coming down off the flyover at 30 mph, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(234.1,85.9)},when:{actor:'south-ring-car',at:p(219,79.4)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(234.1,85.9)},when:{actor:'south-ring-car',at:p(243.2,113)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Willow Farm Way.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Margate Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Margate Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off into Willow Farm Way and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off into Willow Farm Way.'
        }
      ]
    },
    {
      id:'kingsfield-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Hunters Forstal Road, right into Kingsfield Road',
      instruction:'Take the next road on the right, please.',
      // (Said early, at Gorse Lane on the left: Kingsfield Road is the first road on the right after the
      // mini-roundabout, and it is kept quiet from 150 m before this point, time for a car coming down it to be out
      // before the car is there. With traffic, one stood at its mouth as the scene stopped.)
      instructAt:p(172.9,245.8),
      // (Set going as the car comes up to wait, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(7.9,302),delay:0}],
      endAt:p(-60.5,254.4),
      // (And Kingsfield Road, with cars parked along it, kept quiet until the car is at its far end.)
      quietUntil:p(-278,121),
      // The junction, Hunters Forstal Road to the west, where the grey car comes from, and Kingsfield Road to its far end.
      quiet:[{x:-64,z:289,radius:20},{x:-95,z:281,radius:24},{x:-63,z:264,radius:26},{x:-53,z:220,radius:26},{x:-46,z:176,radius:26},{x:-79,z:155,radius:26},
        {x:-123,z:147,radius:26},{x:-168,z:139,radius:26},{x:-212,z:132,radius:26},{x:-256,z:124,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-27.8,298.2)},frame:{yaw:0,pitch:20},state:'On Hunters Forstal Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(-58.3,292.3)},when:{actor:'oncoming-car',at:p(-81.6,283.7)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Kingsfield Road.'},
        clear:{pause:{kind:'stop',at:p(-58.3,292.3)},when:{actor:'oncoming-car',at:p(-42.5,292.3)},frame:{yaw:40,pitch:32},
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
              message:'The grey car coming along Hunters Forstal Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Hunters Forstal Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Kingsfield Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Kingsfield Road is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'mill-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Kingsfield Road, left on to Mill Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-199.1,133.7),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mill-car',at:p(-216.9,130.7),delay:0}],
      endAt:p(-298.5,146.5),
      // (And the end of Hunters Forstal Road, where the car turns sharp left out of Mill Lane, kept quiet until it is
      // round: with traffic, a car waiting there to come out was touched by the car turning in.)
      quietUntil:p(-336.6,238.3),
      // The junction, Mill Lane to the right, where the blue car comes from, and to the left, where it goes; the end
      // of Hunters Forstal Road.
      quiet:[{x:-278,z:121,radius:20},{x:-262,z:92,radius:26},{x:-300,z:150,radius:22},{x:-362,z:233,radius:24},{x:-336,z:240,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-246.5,125.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of Kingsfield Road at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-271.1,121.4)},when:{actor:'mill-car',at:p(-270.8,108.6)},frame:{yaw:-70,pitch:26},state:'At the end of Kingsfield Road.'},
        clear:{pause:{kind:'stop',at:p(-271.1,121.4)},when:{actor:'mill-car',at:p(-299.2,147.3)},frame:{yaw:-30,pitch:26},state:'Still at the end of Kingsfield Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Mill Lane knows where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane of Mill Lane, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Mill Lane from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Mill Lane from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or crossing the end of Kingsfield Road on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Mill Lane was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Mill Lane was clear.'
        }
      ]
    },
    {
      id:'hunters-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Hunters Forstal Road, east of Mill Lane',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-264.4,249.3),
      starts:[{actor:'cyclist',at:p(-264.4,249.3),delay:0}],
      endAt:p(-216.8,255.9),
      selfCancel:false,
      // The pull-up, and the mouth of Hawe Farm Way ahead.
      quiet:[{x:-217,z:256,radius:34},{x:-176,z:264,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-252.5,250.9)},frame:{yaw:-15,pitch:28},state:'On Hunters Forstal Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-216.8,255.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of Mill Lane behind and Hawe Farm Way ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Hawe Farm Way could not see past you.'}},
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
      id:'hunters-move-off',
      turn:'right',
      title:'Moving off',
      where:'Hunters Forstal Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-216.8,255.9),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-264.4,249.3),delay:0}],
      endAt:p(-179.3,261.9),
      quiet:[{x:-217,z:256,radius:40},{x:-176,z:264,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-216.8,255.9)},when:{actor:'cyclist',at:p(-231.1,256)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-216.8,255.9)},when:{actor:'cyclist',at:p(-182.7,260.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Hunters Forstal Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'hunters-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Hunters Forstal Road at the Margate Road mini-roundabout, left into Margate Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(182.5,238.7),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(199.9,232.4),delay:0}],
      endAt:p(232,185.5),
      // The mini-roundabout, Margate Road to the right, where the green car comes from, and Margate Road to the left,
      // where it goes.
      quiet:[{x:252,z:198,radius:20},{x:285,z:195,radius:26},{x:232,z:186,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(223.2,223.4)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(246.6,206.2)},when:{actor:'mini-car',at:p(262.1,197)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(246.6,206.2)},when:{actor:'mini-car',at:p(229.2,183.1)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the mini-roundabout knows you are turning into Margate Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming along Margate Road, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming along Margate Road, on your right, was at the mini-roundabout, going ahead across your way into the road you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming along Margate Road, on your right, was there first, going ahead in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went across. Look right again, along Margate Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on up Margate Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on up Margate Road.'
        }
      ]
    },
    {
      id:'boulevard-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'The Margate Road flyover at The Boulevard roundabout, right (third exit) towards The Boulevard',
      instruction:'At the roundabout, turn right, the third exit, please.',
      // (Said before the flyover's bridge, so the A299 under it is quiet as the car goes over.)
      instructAt:p(301.5,-77.5),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'north-ring-car',at:p(181.9,-164.8),delay:0}],
      endAt:p(107,-183.8),
      // The entry, the roundabout, the link from The Boulevard, where the white car comes from, and Margate Road to the
      // west, where it goes; where the flyover's two one-way arms meet; and the A299 either side of the flyover, each
      // carriageway on its way in (as at the roundabout south of the flyover).
      quiet:[{x:128,z:-150,radius:14},{x:110,z:-151,radius:20},{x:110,z:-182,radius:18},{x:82,z:-152,radius:16},{x:160,z:-164,radius:26},
        {x:346,z:-33.5,radius:10},{x:291,z:-56,radius:8}],
      place:{
        approach:{pause:{kind:'moving',at:p(155.2,-162.6)},frame:{yaw:0,pitch:22},state:'Coming down off the flyover at 30 mph, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(129.7,-151.2)},when:{actor:'north-ring-car',at:p(116.2,-162)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(129.7,-151.2)},when:{actor:'north-ring-car',at:p(96.7,-146)},frame:{yaw:-40,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving at the slip road or Margate Road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for the third exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming round the roundabout from The Boulevard, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from The Boulevard, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone on round towards Margate Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone on round.'
        }
      ]
    }
  ]
},BEFORE));
