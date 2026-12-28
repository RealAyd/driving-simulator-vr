import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,FORDE_CAR,MINI_CAR,QUAY_PEDESTRIAN,QUEEN_CAR,ZEBRA_PEDESTRIAN} from './newtonAbbotRoute1Paths';

/**
 * Newton Abbot, Torquay Road and Queen Street: eight challenges on a loop from the test centre on Brunel Road: right at the lights on to Torquay Road, the zebra crossing on Station Road, right off Queen Street into Chapel Road across oncoming traffic, someone stepping out on Quay Road, right out of Quay Road on to Forde Road, right at the Brunel Road mini-roundabout, and pulling up and moving off on Brunel Road. Chosen from the map and the published evidence (content/packs/newton-abbot/ROUTES.md). Scene newton-abbot-route-1
 * (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'torquay-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(10.1,300.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Brunel Road. They are red.'}},
  'station-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-174.5,-37.4)},when:{actor:'zebra-pedestrian',at:p(-177.7,-69.1)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Station Road, the crossing just ahead.'}},
  'chapel-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-366.7,-171.5)},when:{actor:'queen-car',at:p(-403.7,-176.6)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Queen Street to turn right into Chapel Road.'}},
  'forde-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(51.6,-353.2)},when:{actor:'forde-car',at:p(53.8,-322.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Quay Road, at the edge of Forde Road.'}},
  'brunel-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(184.4,-201.4)},when:{actor:'mini-car',at:p(193.5,-178.3)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}}
};

export const NEWTON_ABBOT_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'newton-abbot-1',
  title:'Newton Abbot: Torquay Road and Queen Street',
  scene:'newton-abbot-route-1',
  briefing:'Newton Abbot, Torquay Road and Queen Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:51.27,z:209.68,headingDeg:204},
  through:pts([[-120,315],[-212,255],[-172,50],[-250,-150],[-345,-212],[-200,-198],[-12,-273],[50,-286],[150,-203],[150,0],[33,246]]),
  // (At the lights the way down Brunel Road narrows to one lane past a lamp column on its left: kept to the middle of
  // that lane, clear of the island on its right. And pulled in to the kerb to stop.)
  shifts:[{from:p(2.8,311.6),to:p(-3.3,328.4),left:0.8},{from:p(111.9,80.4),to:p(101.5,103.2),left:.5},{from:p(170.8,-200.4),to:p(185.3,-199.9),left:1.3}],
  actors:[
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts(ZEBRA_PEDESTRIAN)},
    {id:'queen-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(QUEEN_CAR)},
    {id:'quay-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(QUAY_PEDESTRIAN)},
    {id:'forde-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(FORDE_CAR),signals:[{from:p(54.6,-328.9),to:p(70.9,-377.1),side:'off'}]},
    {id:'mini-car',name:'white car',colour:'#e5e7eb',speed:7,path:pts(MINI_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'torquay-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Brunel Road, right at the lights on to Torquay Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(47.8,216.9),
      starts:[],
      lights:p(-7.1,339.1),lightsAll:true,
      endAt:p(-52.4,350.5),
      quiet:[{x:-18,z:352,radius:30},{x:6,z:308,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(10.1,300.8)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Brunel Road.'},
        line:{pause:{kind:'stop',at:p(-5.1,335.3)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-5.1,335.3)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time: you are turning right at the lights.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with traffic crossing in front. The examiner had to stop the car.'}}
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
              message:'Green means go only if the way is clear. Check the junction for anyone late through before you move off.'}},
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
      id:'station-zebra',
      title:'Zebra crossing',
      where:'Station Road, the zebra crossing by the station',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-171.9,72.6),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-173.5,6.6),delay:0}],
      endAt:p(-191.3,-100.5),
      // (The zebra and the approach the car comes along; and the junctions on the way to it and on from it, kept to
      // the car until it is on Queen Street past Quay Road: where Station Road's one-way halves meet by Courtenay Park
      // Road, where Station Road meets Queen Street and Courtenay Park, and the Quay Road and Oak Place crossroads.
      // With traffic, cars there stood across each other's way with the car between them, or turned across it.)
      quietUntil:p(-290.7,-160.9),
      quiet:[{x:-180,z:-68,radius:20},{x:-175,z:-32,radius:22},{x:-169,z:122,radius:20},{x:-198,z:-115,radius:18},{x:-283,z:-161,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-174.7,-19.3)},frame:{yaw:0,pitch:24},state:'On Station Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-180.3,-60.3)},when:{actor:'zebra-pedestrian',at:p(-181.4,-67.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-180.3,-60.3)},when:{actor:'zebra-pedestrian',at:p(-185.2,-66.1)},frame:{yaw:0,pitch:30},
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
      id:'chapel-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Queen Street, right into Chapel Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-296.5,-162.2),
      starts:[{actor:'queen-car',at:p(-296.5,-162.2),delay:0}],
      endAt:p(-374.8,-204.5),
      // (Let go once the car is in Chapel Road: held any longer, a car coming out of Quay Terrace stood at its mouth,
      // just short of the circle, where the car turns in next.)
      quietUntil:p(-375.7,-186.6),
      quiet:[{x:-372,z:-212,radius:14},{x:-373,z:-177,radius:22},{x:-345,z:-172,radius:14},{x:-402,z:-178,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-339.8,-169.8)},frame:{yaw:0,pitch:20},state:'On Queen Street.'},
        centre:{pause:{kind:'stop',at:p(-366.7,-171.5)},when:{actor:'queen-car',at:p(-403.7,-176.6)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Chapel Road.'},
        clear:{pause:{kind:'stop',at:p(-366.7,-171.5)},when:{actor:'queen-car',at:p(-326.8,-171.2)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming red car',
              message:'The red car was coming towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Chapel Road',
              message:'Look into Chapel Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Chapel Road is clear, then turn: the red car had gone by.'
        }
      ]
    },
    {
      id:'quay-pedestrian',
      title:'Pedestrian stepping out',
      where:'Quay Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-317.6,-207.8),
      // (Set going from close in: the direction is given well back, before the bridge.)
      starts:[{actor:'quay-pedestrian',at:p(-155.2,-219),delay:0}],
      endAt:p(-39.2,-232.5),
      quiet:[{x:-280.5,z:-202.4,radius:16},{x:-69.9,z:-226.7,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-115.6,-232.2)},when:{actor:'quay-pedestrian',at:p(-70.6,-230.5)},frame:{yaw:0,pitch:28},
          state:'On Quay Road.'},
        held:{pause:{kind:'stop',at:p(-90.8,-231)},when:{actor:'quay-pedestrian',at:p(-69.5,-222.3)},frame:{yaw:0,pitch:26},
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
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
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
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    },
    {
      id:'forde-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Quay Road, right on to Forde Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-31.1,-346.2),
      starts:[{actor:'forde-car',at:p(-31.1,-346.2),delay:0}],
      endAt:p(53.0,-308.9),
      quiet:[{x:57,z:-351,radius:20},{x:54,z:-325,radius:14},{x:66,z:-376,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(21.8,-351.2)},frame:{yaw:0,pitch:22},state:'On Quay Road, Forde Road ahead.'},
        line:{pause:{kind:'stop',at:p(51.6,-353.2)},when:{actor:'forde-car',at:p(53.8,-322.1)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(51.6,-353.2)},when:{actor:'forde-car',at:p(68.3,-376.2)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Forde Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Forde Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Forde Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Forde Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Forde Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'brunel-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Brunel Road at the mini-roundabout, right to stay on Brunel Road',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(124.1,-208.2),
      starts:[{actor:'mini-car',at:p(124.1,-208.2),delay:0}],
      endAt:p(196.0,-173.1),
      // The mini-roundabout, Brunel Road to the south, where the white car comes from and the car goes, and Brunel Road
      // to the east, where the white car goes.
      quiet:[{x:196,z:-196,radius:16},{x:192,z:-168,radius:16},{x:226,z:-195,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(163.6,-202.0)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(184.4,-201.4)},when:{actor:'mini-car',at:p(193.5,-178.3)},frame:{yaw:-40,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(184.4,-201.4)},when:{actor:'mini-car',at:p(229.0,-194.7)},frame:{yaw:-20,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to turn right at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Brunel Road, on your right, was going round the mini-roundabout, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Brunel Road, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone on and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone on.'
        }
      ]
    },
    {
      id:'brunel-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Brunel Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(143.7,12.5),
      starts:[{actor:'cyclist',at:p(143.7,12.5),delay:0}],
      endAt:p(101.5,103.2),
      selfCancel:false,
      quiet:[{x:108,z:90,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(111.9,80.4)},frame:{yaw:-15,pitch:28},state:'On Brunel Road.'},
        stopped:{pause:{kind:'stop',at:p(101.5,103.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the junctions.'}},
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
      id:'brunel-move-off',
      turn:'right',
      title:'Moving off',
      where:'Brunel Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(101.5,103.2),
      starts:[{actor:'cyclist',at:p(143.7,12.5),delay:0}],
      endAt:p(86.6,134.9),
      quiet:[{x:108,z:90,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(101.5,103.2)},when:{actor:'cyclist',at:p(106.1,88.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(101.5,103.2)},when:{actor:'cyclist',at:p(87.4,133.0)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    }
  ]
},BEFORE));
