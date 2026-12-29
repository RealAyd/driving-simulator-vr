import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BOUVERIE_LEFT_CAR,CASTLE_HILL_NORTH_ROUNDABOUT_CAR,CASTLE_HILL_SOUTH_ROUNDABOUT_CAR,CHERITON_CROSSING_PEDESTRIAN,EARLS_RIGHT_CAR,SHORNCLIFFE_CYCLIST} from './folkestoneRoute1Paths';

/**
 * Folkestone, Castle Hill Avenue, Cheriton Road and Shorncliffe Road: eight challenges on a loop from the test centre by Trinity Road: left out of Trinity Road on to Bouverie Road West, left and then right at the two Castle Hill Avenue roundabouts, the Cheriton Road signal crossing, left at the Beachborough Road lights, pulling up and moving off on Shorncliffe Road, and right into Earls Avenue across oncoming traffic. Chosen from the map and the published evidence (content/packs/folkestone/ROUTES.md).
 * Scene folkestone-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  'bouverie-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-36.2,124.9)},when:{actor:'bouverie-left-car',at:p(-69.8,134.0)},frame:{yaw:-75,pitch:26,shift:0},
    state:'At the end of Trinity Road, at the edge of Bouverie Road West.'}},
  'castle-hill-south-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(264.4,108.7)},when:{actor:'castle-hill-south-roundabout-car',at:p(283.1,130.7)},frame:{yaw:-75,pitch:26,shift:0},
    state:'At the give way line of the roundabout.'}},
  'castle-hill-north-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(167.1,-213.7)},when:{actor:'castle-hill-north-roundabout-car',at:p(192.0,-227.2)},frame:{yaw:-75,pitch:26,shift:0},
    state:'At the give way line of the roundabout.'}},
  'cheriton-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-440.7,-634.6)},lights:'red',panel:'right',when:{actor:'cheriton-crossing-pedestrian',at:p(-480.2,-649.9)},frame:{yaw:0,pitch:44,shift:4},
    state:'On Cheriton Road, the crossing just ahead.'}},
  'beachborough-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-818.8,-754.2)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Cheriton Road. They are red.'}},
  'earls-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-195.3,-223)},when:{actor:'earls-right-car',at:p(-141.9,-221.2)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Shorncliffe Road to turn right into Earls Avenue.'}}
};

export const FOLKESTONE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'folkestone-1',
  title:'Folkestone: Castle Hill Avenue, Cheriton Road and Shorncliffe Road',
  scene:'folkestone-route-1',
  briefing:'Folkestone, Castle Hill Avenue, Cheriton Road and Shorncliffe Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-52.3,z:8,headingDeg:173},
  through:pts([[-45.1,69.3],[36.2,126.1],[182,116.6],[245.3,19.6],[190.8,-141.6],[273.3,-238.3],[319.2,-297.7],[225.6,-427.2],[198.5,-466.1],[111.5,-481.5],[-36.1,-496.6],[-177.8,-527.5],[-314.2,-575.1],[-444.9,-638.1],[-594.7,-690.6],[-759.9,-739.3],[-839.5,-686],[-834.3,-560.4],[-805.8,-493.7],[-709.3,-384.7],[-538.3,-253.4],[-361,-230.8],[-249.3,-224.1],[-206.4,-223],[-174.2,-124.9],[-112.3,-34.1],[-75,-49],[-58,-15],[-5,21],[40,12]]),
  shifts:[{from:p(-206,-224.4),to:p(-191,-223.6),left:-1.1,ease:8},{from:p(250.1,112.2),to:p(265.4,107.8),left:-0.6},{from:p(-675.0,-347.8),to:p(-658.2,-329.2),left:0.5}],
  actors:[
    {id:'bouverie-left-car',name:'white car',colour:'#e5e7eb',speed:10,path:pts(BOUVERIE_LEFT_CAR)},
    {id:'castle-hill-south-roundabout-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(CASTLE_HILL_SOUTH_ROUNDABOUT_CAR)},
    {id:'castle-hill-north-roundabout-car',name:'black car',colour:'#1f2328',speed:8,path:pts(CASTLE_HILL_NORTH_ROUNDABOUT_CAR)},
    {id:'cheriton-crossing-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(CHERITON_CROSSING_PEDESTRIAN)},
    {id:'shorncliffe-cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(SHORNCLIFFE_CYCLIST)},
    {id:'earls-right-car',name:'green car',colour:'#15803d',speed:10,path:pts(EARLS_RIGHT_CAR)}
  ],
  challenges:[
    {
      id:'bouverie-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Trinity Road, left on to Bouverie Road West',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-46.5,49.6),
      starts:[{actor:'bouverie-left-car',at:p(-46.5,49.6),delay:0}],
      endAt:p(-11.2,128.0),
      quiet:[{x:-36,z:130,radius:20},{x:-75,z:134,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-40.5,92.1)},frame:{yaw:0,pitch:22},state:'On Trinity Road, Bouverie Road West ahead.'},
        line:{pause:{kind:'stop',at:p(-36.2,124.9)},when:{actor:'bouverie-left-car',at:p(-69.8,134.0)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-36.2,124.9)},when:{actor:'bouverie-left-car',at:p(-6.7,129.2)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Bouverie Road West know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Bouverie Road West from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Bouverie Road West from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Bouverie Road West from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Bouverie Road West was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by, and the green car on the right is parked.'
        }
      ]
    },
    {
      id:'castle-hill-south-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Bouverie Road West at the Castle Hill Avenue roundabout, left on to Castle Hill Avenue',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(192.3,116.2),
      starts:[{actor:'castle-hill-south-roundabout-car',at:p(192.3,116.2),delay:0}],
      endAt:p(266.0,80.6),
      quiet:[{x:284,z:108,radius:14},{x:289,z:146,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(232.1,113.5)},frame:{yaw:0,pitch:22},state:'On Bouverie Road West, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(264.4,108.7)},when:{actor:'castle-hill-south-roundabout-car',at:p(283.1,130.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(264.4,108.7)},when:{actor:'castle-hill-south-roundabout-car',at:p(262.6,70.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach: you are taking the first exit.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car in the blue car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'castle-hill-north-roundabout',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'Castle Hill Avenue at the Shorncliffe Road roundabout, right on to Shorncliffe Road',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(190.7,-142.5),
      starts:[{actor:'castle-hill-north-roundabout-car',at:p(190.7,-142.5),delay:0}],
      endAt:p(209.6,-236.3),
      quietUntil:p(166.9,-474.7),
      quiet:[{x:175,z:-232,radius:15},{x:215,z:-230,radius:12},{x:357,z:-247,radius:14},{x:187,z:-475,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(177.4,-182.3)},frame:{yaw:0,pitch:22},state:'On Castle Hill Avenue, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(167.1,-213.7)},when:{actor:'castle-hill-north-roundabout-car',at:p(192.0,-227.2)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(167.1,-213.7)},when:{actor:'castle-hill-north-roundabout-car',at:p(158.3,-225.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are taking the third exit.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'Edging out put the car in the black car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone by.'
        }
      ]
    },
    {
      id:'cheriton-crossing',
      title:'Pedestrian crossing',
      where:'Cheriton Road, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-413.1,-622.9),
      starts:[{actor:'cheriton-crossing-pedestrian',at:p(-413.1,-622.9),delay:0}],
      lights:p(-477.4,-648.6),
      endAt:p(-512.0,-661.9),
      quiet:[{x:-480,z:-651,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-440.7,-634.6)},lights:'red',frame:{yaw:0,pitch:24},state:'On Cheriton Road, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-471.6,-646.4)},lights:'red',when:{actor:'cheriton-crossing-pedestrian',at:p(-480.0,-650.4)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-471.6,-646.4)},lights:'red',when:{actor:'cheriton-crossing-pedestrian',at:p(-478.2,-655.0)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
      id:'beachborough-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Cheriton Road, left at the lights on to Beachborough Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-779.8,-743.4),
      starts:[],
      lights:p(-833.6,-758.5),lightsAll:true,
      endAt:p(-839.8,-721.4),
      quiet:[{x:-842,z:-763,radius:7}],
      place:{
        approach:{pause:{kind:'moving',at:p(-818.8,-754.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Cheriton Road.'},
        line:{pause:{kind:'stop',at:p(-828.4,-757.0)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-828.4,-757.0)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time: you are turning left at the lights.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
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
      id:'shorncliffe-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Shorncliffe Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-725.3,-404.2),
      starts:[{actor:'shorncliffe-cyclist',at:p(-725.3,-404.2),delay:0}],
      endAt:p(-658.3,-330.0),
      selfCancel:false,
      quiet:[{x:-669,z:-342,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-675.0,-348.6)},frame:{yaw:-15,pitch:28},state:'On Shorncliffe Road.'},
        stopped:{pause:{kind:'stop',at:p(-658.3,-330.0)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'shorncliffe-move-off',
      turn:'right',
      title:'Moving off',
      where:'Shorncliffe Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-658.3,-330.0),
      starts:[{actor:'shorncliffe-cyclist',at:p(-658.3,-330.0),delay:0}],
      endAt:p(-635.5,-303.4),
      quiet:[{x:-669,z:-342,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(-658.3,-330.0)},when:{actor:'shorncliffe-cyclist',at:p(-670.7,-341.7)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-658.3,-330.0)},when:{actor:'shorncliffe-cyclist',at:p(-636.9,-305.2)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
      id:'earls-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Shorncliffe Road, right into Earls Avenue',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-260.1,-225.8),
      starts:[{actor:'earls-right-car',at:p(-260.1,-225.8),delay:0}],
      endAt:p(-180.9,-195.5),
      quiet:[{x:-184,z:-224,radius:20},{x:-137,z:-221,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-228.2,-225.2)},frame:{yaw:0,pitch:20},state:'On Shorncliffe Road.'},
        centre:{pause:{kind:'stop',at:p(-195.3,-223)},when:{actor:'earls-right-car',at:p(-141.9,-221.2)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Earls Avenue.'},
        clear:{pause:{kind:'stop',at:p(-195.3,-223)},when:{actor:'earls-right-car',at:p(-196.9,-221.1)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming green car',
              message:'The green car was coming along Shorncliffe Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the green car coming along Shorncliffe Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Earls Avenue',
              message:'Look into Earls Avenue before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Earls Avenue is clear, then turn: the green car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
