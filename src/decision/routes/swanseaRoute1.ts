import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CENTRE_RIGHT_CAR,CYCLIST,KINGS_ROAD_ROUNDABOUT_CAR,LANGDON_RIGHT_CAR,LANGDON_ROUNDABOUT_CAR} from './swanseaRoute1Paths';

/**
 * Swansea, Langdon Road and Fabian Way: eight challenges on a loop from the test centre: right on to Langdon Road, the first exit at its east roundabout, ahead at the Fabian Way lights, left at the lights on to King's Road, the first exit back on to Langdon Road, pulling up and moving off, and right across oncoming traffic into the test centre's road. Chosen from the map and the published evidence (content/packs/swansea/ROUTES.md). Scene swansea-route-1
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
  'langdon-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(675.7,-70.9)},when:{actor:'langdon-right-car',at:p(711.6,-66.8)},frame:{yaw:-45,pitch:32,shift:-4},
    state:'At the end of the test centre\'s road, at the edge of Langdon Road.'}},
  'langdon-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(956.0,-120.4)},when:{actor:'langdon-roundabout-car',at:p(979.9,-118.9)},frame:{yaw:-35,pitch:40,shift:-2},
    state:'At the give way line of the roundabout.'}},
  'fabian-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-40.4,-287.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Fabian Way. They are red.'}},
  'kings-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-538.8,-288.2)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Fabian Way. They are red.'}},
  'kings-road-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-515.8,-168.4)},when:{actor:'kings-road-roundabout-car',at:p(-508.2,-145.5)},frame:{yaw:-60,pitch:40,shift:2},
    state:'At the give way line of the roundabout.'}},
  'centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(676.0,-84.4)},when:{actor:'centre-right-car',at:p(709.3,-67.0)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into the test centre\'s road.'}}
};

export const SWANSEA_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'swansea-1',
  title:'Swansea: Langdon Road and Fabian Way',
  scene:'swansea-route-1',
  briefing:'Swansea: Langdon Road and Fabian Way: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:653,z:-35.3,headingDeg:33},
  through:pts([[748,-61.6],[891,-90.6],[182,-300],[-412,-288],[-570,-213],[-312,-174.6],[11,-154.6],[397,-136.6],[598,-121],[660,-42]]),
  shifts:[{from:p(956.3,-121.5),to:p(958.8,-124.5),left:-0.3},{from:p(35.4,-153.6),to:p(60.4,-152.6),left:0.5},{from:p(120.6,-305.0),to:p(-66.1,-279.1),left:-1.2},{from:p(112.7,-304.0),to:p(-78.0,-277.4),left:-1.2},{from:p(104.7,-303.7),to:p(-89.8,-275.3),left:-1.2}],
  actors:[
    {id:'langdon-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(LANGDON_RIGHT_CAR)},
    {id:'langdon-roundabout-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(LANGDON_ROUNDABOUT_CAR)},
    {id:'kings-road-roundabout-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(KINGS_ROAD_ROUNDABOUT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'centre-right-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(CENTRE_RIGHT_CAR)}
  ],
  challenges:[
    {
      id:'langdon-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'Leaving the test centre: the end of the test centre\'s road, right on to Langdon Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(653.5,-35.6),
      starts:[{actor:'langdon-right-car',at:p(653.5,-35.6),delay:0}],
      endAt:p(730.1,-65.2),
      quiet:[{x:676,z:-71,radius:18},{x:712,z:-67,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(666.0,-55.7)},frame:{yaw:0,pitch:22},state:'On the test centre\'s road, Langdon Road ahead.'},
        line:{pause:{kind:'stop',at:p(675.7,-70.9)},when:{actor:'langdon-right-car',at:p(711.6,-66.8)},frame:{yaw:-60,pitch:26},state:'At the end of the road.'},
        clear:{pause:{kind:'stop',at:p(675.7,-70.9)},when:{actor:'langdon-right-car',at:p(665.1,-90.4)},frame:{yaw:-10,pitch:26},state:'Still at the end of the road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Langdon Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Langdon Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Langdon Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Langdon Road from the right was close.'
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
              message:'The white car had gone by and Langdon Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'langdon-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Langdon Road at the Langdon Road roundabout, left towards Fabian Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(889.7,-89.8),
      starts:[{actor:'langdon-roundabout-car',at:p(923.6,-104.3),delay:0}],
      endAt:p(959.0,-163.8),
      quiet:[{x:972,z:-129,radius:15},{x:942,z:-112,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(932.9,-108.3)},frame:{yaw:0,pitch:22},state:'On Langdon Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(956.0,-120.4)},when:{actor:'langdon-roundabout-car',at:p(979.9,-118.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(956.0,-120.4)},when:{actor:'langdon-roundabout-car',at:p(962.0,-154.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
      id:'fabian-lights',
      title:'Traffic lights, ahead',
      where:'Fabian Way, the lights at Port Tennant Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(31.3,-301.6),
      starts:[],
      lights:p(-67.1,-282.2),lightsAll:true,
      endAt:p(-154.6,-265.2),
      quiet:[{x:-99,z:-285,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-40.4,-287.8)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Fabian Way.'},
        line:{pause:{kind:'stop',at:p(-60.9,-283.5)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-60.9,-283.5)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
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
      id:'kings-road-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Fabian Way, left at the lights on to King\'s Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-380.2,-278.2),
      starts:[],
      lights:p(-565.0,-296.3),lightsAll:true,
      endAt:p(-593.8,-263.7),
      quiet:[{x:-599,z:-322,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-538.8,-288.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Fabian Way.'},
        line:{pause:{kind:'stop',at:p(-559.5,-291.8)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-559.5,-291.8)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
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
      id:'kings-road-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'King\'s Road at the King\'s Road roundabout, left on to Langdon Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-569.7,-215.5),
      starts:[{actor:'kings-road-roundabout-car',at:p(-547.7,-190.1),delay:0}],
      endAt:p(-417.6,-144.1),
      quiet:[{x:-478,z:-147,radius:44},{x:-533,z:-172,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-539.5,-179.5)},frame:{yaw:0,pitch:22},state:'On King\'s Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-515.8,-168.4)},when:{actor:'kings-road-roundabout-car',at:p(-508.2,-145.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-515.8,-168.4)},when:{actor:'kings-road-roundabout-car',at:p(-497.9,-181.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
      id:'langdon-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Langdon Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-7.5,-155.9),
      starts:[{actor:'cyclist',at:p(-7.5,-155.9),delay:0}],
      endAt:p(60.4,-152.6),
      selfCancel:false,
      quiet:[{x:60,z:-153,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(35.4,-153.6)},frame:{yaw:-15,pitch:28},state:'On Langdon Road.'},
        stopped:{pause:{kind:'stop',at:p(60.4,-152.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'langdon-move-off',
      turn:'right',
      title:'Moving off',
      where:'Langdon Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(60.4,-152.6),
      starts:[{actor:'cyclist',at:p(-7.5,-155.9),delay:0}],
      endAt:p(95.3,-150.3),
      quietUntil:p(529.2,-122.9),
      quiet:[{x:60,z:-153,radius:42},{x:452,z:-123,radius:38}],
      place:{
        check:{pause:{kind:'stop',at:p(60.4,-152.6)},when:{actor:'cyclist',at:p(39.4,-152.1)},frame:{yaw:-155,pitch:28},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(60.4,-152.6)},when:{actor:'cyclist',at:p(95.1,-150.3)},frame:{yaw:-170,pitch:26},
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
      id:'centre-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Langdon Road, right into the test centre\'s road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(607.1,-116.1),
      starts:[{actor:'centre-right-car',at:p(607.1,-116.1),delay:0}],
      endAt:p(666.2,-51.0),
      quiet:[{x:676,z:-84,radius:14},{x:709,z:-67,radius:22},{x:607,z:-116,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(636.9,-106.1)},frame:{yaw:0,pitch:20},state:'On Langdon Road.'},
        centre:{pause:{kind:'stop',at:p(676.0,-84.4)},when:{actor:'centre-right-car',at:p(709.3,-67.0)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre\'s road.'},
        clear:{pause:{kind:'stop',at:p(676.0,-84.4)},when:{actor:'centre-right-car',at:p(637.5,-102.3)},frame:{yaw:40,pitch:32},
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
              message:'The red car was coming along Langdon Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Langdon Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the test centre\'s road',
              message:'Look into the test centre\'s road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the test centre\'s road is clear, then turn: the red car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
