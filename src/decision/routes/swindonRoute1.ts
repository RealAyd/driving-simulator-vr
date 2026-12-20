import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CROSS_CAR,CYCLIST,HILLMEAD_CAR,PEATMOOR_CAR,TEWKESBURY_CAR} from './swindonRoute1Paths';

/**
 * Swindon, Roughmoor Way and Tewkesbury Cross: eight challenges from the test centre at 1 Fenn Close, Peatmoor: right
 * out of Fenn Close on to Peatmoor Way, the signal crossing on Roughmoor Way, the first exit at the Tewkesbury Way
 * roundabout, the first exit at Tewkesbury Cross, pulling up and moving off on Whitehill Way, the second exit at the
 * Hillmead roundabout on Mead Way, and the right turn back into Fenn Close. Chosen from the map and the published
 * evidence (content/packs/swindon/ROUTES.md). Scene swindon-route-1 (OpenStreetMap). A practice route, not a confirmed
 * test route.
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
  // (At the line: the hedges on the corners of Fenn Close hide Peatmoor Way to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-36.4,-841.5)},when:{actor:'peatmoor-car',at:p(-66.4,-828.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Fenn Close, at the edge of Peatmoor Way.'}},
  'roughmoor-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-505.6,-337.5)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-511.1,-307)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Roughmoor Way, the signal crossing just ahead, at red.'}},
  // (At the line: the island's planting hides the traffic coming round from Tewkesbury Way until there.)
  'tewkesbury-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-621,258.1)},when:{actor:'tewkesbury-car',at:p(-646.1,256.1)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Tewkesbury Way roundabout.'}},
  // (At the line: the island's planting hides the traffic coming round from Whitehill Way until there.)
  'tewkesbury-cross':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-81.8,881.9)},when:{actor:'cross-car',at:p(-94.5,906.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of Tewkesbury Cross, in the left lane.'}},
  // (At the line: the island's planting hides the traffic coming round from Forest Park Road until there.)
  'hillmead-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(155.9,-666.1)},when:{actor:'hillmead-car',at:p(178.4,-682.2)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Hillmead roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'fenn-close-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-28.4,-831.6)},when:{actor:'oncoming-car',at:p(-87,-826.3)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Peatmoor Way to turn right into Fenn Close.'}}
};

export const SWINDON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'swindon-1',
  title:'Swindon: Roughmoor Way and Tewkesbury Cross',
  scene:'swindon-route-1',
  briefing:'Swindon, Roughmoor Way and Tewkesbury Cross: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-69.4,z:-856,headingDeg:0},
  // The test centre's car park, Fenn Close, Peatmoor Way west through the Century Road roundabout to the Roughmoor Way
  // roundabout, Roughmoor Way south through the signal crossing and the Middleleaze roundabout to the Tewkesbury Way
  // roundabout, Tewkesbury Way south-east to Tewkesbury Cross, Whitehill Way north-east through Fiveways and Eastleaze to
  // the Withymead roundabout, Mead Way north-west through the Renault, Hillmead and Wild Duck Mead roundabouts, Peatmoor
  // Way west, and back up Fenn Close.
  through:pts([[-60,-873],[-38,-845],[-100,-827],[-331,-831],[-464,-602],[-513,-307],[-589,112],[-528,339],[-283,611],[-199,723],
    [306,565],[486,87],[227,-396],[111,-785],[0,-843],[-38,-860],[-39,-879]]),
  // Pulled in to the kerb on Whitehill Way between Fiveways and Eastleaze (no side roads or driveways along this
  // stretch, and room for the cyclist to pass).
  shifts:[{from:p(270.8,597.6),to:p(292.6,575.9),left:.5},
    // Leaving Tewkesbury Cross: kept 1.5 m right where the one-lane exit splits from the slip road beside it (the planned
    // lane clipped the kerb on the left).
    {from:p(-58.9,879.9),to:p(-45.7,869.1),left:-1.5}],
  actors:[
    {id:'peatmoor-car',name:'white car',colour:'#e5e7eb',speed:10,path:pts(PEATMOOR_CAR)},
    // On the crossing on Roughmoor Way, from the pavement on the car's left across to the far one.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-507.4,-306.2],[-509.4,-306.6],[-511.1,-307],[-513.8,-307.5],[-516.7,-308.1],[-518.2,-308.4]])},
    {id:'tewkesbury-car',name:'green car',colour:'#16a34a',speed:8,path:pts(TEWKESBURY_CAR)},
    {id:'cross-car',name:'black car',colour:'#1f2328',speed:8,path:pts(CROSS_CAR)},
    // Along Whitehill Way from behind the car at the kerb, past it, and on north-east.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'hillmead-car',name:'yellow car',colour:'#eab308',speed:8,path:pts(HILLMEAD_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:10,path:pts(PEATMOOR_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The end of Fenn Close, right on to Peatmoor Way',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      // (The start of the car's planned line, in the car park.)
      instructAt:p(-70.8,-856.1),
      // (Set going as the car moves off, so it comes along Peatmoor Way as the car reaches the end of Fenn Close.)
      starts:[{actor:'peatmoor-car',at:p(-70.8,-856.1),delay:0}],
      endAt:p(-65.5,-825.1),
      // The end of Fenn Close, Peatmoor Way to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:-37,z:-836,radius:14},{x:-75,z:-827,radius:28},{x:5,z:-842,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-37.4,-855.1)},frame:{yaw:0,pitch:22},state:'Driving down Fenn Close from the test centre.'},
        line:{pause:{kind:'stop',at:p(-36.4,-841.5)},when:{actor:'peatmoor-car',at:p(-66.4,-828.4)},frame:{yaw:-70,pitch:26},state:'At the edge of Peatmoor Way.'},
        clear:{pause:{kind:'stop',at:p(-36.4,-841.5)},when:{actor:'peatmoor-car',at:p(-5.2,-840.7)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Peatmoor Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of Fenn Close, so the drivers on Peatmoor Way know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Peatmoor Way, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Peatmoor Way from the right at 40 mph was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Peatmoor Way from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the Wild Duck Mead roundabout on the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Peatmoor Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Peatmoor Way was clear both ways.'
        }
      ]
    },
    {
      id:'roughmoor-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Roughmoor Way, the signal crossing south of the Sandacre Road roundabout',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-500,-351.3),
      // (Set going as the car comes off the roundabout, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-500,-351.3),delay:0}],
      lights:p(-511.6,-312.7),
      endAt:p(-515,-288.2),
      // The crossing, the approach to it, and Roughmoor Way past it.
      quiet:[{x:-512,z:-308,radius:16},{x:-506,z:-335,radius:18},{x:-516,z:-285,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-505.6,-337.5)},lights:'red',frame:{yaw:0,pitch:24},state:'On Roughmoor Way at 40 mph, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-509.1,-316.5)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-513.8,-307.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-509.1,-316.5)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-518.2,-308.4)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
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
              message:'The lights at the crossing were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights at the crossing were red, with someone crossing.'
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
      id:'tewkesbury-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Roughmoor Way at the Tewkesbury Way roundabout, first exit, on to Tewkesbury Way south-east',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-610.5,197.3),
      // (Set going as the car comes down Roughmoor Way, so it comes round whatever held the car up on the way.)
      starts:[{actor:'tewkesbury-car',at:p(-610.5,197.3),delay:0}],
      endAt:p(-596.3,291.5),
      // The entry, the roundabout's north and west sides, where the green car comes round from Tewkesbury Way, Tewkesbury
      // Way's way in from the west, and Tewkesbury Way south-east, where the green car and the car go.
      quiet:[{x:-621,z:258,radius:12},{x:-640,z:257,radius:14},{x:-665,z:254,radius:16},{x:-650,z:280,radius:14},{x:-598,z:290,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-619.7,230.5)},frame:{yaw:0,pitch:22},state:'On Roughmoor Way, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-621,258.1)},when:{actor:'tewkesbury-car',at:p(-646.1,256.1)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-621,258.1)},when:{actor:'tewkesbury-car',at:p(-589.3,295)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Tewkesbury Way to the south-east.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Tewkesbury Way.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Tewkesbury Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Tewkesbury Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off along Tewkesbury Way and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone round ahead of you, off along Tewkesbury Way.'
        }
      ]
    },
    {
      id:'tewkesbury-cross',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Tewkesbury Way at Tewkesbury Cross, first exit, on to Whitehill Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-121.1,838.3),
      // (Set going as the car comes down Tewkesbury Way, so it comes round whatever held the car up on the way.)
      starts:[{actor:'cross-car',at:p(-121.1,838.3),delay:0}],
      endAt:p(-40.1,865.6),
      // The entry, the roundabout's west and north sides, where the black car comes round from Whitehill Way, Whitehill
      // Way's way in from the south-west, the roundabout's east side and Tewkesbury Way south-east, where the black car
      // goes, and Whitehill Way north-east, where the car goes.
      quiet:[{x:-82,z:882,radius:12},{x:-90,z:900,radius:14},{x:-105,z:915,radius:16},{x:-70,z:888,radius:12},{x:-62,z:905,radius:14},{x:-48,z:870,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-99.1,868.8)},frame:{yaw:0,pitch:22},state:'On Tewkesbury Way, Tewkesbury Cross ahead.'},
        line:{pause:{kind:'stop',at:p(-81.8,881.9)},when:{actor:'cross-car',at:p(-94.5,906.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-81.8,881.9)},when:{actor:'cross-car',at:p(-53.9,920.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Whitehill Way.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Whitehill Way. Of the three lanes in, the left one is for the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round Tewkesbury Cross from Whitehill Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Whitehill Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Tewkesbury Way and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Tewkesbury Way.'
        }
      ]
    },
    {
      id:'whitehill-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Whitehill Way, between Fiveways and Eastleaze',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(238.2,628.2),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(288.7,579),
      selfCancel:false,
      // The pull-up, and the stretch of Whitehill Way behind it.
      quiet:[{x:289,z:579,radius:34},{x:262,z:606,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(267.2,600.9)},frame:{yaw:-15,pitch:28},state:'On Whitehill Way, past Fiveways.'},
        stopped:{pause:{kind:'stop',at:p(288.7,579)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the roundabouts at each end.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the roundabouts; mirrors, then signal left.'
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
      id:'whitehill-move-off',
      turn:'right',
      title:'Moving off',
      where:'Whitehill Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(288.7,579),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(288.7,579),delay:0}],
      endAt:p(309.7,557.9),
      quiet:[{x:289,z:579,radius:40},{x:262,z:606,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(288.7,579)},when:{actor:'cyclist',at:p(277.3,595.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(288.7,579)},when:{actor:'cyclist',at:p(303.6,567.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Whitehill Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'hillmead-roundabout',
      title:'Roundabout, ahead',
      where:'Mead Way at the Hillmead roundabout, second exit, ahead on Mead Way',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(176.2,-618.9),
      // (Set going as the car comes up Mead Way, so it comes round whatever held the car up on the way.)
      starts:[{actor:'hillmead-car',at:p(176.2,-618.9),delay:0}],
      endAt:p(142.8,-709.5),
      // The entry, the roundabout's east and south sides, where the yellow car comes round from Forest Park Road, Forest
      // Park Road's way in, and Hillmead Drive, where it goes.
      quiet:[{x:156,z:-666,radius:12},{x:170,z:-676,radius:12},{x:190,z:-694,radius:16},{x:130,z:-671,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(168.8,-647.6)},frame:{yaw:0,pitch:22},state:'On Mead Way, the Hillmead roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(155.9,-666.1)},when:{actor:'hillmead-car',at:p(178.4,-682.2)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(155.9,-666.1)},when:{actor:'hillmead-car',at:p(125.2,-671.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you come to the roundabout: you will be slowing down.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'Going ahead, there is no signal on the way in: a left signal now says you are taking the first exit, Hillmead Drive.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says your exit is past 12 o\'clock: you are going ahead, on along Mead Way.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror, and no signal on the way in: you are going ahead, on along Mead Way.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming round the roundabout from Forest Park Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the yellow car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the yellow car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car coming round from Forest Park Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone off into Hillmead Drive and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone off into Hillmead Drive. Signal left once you pass Hillmead Drive, the exit before yours.'
        }
      ]
    },
    {
      id:'fenn-close-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Peatmoor Way, right into Fenn Close and the test centre',
      instruction:'Take the next road on the right, please.',
      instructAt:p(20.8,-847.3),
      // (Set going as the car comes off the Wild Duck Mead roundabout, so it is there whatever held the car up.)
      starts:[{actor:'oncoming-car',at:p(20.8,-847.3),delay:0}],
      endAt:p(-40.1,-849.2),
      // Fenn Close, Peatmoor Way ahead, where the silver car comes from, and behind the car, where it goes.
      quiet:[{x:-36,z:-838,radius:14},{x:-80,z:-826,radius:28},{x:-8,z:-840,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-2.3,-838.3)},frame:{yaw:0,pitch:20},state:'On Peatmoor Way, Fenn Close ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-28.4,-831.6)},when:{actor:'oncoming-car',at:p(-87,-826.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Fenn Close.'},
        clear:{pause:{kind:'stop',at:p(-28.4,-831.6)},when:{actor:'oncoming-car',at:p(-10.9,-839.3)},frame:{yaw:-40,pitch:32},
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
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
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
              message:'The silver car coming along Peatmoor Way towards you at 40 mph was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Peatmoor Way towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Fenn Close',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming along Peatmoor Way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Fenn Close, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
