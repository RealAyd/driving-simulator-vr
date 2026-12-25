import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,ESTATE_ROUNDABOUT_CAR,FAIRVIEW_RIGHT_CAR,GLAN_PEDESTRIAN,LLANDEGAI_ROUNDABOUT_CAR,ORME_EMERGE_CAR,STRAND_EMERGE_CAR} from './bangorRoute1Paths';

/**
 * Bangor, Ffordd Llandegai and Lôn Glan Môr: eight challenges on a loop from the test centre on Llandygai Industrial Estate: left at the roundabout on to Ffordd Llandegai, pulling up and moving off by the shore road, right into Fairview Road across oncoming traffic, right on to Lôn Glan Môr, left on to High Street, a pedestrian stepping out, and right at the roundabout back to the estate. Chosen from the map and the published evidence (content/packs/bangor/ROUTES.md). Scene bangor-route-1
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
  'estate-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(492.0,614.4)},when:{actor:'estate-roundabout-car',at:p(507.1,612.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'fairview-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-442.5,-711.4)},when:{actor:'fairview-right-car',at:p(-467.3,-682.2)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Fairview Road.'}},
  'orme-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-457.3,-944.6)},when:{actor:'orme-emerge-car',at:p(-429.1,-929.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Orme Road, at the edge of Lôn Glan Môr.'}},
  'strand-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-297.1,-654.6)},when:{actor:'strand-emerge-car',at:p(-320.9,-636.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Strand Street, at the edge of High Street.'}},
  'llandegai-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(501.2,589.2)},when:{actor:'llandegai-roundabout-car',at:p(493.3,612.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}}
};

export const BANGOR_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bangor-1',
  title:'Bangor: Ffordd Llandegai and Lôn Glan Môr',
  scene:'bangor-route-1',
  briefing:'Bangor: Ffordd Llandegai and Lôn Glan Môr: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:174.2,z:801.6,headingDeg:114},
  through:pts([[268,838],[462,752],[392,463],[233,161],[161,-171],[98,-509],[-141,-727],[-320,-843],[-392,-782],[-491,-754],[-497,-872],[-375,-888],[-295,-736],[-209,-679],[-49,-717],[98,-509],[161,-171],[233,161],[392,463],[462,752],[268,838],[157,809]]),
  shifts:[{from:p(499.8,615.7),to:p(494.2,615.5),left:-0.5},{from:p(-167.8,-734.5),to:p(-190.3,-745.6),left:0.5}],
  actors:[
    {id:'estate-roundabout-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(ESTATE_ROUNDABOUT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'fairview-right-car',name:'grey car',colour:'#9ca3af',speed:9,path:pts(FAIRVIEW_RIGHT_CAR)},
    {id:'orme-emerge-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(ORME_EMERGE_CAR)},
    {id:'strand-emerge-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(STRAND_EMERGE_CAR)},
    {id:'glan-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(GLAN_PEDESTRIAN)},
    {id:'llandegai-roundabout-car',name:'black car',colour:'#1f2328',speed:8,path:pts(LLANDEGAI_ROUNDABOUT_CAR)}
  ],
  challenges:[
    {
      id:'estate-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'the estate road at the estate roundabout, left on to Ffordd Llandegai',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(488.3,671.6),
      starts:[{actor:'estate-roundabout-car',at:p(488.3,671.6),delay:0}],
      endAt:p(485.0,571.4),
      quiet:[{x:505,z:605,radius:14},{x:485,z:631,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(486.7,640.6)},frame:{yaw:0,pitch:22},state:'On the estate road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(492.0,614.4)},when:{actor:'estate-roundabout-car',at:p(507.1,612.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(492.0,614.4)},when:{actor:'estate-roundabout-car',at:p(491.8,580.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car in the white car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'glan-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Lôn Glan Môr, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-128.9,-722.1),
      starts:[{actor:'cyclist',at:p(-128.9,-722.1),delay:0}],
      endAt:p(-190.3,-745.6),
      selfCancel:false,
      quiet:[{x:-190,z:-746,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-167.8,-734.5)},frame:{yaw:-15,pitch:28},state:'On Lôn Glan Môr.'},
        stopped:{pause:{kind:'stop',at:p(-190.3,-745.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'glan-move-off',
      turn:'right',
      title:'Moving off',
      where:'Lôn Glan Môr, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-190.3,-745.6),
      starts:[{actor:'cyclist',at:p(-128.9,-722.1),delay:0}],
      endAt:p(-219.3,-765.2),
      quietUntil:p(-251.7,-788.6),
      quiet:[{x:-190,z:-746,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(-190.3,-745.6)},when:{actor:'cyclist',at:p(-170.8,-737.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-190.3,-745.6)},when:{actor:'cyclist',at:p(-219.2,-765.1)},frame:{yaw:-170,pitch:26},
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
      id:'fairview-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Stryd Ambrose, right into Fairview Road',
      instruction:'Take the second road on the right, please.',
      instructAt:p(-409.5,-755.5),
      starts:[{actor:'fairview-right-car',at:p(-403.7,-763.5),delay:0}],
      endAt:p(-478.6,-737.7),
      quiet:[{x:-442,z:-711,radius:14},{x:-467,z:-682,radius:22},{x:-404,z:-764,radius:16},{x:-362,z:-822,radius:34}],
      place:{
        approach:{pause:{kind:'moving',at:p(-422.8,-736.7)},frame:{yaw:0,pitch:20},state:'On Stryd Ambrose.'},
        centre:{pause:{kind:'stop',at:p(-442.5,-711.4)},when:{actor:'fairview-right-car',at:p(-467.3,-682.2)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Fairview Road.'},
        clear:{pause:{kind:'stop',at:p(-442.5,-711.4)},when:{actor:'fairview-right-car',at:p(-432.4,-730.1)},frame:{yaw:40,pitch:32},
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
              message:'The grey car was coming along Stryd Ambrose towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Stryd Ambrose towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Fairview Road',
              message:'Look into Fairview Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Fairview Road is clear, then turn: the grey car had gone by.'
        }
      ]
    },
    {
      id:'orme-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Orme Road, right on to Lôn Glan Môr',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-487.5,-891.3),
      starts:[{actor:'orme-emerge-car',at:p(-487.5,-891.3),delay:0}],
      endAt:p(-401.6,-910.9),
      quiet:[{x:-457,z:-945,radius:18},{x:-429,z:-929,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-466.3,-929.0)},frame:{yaw:0,pitch:22},state:'On Orme Road, Lôn Glan Môr ahead.'},
        line:{pause:{kind:'stop',at:p(-457.3,-944.6)},when:{actor:'orme-emerge-car',at:p(-429.1,-929.3)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-457.3,-944.6)},when:{actor:'orme-emerge-car',at:p(-470.1,-965.5)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Lôn Glan Môr know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Lôn Glan Môr from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Lôn Glan Môr from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Lôn Glan Môr from the right was close.'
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
              message:'The blue car had gone by and Lôn Glan Môr was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'strand-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Strand Street, left on to High Street',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-293.0,-720.0),
      starts:[{actor:'strand-emerge-car',at:p(-293.0,-720.0),delay:0}],
      endAt:p(-234.7,-671.5),
      quiet:[{x:-297,z:-655,radius:18},{x:-321,z:-637,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-296.0,-672.6)},frame:{yaw:0,pitch:22},state:'On Strand Street, High Street ahead.'},
        line:{pause:{kind:'stop',at:p(-297.1,-654.6)},when:{actor:'strand-emerge-car',at:p(-320.9,-636.8)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-297.1,-654.6)},when:{actor:'strand-emerge-car',at:p(-268.1,-658.8)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on High Street know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along High Street from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along High Street from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along High Street from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and High Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'glan-pedestrian',
      title:'Pedestrian stepping out',
      where:'Lôn Glan Môr, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-78.6,-722.2),
      starts:[{actor:'glan-pedestrian',at:p(-78.6,-722.2),delay:0}],
      endAt:p(11.4,-687.0),
      quiet:[{x:-19,z:-708,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-66.6,-721.3)},when:{actor:'glan-pedestrian',at:p(-17.9,-710.0)},frame:{yaw:0,pitch:28},
          state:'On Lôn Glan Môr.'},
        held:{pause:{kind:'stop',at:p(-33.6,-714.0)},when:{actor:'glan-pedestrian',at:p(-20.7,-703.6)},frame:{yaw:0,pitch:26},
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
      id:'llandegai-roundabout',
      turn:'right',
      title:'Roundabout, turn right (second exit)',
      where:'Ffordd Llandegai at the estate roundabout, right on to the estate road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(461.1,540.3),
      starts:[{actor:'llandegai-roundabout-car',at:p(461.1,540.3),delay:0}],
      endAt:p(488.0,637.7),
      quiet:[{x:505,z:605,radius:14},{x:491,z:574,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(485.3,566.3)},frame:{yaw:0,pitch:22},state:'On Ffordd Llandegai, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(501.2,589.2)},when:{actor:'llandegai-roundabout-car',at:p(493.3,612.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(501.2,589.2)},when:{actor:'llandegai-roundabout-car',at:p(518.9,608.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are taking the second exit.'}},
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
    }
  ]
},BEFORE));
