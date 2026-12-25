import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,ELVINGTON_CAR,GOODWINS_CAR,HANSA_CAR,JUBILEE_CAR,QE_CAR} from './kingsLynnRoute2Paths';

/**
 * Kings Lynn, Hardwick Road and Gayton Road: eight challenges from the test centre on Rollesby Road, Hardwick
 * Industrial Estate: left out of Oldmedow Road on to Hansa Road, right at the Hardwick Road lights over a crossing,
 * ahead at the Goodwins Road mini-roundabout, pulling up and moving off on Tennyson Road, ahead at the Elvington
 * mini-roundabout, the third exit at the Gayton Road roundabout on to Queen Elizabeth Way south and the second exit
 * at the Jubilee Roundabout. Chosen from the map and the published evidence (content/packs/kings-lynn/ROUTES.md). Shares
 * route 1's scene, kings-lynn-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
const SPEED_UP={kind:'distractor' as const,id:'speed-up',action:'speed-up',fault:{level:'serious' as const,heading:'Junctions - approach speed',title:'Sped up into the roundabout',
  message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}};
void PED_HORN;void HORN;void WRONG_LEFT;void WRONG_RIGHT;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), taken at the line where the
 * junction and what is coming are both in view. */
const BEFORE:Record<string,BeforeMerge>={
  'oldmedow-end':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1031.5,607.2)},when:{actor:'hansa-car',at:p(-1026.0,585.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Oldmedow Road, at the edge of Hansa Road.'}},
  'hansa-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-1039.4,813.4)},lights:'red',when:{actor:'hansa-pedestrian',at:p(-1051.4,845.6)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Hansa Road, the Hardwick Road lights just ahead, at red.'}},
  'goodwins-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1233.8,127.2)},when:{actor:'goodwins-car',at:p(-1231.9,115.7)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Goodwins Road mini-roundabout.'}},
  'elvington-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(962.0,-817.0)},when:{actor:'elvington-car',at:p(967.1,-815.3)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Elvington mini-roundabout.'}},
  'qe-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1457.6,-702.5)},when:{actor:'qe-car',at:p(1461.1,-684.4)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Gayton Road roundabout.'}},
  'jubilee-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(94.6,719.7)},when:{actor:'jubilee-car',at:p(79.5,713.8)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Jubilee Roundabout.'}}
};

