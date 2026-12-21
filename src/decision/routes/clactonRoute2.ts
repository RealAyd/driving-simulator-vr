import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {RING_CAR,MINI_CAR,ZEBRA_PEDESTRIAN,ALTON_CAR,CYCLIST,CARNARVON_CAR} from './clactonRoute2Paths';

/**
 * Clacton-on-Sea, Old Road and Anchor Road: eight challenges from the test centre at 103-105 Carnarvon Road: the first
 * exit at the Carnarvon Road roundabout, the first exit at the Coppins Road mini-roundabout, the zebra crossing on Old Road,
 * the first exit at the Alton Park Road mini-roundabout, pulling up and moving off on Anchor Road, ahead at the Rosemary
 * Road lights, and left out of Hayes Road on to Carnarvon Road on the way back. Wellesley Road, Olivers Road, Old Road,
 * St Osyth Road, Alton Park Road, Rosemary Road West and Pier Avenue are driven between them. Chosen from the map and the
 * published evidence (content/packs/clacton-on-sea/ROUTES.md). Scene clacton-on-sea-routes (OpenStreetMap). A practice
 * route, not a confirmed test route.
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
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'carnarvon-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-35.8,-327.1)},when:{actor:'ring-car',at:p(-8.6,-325.4)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Carnarvon Road roundabout.'}},
  'coppins-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-196.3,-601.9)},when:{actor:'mini-car',at:p(-204.3,-598.4)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Coppins Road mini-roundabout.'}},
  'old-road-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-285.5,-339.7)},when:{actor:'zebra-pedestrian',at:p(-289.3,-306.7)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Old Road, the zebra crossing ahead.'}},
  'alton-park-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-462.5,-175.9)},when:{actor:'alton-car',at:p(-482.4,-184.9)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Alton Park Road mini-roundabout.'}},
  'rosemary-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-117.2,131.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Rosemary Road lights. They are red.'}},
  'hayes-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(51.3,-235.9)},when:{actor:'carnarvon-car',at:p(65.6,-222.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Hayes Road, at the edge of Carnarvon Road.'}}
};

export const CLACTON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'clacton-on-sea-2',
  title:'Clacton: Old Road and Anchor Road',
  scene:'clacton-on-sea-routes',
  briefing:'Clacton, Old Road and Anchor Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // On Wellesley Road behind the test centre, facing north, towards the roundabout.
  start:{x:-65,z:-200,headingDeg:13},
  // Wellesley Road north through the roundabout, Wellesley Road to Olivers Road, Olivers Road west, Old Road south
  // over its mini-roundabouts to St Osyth Road, St Osyth Road west, Alton Park Road, Anchor Road east, Old Road south,
  // Rosemary Road West, Pier Avenue, Rosemary Road through its lights, Hayes Road north, Carnarvon Road, the roundabout
  // and back on to Wellesley Road.
  through:pts([[0,-557],[-230,-501],[-379,-200],[-606,-100],[-482,-33],[-296,56],[-197,121],[-83,154],[-34,56],[-46,-284]]),
  // Pulled in to the kerb on Anchor Road (past the end of Upper Park Road, and room for the cyclist to pass).
  shifts:[{from:p(-501.2,-34.2),to:p(-471.3,-32.7),left:0.5}],
  actors:[
    {id:'ring-car',name:'green car',colour:'#16a34a',speed:8,path:pts(RING_CAR)},
    {id:'mini-car',name:'red car',colour:'#dc2626',speed:8,path:pts(MINI_CAR)},
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts(ZEBRA_PEDESTRIAN)},
    {id:'alton-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(ALTON_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'carnarvon-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(CARNARVON_CAR)}
  ],
  challenges:[
    {
      id:'carnarvon-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Wellesley Road at the Carnarvon Road roundabout, first exit, on along Wellesley Road north',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-66.7,-203.4),
      starts:[{actor:'ring-car',at:p(-66.7,-203.4),delay:0}],
      endAt:p(-27.8,-370.6),
      quiet:[{x:-24,z:-339,radius:24},{x:4,z:-316,radius:18},{x:-36,z:-342,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-45.1,-300.8)},frame:{yaw:0,pitch:22},state:'On Wellesley Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-35.8,-327.1)},when:{actor:'ring-car',at:p(-8.6,-325.4)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-35.8,-327.1)},when:{actor:'ring-car',at:p(-36.7,-338.4)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are leaving at the first exit, on along Wellesley Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round towards Carnarvon Road: the drivers waiting there would hold back for nothing, or pull out late.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round from Carnarvon Road, on your right, was going on past your way in. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from your right was going on past your way in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off along Wellesley Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on round.'
        }
      ]
    },
    {
      id:'coppins-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Old Road at the Coppins Road mini-roundabout, first exit, on along Old Road south',
      instruction:'At the mini-roundabout, take the first exit, please.',
      instructAt:p(-180,-639.5),
      starts:[{actor:'mini-car',at:p(-180,-639.5),delay:0}],
      endAt:p(-204.9,-582),
      // (And Magdalen Road, where the red car comes from, so no traffic follows it in to the mini-roundabout.)
      quiet:[{x:-202,z:-594,radius:14},{x:-221,z:-597,radius:18},{x:-208,z:-574,radius:16},{x:-258,z:-619,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-184.8,-627.4)},frame:{yaw:0,pitch:20},state:'On Old Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-196.3,-601.9)},when:{actor:'mini-car',at:p(-204.3,-598.4)},frame:{yaw:-40,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-196.3,-601.9)},when:{actor:'mini-car',at:p(-207.7,-573.8)},frame:{yaw:-5,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are leaving at the first exit, on along Old Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round into Coppins Road: the driver waiting there would hold back for nothing, or pull out late.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Coppins Road, on your right, was going round the mini-roundabout across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car from Coppins Road, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Old Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on along Old Road.'
        }
      ]
    },
    {
      id:'old-road-zebra',
      title:'Zebra crossing',
      where:'Old Road, the zebra crossing by Page Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-282.6,-355.1),
      starts:[{actor:'zebra-pedestrian',at:p(-285.3,-340.4),delay:0}],
      endAt:p(-294.6,-290.5),
      quiet:[{x:-292,z:-307,radius:14},{x:-288,z:-306,radius:18},{x:-297,z:-308,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-285.5,-339.7)},frame:{yaw:0,pitch:22},state:'On Old Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-290.7,-312.1)},when:{actor:'zebra-pedestrian',at:p(-289.3,-306.7)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-290.7,-312.1)},when:{actor:'zebra-pedestrian',at:p(-297,-308.1)},frame:{yaw:0,pitch:30},
          state:'Still at the zebra crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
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
      id:'alton-park-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'St Osyth Road at the Alton Park Road mini-roundabout, first exit, into Alton Park Road',
      instruction:'At the mini-roundabout, take the first exit, please.',
      instructAt:p(-438.6,-173.4),
      starts:[{actor:'alton-car',at:p(-438.6,-173.4),delay:0}],
      endAt:p(-480,-164.7),
      quiet:[{x:-472,z:-179,radius:14},{x:-501,z:-194,radius:18},{x:-478,z:-166,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-434.6,-173.2)},frame:{yaw:0,pitch:20},state:'On St Osyth Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-462.5,-175.9)},when:{actor:'alton-car',at:p(-482.4,-184.9)},frame:{yaw:-40,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-462.5,-175.9)},when:{actor:'alton-car',at:p(-474.1,-170.1)},frame:{yaw:-5,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are leaving at the first exit, into Alton Park Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round along St Osyth Road: the drivers waiting there would hold back for nothing, or pull out late.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along St Osyth Road, on your right, was going round the mini-roundabout across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car from St Osyth Road, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off down Alton Park Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone on into Alton Park Road.'
        }
      ]
    },
    {
      id:'anchor-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Anchor Road, east of Upper Park Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-546.2,-36.4),
      starts:[],
      endAt:p(-471.3,-32.7),
      selfCancel:false,
      quiet:[{x:-466,z:-33,radius:34},{x:-497,z:-34,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-521.2,-35.4)},frame:{yaw:-15,pitch:28},state:'On Anchor Road, past Upper Park Road.'},
        stopped:{pause:{kind:'stop',at:p(-471.3,-32.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction, or opposite one: drivers coming out of the side roads off Anchor Road could not see past you.'}},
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
      id:'anchor-move-off',
      turn:'right',
      title:'Moving off',
      where:'Anchor Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-471.3,-32.7),
      starts:[{actor:'cyclist',at:p(-471.3,-32.7),delay:0}],
      endAt:p(-449.3,-31.9),
      quiet:[{x:-471,z:-33,radius:40},{x:-497,z:-34,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-471.3,-32.7)},when:{actor:'cyclist',at:p(-485.3,-31.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-471.3,-32.7)},when:{actor:'cyclist',at:p(-449.3,-31.8)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Anchor Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'rosemary-lights',
      title:'Traffic lights, ahead',
      where:'Rosemary Road at the Jackson Road lights, ahead towards Hayes Road',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-167.7,127.2),
      starts:[],
      lights:p(-94.1,156.1),lightsAll:true,
      endAt:p(-79.3,158.4),
      quiet:[{x:-96,z:156,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-117.2,131.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Rosemary Road lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-99.6,153.1)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-99.6,153.1)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right','signal-left'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic on Jackson Road and Pier Avenue at risk.'}},
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:{level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
              message:'Mirrors first, then signal: you need to know who your signal is for.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on to Rosemary Road: a right signal misleads the drivers round you.'}}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down'],['mirror-interior','mirror-left','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red. Rosemary Road bears left away from Jackson Road, so a left signal is right, and none is fine too.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-interior','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look along Jackson Road and Pier Avenue both ways for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look along Jackson Road and Pier Avenue both ways, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'hayes-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Hayes Road, left on to Carnarvon Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-1.6,-170.1),
      // (Its way now starts past the lights, about 4 s from Hayes Road: set off a little after the instruction.)
      starts:[{actor:'carnarvon-car',at:p(-1.6,-170.1),delay:7}],
      endAt:p(44,-254.2),
      quiet:[{x:53,z:-240,radius:14},{x:71,z:-215,radius:18},{x:39,z:-262,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(29.4,-218.4)},frame:{yaw:0,pitch:22},state:'On Hayes Road, Carnarvon Road ahead.'},
        line:{pause:{kind:'stop',at:p(51.3,-235.9)},when:{actor:'carnarvon-car',at:p(65.6,-222.8)},frame:{yaw:-70,pitch:26},state:'At the end of Hayes Road, at the edge of Carnarvon Road.'},
        clear:{pause:{kind:'stop',at:p(51.3,-235.9)},when:{actor:'carnarvon-car',at:p(42,-257.2)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Carnarvon Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Carnarvon Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Carnarvon Road, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Carnarvon Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Carnarvon Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming the other way along Carnarvon Road, and anyone crossing the end of Hayes Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Carnarvon Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Carnarvon Road was clear both ways.'
        }
      ]
    }
  ]
},BEFORE));
