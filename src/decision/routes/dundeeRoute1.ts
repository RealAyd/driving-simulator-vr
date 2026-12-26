import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CROSSING_PEDESTRIAN,CYCLIST,DUNSINANE_CAR,KINGS_CROSS_CAR,LEAVE_CAR,RING_CAR} from './dundeeRoute1Paths';

/**
 * Dundee, Dunsinane Avenue and Harefield Road: eight challenges on a loop from the test centre on Kilspindie Place: left out of Kilspindie Place on to Kilspindie Road, right out of Dunsinane Avenue on to King's Cross Road, right at the Harefield Road lights, the signal crossing on Harefield Road, right at the Coupar Angus Road roundabout on to Dunsinane Avenue, pulling up and moving off on Dunsinane Avenue, and right into Carlunie Road across oncoming traffic. Chosen from the map and the published evidence (content/packs/dundee/ROUTES.md). Scene dundee-route-1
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'kings-cross-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(525.1,-304.3)},when:{actor:'kings-cross-car',at:p(530.1,-271.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Dunsinane Avenue, at the edge of King\'s Cross Road.'}},
  'harefield-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(518.8,248.6)},lights:'red',frame:{yaw:0,pitch:44,shift:4},
    state:'Approaching the lights on King\'s Cross Road. They are red.'}},
  'harefield-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(194.3,283)},lights:'red',when:{actor:'crossing-pedestrian',at:p(164.6,280.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Harefield Road. Its lights are red.'}},
  'dunsinane-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-555.3,-324.7)},when:{actor:'ring-car',at:p(-530.1,-329.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'carlunie-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(96.9,-285)},when:{actor:'dunsinane-car',at:p(140,-278.8)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Dunsinane Avenue to turn right into Carlunie Road.'}}
};

export const DUNDEE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'dundee-1',
  title:'Dundee: Dunsinane Avenue and Harefield Road',
  scene:'dundee-route-1',
  briefing:'Dundee, Dunsinane Avenue and Harefield Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:185,z:-159.9,headingDeg:95},
  // Kilspindie Place, Kilspindie Road, Dunsinane Avenue, King's Cross Road, the Harefield Road lights, Harefield Road,
  // Coupar Angus Road, the roundabout, Dunsinane Avenue, Carlunie Road, Kilspindie Street, Kilspindie Road and
  // Kilspindie Place.
  through:pts([[240,-240],[400,-300],[531,-100],[522,170],[440,295],[100,280],[-150,261],[-320,188],[-464,19],[-570,-298],[-450,-325],[-100,-299.5],[97,-240],[40,-205],[14,-162],[100,-73],[244,-120],[200,-156.5]]),
  // The roundabout where Coupar Angus Road meets Dunsinane Avenue, a small one with bollards on its splitters: the
  // car's line kept 0.4 m left past the bollard on the way in, and eased 0.5 m left just past the way off (the car
  // cuts the corner there by about a metre: with the line moved further left it crossed the pavement's corner, and the
  // splitter's bollard is on the other side). Then pulled in to the kerb on Dunsinane Avenue. Last, eased 0.5 m right
  // round the tight left turn at (25, -204), whose inside corner the car's middle crossed.
  // (Those the car's lane made needless are out: tools/centres/needless_shifts.mjs.)
  shifts:[{from:p(-520.3,-331.8),to:p(-518.3,-331.6),left:.1},{from:p(-321.9,-316.6),to:p(-297,-314.8),left:.5},{from:p(28.3,-204.9),to:p(23.1,-200.5),left:-.5}],
  actors:[
    {id:'leave-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(LEAVE_CAR)},
    {id:'kings-cross-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(KINGS_CROSS_CAR)},
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts(CROSSING_PEDESTRIAN)},
    {id:'ring-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(RING_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'dunsinane-car',name:'grey car',colour:'#555b63',speed:10,path:pts(DUNSINANE_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The end of Kilspindie Place, left on to Kilspindie Road',
      instruction:'When you\'re ready, drive out of the test centre, and at the end of the road turn left, please.',
      instructAt:p(185.1,-159.8),
      starts:[{actor:'leave-car',at:p(185.1,-159.8),delay:0}],
      endAt:p(240.2,-190.2),
      quiet:[{x:241,z:-156,radius:16},{x:242,z:-124,radius:18},{x:240,z:-184,radius:16}],
      place:{
        line:{pause:{kind:'stop',at:p(237.1,-155.6)},when:{actor:'leave-car',at:p(242,-128.5)},frame:{yaw:-60,pitch:32},
          state:'At the end of Kilspindie Place, at the edge of Kilspindie Road.'},
        clear:{pause:{kind:'stop',at:p(237.1,-155.6)},when:{actor:'leave-car',at:p(240.5,-180.5)},frame:{yaw:20,pitch:32},
          state:'Still at the edge of Kilspindie Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane of Kilspindie Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Kilspindie Road know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Kilspindie Road from the right was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the white car coming along Kilspindie Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be walking across the end of the road, or coming along Kilspindie Road on your side.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Kilspindie Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Kilspindie Road was clear.'
        }
      ]
    },
    {
      id:'kings-cross-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Dunsinane Avenue, right on to King\'s Cross Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(459.1,-302.5),
      starts:[{actor:'kings-cross-car',at:p(459.1,-302.5),delay:0}],
      endAt:p(533.8,-246.9),
      quiet:[{x:531,z:-302,radius:20},{x:530,z:-267,radius:14},{x:528,z:-331,radius:14},{x:533,z:-269,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(493.1,-303.4)},frame:{yaw:0,pitch:22},state:'On Dunsinane Avenue, King\'s Cross Road ahead.'},
        line:{pause:{kind:'stop',at:p(525.1,-304.3)},when:{actor:'kings-cross-car',at:p(530.1,-271.1)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(525.1,-304.3)},when:{actor:'kings-cross-car',at:p(528.1,-344)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on King\'s Cross Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes up King\'s Cross Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up King\'s Cross Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up King\'s Cross Road from the right was close.'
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
              message:'The blue car had gone by and King\'s Cross Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'harefield-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'King\'s Cross Road at the Harefield Road lights, right on to Harefield Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(522.9,175.5),
      starts:[],
      // (The whole set held: the crossing on the way out of the junction is mapped with these lights.)
      lights:p(515,287.1),lightsAll:true,
      endAt:p(490.7,298.4),
      quiet:[{x:512,z:295,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(518.8,248.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on King\'s Cross Road.'},
        line:{pause:{kind:'stop',at:p(516.8,277.1)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(516.8,277.1)},lights:'red',frame:{yaw:10,pitch:30},state:'Waiting at the lights, before the crossing. The lights have turned green.'}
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
      id:'harefield-crossing',
      title:'Pedestrian crossing',
      where:'Harefield Road, the signal crossing west of the roundabout',
      instruction:'Follow the road ahead, please.',
      instructAt:p(286.4,286.8),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(212.3,283.9),delay:0}],
      lights:p(167.3,282),
      endAt:p(122.5,280.2),
      // (Then the junction further on: an everyday car turning right there stopped with its nose in the learner's lane.)
      quietUntil:p(-580.4,-236),
      quiet:[{x:-534,z:-108,radius:26},{x:-578,z:-222,radius:16},{x:164,z:282,radius:22},{x:192,z:283,radius:16},{x:134,z:281,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(194.3,283)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(173.3,282.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(164.6,280.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(173.3,282.3)},lights:'red',when:{actor:'crossing-pedestrian',at:p(164.4,285.5)},frame:{yaw:0,pitch:30},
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
          explain:'Interior mirror, then slow down: the lights were red, with someone crossing.'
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
      id:'dunsinane-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Coupar Angus Road at the Dunsinane Avenue roundabout, right (second exit) on to Dunsinane Avenue',
      instruction:'At the roundabout, turn right, please.',
      instructAt:p(-580.1,-225.9),
      starts:[{actor:'ring-car',at:p(-580.1,-225.9),delay:0}],
      endAt:p(-501.6,-330.1),
      // The roundabout itself (short of its entry lines), Dunsinane Avenue, where the red car comes from, Coupar Angus
      // Road north, where it goes, and the way off.
      quiet:[{x:-542,z:-332,radius:12},{x:-506,z:-329,radius:18},{x:-544,z:-357,radius:12},{x:-516,z:-331,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-572.6,-293.4)},frame:{yaw:0,pitch:22},state:'On Coupar Angus Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-555.3,-324.7)},when:{actor:'ring-car',at:p(-530.1,-329.8)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-555.3,-324.7)},when:{actor:'ring-car',at:p(-543.6,-347.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are turning right, past the Coupar Angus Road exit, on to Dunsinane Avenue.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from your right was close.'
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
      id:'dunsinane-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Dunsinane Avenue, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-366.8,-320.1),
      starts:[{actor:'cyclist',at:p(-366.8,-320.1),delay:0}],
      endAt:p(-297,-314.8),
      selfCancel:false,
      quiet:[{x:-309,z:-316,radius:40},{x:-367,z:-320,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-321.9,-316.6)},frame:{yaw:-15,pitch:28},state:'On Dunsinane Avenue.'},
        stopped:{pause:{kind:'stop',at:p(-297,-314.8)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'dunsinane-move-off',
      turn:'right',
      title:'Moving off',
      where:'Dunsinane Avenue, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-297,-314.8),
      starts:[{actor:'cyclist',at:p(-366.8,-320.1),delay:0}],
      endAt:p(-261.1,-312.1),
      quiet:[{x:-309,z:-316,radius:46},{x:-367,z:-320,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(-297,-314.8)},when:{actor:'cyclist',at:p(-313.1,-314.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-297,-314.8)},when:{actor:'cyclist',at:p(-264.1,-312.3)},frame:{yaw:-170,pitch:26},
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
      id:'carlunie-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Dunsinane Avenue, right into Carlunie Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(6.2,-292.1),
      starts:[{actor:'dunsinane-car',at:p(6.2,-292.1),delay:0}],
      endAt:p(98.4,-236.1),
      quiet:[{x:102,z:-281,radius:18},{x:138,z:-279,radius:14},{x:100,z:-252,radius:12},{x:76,z:-284,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(64,-287.6)},frame:{yaw:0,pitch:20},state:'On Dunsinane Avenue.'},
        centre:{pause:{kind:'stop',at:p(96.9,-285)},when:{actor:'dunsinane-car',at:p(140,-278.8)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Carlunie Road.'},
        clear:{pause:{kind:'stop',at:p(96.9,-285)},when:{actor:'dunsinane-car',at:p(74.2,-283.8)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming grey car',
              message:'The grey car was coming along Dunsinane Avenue towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Dunsinane Avenue towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Carlunie Road',
              message:'Look into Carlunie Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Carlunie Road is clear, then turn: the grey car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
