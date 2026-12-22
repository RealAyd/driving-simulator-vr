import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BRUNSWICK_CAR,CROSSING_PEDESTRIAN,CYCLIST,MINI_CAR,ONCOMING_CAR,STEPPING_PEDESTRIAN} from './wednesburyRoute1Paths';

/**
 * Wednesbury, Crankhall Lane and Wood Green Road: eight challenges on a loop from the test centre on Knowles Street: left out of Knowles Street on to Brunswick Park Road, right into Crankhall Lane, ahead at the Woden Road East mini-roundabout, pulling up and moving off on Woden Road East, left at the Wood Green Road lights, someone stepping out on Wood Green Road, and the signal crossing by Clarkson Road on the way back. Chosen from the map and the published evidence (content/packs/wednesbury/ROUTES.md). Scene wednesbury-route-1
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
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};
void HORN;void WRONG_LEFT;void WRONG_RIGHT;void NOT_TURNING;void PED_HORN;void RED_SLOW;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'knowles-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-266.6,475.6)},when:{actor:'brunswick-car',at:p(-293.2,484.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Knowles Street, at the edge of Brunswick Park Road.'}},
  'crankhall-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(114.6,188.3)},when:{actor:'oncoming-car',at:p(133.8,154.3)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting to turn right into Crankhall Lane.'}},
  'woden-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(403.7,161.9)},when:{actor:'mini-car',at:p(431,156.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'wood-green-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(195.5,-405.4)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Woden Road East, the Wood Green Road lights just ahead, at red.'}},
  'wood-green-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-199.7,166.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-216.8,194.7)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Wood Green Road, the crossing just ahead.'}}
};

export const WEDNESBURY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'wednesbury-1',
  title:'Wednesbury: Crankhall Lane and Wood Green Road',
  scene:'wednesbury-route-1',
  briefing:'Wednesbury, Crankhall Lane and Wood Green Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-301.26,z:377.79,headingDeg:160},
  through:pts([[-236,482],[88,234],[248,214],[408,10],[324,-253],[198,-406],[116,-392],[42,-226],[-64,-41],[-189,149],[-270,241],[-328,311],[-306,365]]),
  shifts:[{from:p(384.2,-106.9),to:p(377.1,-127.7),left:0.5}],
  actors:[
    {id:'brunswick-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(BRUNSWICK_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(ONCOMING_CAR)},
    {id:'mini-car',name:'blue car',colour:'#1d4ed8',speed:8,path:pts(MINI_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'stepping-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(STEPPING_PEDESTRIAN)},
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts(CROSSING_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'knowles-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Knowles Street, left on to Brunswick Park Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-299.2,383.4),
      starts:[{actor:'brunswick-car',at:p(-299.2,383.4),delay:0}],
      endAt:p(-234,481.1),
      quietUntil:p(59,267.9),
      quiet:[{x:-262,z:482,radius:20},{x:-294,z:485,radius:14},{x:-240,z:481,radius:14},{x:-224,z:481,radius:40},{x:-168,z:455,radius:40},{x:-138,z:392,radius:40},{x:-94,z:354,radius:40},{x:-33,z:333,radius:40},{x:21,z:308,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-274.8,455.2)},frame:{yaw:0,pitch:22},state:'On Knowles Street, Brunswick Park Road ahead.'},
        line:{pause:{kind:'stop',at:p(-266.6,475.6)},when:{actor:'brunswick-car',at:p(-293.2,484.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-266.6,475.6)},when:{actor:'brunswick-car',at:p(-239.5,481.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Brunswick Park Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane, and its traffic comes along Brunswick Park Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Brunswick Park Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Brunswick Park Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be crossing the end of the road, or overtaking towards you on Brunswick Park Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Brunswick Park Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Brunswick Park Road was clear.'
        }
      ]
    },
    {
      id:'crankhall-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Brunswick Park Road, right into Crankhall Lane',
      instruction:'Take the next road on the right, please.',
      instructAt:p(64.3,262.4),
      starts:[{actor:'oncoming-car',at:p(64.3,262.4),delay:0}],
      endAt:p(153.6,197.1),
      quiet:[{x:121,z:184,radius:20},{x:138,z:148,radius:26},{x:152,z:200,radius:22},{x:144,z:193,radius:20},{x:76,z:249,radius:36},{x:100,z:215,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(95.4,223.3)},frame:{yaw:0,pitch:20},state:'On Brunswick Park Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(114.6,188.3)},when:{actor:'oncoming-car',at:p(133.8,154.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Crankhall Lane.'},
        clear:{pause:{kind:'stop',at:p(114.6,188.3)},when:{actor:'oncoming-car',at:p(148.3,196.9)},frame:{yaw:-40,pitch:32},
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
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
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
              message:'The silver car coming along Brunswick Park Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Brunswick Park Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-right','mirror-interior'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Crankhall Lane',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had turned into Crankhall Lane ahead of you and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Crankhall Lane is clear to turn into, then go: the silver car had turned into Crankhall Lane ahead of you.'
        }
      ]
    },
    {
      id:'woden-mini',
      title:'Mini-roundabout, ahead',
      where:'Woden Road East at the Collins Road mini-roundabout, ahead along Woden Road East',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(398.1,231.6),
      starts:[{actor:'mini-car',at:p(398.1,231.6),delay:0}],
      endAt:p(405.6,128.6),
      quiet:[{x:403,z:155,radius:20},{x:435,z:157,radius:14},{x:383,z:149,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(402,183.8)},frame:{yaw:0,pitch:22},state:'On Woden Road East, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(403.7,161.9)},when:{actor:'mini-car',at:p(431,156.2)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(403.7,161.9)},when:{actor:'mini-car',at:p(383.1,148.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'no-mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror; no signal on the approach, going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming out of Collins Road, on your right, was close, going across in front of you. Give way to traffic from the right at a mini-roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming out of Collins Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Oak Tree Road and nothing else was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Oak Tree Road.'
        }
      ]
    },
    {
      id:'woden-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Woden Road East, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(391.8,-82),
      starts:[{actor:'cyclist',at:p(391.8,-82),delay:0}],
      endAt:p(376.6,-127.5),
      selfCancel:false,
      quiet:[{x:377,z:-128,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(383.8,-106.7)},frame:{yaw:-15,pitch:28},state:'On Woden Road East.'},
        stopped:{pause:{kind:'stop',at:p(376.6,-127.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'woden-move-off',
      turn:'right',
      title:'Moving off',
      where:'Woden Road East, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(376.6,-127.5),
      starts:[{actor:'cyclist',at:p(391.8,-82),delay:0}],
      endAt:p(365.6,-158.6),
      quiet:[{x:377,z:-128,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(376.6,-127.5)},when:{actor:'cyclist',at:p(384.9,-114.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(376.6,-127.5)},when:{actor:'cyclist',at:p(366.1,-157.2)},frame:{yaw:-170,pitch:26},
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
      id:'wood-green-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Woden Road East at the Wood Green Road lights, left on to Wood Green Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(221.2,-382.9),
      starts:[],
      lights:p(161.7,-436.7),
      endAt:p(133.1,-418.9),
      quiet:[{x:140,z:-453,radius:28},{x:116,z:-392,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(195.5,-405.4)},lights:'red',frame:{yaw:0,pitch:24},state:'On Woden Road East, the Wood Green Road lights ahead.'},
        line:{pause:{kind:'stop',at:p(165.2,-431.5)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(165.2,-431.5)},lights:'red',frame:{yaw:20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning into Wood Green Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic on Wood Green Road at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red.'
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
              message:'Green means go only if the way is clear. Look into Wood Green Road and both ways for anyone late through the lights before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way into Wood Green Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways, then go: the lights were green and the way into Wood Green Road was clear.'
        }
      ]
    },
    {
      id:'wood-green-pedestrian',
      title:'Pedestrian stepping out',
      where:'Wood Green Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-5.5,-133.9),
      starts:[{actor:'stepping-pedestrian',at:p(-5.5,-133.9),delay:0}],
      endAt:p(-59.6,-45.1),
      quiet:[{x:-38,z:-79,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-11.3,-123.4)},when:{actor:'stepping-pedestrian',at:p(-36.6,-77.9)},panel:'right',frame:{yaw:0,pitch:28},
          state:'On Wood Green Road.'},
        held:{pause:{kind:'stop',at:p(-30.2,-92.2)},when:{actor:'stepping-pedestrian',at:p(-42.6,-81.6)},frame:{yaw:0,pitch:26},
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
      id:'wood-green-crossing',
      title:'Pedestrian crossing',
      where:'Wood Green Road, the signal crossing by Clarkson Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-183.5,143.4),
      starts:[{actor:'crossing-pedestrian',at:p(-195.6,160.6),delay:0}],
      lights:p(-221.7,190.6),
      endAt:p(-240.7,213.8),
      quiet:[{x:-220,z:192,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-199.7,166.2)},lights:'red',frame:{yaw:0,pitch:24},state:'On Wood Green Road, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-214.8,184.9)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-218.2,193.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-214.8,184.9)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-224.6,188.1)},frame:{yaw:0,pitch:30},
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
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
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
    }
  ]
},BEFORE));
