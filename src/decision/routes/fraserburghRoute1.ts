import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,DALRYMPLE_RIGHT_CAR,HIGH_CROSSING_PEDESTRIAN,MORAY_RIGHT_CAR,SEAFORTH_LEFT_CAR} from './fraserburghRoute1Paths';

/**
 * Fraserburgh: South Harbour Road and Commerce Street: eight challenges on a loop from the test centre: the lights on Broad Street, pulling up and moving off on Commerce Street, turning right on to Dalrymple Street, turning left on to Seaforth Street, right into Moray Road across oncoming traffic, a signal crossing on High Street and the lights on Mid Street. Chosen from the map and the published evidence (content/packs/fraserburgh/ROUTES.md). Scene fraserburgh-route-1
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
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};
void HORN;void WRONG_LEFT;void WRONG_RIGHT;void NOT_TURNING;void PED_HORN;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'mid-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-111.8,-287.9)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Broad Street. They are red.'}},
  'dalrymple-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-43.7,-77.8)},when:{actor:'dalrymple-right-car',at:p(-32.2,-45.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Commerce Street, at the edge of Dalrymple Street.'}},
  'seaforth-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-79.4,17.1)},when:{actor:'seaforth-left-car',at:p(-88.4,-10.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Station Brae, at the edge of Seaforth Street.'}},
  'moray-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-783.2,-150.7)},when:{actor:'moray-right-car',at:p(-820.7,-151.2)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Moray Road.'}},
  'high-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-499.8,-415.5)},lights:'red',when:{actor:'high-crossing-pedestrian',at:p(-454.4,-418.0)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On College Bounds, the crossing just ahead.'}},
  'broad-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-149.0,-245.7)},lights:'red',frame:{yaw:0,pitch:44,shift:4},
    state:'Approaching the lights on Mid Street. They are red.'}}
};

export const FRASERBURGH_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'fraserburgh-1',
  title:'Fraserburgh: South Harbour Road and Commerce Street',
  scene:'fraserburgh-route-1',
  briefing:'Fraserburgh: South Harbour Road and Commerce Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:18.4,z:10.3,headingDeg:347},
  through:pts([[10,-27],[-31,-50],[-43,-131],[-51,-241],[-45,-300],[-60,-320],[-96,-340],[-112,-288],[-103,-209],[-99,-123],[-154,-73],[-286,-65],[-347,-85],[-314,-89],[-259,-67],[-154,-73],[-65,-79],[-29,-35],[49,216],[94,432],[93,499],[89,606],[70,537],[49,216],[-54,13],[-86,38],[-144,65],[-204,36],[-210,-34],[-219,-114],[-225,-184],[-249,-229],[-288,-219],[-333,-208],[-404,-184],[-480,-177],[-536,-172],[-593,-167],[-649,-162],[-733,-156],[-800,-288],[-766,-422],[-676,-419],[-612,-416],[-563,-415],[-498,-414],[-353,-391],[-240,-337],[-236,-304],[-232,-261],[-171,-243],[-103,-209],[-99,-123],[-65,-79],[-31,-50],[15,-5]]),
  shifts:[{from:p(-32.2,-292.7),to:p(-34.5,-296.4),left:-0.5},{from:p(-62.2,-329.3),to:p(-70.8,-337.0),left:-0.7},{from:p(-113.1,-324.8),to:p(-113.2,-322.3),left:-0.2},{from:p(-302.3,-67.5),to:p(-299.5,-65.6),left:-0.35},{from:p(-231.2,-229.6),to:p(-232.8,-230.7),left:0},{from:p(-149.1,-71.7),to:p(-174.0,-69.7),left:0.5}],
  actors:[
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'dalrymple-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(DALRYMPLE_RIGHT_CAR)},
    {id:'seaforth-left-car',name:'grey car',colour:'#9ca3af',speed:9,path:pts(SEAFORTH_LEFT_CAR)},
    {id:'moray-right-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(MORAY_RIGHT_CAR)},
    {id:'high-crossing-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(HIGH_CROSSING_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'mid-lights',
      title:'Traffic lights, ahead',
      where:'Broad Street, the lights at Mid Street',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-105.2,-338.5),
      starts:[],
      lights:p(-112.5,-260.5),
      endAt:p(-105.1,-226.4),
      quietUntil:p(-120.2,-73.9),
      quiet:[{x:-117,z:-255,radius:24},{x:-38,z:-300,radius:42},{x:-96,z:-78,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-111.8,-287.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Broad Street.'},
        line:{pause:{kind:'stop',at:p(-112.8,-267.0)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-112.8,-267.0)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red.'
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
      id:'commerce-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Commerce Street, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-128.8,-73.5),
      starts:[{actor:'cyclist',at:p(-128.2,-73.6),delay:0}],
      endAt:p(-174.0,-69.7),
      selfCancel:false,
      quiet:[{x:-174,z:-70,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-149.1,-71.7)},frame:{yaw:-15,pitch:28},state:'On Commerce Street.'},
        stopped:{pause:{kind:'stop',at:p(-174.0,-69.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'commerce-move-off',
      turn:'right',
      title:'Moving off',
      where:'Commerce Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-174.0,-69.7),
      starts:[{actor:'cyclist',at:p(-128.2,-73.6),delay:0}],
      endAt:p(-208.9,-68.0),
      quietUntil:p(-27.9,-39.5),
      quiet:[{x:-174,z:-70,radius:42},{x:-358,z:-63,radius:30},{x:-327,z:-113,radius:30},{x:-301,z:-66,radius:30},{x:-31,z:-64,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-174.0,-69.7)},when:{actor:'cyclist',at:p(-153.3,-72.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-174.0,-69.7)},when:{actor:'cyclist',at:p(-208.8,-68.0)},frame:{yaw:-170,pitch:26},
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
    },
    {
      id:'dalrymple-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Commerce Street, right on to Dalrymple Street',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-111.9,-75.4),
      starts:[{actor:'dalrymple-right-car',at:p(-111.9,-75.4),delay:0}],
      endAt:p(-24.0,-14.9),
      quietUntil:p(-83.3,43.7),
      quiet:[{x:-44,z:-78,radius:18},{x:-32,z:-45,radius:14},{x:106,z:435,radius:30},{x:82,z:643,radius:30},{x:-23,z:11,radius:30},{x:-86,z:19,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-61.7,-77.0)},frame:{yaw:0,pitch:22},state:'On Commerce Street, Dalrymple Street ahead.'},
        line:{pause:{kind:'stop',at:p(-43.7,-77.8)},when:{actor:'dalrymple-right-car',at:p(-32.2,-45.1)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-43.7,-77.8)},when:{actor:'dalrymple-right-car',at:p(-40.0,-99.1)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Dalrymple Street know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Dalrymple Street from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Dalrymple Street from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Dalrymple Street from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Dalrymple Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'seaforth-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Station Brae, left on to Seaforth Street',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-31.8,11.6),
      starts:[{actor:'seaforth-left-car',at:p(-31.8,11.6),delay:0}],
      endAt:p(-83.8,39.6),
      quietUntil:p(-792.7,-177.3),
      quiet:[{x:-79,z:17,radius:18},{x:-88,z:-10,radius:14},{x:-300,z:-216,radius:45},{x:-90,z:58,radius:30},{x:-231,z:-230,radius:30},{x:-789,z:-153,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-61.6,14.9)},frame:{yaw:0,pitch:22},state:'On Station Brae, Seaforth Street ahead.'},
        line:{pause:{kind:'stop',at:p(-79.4,17.1)},when:{actor:'seaforth-left-car',at:p(-88.4,-10.2)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-79.4,17.1)},when:{actor:'seaforth-left-car',at:p(-83.2,46.7)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Seaforth Street know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Seaforth Street from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming along Seaforth Street from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming along Seaforth Street from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Seaforth Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'moray-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Gallowhill Road, right into Moray Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-695.2,-156.9),
      starts:[{actor:'moray-right-car',at:p(-695.2,-156.9),delay:0}],
      endAt:p(-792.9,-180.3),
      quietUntil:p(-786.7,-424.2),
      quiet:[{x:-783,z:-151,radius:14},{x:-821,z:-151,radius:22},{x:-695,z:-157,radius:16},{x:-811,z:-423,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-759.3,-152.4)},frame:{yaw:0,pitch:20},state:'On Gallowhill Road.'},
        centre:{pause:{kind:'stop',at:p(-783.2,-150.7)},when:{actor:'moray-right-car',at:p(-820.7,-151.2)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Moray Road.'},
        clear:{pause:{kind:'stop',at:p(-783.2,-150.7)},when:{actor:'moray-right-car',at:p(-762.5,-155.7)},frame:{yaw:40,pitch:32},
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
              message:'The blue car was coming along Gallowhill Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming along Gallowhill Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Moray Road',
              message:'Look into Moray Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Moray Road is clear, then turn: the blue car had gone by.'
        }
      ]
    },
    {
      id:'high-crossing',
      title:'Pedestrian crossing',
      where:'High Street, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-533.8,-416.3),
      starts:[{actor:'high-crossing-pedestrian',at:p(-533.8,-416.3),delay:0}],
      lights:p(-454.66,-412.05),
      endAt:p(-429.8,-411.2),
      quietUntil:p(-203.6,-237.5),
      quiet:[{x:-455,z:-412,radius:18},{x:-228,z:-234,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-499.8,-415.5)},lights:'red',frame:{yaw:0,pitch:24},state:'On High Street, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-463.9,-414.3)},lights:'red',when:{actor:'high-crossing-pedestrian',at:p(-454.6,-413.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-463.9,-414.3)},lights:'red',when:{actor:'high-crossing-pedestrian',at:p(-454.9,-405.7)},frame:{yaw:0,pitch:30},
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
              message:'The crossing lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a crossing',
              message:'Someone was crossing. Speeding up to get through first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'line',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on with someone crossing',
              message:'The pedestrian was on the crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was on the crossing in front of you.'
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
      id:'broad-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Mid Street, right at the lights on to Broad Street',
      instruction:'At the lights, turn right, please.',
      instructAt:p(-216.4,-235.3),
      starts:[],
      lights:p(-121.7,-249.2),
      endAt:p(-103.2,-218.0),
      quietUntil:p(-0.6,-27.2),
      quiet:[{x:-117,z:-255,radius:24},{x:-94,z:-77,radius:30},{x:-31,z:-64,radius:30},{x:-25,z:-22,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-149.0,-245.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Mid Street.'},
        line:{pause:{kind:'stop',at:p(-128.1,-248.1)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-128.1,-248.1)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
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
    }
  ]
},BEFORE));
