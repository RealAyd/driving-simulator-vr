import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {AERO_E_CAR,AERO_W_CAR,CYCLIST,HEYWOOD_CAR,ONCOMING_CAR,RING_CAR} from './hendonRoute2Paths';

/**
 * Hendon route 2, Colindale Avenue, Montrose Avenue and Lanacre Avenue: eight challenges from the test centre on Aviation
 * Drive, down Caversham Road and right on to Aerodrome Road, left at the Grahame Park Way roundabout into Colindale
 * Avenue, over its signal crossing, right at the lights on to The Hyde, right off Burnt Oak Broadway into Montrose Avenue
 * (pulling up and moving off), right at the Montrose Avenue mini-roundabout into Lanacre Avenue, ahead at the Heywood
 * Avenue mini-roundabout, Lanacre Avenue and Bristol Avenue down to Grahame Park Way, left at the roundabout on to
 * Aerodrome Road and back up Caversham Road. Chosen from the map and the published evidence
 * (content/packs/hendon-london/ROUTES.md). Scene hendon-london-route-2 (OpenStreetMap). A practice route, not a confirmed
 * test route.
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
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line; leaving the test centre keeps a third: a car from the right, then one from
 * the left, are two hazards at one place. */
const BEFORE:Record<string,BeforeMerge>={
  'colindale-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-78.1,305)},lights:'red',when:{actor:'colindale-pedestrian',at:p(-109.4,331.3)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Colindale Avenue at 30 mph. The crossing\'s lights are red.'}},
  'hyde-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-600.5,645.9)},lights:'red',when:{actor:'hyde-pedestrian',at:p(-641.2,676.9)},panel:'right',frame:{yaw:0,pitch:40,shift:4},
    state:'On Colindale Avenue at 30 mph, the lights at The Hyde ahead. They are red.'}},
  // (Waiting in the mouth of the junction: traffic on the way, not the map, sets when the car gets there.)
  'montrose-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-1090.1,84.9)},when:{actor:'oncoming-car',at:p(-1110.9,52.9)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting to turn right into Montrose Avenue.'}},
  // (At the line: the houses on the corner hide Lanacre Avenue's far side until there.)
  'heywood-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-294.3,-331.4)},when:{actor:'heywood-car',at:p(-276.7,-327.5)},frame:{yaw:-30,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the road users the decision waits for are set going as the car comes to its stop.)
  'gpw-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(102.7,196)},when:{actor:'ring-car',at:p(80.9,181.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Grahame Park Way roundabout.'}}
};

