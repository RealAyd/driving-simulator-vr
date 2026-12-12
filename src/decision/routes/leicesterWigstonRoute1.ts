import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEICESTER_CAR,RING_CAR,SAFFRON_CAR,TIGERS_CAR,WESTMINSTER_CAR} from './leicesterWigstonRoute1Paths';

/**
 * Leicester (Wigston), Little Glen Road and the Blaby Bypass: eight challenges from the test centre on Tigers Road, South
 * Wigston: left out of the test centre on to Tigers Road, the signal crossing on St Thomas Road, pulling up and moving
 * off on Little Glen Road, ahead at the Westminster Drive mini-roundabout, the third exit at the Blaby Bypass roundabout,
 * right off Leicester Road into Hillsborough Road, and right out of Sturdee Road on to Saffron Lane on the way back.
 * Chosen from the map and the published evidence (content/packs/leicester-wigston/ROUTES.md). Scene
 * leicester-wigston-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the units and the fence on the corner hide Tigers Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(678.2,89.6)},when:{actor:'tigers-car',at:p(652,101.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Tigers Road.'}},
  'thomas-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(870.2,548.5)},lights:'red',when:{actor:'thomas-pedestrian',at:p(835.5,546.9)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On St Thomas Road, the signal crossing just ahead, at red.'}},
  // (At the line: the houses on the corner hide Westminster Drive until there.)
  'westminster-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(4.7,636.8)},when:{actor:'westminster-car',at:p(2.6,621.6)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the island's planting hides the traffic coming round from the Blaby Bypass until there.)
  'blaby-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-911.4,630.2)},when:{actor:'ring-car',at:p(-924.4,630.2)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Blaby Bypass roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'hillsborough-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-776.1,-135.7)},when:{actor:'oncoming-car',at:p(-769.4,-165.9)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Leicester Road to turn right into Hillsborough Road.'}},
  // (At the line: the houses on the corner hide Saffron Lane to the right until there.)
  'sturdee-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(611.5,-629)},when:{actor:'emerge-car',at:p(618.1,-602.8)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the end of Sturdee Road.'}}
};

export const LEICESTER_WIGSTON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'leicester-wigston-1',
  title:'Leicester (Wigston): Little Glen Road and the Blaby Bypass',
  scene:'leicester-wigston-route-1',
  briefing:'Leicester (Wigston), Little Glen Road and the Blaby Bypass: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:641.66,z:67.82,headingDeg:80.35},
  // The car park aisle, the way out, Tigers Road east to the mini-roundabout, Saffron Road south to the St Thomas Road
  // lights, St Thomas Road and Little Glen Road west through the Bayswater Drive and Westminster Drive mini-roundabouts to
  // Leicester Road, Leicester Road south to the Blaby Bypass roundabout and round it back north, Hillsborough Road east to
  // the Sturdee Road mini-roundabout, Sturdee Road to Saffron Lane, Saffron Lane and Saffron Road south through the Dorset
  // Avenue and Gloucester Crescent mini-roundabouts to Tigers Road, Tigers Road west, and the way back in to the car park.
  through:pts([[678,90],[789,78],[915,460],[835,544],[249,655],[-4,628],[-869,306],[-911,610],[-930,650],[-920,590],[-865,260],
    [-773,-146],[-470,-148],[250,-450],[600,-629],[626,-568],[704,-195],[789,78],[615,105],[557,115],[553,84],[607,74]]),
  // Pulled in to the kerb on Little Glen Road past Alderleigh Road (no side roads on either side along this stretch, and
  // room for the cyclist to pass).
  shifts:[{from:p(492.5,518.4),to:p(466,526),left:.5}],
  actors:[
    {id:'tigers-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(TIGERS_CAR)},
    // On the signal crossing over St Thomas Road, from the pavement on the car's left across to the far one.
    {id:'thomas-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[836,551.6],[835.8,549.6],[835.5,546.9],[835.3,544.4],[835.1,542.4],[834.8,539.6]])},
    // Along Little Glen Road from behind the car at the kerb, past it, and on west.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'westminster-car',name:'red car',colour:'#dc2626',speed:7,path:pts(WESTMINSTER_CAR)},
    {id:'ring-car',name:'green car',colour:'#16a34a',speed:8,path:pts(RING_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:11,path:pts(LEICESTER_CAR)},
    {id:'emerge-car',name:'blue car',colour:'#2563eb',speed:10,path:pts(SAFFRON_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The way out of the test centre, left on to Tigers Road',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      // (The start of the car's planned line.)
      instructAt:p(641.7,67.8),
      // (Set going as the car moves off, so it comes along Tigers Road as the car reaches the end.)
      starts:[{actor:'tigers-car',at:p(641.7,67.8),delay:0}],
      endAt:p(707.7,93.3),
      // The end of the way out, Tigers Road to the right, where the white car comes from, and ahead, where it goes.
      quiet:[{x:678,z:95,radius:14},{x:650,z:103,radius:26},{x:705,z:94,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(675,72.9)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(678.2,89.6)},when:{actor:'tigers-car',at:p(652,101.2)},frame:{yaw:-70,pitch:26},state:'At the edge of Tigers Road.'},
        clear:{pause:{kind:'stop',at:p(678.2,89.6)},when:{actor:'tigers-car',at:p(704.9,93.7)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Tigers Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Tigers Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Tigers Road, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Tigers Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Tigers Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming along Tigers Road from the mini-roundabout, and anyone crossing the way out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Tigers Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Tigers Road was clear.'
        }
      ]
    },
    {
      id:'thomas-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'St Thomas Road, the signal crossing west of the Saffron Road lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(930.1,550.9),
      // (Set going as the car turns into St Thomas Road, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'thomas-pedestrian',at:p(930.1,550.9),delay:0}],
      lights:p(838.3,544.6),
      endAt:p(812.7,543.3),
      // The crossing, the approach to it, and St Thomas Road past it.
      quiet:[{x:836,z:545,radius:16},{x:865,z:548,radius:18},{x:810,z:543,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(870.2,548.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(843.2,546.6)},lights:'red',when:{actor:'thomas-pedestrian',at:p(835.3,544.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(843.2,546.6)},lights:'red',when:{actor:'thomas-pedestrian',at:p(834.8,539.6)},frame:{yaw:0,pitch:30},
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
      id:'glen-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Little Glen Road, past Alderleigh Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(522.1,513.7),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(468.6,525.5),
      selfCancel:false,
      // The pull-up, and the stretch of Little Glen Road behind it.
      quiet:[{x:468,z:525,radius:34},{x:500,z:517,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(492.5,518.4)},frame:{yaw:-15,pitch:28},state:'On Little Glen Road, past Alderleigh Road.'},
        stopped:{pause:{kind:'stop',at:p(468.6,525.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'glen-move-off',
      turn:'right',
      title:'Moving off',
      where:'Little Glen Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(468.6,525.5),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(468.6,525.5),delay:0}],
      endAt:p(437,537.8),
      quiet:[{x:468,z:525,radius:40},{x:500,z:517,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(468.6,525.5)},when:{actor:'cyclist',at:p(483,517.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(468.6,525.5)},when:{actor:'cyclist',at:p(441.1,534.9)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Little Glen Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'westminster-mini',
      title:'Mini-roundabout, ahead',
      where:'Little Glen Road at the Westminster Drive mini-roundabout, ahead along Little Glen Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(57.6,660.6),
      // (Set going as the car comes along Little Glen Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'westminster-car',at:p(57.6,660.6),delay:0}],
      endAt:p(-26.9,614.7),
      // (Kept to until the car is on Leicester Road: with traffic, pattern 4, a car waiting at the end of Little Glen Road
      // came within 0.21 m as the car turned left on to Leicester Road.)
      quietUntil:p(-874.2,344.5),
      // The mini-roundabout, Westminster Drive, where the red car comes from, and Little Glen Road west, where it and the
      // car go; and the end of Little Glen Road on Leicester Road.
      quiet:[{x:-868,z:305,radius:22},{x:-4,z:628,radius:14},{x:10,z:598,radius:24},{x:-38,z:606,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(28.9,652.6)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(4.7,636.8)},when:{actor:'westminster-car',at:p(2.6,621.6)},frame:{yaw:-40,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(4.7,636.8)},when:{actor:'westminster-car',at:p(-29.6,612.9)},frame:{yaw:-5,pitch:36},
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
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
              message:'Little Glen Road goes on ahead and there is no road to the left: a left signal would tell the driver in Westminster Drive you were turning off.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right into Westminster Drive: you are following the road ahead.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: Little Glen Road goes on ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming out of Westminster Drive, on your right, was going round the mini-roundabout ahead of you, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car from Westminster Drive, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again, up Westminster Drive, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on along Little Glen Road and nothing more was coming out of Westminster Drive: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on along Little Glen Road ahead of you.'
        }
      ]
    },
    {
      id:'blaby-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Leicester Road at the Blaby Bypass roundabout, third exit, back along Leicester Road',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-907.6,557.6),
      // (Set going as the car comes down Leicester Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-907.6,557.6),delay:0}],
      endAt:p(-919.9,604),
      // The entry, the roundabout's north side, where the green car comes round from the Blaby Bypass, the Bypass's way in,
      // and Leicester Road into Blaby, where it goes.
      quiet:[{x:-912,z:632,radius:12},{x:-925,z:630,radius:12},{x:-945,z:643,radius:18},{x:-905,z:656,radius:18},{x:-924,z:640,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-907.1,602.6)},frame:{yaw:0,pitch:22},state:'On Leicester Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-911.4,630.2)},when:{actor:'ring-car',at:p(-924.4,630.2)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-911.4,630.2)},when:{actor:'ring-car',at:p(-904.8,656.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, back along Leicester Road, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Leicester Road into Blaby: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from the Blaby Bypass, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from the Blaby Bypass, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off down Leicester Road into Blaby and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off down Leicester Road into Blaby. Keep the right signal on until you pass the Blaby Bypass, the exit before yours.'
        }
      ]
    },
    {
      id:'hillsborough-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Leicester Road, right into Hillsborough Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-785,-75.5),
      // (Set going as the car comes up Leicester Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-785,-75.5),delay:0}],
      endAt:p(-739.8,-146.2),
      // The junction, Leicester Road ahead, where the silver car comes from, behind the car, where it goes, and Hillsborough
      // Road.
      quiet:[{x:-774,z:-142,radius:16},{x:-768,z:-175,radius:24},{x:-780,z:-105,radius:20},{x:-745,z:-146,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-779.4,-109.9)},frame:{yaw:0,pitch:20},state:'On Leicester Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(-776.1,-135.7)},when:{actor:'oncoming-car',at:p(-769.4,-165.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Hillsborough Road.'},
        clear:{pause:{kind:'stop',at:p(-776.1,-135.7)},when:{actor:'oncoming-car',at:p(-779,-88.7)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming down Leicester Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming down Leicester Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Hillsborough Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming down Leicester Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Hillsborough Road, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'sturdee-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Sturdee Road, right on to Saffron Lane',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(538.4,-640.7),
      // (Set going as the car comes along Sturdee Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'emerge-car',at:p(538.4,-640.7),delay:0}],
      endAt:p(621.1,-591),
      // The junction, Saffron Lane to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:618,z:-628,radius:14},{x:619,z:-605,radius:22},{x:624,z:-650,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(587.8,-632.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Sturdee Road.'},
        line:{pause:{kind:'stop',at:p(611.5,-629)},when:{actor:'emerge-car',at:p(618.1,-602.8)},frame:{yaw:-75,pitch:28},state:'At the end of Sturdee Road.'},
        clear:{pause:{kind:'stop',at:p(611.5,-629)},when:{actor:'emerge-car',at:p(626.4,-664.4)},frame:{yaw:-10,pitch:28},state:'Still at the end of Sturdee Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Saffron Lane know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Saffron Lane, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Saffron Lane from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Saffron Lane from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Saffron Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Saffron Lane was clear both ways.'
        }
      ]
    }
  ]
},BEFORE));
