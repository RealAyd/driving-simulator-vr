import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BEND_CAR,BROADGATE_CAR,CYCLIST,MINI_CAR,ONCOMING_CAR,RING_CAR} from './chaddertonRoute2Paths';

/**
 * Chadderton, Whitegate Lane and Foxdenton Lane: eight challenges from the test centre at 9 Broadgate, Broadway Business
 * Park: right out of the test centre on to Broadgate, ahead at the Broadgate roundabout towards junction 21, left at
 * the Eaves Lane mini-roundabout, the signal crossing on Eaves Lane at the Broadway lights, pulling up and moving off on
 * Foxdenton Lane, left at the bend on to Broadgate from Grimshaw Lane's arm, and right into the test centre across oncoming
 * traffic. Chosen from the map and the published evidence (content/packs/chadderton/ROUTES.md). Scene
 * chadderton-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the fence and the units on the corner hide Broadgate to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-513.5,355.5)},when:{actor:'broadgate-car',at:p(-490,378.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Broadgate.'}},
  // (At the line: the island's planting hides the traffic coming off the M60 slip road until there.)
  'broadgate-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-256.7,581.9)},when:{actor:'ring-car',at:p(-253,601.5)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Broadgate roundabout.'}},
  // (At the line: the houses on the corner hide Thompson Lane until there.)
  'eaves-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(620.8,221.6)},when:{actor:'mini-car',at:p(645.8,234.6)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'eaves-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(534.8,-2.3)},lights:'red',when:{actor:'eaves-pedestrian',at:p(513,-22.6)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Eaves Lane, the crossing at the Broadway lights just ahead, at red.'}},
  // (At the line: the buildings on the corner hide Grimshaw Lane to the right until there.)
  'bend-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-660,-704.7)},when:{actor:'bend-car',at:p(-690.6,-720)},frame:{yaw:-30,pitch:40,shift:-4},
    state:'At the give way line at the bend, Broadgate on the left.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-508.7,346.7)},when:{actor:'oncoming-car',at:p(-478.1,393.4)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Broadgate to turn right into the test centre.'}}
};

export const CHADDERTON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'chadderton-2',
  title:'Chadderton: Whitegate Lane and Foxdenton Lane',
  scene:'chadderton-route-2',
  briefing:'Chadderton, Whitegate Lane and Foxdenton Lane: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-526.92,z:366.28,headingDeg:30.22},
  // The way out of the test centre, Broadgate south to its roundabout, Broadgate east to junction 21, Broadway (the
  // A663) north through the Gorse Street lights to the Whitegate Lane lights, Whitegate Lane east to the mini-roundabout,
  // Eaves Lane north-west to the Broadway lights, across into Foxdenton Lane, Foxdenton Lane north-west to Lydia Becker
  // Way and on west to Grimshaw Lane, Broadgate south, the way in, and the aisle round the car park.
  through:pts([[-508,351],[-375,486],[-262,581],[-175,620],[316,390],[400,299],[549,225],[660,171],[590,50],[525,-13],[444,-90],[191,-319],[18,-600],
    [-289,-698],[-521,-689],[-604,-386],[-618,-100],[-577,137],[-495,369],[-528,367],[-535,320]]),
  // Pulled in to the kerb on Foxdenton Lane (no side roads along this stretch, and room for the cyclist to pass); and
  // 1 m left through the right turn into the way in at the end (as planned, the line turned in before the way in
  // opens out, and the car crossed the pavement at its corner).
  shifts:[{from:p(335.5,-222.9),to:p(321.9,-237.5),left:.5},{from:p(-498.4,364.3),to:p(-505.7,374.2),left:1}],
  actors:[
    {id:'broadgate-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(BROADGATE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:7,path:pts(MINI_CAR)},
    // On the crossing across the mouth of Eaves Lane at the Broadway lights, from the island on the car's right across
    // its lane to the island on its left.
    {id:'eaves-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[514.2,-24.6],[513,-22.6],[511.4,-20],[509.8,-17.4],[508.8,-15.7]])},
    // Along Foxdenton Lane from behind the car at the kerb, past it, and on north-west.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'bend-car',name:'blue car',colour:'#2563eb',speed:10,path:pts(BEND_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:10,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The way out of the test centre, right on to Broadgate',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      // (The start of the car's planned line.)
      instructAt:p(-526.9,366.3),
      // (Set going as the car moves off, so it comes up Broadgate as the car reaches the end.)
      starts:[{actor:'broadgate-car',at:p(-526.9,366.3),delay:0}],
      endAt:p(-484.4,380.2),
      // The end of the way out, Broadgate to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:-510,z:354,radius:14},{x:-487,z:383,radius:26},{x:-525,z:325,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-515.5,357.3)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-513.5,355.5)},when:{actor:'broadgate-car',at:p(-490,378.3)},frame:{yaw:-70,pitch:26},state:'At the edge of Broadgate.'},
        clear:{pause:{kind:'stop',at:p(-513.5,355.5)},when:{actor:'broadgate-car',at:p(-521.9,327.3)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Broadgate.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Broadgate know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Broadgate, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Broadgate from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Broadgate from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Broadgate was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Broadgate was clear both ways.'
        }
      ]
    },
    {
      id:'broadgate-roundabout',
      title:'Roundabout, ahead',
      where:'Broadgate at its roundabout by the M60, second exit, ahead towards junction 21',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-303,543),
      // (Set going as the car comes down Broadgate, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-303,543),delay:0}],
      endAt:p(-170.5,622.1),
      // (Kept to until the car is in Whitegate Lane: with traffic, cars coming down Broadway held the car up for 60 s
      // waiting to turn right at the Whitegate Lane lights, and a car coming on to Broadway by Gorse Street touched it.)
      quietUntil:p(486,236.6),
      // The entry, the roundabout's south and west sides, where the black car comes round off the M60 slip road, the slip
      // road's way in, Gateway Crescent, where the black car goes, and the car's way out towards junction 21; and the
      // stretch of Broadway by Gorse Street and the Whitegate Lane lights.
      quiet:[{x:220,z:485,radius:22},{x:440,z:245,radius:28},{x:462,z:232,radius:18},{x:-266,z:579,radius:14},{x:-250,z:605,radius:18},{x:-262,z:616,radius:16},{x:-300,z:621,radius:20},{x:-185,z:590,radius:16},{x:-172,z:620,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-277.3,567.6)},frame:{yaw:0,pitch:22},state:'On Broadgate, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-256.7,581.9)},when:{actor:'ring-car',at:p(-253,601.5)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-256.7,581.9)},when:{actor:'ring-car',at:p(-206.7,587.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Gateway Crescent.'}},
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
              message:'Look right first: at a roundabout you give way to traffic coming round from the right, here off the M60 slip road too.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout off the M60 slip road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round off the M60 slip road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off into Gateway Crescent and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off into Gateway Crescent. Signal left once you pass Gateway Crescent.'
        }
      ]
    },
    {
      id:'eaves-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Whitegate Lane at the Eaves Lane and Thompson Lane mini-roundabout, left into Eaves Lane',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(555.9,222.4),
      // (Set going as the car comes along Whitegate Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(555.9,222.4),delay:0}],
      endAt:p(652.2,183),
      // The mini-roundabout, Thompson Lane, where the yellow car comes from, and Eaves Lane, where it and the car go.
      quiet:[{x:630,z:224,radius:16},{x:660,z:240,radius:22},{x:645,z:195,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(595.8,220.9)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(620.8,221.6)},when:{actor:'mini-car',at:p(645.8,234.6)},frame:{yaw:-40,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(620.8,221.6)},when:{actor:'mini-car',at:p(643,199.2)},frame:{yaw:10,pitch:36},
          state:'Still at the give way line.'}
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
          explain:'Interior and left mirrors, then signal left for Eaves Lane.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming along Thompson Lane, on your right, was going round the mini-roundabout into Eaves Lane, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car from Thompson Lane, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went round. Look right again, along Thompson Lane, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone up Eaves Lane and nothing more was coming from Thompson Lane: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone up Eaves Lane ahead of you.'
        }
      ]
    },
    {
      id:'eaves-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Eaves Lane, the signal crossing at the Broadway lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(573.8,36.6),
      // (Set going as the car comes down Eaves Lane, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'eaves-pedestrian',at:p(573.8,36.6),delay:0}],
      // (The whole set held green but for the crossing's red: the crossing is mapped as part of the junction's set.)
      lights:p(515,-17.8),lightsAll:true,
      endAt:p(493.3,-39.5),
      // The crossing, the approach to it, and the crossroads with Broadway past it.
      quiet:[{x:511,z:-20,radius:18},{x:535,z:-3,radius:18},{x:496,z:-34,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(534.8,-2.3)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(518.7,-16.1)},lights:'red',when:{actor:'eaves-pedestrian',at:p(511.4,-20)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(518.7,-16.1)},lights:'red',when:{actor:'eaves-pedestrian',at:p(508.8,-15.7)},frame:{yaw:0,pitch:30},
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
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone crossing.'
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
      id:'foxdenton-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Foxdenton Lane, between Broadway and Lydia Becker Way',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(393.2,-153.8),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(321.6,-237.2),
      selfCancel:false,
      // The pull-up, and the stretch of Foxdenton Lane behind it.
      quiet:[{x:322,z:-237,radius:34},{x:348,z:-208,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(348.4,-207.6)},frame:{yaw:-15,pitch:28},state:'On Foxdenton Lane.'},
        stopped:{pause:{kind:'stop',at:p(321.6,-237.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'foxdenton-move-off',
      turn:'right',
      title:'Moving off',
      where:'Foxdenton Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(321.6,-237.2),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(321.6,-237.2),delay:0}],
      endAt:p(297.3,-254.7),
      quiet:[{x:322,z:-237,radius:40},{x:348,z:-208,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(321.6,-237.2)},when:{actor:'cyclist',at:p(335.5,-226.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(321.6,-237.2)},when:{actor:'cyclist',at:p(309.5,-250.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Foxdenton Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'bend-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Grimshaw Lane\'s arm from Foxdenton Lane, left at the bend on to Broadgate',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-596.3,-701.8),
      // (Set going as the car comes along Grimshaw Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'bend-car',at:p(-596.3,-701.8),delay:0}],
      endAt:p(-644.6,-669.5),
      // The bend, Grimshaw Lane west, where the blue car comes from, and Broadgate, where it and the car go.
      quiet:[{x:-664,z:-701,radius:16},{x:-700,z:-721,radius:26},{x:-648,z:-675,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-635.5,-709.8)},frame:{yaw:0,pitch:22},state:'Approaching the bend at the end of Broadgate.'},
        line:{pause:{kind:'stop',at:p(-660,-704.7)},when:{actor:'bend-car',at:p(-690.6,-720)},frame:{yaw:-30,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-660,-704.7)},when:{actor:'bend-car',at:p(-648.2,-674.9)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Broadgate and Grimshaw Lane know where you are going.'}},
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
              message:'Look right first: Broadgate and Grimshaw Lane are the main road, and the traffic coming round the bend from Grimshaw Lane into the lane you join comes from your right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the bend from Grimshaw Lane, on your right, was close, turning into the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round the bend from Grimshaw Lane, on your right, was close, going into the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: up Broadgate, for traffic coming round the bend towards you, and anyone crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and the road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'centre-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Broadgate, right into the test centre',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(-533.6,294.5),
      // (Set going as the car comes down Broadgate, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-533.6,294.5),delay:0}],
      endAt:p(-522,377.5),
      // The way in and the way out beside it, Broadgate ahead, where the silver car comes from, and behind the car, where
      // it goes.
      quiet:[{x:-500,z:362,radius:18},{x:-480,z:392,radius:24},{x:-518,z:335,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-516.7,330.6)},frame:{yaw:0,pitch:20},state:'On Broadgate, the way in ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-508.7,346.7)},when:{actor:'oncoming-car',at:p(-478.1,393.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(-508.7,346.7)},when:{actor:'oncoming-car',at:p(-520,331.1)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming up Broadgate towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming up Broadgate towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the way in',
              message:'Before you turn, look into the way you are turning into (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into the way in, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
