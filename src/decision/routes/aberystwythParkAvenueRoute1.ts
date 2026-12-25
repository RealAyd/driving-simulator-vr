import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BOULEVARD_RIGHT_CAR,CENTRE_RIGHT_CAR,CYCLIST,FFORDD_SULIEN_MINI_CAR,NORTHGATE_CROSSING_PEDESTRIAN,PARC_Y_LLYN_ROUNDABOUT_CAR,QUEBEC_ZEBRA_PEDESTRIAN} from './aberystwythParkAvenueRoute1Paths';

/**
 * Aberystwyth, Boulevard St Brieuc and Northgate Street: eight challenges on a loop from the test centre: right on to Boulevard St Brieuc, the second exit at the Parc-y-Llyn roundabout, pulling up and moving off on Heol-y-Bont, left at the Ffordd Sulien mini-roundabout, the Quebec Road zebra crossing, the Northgate Street signal crossing, and right across oncoming traffic back into the test centre. Chosen from the map and the published evidence (content/packs/aberystwyth-park-avenue/ROUTES.md). Scene aberystwyth-park-avenue-route-1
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
  'boulevard-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-529.0,-35.2)},when:{actor:'boulevard-right-car',at:p(-499.2,-19.9)},frame:{yaw:-60,pitch:40,shift:4},
    state:'At the end of the test centre\'s road, at the edge of Boulevard St Brieuc.'}},
  'parc-y-llyn-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(167.1,392.2)},when:{actor:'parc-y-llyn-roundabout-car',at:p(168.0,416.6)},frame:{yaw:-60,pitch:40,shift:2},
    state:'At the give way line of the roundabout.'}},
  'ffordd-sulien-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(768.8,316.5)},when:{actor:'ffordd-sulien-mini-car',at:p(790.0,296.3)},frame:{yaw:-60,pitch:40,shift:2},
    state:'At the give way line of the mini-roundabout.'}},
  'quebec-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(412.4,-6.1)},when:{actor:'quebec-zebra-pedestrian',at:p(374.6,-39.5)},panel:'right',frame:{yaw:-10,pitch:44,shift:6},
    state:'On Quebec Road, the crossing just ahead.'}},
  'northgate-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-518.5,-629.8)},lights:'red',when:{actor:'northgate-crossing-pedestrian',at:p(-564.0,-628.9)},panel:'right',frame:{yaw:-5,pitch:44,shift:4},
    state:'On Northgate Street, the crossing just ahead.'}},
  'centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-526.5,-46.8)},when:{actor:'centre-right-car',at:p(-499.7,-19.9)},frame:{yaw:5,pitch:40,shift:-6},
    state:'Waiting to turn right into the test centre\'s road.'}}
};

export const ABERYSTWYTH_PARK_AVENUE_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'aberystwyth-park-avenue-1',
  title:'Aberystwyth: Boulevard St Brieuc and Northgate Street',
  scene:'aberystwyth-park-avenue-route-1',
  briefing:'Aberystwyth: Boulevard St Brieuc and Northgate Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-562,z:12,headingDeg:40},
  through:pts([[-419,37],[-150,224],[45,337],[282,479],[609,608],[709,461],[650,239],[335,-61],[83,-157],[-251,-489],[-405,-605],[-560,-635],[-584,-592],[-585,-509],[-700,-435],[-738,-288],[-658,-192],[-558,7]]),
  shifts:[{from:p(382.1,600.5),to:p(383.5,602.0),left:0.9},{from:p(-584.3,-631.5),to:p(-588.7,-622.8),left:-0.9},{from:p(-620.9,-482.8),to:p(-626.1,-479.9),left:-0.75},{from:p(-788.1,-369.2),to:p(-790.3,-362.7),left:-0.5},{from:p(-679.9,-222.2),to:p(-675.0,-214.7),left:0.6},{from:p(563.0,627.6),to:p(585.4,616.4),left:0.5},{from:p(-614.7,-488.3),to:p(-628.7,-478.4),left:-0.4}],
  actors:[
    {id:'boulevard-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(BOULEVARD_RIGHT_CAR)},
    {id:'parc-y-llyn-roundabout-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(PARC_Y_LLYN_ROUNDABOUT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ffordd-sulien-mini-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(FFORDD_SULIEN_MINI_CAR)},
    {id:'quebec-zebra-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(QUEBEC_ZEBRA_PEDESTRIAN)},
    {id:'northgate-crossing-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(NORTHGATE_CROSSING_PEDESTRIAN)},
    {id:'centre-right-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(CENTRE_RIGHT_CAR)}
  ],
  challenges:[
    {
      id:'boulevard-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'Leaving the test centre: the end of the test centre\'s road, right on to Boulevard St Brieuc',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-559.3,6.4),
      starts:[{actor:'boulevard-right-car',at:p(-559.3,6.4),delay:0}],
      endAt:p(-485.3,-12.9),
      quiet:[{x:-529,z:-35,radius:18},{x:-499,z:-20,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-539.6,-20.6)},frame:{yaw:0,pitch:22},state:'On the test centre\'s road, Boulevard St Brieuc ahead.'},
        line:{pause:{kind:'stop',at:p(-529.0,-35.2)},when:{actor:'boulevard-right-car',at:p(-499.2,-19.9)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-529.0,-35.2)},when:{actor:'boulevard-right-car',at:p(-540.1,-56.0)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Boulevard St Brieuc know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Boulevard St Brieuc from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Boulevard St Brieuc from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Boulevard St Brieuc from the right was close.'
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
              message:'The white car had gone by and Boulevard St Brieuc was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'parc-y-llyn-roundabout',
      title:'Roundabout, ahead (second exit)',
      where:'Boulevard St Brieuc at the Parc-y-Llyn roundabout, ahead on to Parc-y-Llyn',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(92.0,359.1),
      starts:[{actor:'parc-y-llyn-roundabout-car',at:p(92.0,359.1),delay:0}],
      endAt:p(221.9,429.2),
      quiet:[{x:185,z:410,radius:24},{x:150,z:388,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(140.1,384.9)},frame:{yaw:0,pitch:22},state:'On Boulevard St Brieuc, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(167.1,392.2)},when:{actor:'parc-y-llyn-roundabout-car',at:p(168.0,416.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(167.1,392.2)},when:{actor:'parc-y-llyn-roundabout-car',at:p(187.5,384.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
      id:'heol-y-bont-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Heol-y-Bont, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(521.2,644.0),
      starts:[{actor:'cyclist',at:p(521.2,644.0),delay:0}],
      endAt:p(585.4,616.4),
      selfCancel:false,
      quiet:[{x:585,z:616,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(563.0,627.6)},frame:{yaw:-15,pitch:28},state:'On Heol-y-Bont.'},
        stopped:{pause:{kind:'stop',at:p(585.4,616.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'heol-y-bont-move-off',
      turn:'right',
      title:'Moving off',
      where:'Heol-y-Bont, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(585.4,616.4),
      starts:[{actor:'cyclist',at:p(521.2,644.0),delay:0}],
      endAt:p(617.3,602.1),
      quietUntil:p(653.6,585.3),
      quiet:[{x:585,z:616,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(585.4,616.4)},when:{actor:'cyclist',at:p(567.2,627.0)},frame:{yaw:-155,pitch:28},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(585.4,616.4)},when:{actor:'cyclist',at:p(617.2,602.1)},frame:{yaw:-170,pitch:26},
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
      id:'ffordd-sulien-mini',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Heol-y-Bont at the Ffordd Sulien mini-roundabout, left on to Ffordd Sulien',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(732.9,378.9),
      starts:[{actor:'ffordd-sulien-mini-car',at:p(732.9,378.9),delay:0}],
      endAt:p(738.1,285.7),
      quiet:[{x:774,z:303,radius:16},{x:760,z:332,radius:14},{x:812,z:284,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(755.1,341.0)},frame:{yaw:0,pitch:22},state:'On Heol-y-Bont, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(768.8,316.5)},when:{actor:'ffordd-sulien-mini-car',at:p(790.0,296.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(768.8,316.5)},when:{actor:'ffordd-sulien-mini-car',at:p(755.4,294.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
      id:'quebec-zebra',
      title:'Zebra crossing',
      where:'Quebec Road, the zebra crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(429.4,12.3),
      starts:[{actor:'quebec-zebra-pedestrian',at:p(429.4,12.3),delay:0}],
      endAt:p(357.0,-56.9),
      quiet:[{x:379,z:-44,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(412.4,-6.1)},frame:{yaw:0,pitch:24},state:'On Quebec Road, the crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(383.6,-36.6)},when:{actor:'quebec-zebra-pedestrian',at:p(377.9,-43.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(383.6,-36.6)},when:{actor:'quebec-zebra-pedestrian',at:p(382.9,-48.7)},frame:{yaw:0,pitch:30},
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
      id:'northgate-crossing',
      title:'Pedestrian crossing',
      where:'Northgate Street, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-493.6,-627.5),
      starts:[{actor:'northgate-crossing-pedestrian',at:p(-493.6,-627.5),delay:0}],
      lights:p(-563.34,-634.81),
      endAt:p(-586.4,-629.0),
      quietUntil:p(-600.3,-500.5),
      quiet:[{x:-563,z:-635,radius:18},{x:-556,z:-532,radius:34}],
      place:{
        approach:{pause:{kind:'moving',at:p(-518.5,-629.8)},lights:'red',frame:{yaw:0,pitch:24},state:'On Northgate Street, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-554.4,-632.6)},lights:'red',when:{actor:'northgate-crossing-pedestrian',at:p(-563.5,-633.7)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-554.4,-632.6)},lights:'red',when:{actor:'northgate-crossing-pedestrian',at:p(-562.6,-641.2)},frame:{yaw:0,pitch:30},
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
      id:'centre-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Park Avenue, right into the test centre\'s road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-582.2,-106.2),
      starts:[{actor:'centre-right-car',at:p(-582.2,-106.2),delay:0}],
      endAt:p(-538.2,-17.6),
      quiet:[{x:-526,z:-47,radius:14},{x:-500,z:-20,radius:22},{x:-582,z:-106,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-560.9,-81.6)},frame:{yaw:0,pitch:20},state:'On Park Avenue.'},
        centre:{pause:{kind:'stop',at:p(-526.5,-46.8)},when:{actor:'centre-right-car',at:p(-499.7,-19.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre\'s road.'},
        clear:{pause:{kind:'stop',at:p(-526.5,-46.8)},when:{actor:'centre-right-car',at:p(-543.8,-59.2)},frame:{yaw:40,pitch:32},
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
              message:'The red car was coming along Boulevard St Brieuc towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Boulevard St Brieuc towards you has priority over you turning right.'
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
