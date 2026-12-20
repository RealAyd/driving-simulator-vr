import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {LETCHMORE_CAR,PASS_CAR,PRIMETT_CAR,PRIMETT_CYCLIST} from './stevenageRoute2Paths';

/**
 * Stevenage, Sish Lane and Haycroft Road: eight challenges from the test centre car park on Primett Road: right out of
 * the car park with a cyclist coming up Primett Road, the Sish Lane lights with someone crossing, left into Barclay
 * Crescent with someone crossing its end, pulling up and moving off on Haycroft Road, left at the Letchmore Road
 * mini-roundabout, the High Street zebra crossing, and left at the end of Drapers Way with a car going past in the far
 * lane. Chosen from the map and the published evidence (content/packs/stevenage/ROUTES.md). Scene stevenage-route-2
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
  // (At the line: the buildings beside the way out hide Primett Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-527.4,-139.8)},when:{actor:'primett-cyclist',at:p(-515.5,-122.0)},frame:{yaw:60,pitch:40,shift:4},
    state:'At the end of the car park\'s way out, at the edge of Primett Road.'}},
  'sish-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(8.5,128.3)},lights:'red',when:{actor:'sish-pedestrian',at:p(42.0,123.5)},frame:{yaw:0,pitch:44,shift:-3},
    state:'On Sish Lane, the crossing lights just ahead, at red.'}},
  // (Where the car waits: on Sish Lane, short of the turn, the person crossing the end of Barclay Crescent in view.)
  'barclay-left':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(518.5,91.9)},when:{actor:'barclay-pedestrian',at:p(528.0,85.8)},frame:{yaw:-10,pitch:36,shift:2},
    state:'On Sish Lane, about to turn left into Barclay Crescent. Someone is crossing its end.'}},
  // (At the line: the houses on the corner hide Letchmore Road to the right until there.)
  'haycroft-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-175.8,-114.4)},when:{actor:'letchmore-car',at:p(-183.9,-122.0)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'high-street-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-362.2,35.2)},when:{actor:'zebra-pedestrian',at:p(-382.7,16.4)},panel:'right',frame:{yaw:-20,pitch:44,shift:2},
    state:'Coming round the bend on to High Street, the zebra crossing just ahead.'}}
};

export const STEVENAGE_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'stevenage-2',
  title:'Stevenage: Sish Lane and Haycroft Road',
  scene:'stevenage-route-2',
  briefing:'Stevenage, Sish Lane and Haycroft Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-534.8,z:-151.0,headingDeg:178},
  // The car park's aisle and way out, Primett Road south to the Lytton Way roundabout, Trinity Road and Sish Lane east,
  // Barclay Crescent north, Haycroft Road west to the Letchmore Road mini-roundabout, Letchmore Road south-west through
  // the Pound Avenue mini-roundabout, High Street north, Drapers Way, Primett Road, and back into the car park.
  through:pts([[-490.0,-30.0],[-200.0,135.0],[200.0,128.0],[530.0,90.0],[505.0,-60.0],[420.0,-231.0],[100.0,-175.0],[-130.0,-131.0],[-240.0,-45.0],[-340.0,37.0],[-404.0,-60.0],[-500.0,-195.0],[-527.0,-139.5],[-530.0,-130.0],[-533.0,-95.0]]),
  shifts:[
    // Round the Pound Avenue mini-roundabout to the third exit: 0.7 m tighter, clear of the speed limit sign's post on
    // the way off (as route 1 there).
    {from:p(-301.5,44.0),to:p(-312.0,40.0),left:-.7}
  ],
  // (No pull-in to the kerb for the stop on Haycroft Road: the car stops in its lane, and the blue car goes out round it.)
  actors:[
    {id:'primett-cyclist',name:'cyclist',colour:'#15803d',speed:5,kind:'cyclist',path:pts(PRIMETT_CYCLIST)},
    // On the signal crossing over Sish Lane, from the far pavement across to the near one.
    {id:'sish-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[41.9,119.5],[41.95,121.5],[42.0,123.5],[42.03,125.0],[42.06,126.8],[42.1,128.5],[42.15,130.5],[42.2,132.5],[42.2,134.0]])},
    // Along Sish Lane's pavement, across the end of Barclay Crescent from east to west.
    {id:'barclay-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[537.0,86.5],[535.0,86.4],[533.0,86.2],[531.0,86.0],[529.0,85.9],[528.0,85.8],[526.0,85.7],[524.0,85.6],[522.0,85.5],[520.5,85.5]])},
    {id:'pass-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(PASS_CAR)},
    {id:'letchmore-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(LETCHMORE_CAR)},
    // On the zebra crossing over High Street, from the far side across to the near one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-378.9,15.1],[-380.8,15.7],[-382.7,16.4],[-384.6,17.0],[-385.5,17.3],[-386.5,17.6],[-388.4,18.3],[-390.3,18.9]])},
    {id:'primett-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(PRIMETT_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The way out of the test centre car park, right on to Primett Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(-534.8,-151.0),
      starts:[{actor:'primett-cyclist',at:p(-534.8,-151.0),delay:0}],
      endAt:p(-513.6,-121.3),
      // The end of the way out, Primett Road to the left, where the cyclist comes from, and to the right, where it goes.
      quiet:[{x:-525,z:-141,radius:14},{x:-512,z:-108,radius:26},{x:-528,z:-168,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-535.0,-145.0)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre car park.'},
        line:{pause:{kind:'stop',at:p(-527.4,-139.8)},when:{actor:'primett-cyclist',at:p(-515.5,-122.0)},frame:{yaw:60,pitch:26},state:'At the edge of Primett Road.'},
        clear:{pause:{kind:'stop',at:p(-527.4,-139.8)},when:{actor:'primett-cyclist',at:p(-525.8,-168.4)},frame:{yaw:-30,pitch:26},state:'Still at the edge of Primett Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so everyone on Primett Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:[],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right','look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking both ways',
              message:'Look both ways first: turning right, you cross the near lane of Primett Road and join the far one.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the cyclist',
              message:'The cyclist coming up Primett Road from the right was close, in the near lane you cross. A cyclist needs the same gap as a car. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the cyclist\'s way',
              message:'You could already see the cyclist coming: creeping forward only puts the front of the car in their way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the cyclist coming up Primett Road from the right was close, in the near lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the cyclist went by. Look again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The cyclist had gone by and Primett Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the cyclist had gone by and Primett Road was clear both ways.'
        }
      ]
    },
    {
      id:'sish-crossing',
      title:'Pedestrian crossing at the lights',
      where:'Sish Lane, the signal crossing past Pike End',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-62.9,134.9),
      starts:[{actor:'sish-pedestrian',at:p(-42.1,133.0),delay:0}],
      lights:p(37.2,127.2),
      endAt:p(68.1,123.5),
      // (And Sish Lane on to Barclay Crescent, past the cars parked on its far side, kept clear until the car is there:
      // with traffic, a car coming the other way out round them met the car with no room to pass.)
      quietUntil:p(464.8,94.3),
      quiet:[{x:42,z:127,radius:20},{x:5,z:130,radius:22},{x:80,z:123,radius:18},{x:330,z:107,radius:30},{x:400,z:101,radius:30},{x:465,z:96,radius:28}],
      place:{
        approach:{pause:{kind:'moving',at:p(-3.4,129.7)},lights:'red',frame:{yaw:0,pitch:24},state:'On Sish Lane, the crossing lights ahead, at red.'},
        line:{pause:{kind:'stop',at:p(32.3,126.4)},lights:'red',when:{actor:'sish-pedestrian',at:p(42.03,125.0)},frame:{yaw:0,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(32.3,126.4)},lights:'red',when:{actor:'sish-pedestrian',at:p(42.2,132.5)},frame:{yaw:0,pitch:30},state:'Still at the lights.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing lights on Sish Lane were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead: a left signal tells the person crossing, and the drivers behind, that you are turning or pulling in.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing lights were red, with someone crossing.'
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
      id:'barclay-left',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Sish Lane, left into Barclay Crescent',
      instruction:'Take the next road on the left, please.',
      instructAt:p(464.8,94.3),
      starts:[{actor:'barclay-pedestrian',at:p(464.8,94.3),delay:0}],
      endAt:p(524.1,63.8),
      quiet:[{x:530,z:92,radius:18},{x:528,z:70,radius:18},{x:500,z:93,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(494.6,92.7)},frame:{yaw:0,pitch:22},state:'On Sish Lane, Barclay Crescent ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(518.5,91.9)},when:{actor:'barclay-pedestrian',at:p(528.0,85.8)},frame:{yaw:-10,pitch:32},state:'Stopped on Sish Lane, short of the turn.'},
        clear:{pause:{kind:'stop',at:p(518.5,91.9)},when:{actor:'barclay-pedestrian',at:p(520.5,85.5)},frame:{yaw:-30,pitch:32},state:'Still stopped, short of the turn.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the drivers behind and the person crossing know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Take a turn at a speed you can stop from: someone was crossing the end of Barclay Crescent.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go','horn'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into Barclay Crescent, the way you are turning, first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'Someone was crossing the end of Barclay Crescent, in the lane you were turning into. People already crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: someone was crossing the end of Barclay Crescent, in the lane you were turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Barclay Crescent',
              message:'Before you turn, look into Barclay Crescent again: is anyone else stepping out?'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across, on the far pavement: this was the time to turn.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into Barclay Crescent again, then turn: the pedestrian was across.'
        }
      ]
    },
    {
      id:'haycroft-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Haycroft Road, past Barclay Crescent',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(504.1,-210.9),
      starts:[],
      selfCancel:false,
      endAt:p(444.0,-224.3),
      quiet:[{x:444,z:-224,radius:40},{x:480,z:-217,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(479.4,-217.6)},frame:{yaw:-15,pitch:28},state:'On Haycroft Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(444.0,-224.3)},frame:{yaw:20,pitch:30},state:'Stopped at the side of the road.'}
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
              message:'Never stop within 10 metres of a junction: drivers turning in from Barclay Crescent could not see past you.'}},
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
      id:'haycroft-move-off',
      turn:'right',
      title:'Moving off',
      where:'Haycroft Road, from the side of the road',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(444.0,-224.3),
      starts:[{actor:'pass-car',at:p(444.0,-224.3),delay:0}],
      endAt:p(420.9,-231.0),
      quiet:[{x:444,z:-224,radius:40},{x:480,z:-217,radius:30},{x:405,z:-233,radius:24}],
      place:{
        check:{pause:{kind:'stop',at:p(444.0,-224.3)},when:{actor:'pass-car',at:p(462.0,-222.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the side of the road.'},
        clear:{pause:{kind:'stop',at:p(444.0,-224.3)},when:{actor:'pass-car',at:p(420.9,-231.0)},frame:{yaw:-170,pitch:26},
          state:'Still stopped at the side of the road.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the blue car',
              message:'The blue car was just behind you, pulling out to come past. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirrors, signal and blind spot, then wait: the blue car was coming past.'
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
              message:'The blue car had gone by, on along Haycroft Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the blue car had gone by.'
        }
      ]
    },
    {
      id:'haycroft-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Haycroft Road at the Letchmore Road mini-roundabout, left down Letchmore Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-84.0,-135.6),
      starts:[{actor:'letchmore-car',at:p(-122.2,-133.2),delay:0}],
      endAt:p(-198.3,-95.7),
      quiet:[{x:-188,z:-114,radius:16},{x:-168,z:-150,radius:26},{x:-205,z:-88,radius:20},{x:-222,z:-66,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-150.5,-123.5)},frame:{yaw:0,pitch:22},state:'On Haycroft Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-175.8,-114.4)},when:{actor:'letchmore-car',at:p(-183.9,-122.0)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-175.8,-114.4)},when:{actor:'letchmore-car',at:p(-211.4,-76.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the way in: you are taking the first exit, down Letchmore Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the mini-roundabout',
              message:'Approach a mini-roundabout at a speed you can stop from at the line: Letchmore Road comes in from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: you are taking the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Letchmore Road from the right was close, crossing the mini-roundabout into the road you were taking. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Letchmore Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone on down Letchmore Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone on down Letchmore Road, ahead of you.'
        }
      ]
    },
    {
      id:'high-street-zebra',
      title:'Zebra crossing',
      where:'High Street, the zebra crossing by Letchmore Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-332.8,36.6),
      starts:[{actor:'zebra-pedestrian',at:p(-332.8,36.6),delay:0}],
      endAt:p(-391.8,0.5),
      quiet:[{x:-385,z:17,radius:18},{x:-370,z:32,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-362.2,35.2)},frame:{yaw:-20,pitch:22},state:'Coming round the bend on to High Street, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-381.3,24.1)},when:{actor:'zebra-pedestrian',at:p(-385.5,17.3)},frame:{yaw:0,pitch:30},state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-381.3,24.1)},when:{actor:'zebra-pedestrian',at:p(-390.3,18.9)},frame:{yaw:0,pitch:30},state:'Still at the zebra crossing.'}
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
              message:'Someone was on the zebra crossing just round the bend. Slow down in good time to stop for them.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a zebra crossing',
              message:'The pedestrian was on the zebra. Speeding up to get over first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'zebra'},
          explain:'Interior mirror, then slow down: someone was crossing on the zebra just round the bend.'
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
      id:'drapers-left',
      turn:'left',
      title:'Emerging left',
      where:'The end of Drapers Way, left on to Primett Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-475.5,-200.5),
      starts:[{actor:'primett-car',at:p(-475.5,-200.5),delay:0}],
      endAt:p(-525.6,-172.0),
      quiet:[{x:-529,z:-183,radius:16},{x:-524,z:-160,radius:22},{x:-540,z:-215,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-489.7,-195.9)},frame:{yaw:0,pitch:22},state:'On Drapers Way, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-520.9,-185.4)},when:{actor:'primett-car',at:p(-525.8,-168.6)},frame:{yaw:-20,pitch:30},state:'At the end of Drapers Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Primett Road know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the junction',
              message:'Come to the end of the road at a speed you can stop from at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:[],
          rules:[
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go: the traffic in the lane you join, the near lane of Primett Road, comes from the right.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'The silver car coming from the left was going straight on in the far lane, not turning across you. Nothing was coming from the right: there was no one to give way to.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'feedback',heading:'Progress - undue hesitation',title:'Crept when it was clear',
              message:'The way was clear: there was nothing to creep out for. Go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways, then go: nothing was coming from the right, and the silver car from the left was going straight on in the far lane, past you.'
        }
      ]
    }
  ]
},BEFORE));
