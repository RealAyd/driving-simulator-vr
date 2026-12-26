import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,DALRYMPLE_CAR,UNION_CAR} from './greenockRoute1Paths';

/**
 * Greenock, Union Street and Dalrymple Street: eight challenges from the test centre on Union Street: south-east along
 * Union Street, left into Patrick Street, left at the Brougham Street lights, left down Robertson Street and left on to
 * Union Street again, left into Jamaica Street, West Blackhall Street, right on to Dalrymple Street, Laird Street and
 * Argyle Street, West Stewart Street, pulling up and moving off on Houston Street, and Robertson Street, and right on to
 * Union Street back to the test centre. Chosen from the map and the published evidence
 * (content/packs/greenock/ROUTES.md). Scene greenock-route-1 (OpenStreetMap). A practice route, not a confirmed test
 * route.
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
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'patrick-street-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(-118.2,-43.5)},when:{actor:'patrick-walker',at:p(-108.0,-39.5)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Union Street, turning left into Patrick Street.'}},
  'brougham-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(8.8,-159.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Brougham Street lights on Patrick Street. They are red.'}},
  // (At the line: the tenements on the corner hide Union Street to the right until there.)
  'union-street-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-195.1,-128.9)},when:{actor:'union-car',at:p(-219.8,-147.9)},frame:{yaw:-70,pitch:36,shift:-4},
    state:'At the end of Robertson Street.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'jamaica-street-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(-7.2,74.3)},when:{actor:'jamaica-walker',at:p(3.0,76.6)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Union Street, turning left into Jamaica Street.'}},
  // (At the line: the buildings on the corner hide Dalrymple Street to the right until there.)
  'dalrymple-street-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(136.6,-93.1)},when:{actor:'dalrymple-car',at:p(165.2,-87.2)},frame:{yaw:-70,pitch:36,shift:-4},
    state:'At the end of West Blackhall Street.'}},
  // (At the line: the tenements on the corner hide Union Street to the right until there.)
  'union-street-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-195.4,-128.7)},when:{actor:'union-car-2',at:p(-219.8,-147.9)},frame:{yaw:-70,pitch:36,shift:-4},
    state:'At the end of Robertson Street.'}}
};

export const GREENOCK_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'greenock-1',
  title:'Greenock: Union Street and Dalrymple Street',
  scene:'greenock-route-1',
  briefing:'Greenock, Union Street and Dalrymple Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-240.05,z:-169,headingDeg:135.77},
  // Union Street from the test centre, Patrick Street, the Brougham Street lights, Brougham Street, Robertson Street,
  // Union Street, Jamaica Street, West Blackhall Street, Dalrymple Street, Laird Street, Argyle Street, West Stewart
  // Street, Houston Street, Robertson Street and Union Street back to the test centre.
  through:pts([[-200,-126],[-113,-36],[-14,-134],[35,-181],[-20,-228],[-59,-263],[-109,-214],[-159,-166],[-200,-126],[-113,-36],[-58,21],[-2,80],[65,46],[176,-5],[142,-77],[138,-99],[214,-70],[272,13],[303,76],[230,106],[225,96],[155,125],[109,27],[46,-83],[-14,-134],[-108,-214],[-159,-166],[-200,-126],[-225,-152]]),
  // Pulled in to the kerb on Houston Street (two-way: West Stewart Street's one lane left no room; room for the cyclist to pass); and kept
  // wide of the kerbs at the tight corners from Jamaica Street, West Blackhall Street and Laird Street. and wide
  // of the kerb at the corner from Jamaica Street into West Blackhall Street.
  shifts:[{from:p(232.1,107.5),to:p(227.5,103),left:-0.3,ease:5},{from:p(165.8,120.6),to:p(160.4,122.8),left:.5},{from:p(167.8,-1),to:p(173.9,-5.6),left:.9},{from:p(243.8,102.5),to:p(235.7,106),left:.5},{from:p(21.6,-102.1),to:p(10.3,-111.9),left:.4},{from:p(168.4,-1.3),to:p(170.8,-15.8),left:-.8},{from:p(141.2,-81.4),to:p(137.8,-94.8),left:.6},{from:p(245.5,101.8),to:p(233.6,106.8),left:.45}],
  actors:[
    // Along the footway on the car's side of Union Street, across the mouth of Patrick Street.
    {id:'patrick-walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-103.8,-35.1],[-105.2,-36.6],[-106.6,-38.0],[-108.0,-39.5],[-109.4,-40.9],[-110.8,-42.3],[-112.2,-43.8],[-113.6,-45.2]])},
    // Along the footway on the car's side of Union Street, across the mouth of Jamaica Street.
    {id:'jamaica-walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[7.2,80.9],[5.8,79.5],[4.4,78.0],[3.0,76.6],[1.7,75.1],[0.3,73.7],[-1.1,72.2],[-2.5,70.8]])},
    {id:'union-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(UNION_CAR)},
    {id:'dalrymple-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(DALRYMPLE_CAR)},
    // Behind the car up West Stewart Street into Houston Street, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'union-car-2',name:'grey car',colour:'#555b63',speed:9,path:pts(UNION_CAR)}
  ],
  challenges:[
    {
      id:'patrick-street-left',
      turn:'left',
      title:'Turning left into Patrick Street',
      where:'Union Street, left into Patrick Street',
      instruction:'Turn left into Patrick Street, please.',
      instructAt:p(-233.1,-161.8),
      // (Set going as the direction is given: paced to come to the mouth of Patrick Street as the car gets there.)
      starts:[{actor:'patrick-walker',at:p(-135.4,-58.6),delay:0}],
      endAt:p(-96.7,-53.8),
      // Union Street up to Patrick Street, its mouth, the footway across it, and Union Street on past it.
      quiet:[{x:-135.4,z:-58.6,radius:16},{x:-113,z:-36,radius:14},{x:-98.2,z:-52.4,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-135.4,-58.6)},frame:{yaw:0,pitch:20},state:'On Union Street.'},
        give:{pause:{kind:'stop',at:p(-118.2,-43.5)},when:{actor:'patrick-walker',at:p(-108.0,-39.5)},frame:{yaw:-30,pitch:32},state:'Turning left into Patrick Street.'},
        clear:{pause:{kind:'stop',at:p(-118.2,-43.5)},when:{actor:'patrick-walker',at:p(-113.6,-45.2)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'give'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'give',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'turned-into-walker',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned in across the pedestrian',
              message:'Someone was walking across the mouth of Patrick Street. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Patrick Street, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Patrick Street and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Patrick Street and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Patrick Street and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    },
    {
      id:'brougham-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Patrick Street, left at the Brougham Street lights',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-43.6,-106.5),
      starts:[],
      lights:p(33,-179),lightsAll:true,
      endAt:p(-144.8,-179.4),
      // The junction, Brougham Street both ways and Grey Place, and Robertson Street just after (narrow, cars parked: kept clear of traffic coming up it).
      quiet:[{x:33,z:-179,radius:22},{x:16.6,z:-195.3,radius:16},{x:60,z:-200,radius:16},{x:-59,z:-263,radius:18},{x:-88,z:-235,radius:16},{x:-122,z:-200,radius:16},{x:-158,z:-167,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(8.8,-159.8)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Brougham Street lights on Patrick Street.'},
        line:{pause:{kind:'stop',at:p(23.5,-172.6)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(23.5,-172.6)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the lights, so everyone knows you are turning into Brougham Street.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red: slow down and stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. Wait at the stop line until they turn green. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Look into Brougham Street before you turn on the green: someone may still be crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Brougham Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Look both ways into Brougham Street, then turn left: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'union-street-left',
      turn:'left',
      title:'Emerging left',
      where:'Robertson Street, left on to Union Street',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-155.7,-169.2),
      starts:[{actor:'union-car',at:p(-155.7,-169.2),delay:0}],
      endAt:p(-180.3,-106.6),
      // The junction, Union Street to the right (north-west), where the orange car comes from, and to the south-east, where it and the car go.
      quiet:[{x:-200,z:-126,radius:14},{x:-219.8,z:-147.9,radius:18},{x:-179.1,z:-105.0,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-179.0,-146.1)},frame:{yaw:0,pitch:22},state:'On Robertson Street, Union Street ahead.'},
        line:{pause:{kind:'stop',at:p(-195.1,-128.9)},when:{actor:'union-car',at:p(-219.8,-147.9)},frame:{yaw:-70,pitch:30},state:'At the end of Robertson Street.'},
        clear:{pause:{kind:'stop',at:p(-195.1,-128.9)},when:{actor:'union-car',at:p(-175.3,-100.5)},frame:{yaw:-30,pitch:30},state:'Still at the end of Robertson Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on Union Street knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car was coming along Union Street from the right, close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'Edging out put the car\'s nose into the orange car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Union Street from the right was close, in the lane you were turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: a car overtaking parked cars, or a cyclist, can be in your lane coming the other way.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Union Street was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the orange car had gone by and Union Street was clear both ways.'
        }
      ]
    },
    {
      id:'jamaica-street-left',
      turn:'left',
      title:'Turning left into Jamaica Street',
      where:'Union Street, left into Jamaica Street',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-57.2,20.2),
      // (Set going as the direction is given: paced to come to the mouth of Jamaica Street as the car gets there.)
      starts:[{actor:'jamaica-walker',at:p(-23.5,58.1),delay:0}],
      endAt:p(18.3,70.2),
      // Union Street up to Jamaica Street, its mouth, the footway across it, and Union Street on past it.
      quiet:[{x:-23.5,z:58.1,radius:16},{x:-2,z:80,radius:14},{x:16.5,z:71.1,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-23.5,58.1)},frame:{yaw:0,pitch:20},state:'On Union Street.'},
        give:{pause:{kind:'stop',at:p(-7.2,74.3)},when:{actor:'jamaica-walker',at:p(3.0,76.6)},frame:{yaw:-30,pitch:32},state:'Turning left into Jamaica Street.'},
        clear:{pause:{kind:'stop',at:p(-7.2,74.3)},when:{actor:'jamaica-walker',at:p(-2.5,70.8)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'give'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'give',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'turned-into-walker',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned in across the pedestrian',
              message:'Someone was walking across the mouth of Jamaica Street. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Jamaica Street, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Jamaica Street and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Jamaica Street and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Jamaica Street and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    },
    {
      id:'dalrymple-street-right',
      turn:'right',
      title:'Emerging right',
      where:'West Blackhall Street, right on to Dalrymple Street',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(145.8,-70.3),
      starts:[{actor:'dalrymple-car',at:p(145.8,-70.3),delay:0}],
      endAt:p(165.4,-90.3),
      // The junction, Dalrymple Street to the right (south-east), where the red car comes from, and Grey Place, where it goes.
      quiet:[{x:138,z:-99,radius:14},{x:165.2,z:-87.2,radius:18},{x:165.4,z:-90.3,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(143.3,-75.7)},frame:{yaw:0,pitch:22},state:'On West Blackhall Street, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(136.6,-93.1)},when:{actor:'dalrymple-car',at:p(165.2,-87.2)},frame:{yaw:-70,pitch:30},state:'At the end of West Blackhall Street.'},
        clear:{pause:{kind:'stop',at:p(136.6,-93.1)},when:{actor:'dalrymple-car',at:p(108.2,-117.3)},frame:{yaw:-10,pitch:30},state:'Still at the end of West Blackhall Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the road, so the traffic on Dalrymple Street knows where you are going.'}},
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
              message:'The red car was coming along Dalrymple Street from the right, close, in the near lane. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car\'s nose into the red car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Dalrymple Street from the right was close, in the near lane.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Dalrymple Street was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the red car had gone by and Dalrymple Street was clear both ways.'
        }
      ]
    },
    {
      id:'houston-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Houston Street, before Patrick Street',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(84.7,-21.8),
      starts:[{actor:'cyclist',at:p(84.7,-21.8),delay:0}],
      selfCancel:false,
      endAt:p(10.3,-111.9),
      // The pull-up, and Houston Street behind it.
      quiet:[{x:10,z:-112,radius:34},{x:41,z:-86,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(29.1,-95.5)},frame:{yaw:-15,pitch:28},state:'On Houston Street.'},
        stopped:{pause:{kind:'stop',at:p(10.3,-111.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows what you are doing.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop: on the straight, clear of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop at or opposite a junction: you block the view and the way of anyone turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are pulling in on the left: a right signal tells everyone you are turning right.'}}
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
              message:'Put the handbrake on when you stop: the car can roll.'}},
            {kind:'required',id:'neutral',anyOf:['neutral'],fault:{level:'minor',heading:'Control - gears',title:'Left in gear',
              message:'Select neutral once the handbrake is on.'}},
            {kind:'required',id:'cancel',anyOf:['signal-off'],fault:{level:'minor',heading:'Signals - correctly',title:'Signal left on',
              message:'Cancel the signal once you have stopped: left on, it misleads everyone.'}},
            {kind:'before',id:'handbrake-first',action:'neutral',needs:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Neutral before the handbrake',
              message:'Handbrake first, then neutral, so the car cannot roll.'}},
            {kind:'distractor',id:'hazards',action:'hazards',fault:{level:'feedback',heading:'Signals - correctly',title:'Hazard lights not needed',
              message:'Hazard lights are for warning of an obstruction, not for an ordinary stop at the kerb.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['handbrake','neutral','signal-off'],['handbrake','signal-off','neutral'],['signal-off','handbrake','neutral']],
          next:{then:'done'},
          explain:'Handbrake on, neutral, and cancel the signal.'
        }
      ]
    },
    {
      id:'houston-move-off',
      turn:'right',
      title:'Moving off',
      where:'Houston Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(10.3,-111.9),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(84.7,-21.8),delay:0}],
      endAt:p(-11.7,-130.9),
      quiet:[{x:10,z:-112,radius:40},{x:41,z:-86,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(10.3,-111.9)},when:{actor:'cyclist',at:p(25.4,-98.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(10.3,-111.9)},when:{actor:'cyclist',at:p(-15.6,-134)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the right mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-cyclist',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
              message:'The cyclist was coming up Houston Street beside you, in your blind spot. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal says the opposite.'}}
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
              message:'Look over your right shoulder just before you move off: the mirrors do not show everything beside you.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The cyclist had gone by and Houston Street was clear behind: this was the time to go.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'union-street-right',
      turn:'right',
      title:'Emerging right',
      where:'Robertson Street, right on to Union Street',
      instruction:'Turn left into Robertson Street, then at the end of the road, turn right, please.',
      instructAt:p(-114.2,-207.5),
      starts:[{actor:'union-car-2',at:p(-93.0,-198.9),delay:0}],
      endAt:p(-219.5,-143.6),
      // The corner into Robertson Street and Robertson Street (narrow, cars parked), the junction, Union Street to the right (north-west), where the grey car comes from, and to the north-west, where the car goes back to the test centre.
      quiet:[{x:-108,z:-212,radius:16},{x:-140,z:-183,radius:16},{x:-170,z:-155,radius:14},{x:-200,z:-126,radius:14},{x:-219.8,z:-147.9,radius:18},{x:-219.5,z:-143.6,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-179.4,-145.9)},frame:{yaw:0,pitch:22},state:'On Robertson Street, Union Street ahead.'},
        line:{pause:{kind:'stop',at:p(-195.4,-128.7)},when:{actor:'union-car-2',at:p(-219.8,-147.9)},frame:{yaw:-70,pitch:30},state:'At the end of Robertson Street.'},
        clear:{pause:{kind:'stop',at:p(-195.4,-128.7)},when:{actor:'union-car-2',at:p(-175.3,-100.5)},frame:{yaw:-10,pitch:30},state:'Still at the end of Robertson Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the road, so the traffic on Union Street knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car was coming along Union Street from the right, close, in the near lane. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car\'s nose into the grey car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming along Union Street from the right was close, in the near lane.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Union Street was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the grey car had gone by and Union Street was clear both ways.'
        }
      ]
    }
  ]
},BEFORE));
