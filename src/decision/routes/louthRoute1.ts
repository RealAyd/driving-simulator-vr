import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,FIELD_RIGHT_CAR,KENWICK_LEFT_CAR,KENWICK_PEDESTRIAN,SYCAMORE_MINI_CAR,WOOD_MINI_CAR,WOOD_RIGHT_CAR} from './louthRoute1Paths';

/**
 * Louth: Wood Lane and Legbourne Road: eight challenges on a loop from the test centre: a mini-roundabout on Wood Lane, a mini-roundabout on Sycamore Drive, turning left on to Kenwick Road, right into Field Drive across oncoming traffic, pulling up and moving off on Legbourne Road, a pedestrian stepping out on Kenwick Road and right into Wood Way across oncoming traffic. Chosen from the map and the published evidence (content/packs/louth/ROUTES.md). Scene louth-route-1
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
  'sycamore-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-181.0,59.3)},when:{actor:'sycamore-mini-car',at:p(-154.1,60.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'wood-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-160.1,55.2)},when:{actor:'wood-mini-car',at:p(-150.1,32.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'kenwick-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-677.5,417.2)},when:{actor:'kenwick-left-car',at:p(-699.4,400.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Stewton Lane, at the edge of Kenwick Road.'}},
  'field-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-130.2,939.2)},when:{actor:'field-right-car',at:p(-82.6,979.2)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Field Drive.'}},
  'wood-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-98.3,-37.4)},when:{actor:'wood-right-car',at:p(-67.6,-82.4)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Wood Way.'}}
};

export const LOUTH_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'louth-1',
  title:'Louth: Wood Lane and Legbourne Road',
  scene:'louth-route-1',
  briefing:'Louth: Wood Lane and Legbourne Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-207.6,z:93.7,headingDeg:44},
  through:pts([[-187,71],[-131,95],[-6,144],[-123,110],[-285,174],[-570,324],[-631,483],[-498,623],[-273,772],[-127,944],[-171,998],[-221,1080],[-172,1117],[-147,1083],[-100,1046],[-99,1000],[-127,944],[-273,772],[-498,623],[-631,483],[-570,324],[-285,174],[-146,27],[-104,-26],[-51,-41],[20,-98],[-6,-181],[-70,-83],[-146,27],[-199,85]]),
  shifts:[{from:p(-680.4,421.2),to:p(-680.5,424.1),left:-0.35},{from:p(-235.2,1031.8),to:p(-236.4,1034.5),left:-0.2},{from:p(-120.6,971.1),to:p(-118.5,969.1),left:-0.2},{from:p(-21.3,-29.4),to:p(-18.5,-30.1),left:-0.35},{from:p(31.9,-174.7),to:p(30.9,-176.4),left:-0.2},{from:p(-43.3,-180.1),to:p(-45.1,-178.4),left:-0.35},{from:p(-147.8,926.4),to:p(-165.0,908.3),left:0.5}],
  actors:[
    {id:'sycamore-mini-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(SYCAMORE_MINI_CAR)},
    {id:'wood-mini-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(WOOD_MINI_CAR)},
    {id:'kenwick-left-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(KENWICK_LEFT_CAR)},
    {id:'field-right-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(FIELD_RIGHT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'kenwick-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(KENWICK_PEDESTRIAN)},
    {id:'wood-right-car',name:'black car',colour:'#1f2328',speed:9,path:pts(WOOD_RIGHT_CAR)}
  ],
  challenges:[
    {
      id:'sycamore-mini',
      turn:'right',
      title:'Mini-roundabout, turn right',
      where:'Wood Lane at the mini-roundabout, right on to Sycamore Drive',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-208.7,92.6),
      starts:[{actor:'sycamore-mini-car',at:p(-208.7,92.6),delay:0}],
      endAt:p(-153.7,59.5),
      quietUntil:p(-90.7,170.1),
      quiet:[{x:-171,z:46,radius:16},{x:-191,z:74,radius:14},{x:-62,z:185,radius:55},{x:-99,z:148,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-197.8,81.5)},frame:{yaw:0,pitch:22},state:'On Wood Lane, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-181.0,59.3)},when:{actor:'sycamore-mini-car',at:p(-154.1,60.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-181.0,59.3)},when:{actor:'sycamore-mini-car',at:p(-186.9,35.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are turning right at the mini-roundabout.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car was coming round the mini-roundabout from your right, close. Give way to traffic on the mini-roundabout. The examiner had to stop the car.'}},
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
      id:'wood-mini',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Sycamore Drive at the mini-roundabout, left on to Wood Lane',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-117.2,124.2),
      starts:[{actor:'wood-mini-car',at:p(-117.2,124.2),delay:0}],
      endAt:p(-191.8,79.7),
      quietUntil:p(-665.4,443.4),
      quiet:[{x:-171,z:46,radius:16},{x:-147,z:68,radius:14},{x:-681,z:424,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-141.4,75.8)},frame:{yaw:0,pitch:22},state:'On Sycamore Drive, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-160.1,55.2)},when:{actor:'wood-mini-car',at:p(-150.1,32.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-160.1,55.2)},when:{actor:'wood-mini-car',at:p(-180.2,63.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car was coming round the mini-roundabout from your right, close. Give way to traffic on the mini-roundabout. The examiner had to stop the car.'}},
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
      id:'kenwick-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Stewton Lane, left on to Kenwick Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-628.2,352.1),
      starts:[{actor:'kenwick-left-car',at:p(-628.2,352.1),delay:0}],
      endAt:p(-649.7,462.9),
      quietUntil:p(-125.0,976.6),
      quiet:[{x:-677,z:417,radius:18},{x:-699,z:401,radius:14},{x:-460,z:712,radius:30},{x:-107,z:960,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-666.2,403.2)},frame:{yaw:0,pitch:22},state:'On Stewton Lane, Kenwick Road ahead.'},
        line:{pause:{kind:'stop',at:p(-677.5,417.2)},when:{actor:'kenwick-left-car',at:p(-699.4,400.5)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-677.5,417.2)},when:{actor:'kenwick-left-car',at:p(-663.9,445.3)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Kenwick Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Kenwick Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Kenwick Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Kenwick Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Kenwick Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'field-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Legbourne Road, right into Field Drive',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-173.1,892.5),
      starts:[{actor:'field-right-car',at:p(-173.1,892.5),delay:0}],
      endAt:p(-127.7,977.9),
      quietUntil:p(-129.7,943.6),
      quiet:[{x:-130,z:939,radius:14},{x:-83,z:979,radius:22},{x:-173,z:893,radius:16},{x:-236,z:1034,radius:30},{x:-198,z:1126,radius:30},{x:-144,z:1108,radius:30},{x:-71,z:1020,radius:30},{x:-110,z:959,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-147.4,922.5)},frame:{yaw:0,pitch:20},state:'On Legbourne Road.'},
        centre:{pause:{kind:'stop',at:p(-130.2,939.2)},when:{actor:'field-right-car',at:p(-82.6,979.2)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Field Drive.'},
        clear:{pause:{kind:'stop',at:p(-130.2,939.2)},when:{actor:'field-right-car',at:p(-147.3,927.2)},frame:{yaw:40,pitch:32},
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
              message:'The red car was coming along Legbourne Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Legbourne Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Field Drive',
              message:'Look into Field Drive before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Field Drive is clear, then turn: the red car had gone by.'
        }
      ]
    },
    {
      id:'legbourne-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Legbourne Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-132.9,941.2),
      starts:[{actor:'cyclist',at:p(-132.9,941.2),delay:0}],
      endAt:p(-165.0,908.3),
      selfCancel:false,
      quiet:[{x:-165,z:908,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-147.8,926.4)},frame:{yaw:-15,pitch:28},state:'On Legbourne Road.'},
        stopped:{pause:{kind:'stop',at:p(-165.0,908.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'legbourne-move-off',
      turn:'right',
      title:'Moving off',
      where:'Legbourne Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-165.0,908.3),
      starts:[{actor:'cyclist',at:p(-132.9,941.2),delay:0}],
      endAt:p(-186.8,880.9),
      quietUntil:p(-476.8,695.4),
      quiet:[{x:-165,z:908,radius:42},{x:-461,z:714,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-165.0,908.3)},when:{actor:'cyclist',at:p(-149.7,922.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-165.0,908.3)},when:{actor:'cyclist',at:p(-186.7,881.1)},frame:{yaw:-170,pitch:26},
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
      id:'kenwick-pedestrian',
      title:'Pedestrian stepping out',
      where:'Kenwick Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-470.3,705.4),
      starts:[{actor:'kenwick-pedestrian',at:p(-470.3,705.4),delay:0}],
      endAt:p(-503.2,612.6),
      quietUntil:p(-60.6,-46.7),
      quiet:[{x:-492,z:648,radius:26},{x:-683,z:422,radius:30},{x:-84,z:-55,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-476.8,695.4)},when:{actor:'kenwick-pedestrian',at:p(-494.1,648.5)},frame:{yaw:0,pitch:28},
          state:'On Kenwick Road.'},
        held:{pause:{kind:'stop',at:p(-488.1,663.4)},when:{actor:'kenwick-pedestrian',at:p(-487.4,646.3)},frame:{yaw:0,pitch:26},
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
      id:'wood-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'St Bernards Avenue, right into Wood Way',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-124.3,-1.0),
      starts:[{actor:'wood-right-car',at:p(-124.3,-1.0),delay:0}],
      endAt:p(-57.9,-45.4),
      quietUntil:p(-47.6,-154.6),
      quiet:[{x:-98,z:-37,radius:14},{x:-68,z:-82,radius:22},{x:-124,z:-1,radius:16},{x:18,z:-105,radius:75},{x:-19,z:-30,radius:30},{x:31,z:-176,radius:30},{x:-45,z:-179,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-111.9,-17.6)},frame:{yaw:0,pitch:20},state:'On St Bernards Avenue.'},
        centre:{pause:{kind:'stop',at:p(-98.3,-37.4)},when:{actor:'wood-right-car',at:p(-67.6,-82.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Wood Way.'},
        clear:{pause:{kind:'stop',at:p(-98.3,-37.4)},when:{actor:'wood-right-car',at:p(-107.3,-18.1)},frame:{yaw:40,pitch:32},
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
              message:'The black car was coming along St Bernards Avenue towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming along St Bernards Avenue towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Wood Way',
              message:'Look into Wood Way before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Wood Way is clear, then turn: the black car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