export const HENDON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'hendon-london-2',
  title:'Hendon route 2',
  scene:'hendon-london-route-2',
  briefing:'Hendon route 2: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:567.84,z:238.4,headingDeg:181.77},
  // Aviation Drive, Caversham Road, Aerodrome Road, the Grahame Park Way roundabout, Colindale Avenue, The Hyde, Burnt
  // Oak Broadway, Montrose Avenue, Lanacre Avenue, Bristol Avenue, Grahame Park Way, the roundabout, Aerodrome Road,
  // Caversham Road and back up Aviation Drive.
  through:pts([[560,370],[331,326],[-190,392],[-542,600],[-780,500],[-910,320],[-910,-56],[-560,-480],[-190,-324],[190,-20],[331,326],[560,370],[569,227]]),
  // Pulled in to the kerb on Montrose Avenue (no cars parked along it: room for the cyclist to pass). And kept wide
  // through Bristol Avenue's short link across Grahame Park Way's central reservation, off the inside kerb of the
  // right turn at its end.
  shifts:[{from:p(-817.4,-109.9),to:p(-792.9,-127.2),left:.5},{from:p(182.4,139.4),to:p(176.8,170.1),left:1.5}],
  actors:[
    {id:'aero-e-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(AERO_E_CAR)},
    {id:'aero-w-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(AERO_W_CAR)},
    // On the crossing on Colindale Avenue, from the kerb on the car's left, across in front of it.
    {id:'colindale-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-108.2,332.9],[-114.6,324.7]])},
    // Across the mouth of Colindale Avenue at the lights, from the kerb on the car's left, on the red.
    {id:'hyde-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-640,678.5],[-646.2,670.1]])},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:10,path:pts(ONCOMING_CAR)},
    // Behind the car along Montrose Avenue, and out round it at the kerb.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',yields:true,path:pts(CYCLIST)},
    {id:'heywood-car',name:'green car',colour:'#15803d',speed:8,path:pts(HEYWOOD_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'Caversham Road, right on to Aerodrome Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right at the end of the road, please.',
      instructAt:p(567.84,238.4),
      // (The blue car is set going after the orange one, so it comes after it.)
      starts:[{actor:'aero-e-car',at:p(562.6,390.8),delay:0},{actor:'aero-w-car',at:p(562.6,390.8),delay:3}],
      endAt:p(509,421.8),
      // The end of Caversham Road, Aerodrome Road to the right, where the orange car comes from, and to the left.
      quiet:[{x:556,z:443,radius:18},{x:525,z:428,radius:28},{x:592,z:465,radius:28}],
      place:{
        line:{pause:{kind:'stop',at:p(557.9,440.4)},when:{actor:'aero-e-car',at:p(532.9,432.4)},frame:{yaw:-70,pitch:32},
          state:'At the end of Caversham Road, at the edge of Aerodrome Road.'},
        left:{pause:{kind:'stop',at:p(557.9,440.4)},when:{actor:'aero-w-car',at:p(573.1,458.1)},frame:{yaw:60,pitch:32},
          state:'Still at the edge of Aerodrome Road.'},
        clear:{pause:{kind:'stop',at:p(557.9,440.4)},when:{actor:'aero-w-car',at:p(525.9,432.1)},frame:{yaw:-30,pitch:32},
          state:'Still at the edge of Aerodrome Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of Aerodrome Road, which you cross, comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Aerodrome Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are turning right: a left signal misleads everyone on Aerodrome Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Aerodrome Road from the right was a second or two away in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'left',go:'left'},
          explain:'Signal right and wait: the orange car coming along Aerodrome Road from the right was close, in the lane you were crossing.'
        },
        {
          id:'left',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','horn'],
          neutral:['look-right','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well: turning right, you join the far lane, and its traffic comes from the left, from Watford Way.'}},
            {kind:'unsafe',id:'pulled-out-left',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The orange car had passed, but the blue car coming from the left was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-left','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait again: the right was clear, but the blue car coming from the left was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car came by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Look left again too: more traffic may be coming along Aerodrome Road from Watford Way.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Aerodrome Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: Aerodrome Road was clear both ways.'
        }
      ]
    },
    {
      id:'colindale-crossing',
      title:'Pedestrian crossing',
      where:'Colindale Avenue, the signal crossing past Booth Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-42.7,278.5),
      // (Set going as the car comes up to the crossing, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'colindale-pedestrian',at:p(-75.7,303.2),delay:0}],
      lights:p(-106.9,325.3),
      endAt:p(-131.8,345.1),
      // The crossing, Colindale Avenue before it and beyond.
      quiet:[{x:-111,z:329,radius:24},{x:-85,z:309,radius:14},{x:-135,z:347,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-78.1,305)},lights:'red',frame:{yaw:0,pitch:24},state:'On Colindale Avenue at 30 mph, the signal crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-102.7,324.1)},lights:'red',when:{actor:'colindale-pedestrian',at:p(-109.4,331.3)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-102.7,324.1)},when:{actor:'colindale-pedestrian',at:p(-113.7,325.8)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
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
              message:'The lights were red with someone stepping out to cross. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone stepping out to cross.'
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
      id:'hyde-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Colindale Avenue at the lights at The Hyde, right on to The Hyde',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-554.3,613),
      // (Set going as the car comes up to the lights, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'hyde-pedestrian',at:p(-588.5,637),delay:0}],
      // (The whole set held for the car: it turns through The Hyde's own stop lines, short of Grove Park, on the way out.)
      lights:p(-632.2,666.7),lightsAll:true,
      endAt:p(-711.7,595.9),
      // Colindale Avenue at the stop line, the junction, and The Hyde both ways.
      quiet:[{x:-645,z:674,radius:18},{x:-690,z:622,radius:22},{x:-625,z:712,radius:24},{x:-615,z:656,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-600.5,645.9)},lights:'red',frame:{yaw:0,pitch:24},state:'On Colindale Avenue at 30 mph, the lights at The Hyde ahead.'},
        line:{pause:{kind:'stop',at:p(-626.6,664.6)},lights:'red',when:{actor:'hyde-pedestrian',at:p(-641.2,676.9)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-626.6,664.6)},when:{actor:'hyde-pedestrian',at:p(-645.3,671.2)},frame:{yaw:10,pitch:30},
          state:'Still at the lights. They have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','slow-down','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the drivers behind know you are turning on to The Hyde.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across Colindale Avenue. Speeding up to get through would put them at risk.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','slow-down'],['mirror-right','mirror-interior','signal-right','slow-down'],['mirror-interior','mirror-right','slow-down','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, signal right, and slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing Colindale Avenue in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look along the crossing and into The Hyde before you turn: someone may be late across.'}},
            {kind:'required',id:'mirror-right',anyOf:['mirror-right'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No right mirror',
              message:'Check the right mirror before you turn right: a motorcyclist can come up past you on the right while you wait.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the pedestrian was across: this was the time to go.'}}
          ],
          accepted:[['mirror-right','look-right','go'],['look-right','mirror-right','go'],['look-left','mirror-right','look-right','go']],
          next:{go:'done'},
          explain:'Right mirror and a look along the crossing and into The Hyde, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'montrose-right',
      turn:'right',
      title:'Turning right, oncoming traffic',
      where:'Burnt Oak Broadway, right into Montrose Avenue',
      // (Southbourne Avenue, at the crossroads 84 m on, is the first road on the right.)
      instruction:'Take the second road on the right, please.',
      instructAt:p(-990.1,206.2),
      // (Set going as the direction is given, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-990.1,206.2),delay:0}],
      endAt:p(-1070.7,54.2),
      // The junction, Burnt Oak Broadway ahead, where the oncoming car comes from, and the mouth of Montrose Avenue.
      quiet:[{x:-1090,z:80,radius:20},{x:-1115,z:48,radius:28},{x:-1075,z:62,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1054,127.5)},frame:{yaw:0,pitch:20},state:'On Burnt Oak Broadway at 30 mph, Montrose Avenue ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-1090.1,84.9)},when:{actor:'oncoming-car',at:p(-1110.9,52.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Montrose Avenue.'},
        clear:{pause:{kind:'stop',at:p(-1090.1,84.9)},when:{actor:'oncoming-car',at:p(-1072.2,100.6)},frame:{yaw:30,pitch:32},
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
            {kind:'required',id:'no-position',anyOf:['position-right'],fault:{level:'minor',heading:'Positioning - normal driving',title:'Not positioned for the right turn',
              message:'Move to just left of the middle of the road to turn right: traffic behind can pass on your left.'}},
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
              message:'Turning right, you give way to traffic coming the other way. The grey car coming down Burnt Oak Broadway, going ahead past Montrose Avenue, was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Burnt Oak Broadway the other way was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Montrose Avenue',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Montrose Avenue is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'montrose-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Montrose Avenue, past Playfield Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-880.9,-70.5),
      starts:[{actor:'cyclist',at:p(-880.9,-70.5),delay:0}],
      endAt:p(-792.9,-127.2),
      selfCancel:false,
      // The pull-up, and Montrose Avenue behind it, by The Greenway.
      quiet:[{x:-793,z:-127,radius:34},{x:-850,z:-88,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-817.4,-109.9)},frame:{yaw:-15,pitch:28},state:'On Montrose Avenue at 30 mph, past The Greenway.'},
        stopped:{pause:{kind:'stop',at:p(-792.9,-127.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of Playfield Road and The Greenway.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Playfield Road could not see past you.'}},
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
      id:'montrose-move-off',
      turn:'right',
      title:'Moving off',
      where:'Montrose Avenue, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-792.9,-127.2),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-880.9,-70.5),delay:0}],
      endAt:p(-740.7,-168),
      quiet:[{x:-793,z:-127,radius:50},{x:-755,z:-157,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(-792.9,-127.2)},when:{actor:'cyclist',at:p(-803.1,-115.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-792.9,-127.2)},when:{actor:'cyclist',at:p(-763.6,-148.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by along Montrose Avenue and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'heywood-mini',
      title:'Mini-roundabout, ahead',
      where:'Lanacre Avenue at the Heywood Avenue mini-roundabout, ahead',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-351.5,-344.7),
      // (Set going as the car comes up to the mini-roundabout, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'heywood-car',at:p(-351.5,-344.7),delay:0}],
      endAt:p(-255.6,-329.7),
      // (And Lanacre Avenue and Bristol Avenue, cars parked along them, kept quiet until the car is near Grahame Park Way:
      // in traffic, a car coming up Bristol Avenue and the car each waited for the other for nearly two minutes.)
      quietUntil:p(184.6,130.7),
      // The mini-roundabout, Lanacre Avenue ahead, where the green car comes from, and Heywood Avenue, where it goes; then
      // Lanacre Avenue and Bristol Avenue.
      quiet:[{x:-283,z:-329,radius:16},{x:-250,z:-327,radius:22},{x:-285,z:-350,radius:16},
        {x:-196,z:-327,radius:40},{x:-116,z:-323,radius:40},{x:-38,z:-320,radius:40},{x:42,z:-318,radius:40},{x:120,z:-314,radius:40},
        {x:164,z:-267,radius:40},{x:162,z:-199,radius:40},{x:159,z:-127,radius:40},{x:193,z:-69,radius:40},{x:192,z:0,radius:40},
        {x:191,z:71,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-314.9,-333.2)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-294.3,-331.4)},when:{actor:'heywood-car',at:p(-276.7,-327.5)},frame:{yaw:-30,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-294.3,-331.4)},when:{actor:'heywood-car',at:p(-283.8,-338.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'You are going ahead along Lanacre Avenue: a left signal says you are turning into Heywood Avenue.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead along Lanacre Avenue: a right signal says you are going round the mini-roundabout.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming to it the other way, about to turn across.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming along Lanacre Avenue the other way was on the mini-roundabout, going round across your way into Heywood Avenue. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car was there first, going round in front of you into Heywood Avenue.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone into Heywood Avenue and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone into Heywood Avenue.'
        }
      ]
    },
    {
      id:'gpw-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Grahame Park Way at the Aerodrome Road roundabout, first exit on to Aerodrome Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(159.2,174.4),
      // (Set going as the direction is given, from Colindale Avenue: paced to come round as the car stops at the line.)
      starts:[{actor:'ring-car',at:p(159.2,174.4),delay:0}],
      endAt:p(114.2,246.8),
      // (And the mouth of Caversham Road and Caversham Road itself kept quiet until the car is up it: in traffic, a car
      // waiting to come out of it was in the way of the car turning in.)
      quietUntil:p(563.2,340.2),
      // The entry, the roundabout to the right, where the black car comes round, its far side, and the way out on to
      // Aerodrome Road.
      quiet:[{x:105,z:194,radius:12},{x:79,z:182,radius:14},{x:57,z:199,radius:12},{x:98,z:224,radius:14},
        {x:557,z:443,radius:20},{x:562,z:400,radius:30},{x:563,z:345,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(119.3,184.8)},frame:{yaw:0,pitch:22},state:'Approaching the Grahame Park Way roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(102.7,196)},when:{actor:'ring-car',at:p(80.9,181.2)},frame:{yaw:-55,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(102.7,196)},when:{actor:'ring-car',at:p(96.7,218.3)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so the drivers waiting to come on know you are leaving there.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round past Aerodrome Road: everyone waiting at the other entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Colindale Avenue, on your right, was close, about to come across your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Colindale Avenue, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Aerodrome Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Aerodrome Road.'
        }
      ]
    }
  ]
},BEFORE));
