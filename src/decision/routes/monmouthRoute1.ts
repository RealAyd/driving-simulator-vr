import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,DIXTON_MINI_CAR,DIXTON_RIGHT_CAR,DIXTON_ROUNDABOUT_CAR,MONNOW_CROSSING_PEDESTRIAN,OSBASTON_RIGHT_CAR,ROCKFIELD_ZEBRA_PEDESTRIAN} from './monmouthRoute1Paths';

/**
 * Monmouth: Dixton Road and Monnow Street: eight challenges on a loop from the test centre: right into Dixton Road across oncoming traffic, pulling up and moving off on Dixton Road, a roundabout on Dixton Road, a mini-roundabout on Dixton Road, a signal crossing on Monnow Street, a zebra crossing on Rockfield Road and turning right on to Osbaston Road. Chosen from the map and the published evidence (content/packs/monmouth/ROUTES.md). Scene monmouth-route-1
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
  'dixton-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-215.7,-57.6)},when:{actor:'dixton-right-car',at:p(-218.6,-95.4)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Dixton Road.'}},
  'dixton-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(543.2,-544.5)},when:{actor:'dixton-roundabout-car',at:p(532.9,-522.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'dixton-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(75.6,-274.3)},when:{actor:'dixton-mini-car',at:p(54.4,-250.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'monnow-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-553.9,333.3)},lights:'red',when:{actor:'monnow-crossing-pedestrian',at:p(-580.8,370.1)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Monnow Street, the crossing just ahead.'}},
  'rockfield-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-952.3,288.6)},when:{actor:'rockfield-zebra-pedestrian',at:p(-983.5,248.9)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Rockfield Road, the crossing just ahead.'}},
  'osbaston-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-383.0,-386.9)},when:{actor:'osbaston-right-car',at:p(-348.7,-377.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Inglis Bridge, at the edge of Osbaston Road.'}}
};

export const MONMOUTH_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'monmouth-1',
  title:'Monmouth: Dixton Road and Monnow Street',
  scene:'monmouth-route-1',
  briefing:'Monmouth: Dixton Road and Monnow Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:47.3,z:26.9,headingDeg:303},
  through:pts([[31,16],[-29,31],[-73,73],[-95,73],[-161,48],[-203,-13],[-61,-144],[255,-433],[529,-547],[523,-539],[255,-433],[-61,-144],[-333,14],[-398,167],[-434,205],[-538,313],[-653,444],[-616,509],[-571,601],[-599,665],[-685,643],[-816,506],[-886,418],[-960,272],[-996,169],[-950,-14],[-661,-77],[-491,-279],[-412,-362],[-388,-380],[-284,-332],[-230,-200],[-223,-113],[-203,-13],[-161,48],[-87,55],[-29,31],[41,23]]),
  shifts:[{from:p(18.8,6.9),to:p(14.6,6.1),left:-0.5},{from:p(-72.8,72.4),to:p(-78.2,78.5),left:-0.2},{from:p(511.0,-545.7),to:p(507.1,-546.4),left:-0.35},{from:p(-662.4,459.9),to:p(-660.9,471.8),left:-1.5},{from:p(-749.0,578.1),to:p(-751.7,575.9),left:-0.35},{from:p(-191.3,34.9),to:p(-190.3,37.2),left:-0.2},{from:p(9.8,-193.5),to:p(24.8,-213.5),left:0.5}],
  actors:[
    {id:'dixton-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(DIXTON_RIGHT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'dixton-roundabout-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(DIXTON_ROUNDABOUT_CAR)},
    {id:'dixton-mini-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(DIXTON_MINI_CAR)},
    {id:'monnow-crossing-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(MONNOW_CROSSING_PEDESTRIAN)},
    {id:'rockfield-zebra-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(ROCKFIELD_ZEBRA_PEDESTRIAN)},
    {id:'osbaston-right-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(OSBASTON_RIGHT_CAR)}
  ],
  challenges:[
    {
      id:'dixton-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Monk Street, right into Dixton Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-193.9,27.4),
      starts:[{actor:'dixton-right-car',at:p(-193.9,27.4),delay:0}],
      endAt:p(-189.2,-74.0),
      quiet:[{x:-216,z:-58,radius:14},{x:-219,z:-95,radius:22},{x:-194,z:27,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-210.1,-34.2)},frame:{yaw:0,pitch:20},state:'On Monk Street.'},
        centre:{pause:{kind:'stop',at:p(-215.7,-57.6)},when:{actor:'dixton-right-car',at:p(-218.6,-95.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Dixton Road.'},
        clear:{pause:{kind:'stop',at:p(-215.7,-57.6)},when:{actor:'dixton-right-car',at:p(-207.5,-38.0)},frame:{yaw:40,pitch:32},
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
              message:'The white car was coming along Monk Street towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming along Monk Street towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Dixton Road',
              message:'Look into Dixton Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Dixton Road is clear, then turn: the white car had gone by.'
        }
      ]
    },
    {
      id:'dixton-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Dixton Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-5.0,-178.7),
      starts:[{actor:'cyclist',at:p(-5.0,-178.7),delay:0}],
      endAt:p(24.8,-213.5),
      selfCancel:false,
      quiet:[{x:25,z:-213,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(9.8,-193.5)},frame:{yaw:-15,pitch:28},state:'On Dixton Road.'},
        stopped:{pause:{kind:'stop',at:p(24.8,-213.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'dixton-move-off',
      turn:'right',
      title:'Moving off',
      where:'Dixton Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(24.8,-213.5),
      starts:[{actor:'cyclist',at:p(-5.0,-178.7),delay:0}],
      endAt:p(46.7,-240.8),
      quietUntil:p(69.9,-270.5),
      quiet:[{x:25,z:-213,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(24.8,-213.5)},when:{actor:'cyclist',at:p(13.3,-195.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(24.8,-213.5)},when:{actor:'cyclist',at:p(46.6,-240.7)},frame:{yaw:-170,pitch:26},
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
      id:'dixton-roundabout',
      turn:'right',
      title:'Roundabout, turn right (fourth exit)',
      where:'Dixton Road at the roundabout, right on to Dixton Road',
      instruction:'At the roundabout, take the fourth exit, please.',
      instructAt:p(445.7,-528.5),
      starts:[{actor:'dixton-roundabout-car',at:p(445.7,-528.5),delay:0}],
      endAt:p(514.9,-544.5),
      quietUntil:p(445.7,-524.6),
      quiet:[{x:562,z:-513,radius:35},{x:526,z:-548,radius:14},{x:500,z:-548,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(515.5,-547.3)},frame:{yaw:0,pitch:22},state:'On Dixton Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(543.2,-544.5)},when:{actor:'dixton-roundabout-car',at:p(532.9,-522.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(543.2,-544.5)},when:{actor:'dixton-roundabout-car',at:p(565.2,-545.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are taking the fourth exit.'}},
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
      id:'dixton-mini',
      title:'Mini-roundabout, ahead',
      where:'Dixton Road at the mini-roundabout, ahead on to Dixton Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(126.7,-339.8),
      starts:[{actor:'dixton-mini-car',at:p(126.7,-339.8),delay:0}],
      endAt:p(47.7,-236.4),
      quiet:[{x:66,z:-261,radius:16},{x:86,z:-289,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(92.4,-296.7)},frame:{yaw:0,pitch:22},state:'On Dixton Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(75.6,-274.3)},when:{actor:'dixton-mini-car',at:p(54.4,-250.1)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(75.6,-274.3)},when:{actor:'dixton-mini-car',at:p(79.2,-285.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signalled left too soon',
              message:'A left signal on the approach says you are taking the first exit: signal left only once you are past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the mini-roundabout',
              message:'Slow down for the mini-roundabout: you may have to give way to traffic coming round from the right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car was coming round the mini-roundabout from your right, close. Give way to traffic on the mini-roundabout. The examiner had to stop the car.'}},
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
      id:'monnow-crossing',
      title:'Pedestrian crossing',
      where:'Monnow Street, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-530.2,306.7),
      starts:[{actor:'monnow-crossing-pedestrian',at:p(-530.2,306.7),delay:0}],
      lights:p(-585.22,366.05),
      endAt:p(-600.7,385.7),
      quietUntil:p(-880.5,440.0),
      quiet:[{x:-585,z:366,radius:18},{x:-663,z:466,radius:30},{x:-618,z:706,radius:30},{x:-870,z:462,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-553.9,333.3)},lights:'red',frame:{yaw:0,pitch:24},state:'On Monnow Street, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-577.8,360.2)},lights:'red',when:{actor:'monnow-crossing-pedestrian',at:p(-584.4,366.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-577.8,360.2)},lights:'red',when:{actor:'monnow-crossing-pedestrian',at:p(-590.0,361.8)},frame:{yaw:0,pitch:30},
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
      id:'rockfield-zebra',
      title:'Zebra crossing',
      where:'Rockfield Road, the zebra crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-937.9,312.4),
      starts:[{actor:'rockfield-zebra-pedestrian',at:p(-937.9,312.4),delay:0}],
      endAt:p(-994.6,226.0),
      quietUntil:p(-352.5,-383.1),
      quiet:[{x:-979,z:245,radius:18},{x:-976,z:147,radius:30},{x:-375,z:-392,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-952.3,288.6)},frame:{yaw:0,pitch:24},state:'On Rockfield Road, the crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-975.0,253.3)},when:{actor:'rockfield-zebra-pedestrian',at:p(-979.6,246.0)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-975.0,253.3)},when:{actor:'rockfield-zebra-pedestrian',at:p(-973.5,241.6)},frame:{yaw:0,pitch:30},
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
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Pedestrian crossings',title:'Did not slow for the crossing',
              message:'Someone was stepping on to the zebra crossing. Slow down in good time to stop for them.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a crossing',
              message:'Someone was crossing. Speeding up to get through first puts them at risk.'}},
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
            {kind:'unsafe',id:'zebra',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on with someone crossing',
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
      id:'osbaston-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Inglis Bridge, right on to Osbaston Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-442.6,-334.0),
      starts:[{actor:'osbaston-right-car',at:p(-442.6,-334.0),delay:0}],
      endAt:p(-330.9,-370.7),
      quietUntil:p(36.6,18.4),
      quiet:[{x:-383,z:-387,radius:18},{x:-349,z:-378,radius:14},{x:-190,z:37,radius:30},{x:-72,z:59,radius:30},{x:17,z:4,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-395.5,-374.0)},frame:{yaw:0,pitch:22},state:'On Inglis Bridge, Osbaston Road ahead.'},
        line:{pause:{kind:'stop',at:p(-383.0,-386.9)},when:{actor:'osbaston-right-car',at:p(-348.7,-377.8)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-383.0,-386.9)},when:{actor:'osbaston-right-car',at:p(-397.0,-403.0)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Osbaston Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Osbaston Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Osbaston Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Osbaston Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Osbaston Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
