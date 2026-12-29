import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {AEROSPACE_CAR,CYCLIST,EELMOOR_CAR,MEADOWGATE_CAR,PINEHURST_CAR,SULZERS_CAR} from './farnboroughRoute2Paths';

/**
 * Farnborough, Pinehurst, Sulzers and Meadowgate: eight challenges from the test centre on Hercules Way, off Aerospace
 * Boulevard: left out of Hercules Way on to Aerospace Boulevard, the first exit at Pinehurst Roundabout, the second at
 * Sulzers Roundabout, the fourth at Meadowgate Roundabout, ahead at the Eelmoor Road mini-roundabout on Arrow Road,
 * pulling up and moving off in Beverley Crescent, and the zebra crossing on Aerospace Boulevard on the way back. Queen's
 * Roundabout, Farnborough Road, Meudon Avenue and Elles Road are driven between them, out and back. Chosen from the map
 * and the published evidence (content/packs/farnborough/ROUTES.md). Scene farnborough-route-2 (OpenStreetMap). A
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
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};
const SLOW_MIRROR:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};
const SPED_UP:Fault={level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
  message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the office buildings on the corner hide Aerospace Boulevard to the right until there.)
  'hercules-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-630.8,917.5)},when:{actor:'aerospace-car',at:p(-652.1,927.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Hercules Way, at the edge of Aerospace Boulevard.'}},
  // (At the line: the island's planting hides the traffic coming round from Farnborough Road north until there.)
  'pinehurst-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(614.1,-793)},when:{actor:'pinehurst-car',at:p(628.8,-810.5)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of Pinehurst Roundabout.'}},
  // (At the line: the island's trees hide the traffic coming round from Westmead until there.)
  'sulzers-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(254.6,-790.8)},when:{actor:'sulzers-car',at:p(248.1,-813.4)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of Sulzers Roundabout.'}},
  // (At the line: the island hides the traffic coming round from Arrow Road until there.)
  'meadowgate-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-589.9,-269.6)},when:{actor:'meadowgate-car',at:p(-607.3,-277.8)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of Meadowgate Roundabout.'}},
  // (At the line: the hedges on the corner hide Eelmoor Road until there.)
  'arrow-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-658,-412.6)},when:{actor:'eelmoor-car',at:p(-643.1,-423.1)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'aerospace-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-234,853.8)},when:{actor:'zebra-pedestrian',at:p(-256.3,863.3)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Aerospace Boulevard, the zebra crossing just ahead.'}}
};

export const FARNBOROUGH_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'farnborough-2',
  title:'Farnborough: Pinehurst, Sulzers and Meadowgate',
  scene:'farnborough-route-2',
  briefing:'Farnborough, Pinehurst, Sulzers and Meadowgate: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the test centre's car park, on its aisle, facing the way out.
  start:{x:-604.5,z:826,headingDeg:180},
  // The car park aisle and the way out to Hercules Way, Hercules Way south to Aerospace Boulevard, Aerospace Boulevard
  // and Government House Road east to Queen's Roundabout, Farnborough Road north to Pinehurst Roundabout, Meudon Avenue
  // west to Sulzers Roundabout, Elles Road south-west to Meadowgate Roundabout, Arrow Road north through its
  // mini-roundabouts, Cody Road, round Beverley Crescent, back down Cody Road and Arrow Road to Meadowgate, and back the
  // same way by Elles Road, Meudon Avenue, Farnborough Road, Queen's Roundabout, Government House Road and Aerospace
  // Boulevard to Hercules Way and the way back in.
  through:pts([[-635,900],[-475,913],[25,840],[650,-100],[425,-791],[-300,-449],[-661,-380],[-659,-424],[-670,-535],[-667,-470],[-661,-380],
    [-300,-449],[425,-806],[650,-100],[25,840],[-475,907],[-635,900],[-620,855],[-604.5,826]]),
  // Kept off the kerb on the right coming down Farnborough Road to Queen's Roundabout (the planned line ran along it).
  // (No pull-in to the kerb in Beverley Crescent: it is narrow, and a shift put the car's side on the pavement. The car
  // stops in its lane, as on Leicester's Little Glen Road.)
  // Eased away from the car parked at the left kerb before the Aerospace Boulevard roundabout (back in before the way
  // in), as on route 1.
  // (Those the car's lane made needless are out: tools/centres/needless_shifts.mjs.)
  shifts:[{from:p(-415,903.6),to:p(-401,902.5),left:-.6},
    // (Clear of the bollard at the start of the roundabout's splitter island, out and back, as on route 1.)
    {from:p(-381,900.8),to:p(-378.7,900.1),left:.3},
    // (Off the kerb on the right where Elles Road narrows to one lane south-west of Sulzers Roundabout.)
    {from:p(82,-683),to:p(72,-672),left:.8},{from:p(-673.1,-517.7),to:p(-673.7,-521.8),left:-1.5},{from:p(-380,903.4),to:p(-390.5,904.5),left:.6},
    // (Out from the inside of the bend: the car cuts it, and its middle went over the pavement.)
    
    // In to the kerb for the stop: room for the cyclist to go by.
    {from:p(-762,-713.4),to:p(-754.9,-714.5),left:.3}],
  actors:[
    {id:'aerospace-car',name:'silver car',colour:'#9ca3af',speed:7,waits:true,path:pts(AEROSPACE_CAR)},
    {id:'pinehurst-car',name:'red car',colour:'#dc2626',speed:9,path:pts(PINEHURST_CAR)},
    {id:'sulzers-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(SULZERS_CAR)},
    {id:'meadowgate-car',name:'green car',colour:'#16a34a',speed:8,path:pts(MEADOWGATE_CAR)},
    {id:'eelmoor-car',name:'white car',colour:'#e5e7eb',speed:6,path:pts(EELMOOR_CAR)},
    // Round Beverley Crescent from behind the car at the kerb, past it, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the zebra over Aerospace Boulevard, from the pavement on the car's left across to the central reservation.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-255.1,866.1],[-255.5,865.2],[-256.3,863.3],[-257.1,861.5],[-257.9,859.7],[-258.5,858.4]])}
  ],
  challenges:[
    {
      id:'hercules-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Hercules Way, left on to Aerospace Boulevard',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-638.2,864.8),
      // (Set going close in: the silver car waits at the far end of Aerospace Boulevard, 75 m along to the right.)
      starts:[{actor:'aerospace-car',at:p(-636.5,882.1),delay:0}],
      endAt:p(-607.5,923),
      // The end of Hercules Way, Aerospace Boulevard to the right, where the silver car comes from, and to the left, where
      // it goes.
      // (Kept to until the car is past the end of Shoe Lane on Government House Road: with traffic, pattern 4, the car
      // waiting at the Aerospace Boulevard roundabout's give way line, beside the splitter island's bollard, touched it
      // turning in from standstill; pattern 14, cars coming out of Shoe Lane held the car for good, as on route 1; and
      // through the Boundary Road lights on Farnborough Road: pattern 14, queued beside a car in the other lane, the car
      // stood with its front on the stop line, held by that car, and crept over the line on red when it moved.)
      quietUntil:p(664.2,-419.6),
      laneClear:true,
      quiet:[{x:-631,z:924,radius:12},{x:-655,z:927,radius:24},{x:-605,z:922,radius:20},{x:-365,z:897,radius:24},{x:-165,z:823,radius:22},
        {x:659,z:-372,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-635,890.6)},frame:{yaw:0,pitch:22},state:'On Hercules Way, Aerospace Boulevard ahead.'},
        line:{pause:{kind:'stop',at:p(-630.8,917.5)},when:{actor:'aerospace-car',at:p(-652.1,927.3)},frame:{yaw:-70,pitch:26},state:'At the give way line, Aerospace Boulevard ahead.'},
        clear:{pause:{kind:'stop',at:p(-630.8,917.5)},when:{actor:'aerospace-car',at:p(-604.4,923)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Aerospace Boulevard know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Aerospace Boulevard, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming along Aerospace Boulevard from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming along Aerospace Boulevard from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming along Aerospace Boulevard from its roundabout, and anyone crossing the end of Hercules Way.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and Aerospace Boulevard was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the silver car had gone by and Aerospace Boulevard was clear.'
        }
      ]
    },
    {
      id:'pinehurst-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Farnborough Road at Pinehurst Roundabout, first exit, on to Meudon Avenue',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(670.3,-656.3),
      // (Set going as the car comes up Farnborough Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'pinehurst-car',at:p(670.3,-656.3),delay:0}],
      endAt:p(538.5,-798.7),
      // The way in, the ring's south-east side, where the red car comes round from Farnborough Road north, and Meudon
      // Avenue, where it and the car go.
      quiet:[{x:611,z:-800,radius:12},{x:630,z:-812,radius:14},{x:640,z:-850,radius:18},{x:580,z:-808,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(641.3,-749.9)},frame:{yaw:0,pitch:22},state:'On Farnborough Road, Pinehurst Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(614.1,-793)},when:{actor:'pinehurst-car',at:p(628.8,-810.5)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(614.1,-793)},when:{actor:'pinehurst-car',at:p(573.2,-805.9)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Meudon Avenue.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:SPED_UP}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Meudon Avenue.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round Pinehurst Roundabout from Farnborough Road north, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Farnborough Road north, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone round ahead of you and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone round ahead of you, off along Meudon Avenue.'
        }
      ]
    },
    {
      id:'sulzers-roundabout',
      title:'Roundabout, ahead',
      where:'Meudon Avenue at Sulzers Roundabout, second exit, on to Elles Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(420.7,-785.9),
      // (Set going as the car comes along Meudon Avenue, so it comes round whatever held the car up on the way.)
      starts:[{actor:'sulzers-car',at:p(420.7,-785.9),delay:0}],
      endAt:p(183.1,-761.3),
      // The way in, the ring's north-east side, where the blue car comes round from Westmead, that way in, and Elles Road,
      // where it and the car go.
      quiet:[{x:249,z:-792,radius:12},{x:244,z:-812,radius:14},{x:229,z:-843,radius:16},{x:190,z:-762,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(278.9,-796)},frame:{yaw:0,pitch:22},state:'On Meudon Avenue, Sulzers Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(254.6,-790.8)},when:{actor:'sulzers-car',at:p(248.1,-813.4)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(254.6,-790.8)},when:{actor:'sulzers-car',at:p(237.6,-777.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Pinehurst Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:SPED_UP}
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
              message:'Look right first: at a roundabout you give way to traffic coming round from the right, here from Westmead.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round Sulzers Roundabout from Westmead, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Westmead, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone round ahead of you and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone round ahead of you, off along Elles Road. Signal left once you pass Pinehurst Road.'
        }
      ]
    },
    {
      id:'meadowgate-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Elles Road at Meadowgate Roundabout, fourth exit, on to Arrow Road',
      instruction:'At the roundabout, take the fourth exit, please.',
      instructAt:p(-479.4,-342.9),
      // (Set going as the car comes down Elles Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'meadowgate-car',at:p(-479.4,-342.9),delay:0}],
      endAt:p(-637.8,-320.5),
      // The way in, the ring's north-east side, where the green car comes round from Arrow Road, that way in, and Templer
      // Avenue, where it goes.
      quiet:[{x:-593,z:-265,radius:12},{x:-607,z:-278,radius:14},{x:-625,z:-295,radius:16},{x:-588,z:-238,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-545.8,-302.9)},frame:{yaw:0,pitch:22},state:'On Elles Road, Meadowgate Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-589.9,-269.6)},when:{actor:'meadowgate-car',at:p(-607.3,-277.8)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-589.9,-269.6)},when:{actor:'meadowgate-car',at:p(-589.9,-241.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the fourth exit',
              message:'Signal right on the way in: your exit, Arrow Road, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are leaving at the first exit, Templer Avenue: the drivers waiting there would pull out expecting it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:SPED_UP}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the fourth exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round from Arrow Road, on your right, was going on past your way in. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Arrow Road, on your right, was going on past your way in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off into Templer Avenue and nothing more was coming round: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off into Templer Avenue.'
        }
      ]
    },
    {
      id:'arrow-mini',
      title:'Mini-roundabout, ahead',
      where:'Arrow Road at the Eelmoor Road mini-roundabout, ahead along Arrow Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-643.1,-343.5),
      // (Set going as the car comes up Arrow Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'eelmoor-car',at:p(-643.1,-343.5),delay:0}],
      endAt:p(-668.6,-455.5),
      // The mini-roundabout, Eelmoor Road, where the white car comes from, Kempton Court, where it goes, and the Brook
      // Gardens mini-roundabout just beyond.
      // (Kept to until the car is on Beverley Crescent: with traffic and Skip ahead, a car coming out of Beverley Crescent
      // met the car face to face in its mouth.)
      quietUntil:p(-790.4,-687.5),
      // (And Arrow Road beyond: a car waiting nearer was in the junction by the time the car had stopped.)
      quiet:[{x:-659,z:-424,radius:12},{x:-638,z:-423,radius:20},{x:-682,z:-419,radius:16},{x:-664,z:-455,radius:12},{x:-660,z:-478,radius:20},{x:-678,z:-628,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-653.6,-392.5)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-658,-412.6)},when:{actor:'eelmoor-car',at:p(-643.1,-423.1)},frame:{yaw:-40,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-658,-412.6)},when:{actor:'eelmoor-car',at:p(-676.1,-419.6)},frame:{yaw:-5,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A left signal says you are turning into Kempton Court: you are following Arrow Road ahead.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right into Eelmoor Road: you are following the road ahead.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: Arrow Road goes on ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming out of Eelmoor Road, on your right, was going round the mini-roundabout ahead of you, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car from Eelmoor Road, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went round. Look right again, along Eelmoor Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone off into Kempton Court and nothing more was coming out of Eelmoor Road: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone off into Kempton Court.'
        }
      ]
    },
    {
      id:'beverley-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Beverley Crescent, its north side, past the bend',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-790.4,-687.5),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-757.8,-714),
      selfCancel:false,
      // The pull-up, and the stretch of Beverley Crescent behind it.
      quiet:[{x:-758,z:-714,radius:34},{x:-780,z:-708,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-772.6,-711.6)},frame:{yaw:-15,pitch:28},state:'In Beverley Crescent, past the bend.'},
        stopped:{pause:{kind:'stop',at:p(-757.8,-714)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction: drivers coming round the bend or out of Cody Road could not see past you.'}},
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
      id:'beverley-move-off',
      turn:'right',
      title:'Moving off',
      where:'Beverley Crescent, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-757.8,-714),
      // (Set going as the car stops at the kerb, 75 m behind it, round the bend.)
      starts:[{actor:'cyclist',at:p(-757.8,-714),delay:0}],
      endAt:p(-728.4,-718.7),
      quiet:[{x:-758,z:-714,radius:40},{x:-780,z:-708,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-757.8,-714)},when:{actor:'cyclist',at:p(-772.9,-708.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-757.8,-714)},when:{actor:'cyclist',at:p(-740.6,-715.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on round Beverley Crescent, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'aerospace-zebra',
      title:'Zebra crossing',
      where:'Aerospace Boulevard, the zebra crossing east of its roundabout, on the way back',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-159.5,831.4),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-206.6,841.9),delay:0}],
      endAt:p(-280.6,873.6),
      // (The zebra and the approach the car comes along.)
      quiet:[{x:-257,z:862,radius:20},{x:-235,z:854,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-225.8,850.2)},frame:{yaw:0,pitch:22},state:'On Aerospace Boulevard, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-247.8,859.4)},when:{actor:'zebra-pedestrian',at:p(-256.3,863.3)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-247.8,859.4)},when:{actor:'zebra-pedestrian',at:p(-258.5,858.4)},frame:{yaw:0,pitch:30},
          state:'Still at the zebra crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:SLOW_MIRROR},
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
    }
  ]
},BEFORE));
