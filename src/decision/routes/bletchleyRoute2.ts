import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BUCKINGHAM_CAR,CYCLIST,DUNCOMBE_CAR,MINI_CAR,RING_CAR} from './bletchleyRoute2Paths';

/**
 * Bletchley, Princes Way and Findlay Way: eight challenges from the test centre on Wilton Avenue, east into central
 * Bletchley: out of Church Green Road on to Buckingham Road, the Brunel roundabout, right at the Princes Way roundabout,
 * Princes Way's signal crossing, ahead at the Queensway mini-roundabout, pulling up and moving off on Findlay Way, Oliver
 * Road and Osborne Street, right out on to Duncombe Street, Locke Road, back along Buckingham Road and right into Church
 * Green Road for the centre. Chosen from the map and the published evidence (content/packs/bletchley/ROUTES.md).
 * Scene bletchley-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the corner hides Buckingham Road to the west until there.)
  'church-green-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-392.7,160.6)},when:{actor:'emerge-car',at:p(-424.6,177.5)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Church Green Road.'}},
  // (At the line: the island and the bend hide the traffic coming round until there.)
  'princes-way-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(68.1,-292.4)},when:{actor:'ring-car',at:p(89.1,-299.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Princes Way roundabout.'}},
  'princes-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(358.4,-345.9)},lights:'red',when:{actor:'princes-pedestrian',at:p(406.2,-349)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing at 30 mph. The lights are red.'}},
  // (At the line: the buildings on the corner hide Elizabeth Square until there.)
  'queensway-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(564.1,-130.8)},when:{actor:'mini-car',at:p(545.2,-108.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Queensway mini-roundabout.'}},
  // (At the line: the houses on the corner hide Duncombe Street until there.)
  'duncombe-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(117.2,236)},when:{actor:'duncombe-car',at:p(92.1,211.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Osborne Street.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'church-green-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-383.2,169.1)},when:{actor:'oncoming-car',at:p(-413.2,174.1)},frame:{yaw:0,pitch:40,shift:-3},
    state:'Waiting on Buckingham Road to turn right into Church Green Road.'}}
};

export const BLETCHLEY_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bletchley-2',
  title:'Bletchley: Princes Way and Findlay Way',
  scene:'bletchley-route-2',
  briefing:'Bletchley, Princes Way and Findlay Way: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-475.5,z:40.8,headingDeg:196},
  // The car park and way out, Wilton Avenue, Church Green Road, Buckingham Road, the Brunel and Princes Way
  // roundabouts, Princes Way, Findlay Way, Oliver Road, Osborne Street, Duncombe Street, Locke Road, Buckingham Road, Church
  // Green Road and Wilton Avenue back past the test centre's way in.
  through:pts([[-450,110],[-300,140],[-50,30],[52,-150],[200,-333],[406,-347],[506,-306],[546,-180],[450,15],[191,41],[-50,35],[-452,102],[-510,31],[-506,-3]]),
  // Pulled in to the kerb on Findlay Way (no cars parked along it: room for the cyclist to pass).
  shifts:[{from:p(438.3,9.8),to:p(419.4,12),left:0.5}],
  actors:[
    {id:'emerge-car',name:'blue car',colour:'#2563eb',speed:11,path:pts(BUCKINGHAM_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:10,path:pts(RING_CAR)},
    // On the crossing over Princes Way, from the near kerb, late on the lights.
    {id:'princes-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[406.2,-352.8],[406.3,-341.6],[406.5,-339.5]])},
    // (Paced to come to the mini-roundabout as the car stops at the line, as a driver easing up to it would.)
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:9,waits:true,path:pts(MINI_CAR)},
    // Behind the car along Findlay Way, out round it at the kerb, and on into Oliver Road.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'duncombe-car',name:'grey car',colour:'#555b63',speed:9,path:pts(DUNCOMBE_CAR)},
    {id:'oncoming-car',name:'orange car',colour:'#cc5a14',speed:11,path:pts(BUCKINGHAM_CAR)}
  ],
  challenges:[
    {
      id:'church-green-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Church Green Road, left on to Buckingham Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-454.2,99),
      // (Set going as the car comes down Church Green Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(-454.2,99),delay:0}],
      endAt:p(-367.6,161.4),
      // The junction, Buckingham Road to the right, where the blue car comes from, and to the left.
      quiet:[{x:-390,z:166,radius:20},{x:-430,z:178,radius:30},{x:-350,z:156,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-425,124.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Church Green Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-392.7,160.6)},when:{actor:'emerge-car',at:p(-424.6,177.5)},frame:{yaw:-70,pitch:26},state:'At the end of Church Green Road.'},
        clear:{pause:{kind:'stop',at:p(-392.7,160.6)},when:{actor:'emerge-car',at:p(-367.6,161.4)},frame:{yaw:-30,pitch:26},state:'Still at the end of Church Green Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Buckingham Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Buckingham Road, which you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Buckingham Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Buckingham Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming the other way may be turning into Church Green Road, and someone may be crossing its end on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Buckingham Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Buckingham Road was clear.'
        }
      ]
    },
    {
      id:'princes-way-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'V7 Saxon Street at the Princes Way roundabout, second exit on to Princes Way',
      instruction:'At the roundabout, turn right, the second exit, please.',
      instructAt:p(69.3,-234.7),
      // (Set going as the car comes up Saxon Street, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(69.3,-234.7),delay:0}],
      endAt:p(138.6,-331.2),
      quietUntil:p(320,-341),
      // The roundabout's entry, its south side, where the black car comes round from Princes Way, and that road; and Princes Way on to
      // where its two carriageways meet, kept quiet until the car is past it (in traffic, a car coming the other way met it there).
      quiet:[{x:68,z:-298,radius:18},{x:85,z:-300,radius:18},{x:110,z:-316,radius:20},{x:60,z:-325,radius:20},{x:80,z:-345,radius:20},{x:200,z:-330,radius:22},{x:262,z:-335,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(70.5,-264.5)},frame:{yaw:0,pitch:22},state:'Approaching the Princes Way roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(68.1,-292.4)},when:{actor:'ring-car',at:p(89.1,-299.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(68.1,-292.4)},when:{actor:'ring-car',at:p(54.3,-317.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so everyone at it knows you are going round.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from your right was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on round and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on round.'
        }
      ]
    },
    {
      id:'princes-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Princes Way, the signal crossing by North Street',
      instruction:'Follow the road ahead, please.',
      instructAt:p(319.8,-342.8),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'princes-pedestrian',at:p(319.8,-342.8),delay:0}],
      lights:p(406.2,-347.2),
      endAt:p(438.8,-346.3),
      // The crossing, the approach to it, and Princes Way just past it.
      quiet:[{x:406,z:-347,radius:22},{x:370,z:-347,radius:16},{x:440,z:-346,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(358.4,-345.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(398.6,-348.4)},lights:'red',when:{actor:'princes-pedestrian',at:p(406.2,-349)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(398.6,-348.4)},lights:'red',when:{actor:'princes-pedestrian',at:p(406.3,-343.5)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
      id:'queensway-mini',
      title:'Mini-roundabout, ahead',
      where:'Princes Way at the Queensway mini-roundabout, ahead into Findlay Way',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(552.9,-177.2),
      starts:[{actor:'mini-car',at:p(552.9,-177.2),delay:0}],
      endAt:p(578.4,-86.4),
      quietUntil:p(542.9,-2.9),
      // The mini-roundabout, Elizabeth Square to the right, where the red car comes from, Queensway and Findlay Way; and Findlay Way
      // round its bend, kept quiet until the car is past it (in traffic, a car coming the other way met it there).
      quiet:[{x:565,z:-120,radius:16},{x:540,z:-107,radius:20},{x:590,z:-128,radius:18},{x:575,z:-95,radius:14},{x:585,z:-55,radius:20},{x:598,z:-21,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(558.6,-154.3)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(564.1,-130.8)},when:{actor:'mini-car',at:p(545.2,-108.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(564.1,-130.8)},when:{actor:'mini-car',at:p(585.1,-125.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead into Findlay Way: a left signal says you are taking Queensway off to the left.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead into Findlay Way: a right signal says you are going round to the right.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the red car was coming out of Elizabeth Square to it from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming out of Elizabeth Square, on your right, was at the mini-roundabout, going across your way on to Queensway. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming from Elizabeth Square, on your right, was there first, going across in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went across. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Queensway and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the red car had gone.'
        }
      ]
    },
    {
      id:'findlay-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Findlay Way, between Westfield Road and Brooklands Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(459.5,7.3),
      starts:[{actor:'cyclist',at:p(459.5,7.3),delay:0}],
      endAt:p(419.4,12),
      selfCancel:false,
      // The pull-up, and Westfield Road behind it.
      quiet:[{x:419.4,z:12,radius:34},{x:492,z:2,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(438.3,9.8)},frame:{yaw:-15,pitch:28},state:'On Findlay Way at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(419.4,12)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past Westfield Road, well short of Brooklands Road.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Westfield or Brooklands Road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the side roads; mirrors, then signal left.'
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
      id:'findlay-move-off',
      turn:'right',
      title:'Moving off',
      where:'Findlay Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(419.4,12),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(459.5,7.3),delay:0}],
      endAt:p(352,15),
      quiet:[{x:419.4,z:12,radius:50},{x:372,z:16,radius:14}],
      place:{
        check:{pause:{kind:'stop',at:p(419.4,12)},when:{actor:'cyclist',at:p(436.9,9.5)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(419.4,12)},when:{actor:'cyclist',at:p(390.1,15.4)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on along Findlay Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'duncombe-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Osborne Street, right on to Duncombe Street',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(169.4,220.1),
      // (Set going as the car comes along Osborne Street, so it is there whatever held the car up on the way.)
      starts:[{actor:'duncombe-car',at:p(169.4,220.1),delay:0}],
      endAt:p(89.3,213.7),
      // The junction, Duncombe Street to the right, where the grey car comes from, and to the left.
      quiet:[{x:102,z:240,radius:20},{x:85,z:195,radius:30},{x:115,z:270,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(140.6,226.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Osborne Street at 20 mph.'},
        line:{pause:{kind:'stop',at:p(117.2,236)},when:{actor:'duncombe-car',at:p(92.1,211.3)},frame:{yaw:-60,pitch:28},state:'At the end of Osborne Street.'},
        clear:{pause:{kind:'stop',at:p(117.2,236)},when:{actor:'duncombe-car',at:p(107.3,249.7)},frame:{yaw:-20,pitch:28},state:'Still at the end of Osborne Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Duncombe Street knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Duncombe Street, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming down Duncombe Street from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming down Duncombe Street from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Duncombe Street was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone by and Duncombe Street was clear.'
        }
      ]
    },
    {
      id:'church-green-turn',
      turn:'right',
      title:'Right turn into a side road',
      where:'Buckingham Road, right into Church Green Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-303.5,146.3),
      // (Set going as the car comes along Buckingham Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-303.5,146.3),delay:0}],
      endAt:p(-407.5,145.6),
      // The junction, Buckingham Road to the west where the orange car comes from, and Church Green Road.
      quiet:[{x:-388,z:168,radius:20},{x:-430,z:178,radius:34},{x:-405,z:148,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-340.7,157.4)},frame:{yaw:0,pitch:20},state:'On Buckingham Road, the turn into Church Green Road ahead.'},
        centre:{pause:{kind:'stop',at:p(-383.2,169.1)},when:{actor:'oncoming-car',at:p(-413.2,174.1)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Church Green Road.'},
        clear:{pause:{kind:'stop',at:p(-383.2,169.1)},when:{actor:'oncoming-car',at:p(-361.8,159.9)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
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
              message:'The orange car coming along Buckingham Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the orange car coming along Buckingham Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Church Green Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Church Green Road is clear to turn into, then go: the orange car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
