import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,ONCOMING_CAR,RING_CAR} from './prestonRoute2Paths';

/**
 * Preston route 2, Riversway and Mariners Way: eight challenges from the test centre: left out of Hardy Close on to
 * Chain Caul Way, right at the Nelson Way roundabout, right at the lights on to Riversway, over the signal crossing past
 * the Pedders Way lights, right at the Port Way lights, the Port Way roundabout, pulling up and moving off on Mariners
 * Way, the Navigation Way roundabout, right into Chain Caul Way and left into Chain Caul Road by the test centre. Chosen
 * from the map and the published evidence (content/packs/preston/ROUTES.md). Scene preston-route-2 (OpenStreetMap). A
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
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the roundabout's island and the houses on Nelson Way hide the traffic coming round until there.)
  'nelson-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1106.5,299.3)},when:{actor:'ring-car',at:p(-1117.7,288.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Nelson Way roundabout.'}},
  'pedders-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-43.1,-42.9)},lights:'red',when:{actor:'pedders-pedestrian',at:p(24.8,-43.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing past the Pedders Way lights. The lights are red.'}},
  'port-way-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(794.6,-25.4)},lights:'red',frame:{yaw:0,pitch:40,shift:-3},
    state:'Approaching the Port Way lights on red.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'chain-caul-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-103.2,122.7)},when:{actor:'oncoming-car',at:p(-136.7,131.1)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Navigation Way to turn right into Chain Caul Way.'}},
  // (Waiting to turn: the pedestrian is already crossing the end of Chain Caul Road.)
  'chain-caul-road-turn':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(-546.7,147.1)},when:{actor:'mouth-pedestrian',at:p(-557,152.2)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'Waiting on Chain Caul Way to turn left into Chain Caul Road.'}}
};

export const PRESTON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'preston-2',
  title:'Preston: Riversway and Mariners Way',
  scene:'preston-route-2',
  briefing:'Preston, Riversway and Mariners Way: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-757.39,z:212.01,headingDeg:324.39},
  // Hardy Close, Chain Caul Way west, the Nelson Way roundabout, Nelson Way, Riversway and Watery Lane east past the
  // Pedders Way lights, Port Way, its roundabout, Mariners Way, the Navigation Way roundabout, Navigation Way, Chain Caul
  // Way west and into Chain Caul Road.
  through:pts([[-950,282],[-1112,177],[-818,36],[-379,-38],[344,-62],[600,-45],[851,40],[745,41],[566,-28],[316,97],[122,99],[-56,115],
    [-215,38],[-503,142],[-616,200]]),
  // Nelson Way's end at Riversway, from before the car comes round to it: two everyday cars met there nose to nose, and all of Nelson Way stood behind them.
  clear:[{x:-1111,z:118,radius:22,from:p(-950,282),to:p(-1111,118)}],
  // Pulled in to the kerb on Mariners Way (no cars parked along it: room for the cyclist to pass).
  shifts:[{from:p(-141.1,32.3),to:p(-143.7,27),left:-.6},{from:p(280.7,99.9),to:p(249.7,101.4),left:.35}],
  actors:[
    {id:'leave-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(LEAVE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // On the crossing past the Pedders Way lights, from the left-hand kerb across the car's lane to the central reserve.
    {id:'pedders-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[24.8,-46.8],[24.8,-39.6],[27.5,-39.6]])},
    // Behind the car along Mariners Way, past it at the kerb, and on towards the Navigation Way roundabout.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)},
    // Along Chain Caul Way's footway, across the end of Chain Caul Road.
    {id:'mouth-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-555.8,152.1],[-575,153.2]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre',
      where:'Hardy Close, the test centre\'s way out, left on to Chain Caul Way',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(-757.4,212),
      // (Set going as the car moves off, so it comes along Chain Caul Way as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(-757.4,212),delay:0}],
      endAt:p(-830.9,211.1),
      // The way out, Chain Caul Way to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-779,z:180,radius:16},{x:-750,z:160,radius:22},{x:-712,z:136,radius:24},{x:-815,z:200,radius:22}],
      place:{
        line:{pause:{kind:'stop',at:p(-777.8,183.5)},when:{actor:'leave-car',at:p(-762.8,164.6)},frame:{yaw:-60,pitch:32},
          state:'At the end of Hardy Close, at the edge of Chain Caul Way.'},
        clear:{pause:{kind:'stop',at:p(-777.8,183.5)},when:{actor:'leave-car',at:p(-802.2,192.1)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Chain Caul Way.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the lane whose traffic comes from the right, along Chain Caul Way.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Chain Caul Way know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Chain Caul Way from the right was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the blue car coming from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: something may be overtaking the parked cars on Chain Caul Way towards you.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Chain Caul Way was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Chain Caul Way was clear.'
        }
      ]
    },
    {
      id:'nelson-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Chain Caul Way at the Nelson Way roundabout, right (third exit) on to Nelson Way',
      instruction:'At the roundabout, turn right, the third exit, please.',
      instructAt:p(-1034.5,306.7),
      // (Set going as the car comes along Chain Caul Way: paced to come round as the car stops at the line.)
      starts:[{actor:'ring-car',at:p(-1034.5,306.7),delay:0}],
      endAt:p(-1118.5,247.5),
      // The entry, the roundabout, Nelson Way, where the black car comes from, and Nelson Road, where it goes.
      quiet:[{x:-1128,z:296,radius:24},{x:-1114,z:230,radius:26},{x:-1140,z:350,radius:22},{x:-1170,z:302,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1079,300.8)},frame:{yaw:0,pitch:22},state:'Approaching the Nelson Way roundabout.'},
        line:{pause:{kind:'stop',at:p(-1106.5,299.3)},when:{actor:'ring-car',at:p(-1117.7,288.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1106.5,299.3)},when:{actor:'ring-car',at:p(-1124.8,315.9)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving at Nelson Road or Chain Caul Way.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Nelson Way, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Nelson Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Nelson Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Nelson Road.'
        }
      ]
    },
    {
      id:'pedders-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Watery Lane, the signal crossing past the Pedders Way lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-71.3,-42.7),
      // (Set going as the car comes along Riversway, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'pedders-pedestrian',at:p(-71.3,-42.7),delay:0}],
      lights:p(22,-43),
      endAt:p(58.6,-45.6),
      // The crossing, the approach to it through the junction, and Watery Lane past it.
      quiet:[{x:25,z:-43,radius:16},{x:-15,z:-41,radius:14},{x:55,z:-45,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-43.1,-42.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Pedders Way lights.'},
        line:{pause:{kind:'stop',at:p(-12.9,-42.7)},lights:'red',when:{actor:'pedders-pedestrian',at:p(24.8,-43.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the line before the junction, the crossing beyond it.'},
        clear:{pause:{kind:'stop',at:p(-12.9,-42.7)},lights:'red',when:{actor:'pedders-pedestrian',at:p(24.8,-40.4)},frame:{yaw:0,pitch:30},
          state:'Still at the line.'}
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
              message:'The lights were red and the pedestrian was crossing ahead. The examiner had to stop the car.'}},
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
      id:'port-way-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Watery Lane at the Port Way lights, right into Port Way',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(754.6,-25.4),
      starts:[],
      // (All the set held green once it changes: the right turn crosses the westbound carriageway at a second signal,
      // in the same set, which otherwise stays red for as long as the first is held green.)
      lights:p(829.7,-29.9),lightsAll:true,
      endAt:p(851.6,22.9),
      // The junction, Port Way, and Watery Lane both ways.
      quiet:[{x:840,z:-28,radius:24},{x:851,z:10,radius:20},{x:800,z:-22,radius:18},{x:880,z:-40,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(794.6,-25.4)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Port Way lights on red.'},
        line:{pause:{kind:'stop',at:p(825.4,-29)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(825.4,-29)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were green and Port Way was clear: this was the time to go.'}}
          ],
          accepted:[['mirror-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Right mirror, then go, giving way to anyone coming towards you: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'mariners-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Mariners Way, on the straight west of the Port Way roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(340.6,97),
      starts:[{actor:'cyclist',at:p(340.6,97),delay:0}],
      endAt:p(249.7,101.4),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:250,z:101,radius:34},{x:290,z:99,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(290.7,99.7)},frame:{yaw:-15,pitch:28},state:'On Mariners Way.'},
        stopped:{pause:{kind:'stop',at:p(249.7,101.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the entrances to the yards.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction or across an entrance: lorries coming out of the yards could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the entrances; mirrors, then signal left.'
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
      id:'mariners-move-off',
      turn:'right',
      title:'Moving off',
      where:'Mariners Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(249.7,101.4),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(340.6,97),delay:0}],
      endAt:p(180.8,104.2),
      quiet:[{x:250,z:101,radius:50},{x:180,z:104,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(249.7,101.4)},when:{actor:'cyclist',at:p(264.6,99.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(249.7,101.4)},when:{actor:'cyclist',at:p(222.8,103.6)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Mariners Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'chain-caul-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Navigation Way, right into Chain Caul Way',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-53.9,115),
      // (Set going before the direction is given, so it comes along Navigation Way as the car comes up to wait.)
      starts:[{actor:'oncoming-car',at:p(1.5,107.7),delay:0}],
      endAt:p(-128.2,73.6),
      // The junction, Navigation Way to the south-west, where the grey car comes from, and Chain Caul Way.
      quiet:[{x:-111,z:123,radius:20},{x:-160,z:138,radius:26},{x:-125,z:85,radius:16},{x:-75,z:117,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-73.7,117.9)},frame:{yaw:0,pitch:20},state:'On Navigation Way.'},
        centre:{pause:{kind:'stop',at:p(-103.2,122.7)},when:{actor:'oncoming-car',at:p(-136.7,131.1)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Chain Caul Way.'},
        clear:{pause:{kind:'stop',at:p(-103.2,122.7)},when:{actor:'oncoming-car',at:p(-82.9,116)},frame:{yaw:40,pitch:32},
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
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car coming along Navigation Way towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Navigation Way towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Chain Caul Way',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Chain Caul Way is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'chain-caul-road-turn',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Chain Caul Way, left into Chain Caul Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-483.3,137),
      starts:[{actor:'mouth-pedestrian',at:p(-483.3,137),delay:0}],
      endAt:p(-565.8,170.4),
      // The end of Chain Caul Road, and Chain Caul Way past it.
      quiet:[{x:-558,z:152,radius:20},{x:-580,z:160,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-521.7,147.9)},frame:{yaw:0,pitch:22},state:'On Chain Caul Way, Chain Caul Road ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(-546.7,147.1)},when:{actor:'mouth-pedestrian',at:p(-556,152.2)},frame:{yaw:10,pitch:30},
          state:'Waiting to turn left into Chain Caul Road.'},
        clear:{pause:{kind:'stop',at:p(-546.7,147.1)},when:{actor:'mouth-pedestrian',at:p(-569,152.9)},frame:{yaw:10,pitch:30},
          state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time for Chain Caul Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors (a cyclist could be on your left), then signal left for Chain Caul Road.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'The pedestrian was crossing the end of Chain Caul Road. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Chain Caul Road, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Chain Caul Road',
              message:'Before you turn, look into Chain Caul Road again: someone else may be about to cross.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Chain Caul Road was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Chain Caul Road again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
