import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CROSSING_PEDESTRIAN,CYCLIST,HARTLAND_PEDESTRIAN,NORTHUMBERLAND_PEDESTRIAN,ONCOMING_CAR,RING_CAR,WHITLEY_PEDESTRIAN} from './readingRoute1Paths';

/**
 * Reading, Hartland Road and Northumberland Avenue: eight challenges from the test centre on Imperial Way: north up
 * Basingstoke Road through its signal crossing, right into Hartland Road, its zebra, Northumberland Avenue south and its
 * zebra, the Whitley Wood Road signal crossing, right (the third exit) at the Whitley Wood Lane roundabout, and pulling up
 * and moving off on Whitley Wood Lane, back to Imperial Way. Chosen from the map and the published evidence
 * (content/packs/reading/ROUTES.md). Scene reading-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'basingstoke-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-138.9,63.4)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-149.2,16.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Basingstoke Road. The lights are red.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'hartland-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-205.2,-264.2)},when:{actor:'oncoming-car',at:p(-209.1,-303.8)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Basingstoke Road to turn right into Hartland Road.'}},
  'hartland-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(357.3,-305.7)},when:{actor:'hartland-pedestrian',at:p(393,-311.5)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Hartland Road, the zebra crossing just ahead.'}},
  'northumberland-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(534.5,-25.5)},when:{actor:'northumberland-pedestrian',at:p(542,9.4)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Northumberland Avenue, the zebra crossing just ahead.'}},
  'whitley-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(565.9,324.2)},lights:'red',when:{actor:'whitley-pedestrian',at:p(543.5,342.7)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Whitley Wood Road. The lights are red.'}},
  'whitley-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(252.9,575.5)},when:{actor:'ring-car',at:p(236.9,580)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Whitley Wood Lane roundabout.'}}
};

export const READING_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'reading-1',
  title:'Reading: Hartland Road and Northumberland Avenue',
  scene:'reading-route-1',
  briefing:'Reading, Hartland Road and Northumberland Avenue: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-470,z:315,headingDeg:65},
  // Imperial Way north-east, Basingstoke Road north, Hartland Road east, Northumberland Avenue south, Whitley Wood Road,
  // the Whitley Wood Lane roundabout, Whitley Wood Lane north-west, and back along Imperial Way.
  through:pts([[-302.1,208.3],[-162.2,-29],[99.8,-297.9],[540,50],[150,510],[-60,290],[-300.5,211],[-440,300]]),
  // Pulled in to the kerb on Whitley Wood Lane (room for the cyclist to pass).
  shifts:[{from:p(5.5,409.8),to:p(-10.1,384.1),left:.5},{from:p(251.8,583.5),to:p(246.4,606.1),left:.5}],
  actors:[
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts(CROSSING_PEDESTRIAN)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:10,path:pts(ONCOMING_CAR)},
    {id:'hartland-pedestrian',name:'pedestrian',colour:'#0f766e',speed:1.3,kind:'pedestrian',waits:true,path:pts(HARTLAND_PEDESTRIAN)},
    {id:'northumberland-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',waits:true,path:pts(NORTHUMBERLAND_PEDESTRIAN)},
    {id:'whitley-pedestrian',name:'pedestrian',colour:'#be123c',speed:1.3,kind:'pedestrian',waits:true,path:pts(WHITLEY_PEDESTRIAN)},
    {id:'ring-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(RING_CAR)},
    // Behind the car along Whitley Wood Lane, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'basingstoke-crossing',
      title:'Pedestrian crossing',
      where:'Basingstoke Road, the signal crossing north of Imperial Way',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-144.3,112.9),
      starts:[{actor:'crossing-pedestrian',at:p(-144.3,112.9),delay:0}],
      lights:p(-144,15),
      endAt:p(-155.8,-14),
      quiet:[{x:-144,z:18,radius:26},{x:-140,z:55,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-138.9,63.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing on Basingstoke Road at 40 mph.'},
        line:{pause:{kind:'stop',at:p(-143.1,23.8)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-144.5,15.2)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-143.1,23.8)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-139,13.3)},frame:{yaw:0,pitch:30},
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
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The crossing\'s lights were red with someone crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing\'s lights were red.'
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
              message:'Green means go only if the crossing is clear. Look both ways along it for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'hartland-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Basingstoke Road, right into Hartland Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-205,-227.2),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(-205,-227.2),delay:0}],
      endAt:p(-163,-276.8),
      // The junction, Second Avenue ahead, where the grey car comes from, and the arm to the test centre.
      quiet:[{x:-204,z:-271,radius:14},{x:-210,z:-305,radius:22},{x:-185,z:-274,radius:14},{x:-205,z:-245,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-204.5,-252.2)},frame:{yaw:0,pitch:20},state:'On Basingstoke Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(-205.2,-264.2)},when:{actor:'oncoming-car',at:p(-209.1,-303.8)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Hartland Road.'},
        clear:{pause:{kind:'stop',at:p(-205.2,-264.2)},when:{actor:'oncoming-car',at:p(-201.3,-239.8)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car was coming down Basingstoke Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Basingstoke Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Hartland Road',
              message:'Look into Hartland Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Hartland Road is clear, then turn: the grey car had gone by.'
        }
      ]
    },
    {
      id:'hartland-zebra',
      title:'Zebra crossing',
      where:'Hartland Road, the zebra crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(335.3,-304.5),
      starts:[{actor:'hartland-pedestrian',at:p(335.3,-304.5),delay:0}],
      endAt:p(435.1,-309.6),
      // (And where Hartland Road divides just after it: no room to pass there.)
      quietUntil:p(460.0,-314.0),
      quiet:[{x:390,z:-307,radius:20},{x:436,z:-309,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(357.3,-305.7)},frame:{yaw:0,pitch:22},state:'On Hartland Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(380.2,-306.8)},when:{actor:'hartland-pedestrian',at:p(393,-308.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(380.2,-306.8)},when:{actor:'hartland-pedestrian',at:p(393,-300.5)},frame:{yaw:0,pitch:30},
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
      id:'northumberland-zebra',
      title:'Zebra crossing',
      where:'Northumberland Avenue, the zebra crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(532.7,-47.4),
      starts:[{actor:'northumberland-pedestrian',at:p(532.7,-47.4),delay:0}],
      endAt:p(540.7,42.2),
      quiet:[{x:536,z:6,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(534.5,-25.5)},frame:{yaw:0,pitch:22},state:'On Northumberland Avenue, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(537.1,0.4)},when:{actor:'northumberland-pedestrian',at:p(538.5,9.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(537.1,0.4)},when:{actor:'northumberland-pedestrian',at:p(529.5,8.4)},frame:{yaw:0,pitch:30},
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
      id:'whitley-crossing',
      title:'Pedestrian crossing',
      where:'Whitley Wood Road, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(574.5,309.2),
      starts:[{actor:'whitley-pedestrian',at:p(574.5,309.2),delay:0}],
      lights:p(540.9,338.9),
      endAt:p(523.9,351.4),
      // (And the end of Northumberland Avenue, where the car turns right.)
      quiet:[{x:545,z:337,radius:22},{x:578,z:310,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(565.9,324.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing on Whitley Wood Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(549,335.5)},lights:'red',when:{actor:'whitley-pedestrian',at:p(541.8,340.3)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(549,335.5)},lights:'red',when:{actor:'whitley-pedestrian',at:p(537.9,334.3)},frame:{yaw:0,pitch:30},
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
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The crossing\'s lights were red with someone crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing\'s lights were red.'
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
              message:'Green means go only if the crossing is clear. Look both ways along it for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'whitley-roundabout',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'Whitley Wood Road at the Whitley Wood Lane roundabout, the third exit, on to Whitley Wood Lane north-west',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(282.1,541.8),
      starts:[{actor:'ring-car',at:p(282.1,541.8),delay:0}],
      endAt:p(214.5,578.8),
      // The entry, the roundabout, Whitley Wood Lane north-west, where the white car comes from and the car goes, and
      // Whitley Wood Lane south, where the white car goes.
      quiet:[{x:252,z:578,radius:14},{x:235,z:595,radius:24},{x:222,z:577,radius:16},{x:256,z:620,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(263.9,557.3)},frame:{yaw:0,pitch:22},state:'On Whitley Wood Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(252.9,575.5)},when:{actor:'ring-car',at:p(236.9,580)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(252.9,575.5)},when:{actor:'ring-car',at:p(255,621.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are going round past two exits to Whitley Wood Lane.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Slow down for the roundabout: you may have to give way to traffic coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: you were taking the third exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car was coming round from Whitley Wood Lane, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car in the white car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from Whitley Wood Lane, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-right','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone off down Whitley Wood Lane and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone off down Whitley Wood Lane.'
        }
      ]
    },
    {
      id:'whitley-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Whitley Wood Lane, on the straight before Poldark Place',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(57.2,463.2),
      starts:[{actor:'cyclist',at:p(57.2,463.2),delay:0}],
      endAt:p(-10.1,384.1),
      selfCancel:false,
      // The pull-up, and First Avenue behind it.
      quiet:[{x:-10,z:384,radius:34},{x:30,z:440,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(5.5,409.8)},frame:{yaw:-15,pitch:28},state:'On Whitley Wood Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-10.1,384.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Poldark Place and the roundabout.'}},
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
      id:'whitley-move-off',
      turn:'right',
      title:'Moving off',
      where:'Whitley Wood Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-10.1,384.1),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(57.2,463.2),delay:0}],
      endAt:p(-23.8,359.8),
      quiet:[{x:-10,z:384,radius:40},{x:30,z:440,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-10.1,384.1)},when:{actor:'cyclist',at:p(2.9,405.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-10.1,384.1)},when:{actor:'cyclist',at:p(-28.6,350.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Whitley Wood Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    }
  ]
},BEFORE));
