import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BASIN_VIEW_ROUNDABOUT_2_CAR,BASIN_VIEW_ROUNDABOUT_CAR,CYCLIST,DRIVING_TEST_CENTRE_RIGHT_CAR,FERRY_RIGHT_CAR,GEORGE_PEDESTRIAN,HUME_MINI_CAR} from './montroseRoute1Paths';

/**
 * Montrose: Basin View and Wharf Street: eight challenges on a loop from the test centre: turning right on to Ferry Road, pulling up and moving off on Wharf Street, a roundabout on Basin View, a roundabout on Basin View, a mini-roundabout on Western Road, a pedestrian stepping out on George Street and right into the test centre across oncoming traffic. Chosen from the map and the published evidence (content/packs/montrose/ROUTES.md). Scene montrose-route-1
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
  'ferry-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-110.1,29)},when:{actor:'ferry-right-car',at:p(-120.6,-5.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Garrison Road, at the edge of Ferry Road.'}},
  'basin-view-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-583.5,-665.4)},when:{actor:'basin-view-roundabout-car',at:p(-558.6,-663.0)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'basin-view-roundabout-2':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-635.3,-1206.5)},when:{actor:'basin-view-roundabout-2-car',at:p(-615.6,-1214.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'hume-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-536.1,-600.1)},when:{actor:'hume-mini-car',at:p(-538.8,-570.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'driving-test-centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(1.8,18.8)},when:{actor:'driving-test-centre-right-car',at:p(-36.1,18.7)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into the driving test centre.'}}
};

export const MONTROSE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'montrose-1',
  title:'Montrose: Basin View and Wharf Street',
  scene:'montrose-route-1',
  briefing:'Montrose: Basin View and Wharf Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-33.5,z:-25.7,headingDeg:63},
  through:pts([[-10,-16],[-61,23],[-121,4],[-202,-22],[-315,3],[-395,-20],[-452,-87],[-644,-88],[-795,-123],[-778,-209],[-708,-444],[-583,-659],[-576,-713],[-588,-802],[-630,-897],[-661,-1058],[-638,-1201],[-631,-1197],[-661,-1058],[-630,-897],[-588,-802],[-566,-712],[-540,-616],[-487,-584],[-439,-533],[-448,-445],[-369,-338],[-311,-184],[-290,-73],[-202,-22],[-50,-65],[41,-50],[21,16],[-21,-32]]),
  shifts:[{from:p(-450.2,-415.3),to:p(-448.2,-413.3),left:-0.35},{from:p(-128.5,-21.5),to:p(-125.6,-21.4),left:-0.35},{from:p(-571.4,-79.3),to:p(-596.3,-81.0),left:0.5}],
  // (One at the end of the street over the road, in the circle the pull-up keeps quiet.)
  clear:[{x:-566,z:-64,radius:18,from:p(-395,-20),to:p(-596.3,-81)}],
  actors:[
    {id:'ferry-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(FERRY_RIGHT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'basin-view-roundabout-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(BASIN_VIEW_ROUNDABOUT_CAR)},
    {id:'basin-view-roundabout-2-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(BASIN_VIEW_ROUNDABOUT_2_CAR)},
    {id:'hume-mini-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(HUME_MINI_CAR)},
    {id:'george-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(GEORGE_PEDESTRIAN)},
    {id:'driving-test-centre-right-car',name:'black car',colour:'#1f2328',speed:9,path:pts(DRIVING_TEST_CENTRE_RIGHT_CAR)}
  ],
  challenges:[
    {
      id:'ferry-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Garrison Road, right on to Ferry Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-28.9,20.6),
      starts:[{actor:'ferry-right-car',at:p(-28.9,20.6),delay:0}],
      endAt:p(-131.6,-20.3),
      quietUntil:p(-371.0,9.8),
      quiet:[{x:-110,z:28,radius:18},{x:-121,z:-5,radius:14},{x:-129,z:-17,radius:30},{x:-349,z:21,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-92.4,25.2)},frame:{yaw:0,pitch:22},state:'On Garrison Road, Ferry Road ahead.'},
        line:{pause:{kind:'stop',at:p(-110.1,29)},when:{actor:'ferry-right-car',at:p(-120.6,-5.1)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-110.1,29)},when:{actor:'ferry-right-car',at:p(-114.7,49.1)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Ferry Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Ferry Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Ferry Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Ferry Road from the right was close.'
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
              message:'The white car had gone by and Ferry Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'wharf-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Wharf Street, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-550.5,-81.1),
      starts:[{actor:'cyclist',at:p(-550.5,-81.1),delay:0}],
      endAt:p(-596.3,-81.0),
      selfCancel:false,
      quiet:[{x:-596,z:-81,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-571.4,-79.3)},frame:{yaw:-15,pitch:28},state:'On Wharf Street.'},
        stopped:{pause:{kind:'stop',at:p(-596.3,-81.0)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'wharf-move-off',
      turn:'right',
      title:'Moving off',
      where:'Wharf Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-596.3,-81.0),
      starts:[{actor:'cyclist',at:p(-550.5,-81.1),delay:0}],
      endAt:p(-630.9,-86.0),
      quietUntil:p(-670.7,-83.7),
      quiet:[{x:-596,z:-81,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(-596.3,-81.0)},when:{actor:'cyclist',at:p(-575.1,-80.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-596.3,-81.0)},when:{actor:'cyclist',at:p(-630.6,-86.0)},frame:{yaw:-170,pitch:26},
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
      id:'basin-view-roundabout',
      title:'Roundabout, ahead (second exit)',
      where:'Basin View at the roundabout, ahead on to Basin View',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-619.6,-573.6),
      starts:[{actor:'basin-view-roundabout-car',at:p(-619.6,-573.6),delay:0}],
      endAt:p(-573.5,-724.2),
      quiet:[{x:-571,z:-682,radius:19},{x:-584,z:-647,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-587.4,-638.1)},frame:{yaw:0,pitch:22},state:'On Basin View, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-583.5,-665.4)},when:{actor:'basin-view-roundabout-car',at:p(-558.6,-663.0)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-583.5,-665.4)},when:{actor:'basin-view-roundabout-car',at:p(-591.8,-686.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signalled left too soon',
              message:'A left signal on the approach says you are taking the first exit: signal left only once you are past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Slow down for the roundabout: you may have to give way to traffic coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car in the grey car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'basin-view-roundabout-2',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'Basin View at the roundabout, right on to Basin View',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-663.9,-1109.7),
      starts:[{actor:'basin-view-roundabout-2-car',at:p(-663.9,-1109.7),delay:0}],
      endAt:p(-640.8,-1183.5),
      quiet:[{x:-626,z:-1218,radius:15},{x:-641,z:-1189,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-645.3,-1180.2)},frame:{yaw:0,pitch:22},state:'On Basin View, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-635.3,-1206.5)},when:{actor:'basin-view-roundabout-2-car',at:p(-615.6,-1214.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-635.3,-1206.5)},when:{actor:'basin-view-roundabout-2-car',at:p(-640.6,-1229.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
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
      id:'hume-mini',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Western Road at the mini-roundabout, left on to Hume Street',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-555.6,-669.4),
      starts:[{actor:'hume-mini-car',at:p(-554.7,-679.2),delay:0}],
      endAt:p(-496.2,-585.7),
      quietUntil:p(-425.9,-406.9),
      quiet:[{x:-536,z:-586,radius:16},{x:-539,z:-618,radius:14},{x:-549,z:-652,radius:26},{x:-439,z:-585,radius:30},{x:-449,z:-414,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-542.0,-627.4)},frame:{yaw:0,pitch:22},state:'On Western Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-536.1,-600.1)},when:{actor:'hume-mini-car',at:p(-538.8,-570.2)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-536.1,-600.1)},when:{actor:'hume-mini-car',at:p(-517.0,-586.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach: you are turning left at the mini-roundabout.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car was coming towards you and turning right at the mini-roundabout, into the road you are turning into. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming towards you was turning right, into the road you are turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'george-pedestrian',
      title:'Pedestrian stepping out',
      where:'George Street, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-387.7,-363.3),
      starts:[{actor:'george-pedestrian',at:p(-387.7,-363.3),delay:0}],
      endAt:p(-336.7,-279.0),
      quietUntil:p(-8.2,-7.6),
      quiet:[{x:-354,z:-312,radius:26},{x:-303,z:-139,radius:60},{x:-276,z:-15,radius:30},{x:-127,z:-21,radius:30},{x:28,z:-110,radius:30},{x:46,z:14,radius:30},{x:-4,z:17,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-380.1,-354.1)},when:{actor:'george-pedestrian',at:p(-352.2,-312.6)},frame:{yaw:0,pitch:28},
          state:'On George Street.'},
        held:{pause:{kind:'stop',at:p(-361.4,-325.8)},when:{actor:'george-pedestrian',at:p(-358.4,-309.3)},frame:{yaw:0,pitch:26},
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
      id:'driving-test-centre-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Garrison Road, right into the driving test centre',
      instruction:'Take the next road on the right, please.',
      instructAt:p(37.0,15.9),
      starts:[{actor:'driving-test-centre-right-car',at:p(37.0,15.9),delay:0}],
      endAt:p(-8.8,-10.5),
      quiet:[{x:2,z:19,radius:14},{x:-36,z:19,radius:22},{x:37,z:16,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(25.8,16.8)},frame:{yaw:0,pitch:20},state:'On Garrison Road.'},
        centre:{pause:{kind:'stop',at:p(1.8,18.8)},when:{actor:'driving-test-centre-right-car',at:p(-36.1,18.7)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the driving test centre.'},
        clear:{pause:{kind:'stop',at:p(1.8,18.8)},when:{actor:'driving-test-centre-right-car',at:p(22.5,13.6)},frame:{yaw:40,pitch:32},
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
              message:'The black car was coming along Garrison Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming along Garrison Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the driving test centre',
              message:'Look into the driving test centre before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the driving test centre\'s entrance is clear, then turn: the black car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
