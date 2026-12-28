import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,KWL_CAR,LOWER_HIGH_CAR,MEREBANK_CAR,RING_CAR} from './bristolAvonmouthRoute1Paths';

/**
 * Bristol (Avonmouth), Kings Weston Lane and Shirehampton: eight challenges from the test centre at Unit M6, Cabot Park,
 * Merebank Road: right out of the test centre on to Merebank Road, left on to Kings Weston Lane, ahead at the Long
 * Cross roundabout, pulling up and moving off on Shirehampton Road, the zebra crossing on Shirehampton's High Street,
 * right at the Kings Weston Avenue lights, and right off Kings Weston Lane back into Merebank Road. Chosen from the map
 * and the published evidence (content/packs/bristol-avonmouth/ROUTES.md). Scene bristol-avonmouth-route-1
 * (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the planting on the corner hides Merebank Road to the left until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-744.1,-1524.6)},when:{actor:'merebank-car',at:p(-718.3,-1534.5)},frame:{yaw:60,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Merebank Road.'}},
  // (At the line: the trees on the corner hide Kings Weston Lane to the right until there.)
  'merebank-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1049.2,-1240.5)},when:{actor:'kwl-car',at:p(-1072.2,-1242.8)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the end of Merebank Road.'}},
  // (At the line: the island hides the traffic coming round from Long Cross until there.)
  'long-cross-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(218.8,428.7)},when:{actor:'ring-car',at:p(226.5,452.6)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Long Cross roundabout.'}},
  'high-street-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-579.6,1510.8)},when:{actor:'zebra-pedestrian',at:p(-614.5,1487.5)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Shirehampton\'s High Street, the zebra crossing just ahead.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'kings-weston-avenue-lights':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(-910.9,1037.8)},when:{actor:'lights-car',at:p(-945.2,966.3)},frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Kings Weston Avenue lights on green.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'merebank-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-1053.4,-1229.5)},when:{actor:'oncoming-car',at:p(-1072.2,-1242.8)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Kings Weston Lane to turn right into Merebank Road.'}}
};

export const BRISTOL_AVONMOUTH_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bristol-avonmouth-1',
  title:'Bristol (Avonmouth): Kings Weston Lane and Shirehampton',
  scene:'bristol-avonmouth-route-1',
  briefing:'Bristol (Avonmouth), Kings Weston Lane and Shirehampton: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-757.5,z:-1563.3,headingDeg:175},
  // The way out of the test centre, Merebank Road south-west, Kings Weston Lane south-east through the Long Cross
  // roundabout to Kings Weston Road, Shirehampton Road and Park Hill west to Shirehampton, the High Street and Lower High
  // Street north to the lights, Kings Weston Avenue and Long Cross north-east back to the roundabout, Kings Weston Lane
  // north-west, Merebank Road north-east, the way in, and the road down to the car park.
  through:pts([[-880,-1391.5],[-658.3,-779.2],[731,1057.5],[771.2,1181.1],[589,1302.4],[-223.1,1554],[-625,1476.1],[-850.2,1153.3],
    [-678.9,911.8],[-238.3,843.8],[91.6,569.7],[22.2,260.6],[-727.6,-890.6],[-866.2,-1413.8],[-754.6,-1535.1],[-800.3,-1508.4]]),
  // Pulled in to the kerb on Shirehampton Road by the golf course (no side roads or driveways along this stretch, and
  // room for the cyclist to pass).
  // Moved 0.4 m left through the right turn into Merebank Road's slip past its island: on the planned line the car's
  // outside wheels ran over the kerb. Centred through the one-lane pinch on Kings Weston Lane by Campbell Farm Drive
  // coming back (3.2 m wide), where the left wheels touched the kerb. Moved out (left) round the small Long Cross
  // roundabout going, 0.8 m until past the bollard at the Kings Weston Lane exit's splitter (the planned line kept to the
  // inside of the ring and met it); coming back in from Long Cross, 1.7 m left past the bollard at that arm's splitter, then
  // 1 m right again into the ring, where its outer kerb comes in tight, and 0.3 m right on the way out on to Kings
  // Weston Lane, where the car cut the corner.
  // (Those the car's lane made needless are out: tools/centres/needless_shifts.mjs.)
  // (The first: straight up to where the car waits to turn right into Merebank Road. It had begun its turn, 13 degrees across.)
  shifts:[{from:p(-1050.1,-1227.3),to:p(-1056.9,-1231.5),left:0.5,ease:3},{from:p(463.2,1325.8),to:p(433.5,1329.6),left:.5},{from:p(-1049.7,-1227.8),to:p(-1051,-1249.4),left:.4},{from:p(123.4,354.3),to:p(107.5,342.2),left:-.8},{from:p(216,464),to:p(222.3,459.5),left:1.7}],
  actors:[
    {id:'merebank-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(MEREBANK_CAR)},
    {id:'kwl-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(KWL_CAR)},
    {id:'ring-car',name:'green car',colour:'#16a34a',speed:8,path:pts(RING_CAR)},
    // Along Shirehampton Road from behind the car at the kerb, past it, and on west.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the zebra on the High Street, from the pavement on the car's left across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-616.6,1489.9],[-615.6,1488.7],[-614.5,1487.5],[-613.5,1486.3],[-612.5,1485.1],[-611.4,1483.9],[-610.4,1482.7]])},
    {id:'lights-car',name:'grey car',colour:'#6b7280',speed:8,path:pts(LOWER_HIGH_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:10,path:pts(KWL_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The way out of the test centre, right on to Merebank Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      // (The start of the car's planned line.)
      instructAt:p(-757.5,-1563.3),
      // (Set going as the car moves off, so it comes down Merebank Road as the car reaches the end.)
      starts:[{actor:'merebank-car',at:p(-757.5,-1563.3),delay:0}],
      endAt:p(-766.3,-1490.6),
      // The end of the way out, Merebank Road to the left, where the white car comes from, and to the right, where it goes.
      quiet:[{x:-742,z:-1522,radius:14},{x:-715,z:-1540,radius:28},{x:-770,z:-1490,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-749.1,-1529.5)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-744.1,-1524.6)},when:{actor:'merebank-car',at:p(-718.3,-1534.5)},frame:{yaw:60,pitch:26},state:'At the edge of Merebank Road.'},
        clear:{pause:{kind:'stop',at:p(-744.1,-1524.6)},when:{actor:'merebank-car',at:p(-769.1,-1488.1)},frame:{yaw:-40,pitch:26},state:'Still at the edge of Merebank Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Merebank Road know where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right','look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking both ways',
              message:'Look both ways first: the near lane of Merebank Road, which you cross, has traffic from the right, and the far lane, which you join, from the left.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Merebank Road from the left was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view left was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Look both ways, then give way: the white car coming down Merebank Road from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go: the near lane of Merebank Road, which you cross, has traffic from the right.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the white car went by. Look left again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Merebank Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Merebank Road was clear both ways.'
        }
      ]
    },
    {
      id:'merebank-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Merebank Road, left on to Kings Weston Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-944.6,-1330),
      // (Set going as the car comes down Merebank Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'kwl-car',at:p(-944.6,-1330),delay:0}],
      endAt:p(-1005.1,-1194.9),
      // The junction, Kings Weston Lane to the right, where the blue car comes from, and ahead to the left, where it goes.
      quiet:[{x:-1050,z:-1238,radius:16},{x:-1080,z:-1246,radius:24},{x:-1015,z:-1205,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1034.5,-1266.7)},frame:{yaw:0,pitch:22},state:'Approaching the end of Merebank Road.'},
        line:{pause:{kind:'stop',at:p(-1049.2,-1240.5)},when:{actor:'kwl-car',at:p(-1072.2,-1242.8)},frame:{yaw:-75,pitch:26},state:'At the end of Merebank Road.'},
        clear:{pause:{kind:'stop',at:p(-1049.2,-1240.5)},when:{actor:'kwl-car',at:p(-1023.8,-1212.8)},frame:{yaw:-20,pitch:26},state:'Still at the end of Merebank Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Kings Weston Lane know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Kings Weston Lane, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Kings Weston Lane from the right at 40 mph was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Kings Weston Lane from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming along Kings Weston Lane the other way, and anyone crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Kings Weston Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Kings Weston Lane was clear.'
        }
      ]
    },
    {
      id:'long-cross-roundabout',
      title:'Roundabout, ahead',
      where:'Kings Weston Lane at the Long Cross roundabout, second exit, ahead on Kings Weston Lane',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(119.2,348.6),
      // (Set going as the car comes down Kings Weston Lane, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(119.2,348.6),delay:0}],
      endAt:p(277.7,481.8),
      // (And Kings Weston Lane's bend into Kings Weston Road, kept quiet until the car is round it: in traffic, a car
      // coming the other way stood in the bend face to face with the car.)
      quietUntil:p(768,1155.7),
      // The entry, the roundabout's west and north sides, where the green car comes round from Long Cross, Long Cross's
      // way in from the south-west, Long Cross north-east, where it goes, and the car's way out along Kings Weston Lane;
      // then the bend into Kings Weston Road.
      quiet:[{x:117,z:347,radius:26},{x:222,z:432,radius:12},{x:226,z:452,radius:12},{x:205,z:470,radius:18},{x:243,z:446,radius:12},{x:258,z:430,radius:14},{x:262,z:466,radius:16},
        {x:780,z:1122,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(205.6,416.5)},frame:{yaw:0,pitch:22},state:'On Kings Weston Lane, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(218.8,428.7)},when:{actor:'ring-car',at:p(226.5,452.6)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(218.8,428.7)},when:{actor:'ring-car',at:p(250.2,434.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Long Cross.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Long Cross, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Long Cross, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off along Long Cross and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off along Long Cross. Signal left once you pass Long Cross.'
        }
      ]
    },
    {
      id:'shirehampton-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Shirehampton Road, by the golf course',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(631,1298.5),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(433.5,1329.6),
      selfCancel:false,
      // The pull-up, and the stretch of Shirehampton Road behind it.
      quiet:[{x:433,z:1330,radius:34},{x:475,z:1324,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(463.2,1325.8)},frame:{yaw:-15,pitch:28},state:'On Shirehampton Road, by the golf course.'},
        stopped:{pause:{kind:'stop',at:p(433.5,1329.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and bends.'}},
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
      id:'shirehampton-move-off',
      turn:'right',
      title:'Moving off',
      where:'Shirehampton Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(433.5,1329.6),
      // (Set going as the car stops at the kerb, about 110 m behind it.)
      starts:[{actor:'cyclist',at:p(433.5,1329.6),delay:0}],
      endAt:p(393.7,1334.3),
      // (And The Green at Park Hill, kept quiet until the car is past it: in traffic, cars waiting to turn there stood
      // across the car's way, one 0.23 m from it.)
      quietUntil:p(-383.6,1585),
      quiet:[{x:433,z:1330,radius:40},{x:475,z:1324,radius:30},{x:-344,z:1588,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(433.5,1329.6)},when:{actor:'cyclist',at:p(450.1,1325.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(433.5,1329.6)},when:{actor:'cyclist',at:p(408.3,1330)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Shirehampton Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'high-street-zebra',
      title:'Zebra crossing',
      where:'Shirehampton\'s High Street, the zebra crossing by Waverley Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-494.7,1540.2),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-579.6,1510.8),delay:0}],
      endAt:p(-651.1,1456.6),
      // (The zebra and the approach the car comes along: not the High Street beyond it, where traffic coming the other way
      // queues for the pedestrian.)
      quiet:[{x:-600,z:1497,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-579.6,1510.8)},frame:{yaw:0,pitch:22},state:'On the High Street, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-605.7,1494.2)},when:{actor:'zebra-pedestrian',at:p(-614.5,1487.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-605.7,1494.2)},when:{actor:'zebra-pedestrian',at:p(-611,1483.4)},frame:{yaw:0,pitch:30},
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
      id:'kings-weston-avenue-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Lower High Street at the Kings Weston Avenue lights, right into Kings Weston Avenue',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-849.5,1158.3),
      // (Set going as the car comes up to the lights. Asked about 48 m short of where the two would meet, it is still 9 m short of there as the car
      // stops in the junction to wait.)
      starts:[{actor:'lights-car',at:p(-859,1139.2),delay:0}],
      lights:p(-914.1,1028.1),lightsAll:true,
      endAt:p(-866.3,980.5),
      // The junction, Lower High Street ahead, where the grey car comes from, Lower High Street behind the car, where it
      // goes, Meadow Grove and Kings Weston Avenue.
      quiet:[{x:-922,z:1012,radius:22},{x:-950,z:960,radius:30},{x:-900,z:1055,radius:26},{x:-940,z:1020,radius:14},{x:-890,z:995,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-894.5,1069)},frame:{yaw:0,pitch:20},state:'Approaching the Kings Weston Avenue lights on green.'},
        centre:{pause:{kind:'stop',at:p(-923,1014)},when:{actor:'lights-car',at:p(-938.4,979)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(-923,1014)},when:{actor:'lights-car',at:p(-907.6,1036.9)},frame:{yaw:30,pitch:32},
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
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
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
              message:'The grey car coming down Lower High Street opposite, going straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Lower High Street opposite was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Kings Weston Avenue',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be on its crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming down Lower High Street and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Kings Weston Avenue is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'merebank-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Kings Weston Lane, right into Merebank Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-941.1,-1075),
      // (Set going as the car comes up Kings Weston Lane, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-941.1,-1075),delay:0}],
      endAt:p(-1014.2,-1282.6),
      // The junction, Kings Weston Lane ahead, where the silver car comes from, behind the car, where it goes, and the
      // end of Merebank Road.
      quiet:[{x:-1048,z:-1228,radius:18},{x:-1080,z:-1246,radius:24},{x:-1020,z:-1208,radius:22},{x:-1045,z:-1252,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1009.5,-1194.9)},frame:{yaw:0,pitch:20},state:'On Kings Weston Lane.'},
        centre:{pause:{kind:'stop',at:p(-1053.4,-1229.5)},when:{actor:'oncoming-car',at:p(-1072.2,-1242.8)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Merebank Road.'},
        clear:{pause:{kind:'stop',at:p(-1053.4,-1229.5)},when:{actor:'oncoming-car',at:p(-1012.4,-1202.8)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming along Kings Weston Lane towards you at 40 mph was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Kings Weston Lane towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Merebank Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming along Kings Weston Lane: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Merebank Road, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