export const KINGS_LYNN_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'kings-lynn-2',
  title:'Kings Lynn: Hardwick Road and Gayton Road',
  scene:'kings-lynn-route-1',
  briefing:'Kings Lynn, Hardwick Road and Gayton Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-376,z:105.9,headingDeg:117},
  // Out of the test centre on to Rollesby Road, Oldmedow Road west, Hansa Road south, Hardwick Road west to the South Gates Roundabout, Vancouver Avenue, Goodwins Road, Tennyson Road and Tennyson Avenue north, Gaywood Road and Lynn Road east, Gayton Road east, Queen Elizabeth Way south to the Jubilee Roundabout, Greenyard Way, Scania Way, Oldmedow Road, Rollesby Road and back in.
  through:pts([[-366,116],[-528,409],[-762,669],[-954,647],[-1041,749],[-1181,791],[-1401,590],[-1539,265],[-1263,149],[-1221,-18],[-1089,-403],[-1049,-779],[-910,-1040],[-562,-1040],[-202,-1008],[372,-931],[805,-845],[1027,26],[365,548],[-359,603],[-640,710],[-660,650],[-528,409],[-378,124],[-366,112],[-345,70]]),
  shifts:[{from:p(-1673.8,377.4),to:p(-1695.2,356.4),left:1.8},{from:p(-1686.1,338.4),to:p(-1674.2,334.5),left:-1.2},{from:p(-1233.1,-146.7),to:p(-1231.4,-166.6),left:0.5}],
  actors:[
    {id:'hansa-car',name:'silver car',colour:'#cbd5e1',speed:8,path:pts(HANSA_CAR)},
    {id:'hansa-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-1049.8,846.5],[-1051.4,845.6],[-1053.0,844.7],[-1055.6,843.2],[-1057.3,842.2],[-1058.8,841.3],[-1060.4,840.4]])},
    {id:'goodwins-car',name:'orange car',colour:'#ea580c',speed:6,path:pts(GOODWINS_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'elvington-car',name:'blue car',colour:'#1e3a8a',speed:6,path:pts(ELVINGTON_CAR)},
    {id:'qe-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(QE_CAR)},
    {id:'jubilee-car',name:'grey car',colour:'#6b7280',speed:9,path:pts(JUBILEE_CAR)}
  ],
  challenges:[
    {
      id:'oldmedow-end',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Oldmedow Road, left on to Hansa Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-888.0,681.2),
      // (Set going as the car comes along Oldmedow Road, so it comes down Hansa Road as the car reaches the end.)
      starts:[{actor:'hansa-car',at:p(-888.0,681.2),delay:0}],
      endAt:p(-1055.3,644.6),
      quiet:[{x:-1036,z:603,radius:16},{x:-1010,z:560,radius:24},{x:-1055,z:650,radius:22},{x:-1000,z:615,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1019.2,613.9)},frame:{yaw:0,pitch:22},state:'Coming to the end of Oldmedow Road.'},
        line:{pause:{kind:'stop',at:p(-1031.5,607.2)},when:{actor:'hansa-car',at:p(-1026.0,585.3)},frame:{yaw:-70,pitch:28},state:'At the end of Oldmedow Road.'},
        clear:{pause:{kind:'stop',at:p(-1031.5,607.2)},when:{actor:'hansa-car',at:p(-1044.1,620.9)},frame:{yaw:-15,pitch:28},state:'Still at the end of Oldmedow Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Hansa Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Hansa Road, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming down Hansa Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming down Hansa Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming the other way along Hansa Road, and anyone crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and Hansa Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the silver car had gone by and Hansa Road was clear both ways.'
        }
      ]
    },
    {
      id:'hansa-lights',
      turn:'right',
      title:'Pedestrian crossing at the lights, right turn',
      where:'Hansa Road at the Hardwick Road lights, right on to Hardwick Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-1042.2,736.0),
      // (Set going as the car comes down Hansa Road, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'hansa-pedestrian',at:p(-1042.2,736.0),delay:0}],
      lights:p(-1060.3,854.4),lightsAll:true,
      endAt:p(-1084.2,852.8),
      quiet:[{x:-1054,z:844,radius:16},{x:-1037,z:809,radius:18},{x:-1075,z:856,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1036.2,806.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Hardwick Road lights on Hansa Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-1049.1,834.3)},lights:'red',when:{actor:'hansa-pedestrian',at:p(-1053.0,844.7)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-1049.1,834.3)},lights:'red',when:{actor:'hansa-pedestrian',at:p(-1058.8,841.3)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','slow-down','speed-up','horn'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Hardwick Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','slow-down'],['mirror-right','mirror-interior','signal-right','slow-down']],
          next:{then:'line'},
          explain:'Interior and right mirrors, signal right, then slow down: the lights were red, with someone crossing.'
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
          buttons:['look-right','look-left','mirror-interior','mirror-right','give-way','go'],
          neutral:['mirror-interior','mirror-right'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go, giving way to anyone coming towards you: the lights were green and the pedestrian was across Hansa Road.'
        }
      ]
    },
    {
      id:'goodwins-mini',
      title:'Mini-roundabout, ahead',
      where:'Vancouver Avenue at the Goodwins Road mini-roundabout, ahead on to Goodwins Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-1381.9,188.6),
      // (Set going as the car comes along Vancouver Avenue, so it comes whatever held the car up.)
      starts:[{actor:'goodwins-car',at:p(-1381.9,188.6),delay:0}],
      endAt:p(-1206.4,91.4),
      quiet:[{x:-1227,z:121,radius:16},{x:-1290,z:95,radius:22},{x:-1215,z:60,radius:18},{x:-1262,z:150,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1254.3,141.8)},frame:{yaw:0,pitch:22},state:'Approaching the Goodwins Road mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-1233.8,127.2)},when:{actor:'goodwins-car',at:p(-1231.9,115.7)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1233.8,127.2)},when:{actor:'goodwins-car',at:p(-1229.4,125.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on, up Goodwins Road: a left signal says you are turning into the other arm of Goodwins Road, on your left.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on: a right signal says you are going round past your exit.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the orange car was already coming to it from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight on.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car from the left-hand arm of Goodwins Road was already on the mini-roundabout, coming round in front of you to turn right into Vancouver Avenue. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The orange car was already at the mini-roundabout: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car from Goodwins Road, on your left, was already on the mini-roundabout, coming round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone off down Vancouver Avenue behind you and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the orange car had gone round and off down Vancouver Avenue.'
        }
      ]
    },
    {
      id:'tennyson-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Tennyson Road, past Exton\'s Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-1219.8,4.2),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      selfCancel:false,
      endAt:p(-1231.6,-164.6),
      quiet:[{x:-1232,z:-165,radius:34},{x:-1234,z:-120,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1233.3,-137.7)},frame:{yaw:-15,pitch:28},state:'On Tennyson Road, past Exton\'s Road.'},
        stopped:{pause:{kind:'stop',at:p(-1231.6,-164.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Exton\'s Road and Avenue Road.'}},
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
      id:'tennyson-move-off',
      turn:'right',
      title:'Moving off',
      where:'Tennyson Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-1231.6,-164.6),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-1231.6,-164.6),delay:0}],
      endAt:p(-1226.4,-187.9),
      quiet:[{x:-1232,z:-165,radius:40},{x:-1234,z:-120,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-1231.6,-164.6)},when:{actor:'cyclist',at:p(-1229.9,-147.6)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-1231.6,-164.6)},when:{actor:'cyclist',at:p(-1226.0,-180.6)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on along Tennyson Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'elvington-mini',
      title:'Mini-roundabout, ahead',
      where:'Gayton Road at the Elvington mini-roundabout, ahead on Gayton Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(818.2,-844.3),
      // (Set going as the car comes along Gayton Road, so it comes whatever held the car up.)
      starts:[{actor:'elvington-car',at:p(818.2,-844.3),delay:0}],
      endAt:p(1006.4,-807.1),
      quiet:[{x:972,z:-814,radius:16},{x:1030,z:-800,radius:20},{x:985,z:-860,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(936.7,-819.9)},frame:{yaw:0,pitch:22},state:'Approaching the Elvington mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(962.0,-817.0)},when:{actor:'elvington-car',at:p(967.1,-815.3)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(962.0,-817.0)},when:{actor:'elvington-car',at:p(975.3,-836.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on along Gayton Road: a left signal says you are turning into Elvington.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on: a right signal says you are going round past your exit.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the blue car was already coming to it from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight on.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming the other way along Gayton Road was already on the mini-roundabout, coming round in front of you to turn right into Elvington. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The blue car was already at the mini-roundabout: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming the other way was already on the mini-roundabout, turning right into Elvington across your way.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off into Elvington and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone round and off into Elvington.'
        }
      ]
    },
    {
      id:'qe-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Gayton Road at its roundabout with Queen Elizabeth Way and Lynn Road, third exit, on to Queen Elizabeth Way south',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(1364.0,-720.2),
      // (Set going as the car comes along Gayton Road, so it comes round whatever held the car up.)
      starts:[{actor:'qe-car',at:p(1364.0,-720.2),delay:0}],
      endAt:p(1477.3,-644.5),
      quiet:[{x:1485,z:-688,radius:14},{x:1459,z:-703,radius:16},{x:1440,z:-700,radius:18},{x:1463,z:-640,radius:20},{x:1505,z:-730,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(1434.8,-701.7)},frame:{yaw:0,pitch:22},state:'On Gayton Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(1457.6,-702.5)},when:{actor:'qe-car',at:p(1461.1,-684.4)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(1457.6,-702.5)},when:{actor:'qe-car',at:p(1476.9,-714.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Queen Elizabeth Way south, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Queen Elizabeth Way north: everyone round you would be misled.'}},
            SPEED_UP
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round the roundabout from Queen Elizabeth Way south, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Queen Elizabeth Way south, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off up Queen Elizabeth Way north and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off up Queen Elizabeth Way north. Keep the right signal on until you pass Lynn Road, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'jubilee-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Queen Elizabeth Way at the Jubilee Roundabout, second exit, on to Greenyard Way',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(211.3,646.4),
      // (Set going as the car comes along Queen Elizabeth Way, so it comes round whatever held the car up.)
      starts:[{actor:'jubilee-car',at:p(211.3,646.4),delay:0}],
      endAt:p(30.5,714.9),
      quiet:[{x:68,z:736,radius:14},{x:96,z:723,radius:16},{x:115,z:700,radius:20},{x:40,z:700,radius:18},{x:60,z:765,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(110.9,704.3)},frame:{yaw:0,pitch:22},state:'On Queen Elizabeth Way, the Jubilee Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(94.6,719.7)},when:{actor:'jubilee-car',at:p(79.5,713.8)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(94.6,719.7)},when:{actor:'jubilee-car',at:p(92.0,744.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the second exit',
              message:'Signal right on the way in: your exit, Greenyard Way, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Queen Elizabeth Way west: everyone round you would be misled.'}},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the second exit, Greenyard Way, is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming round the Jubilee Roundabout from Greenyard Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from Greenyard Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone off along Queen Elizabeth Way west and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone off along Queen Elizabeth Way west. Keep the right signal on until you pass it, the exit before yours, then signal left.'
        }
      ]
    }
  ]
},BEFORE));
