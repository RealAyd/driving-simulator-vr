import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BONDGATE_WITHOUT_CROSSING_PEDESTRIAN,BONDGATE_WITHOUT_ROUNDABOUT_CAR,BONDGATE_WITHOUT_ZEBRA_PEDESTRIAN,CLAYPORT_CROSSING_PEDESTRIAN,CYCLIST,HOTSPUR_LEFT_CAR,WEST_ACRES_RIGHT_CAR} from './alnwickRoute1Paths';

/**
 * Alnwick: Bondgate Without and Green Batt: eight challenges on a loop from the test centre: turning left on to Hotspur Street, a zebra crossing on Bondgate Without, turning right on to West Acres, a roundabout on Alnmouth Road, pulling up and moving off on Bondgate Without, a signal crossing on Bondgate Without and a signal crossing on Clayport Street. Chosen from the map and the published evidence (content/packs/alnwick/ROUTES.md). Scene alnwick-route-1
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
  'hotspur-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(21.7,3.7)},when:{actor:'hotspur-left-car',at:p(-4.9,15.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Roxbro Place, at the edge of Hotspur Street.'}},
  'bondgate-without-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(656.9,314.1)},when:{actor:'bondgate-without-zebra-pedestrian',at:p(700.8,339.4)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Bondgate Without, the crossing just ahead.'}},
  'west-acres-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(998.4,282.0)},when:{actor:'west-acres-right-car',at:p(1004.9,315.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Ravensmede, at the edge of West Acres.'}},
  'bondgate-without-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(731.3,366.0)},when:{actor:'bondgate-without-roundabout-car',at:p(727.6,340.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'bondgate-without-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(175.7,-36.9)},lights:'red',when:{actor:'bondgate-without-crossing-pedestrian',at:p(136.6,-60.1)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Bondgate Without, the crossing just ahead.'}},
  'clayport-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-146.8,-119.5)},lights:'red',when:{actor:'clayport-crossing-pedestrian',at:p(-185.5,-95.5)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Market Street, the crossing just ahead.'}}
};

export const ALNWICK_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'alnwick-1',
  title:'Alnwick: Bondgate Without and Green Batt',
  scene:'alnwick-route-1',
  briefing:'Alnwick: Bondgate Without and Green Batt: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:15.1,z:-51.9,headingDeg:178},
  through:pts([[16,-35],[19,-3],[80,-23],[141,-64],[285,66],[572,249],[874,401],[1006,394],[969,324],[1006,352],[874,401],[572,249],[285,66],[141,-64],[45,-131],[-86,-140],[-177,-107],[-211,-89],[-261,-59],[-275,-10],[-195,27],[-75,20],[8,25],[-53,20],[-195,27],[-275,-10],[-261,-59],[-211,-89],[-177,-107],[-142,-123],[-101,-45],[-36,20],[19,-3],[15,-45]]),
  shifts:[{from:p(35.2,26.5),to:p(42.2,9.3),left:-0.7},{from:p(-92.7,16.9),to:p(-91.2,18.1),left:-0.2},{from:p(18.0,11.1),to:p(19.4,9.2),left:-0.35},{from:p(527.6,223.5),to:p(505.4,212.0),left:0.5},{from:p(996.5,418.1),to:p(1003.7,412.6),left:-0.5}],
  actors:[
    {id:'hotspur-left-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(HOTSPUR_LEFT_CAR)},
    {id:'bondgate-without-zebra-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(BONDGATE_WITHOUT_ZEBRA_PEDESTRIAN)},
    {id:'west-acres-right-car',name:'grey car',colour:'#9ca3af',speed:9,path:pts(WEST_ACRES_RIGHT_CAR),signals:[{from:p(1004.9,301.6),to:p(1021.5,252.6),side:'off'}]},
    {id:'bondgate-without-roundabout-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(BONDGATE_WITHOUT_ROUNDABOUT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'bondgate-without-crossing-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(BONDGATE_WITHOUT_CROSSING_PEDESTRIAN)},
    {id:'clayport-crossing-pedestrian',name:'pedestrian',colour:'#0e7490',speed:1.3,kind:'pedestrian',path:pts(CLAYPORT_CROSSING_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'hotspur-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Roxbro Place, left on to Hotspur Street',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(16.4,-51.9),
      starts:[{actor:'hotspur-left-car',at:p(16.4,-51.9),delay:0}],
      endAt:p(68.7,-9.6),
      quiet:[{x:22,z:4,radius:18},{x:-5,z:15,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(16.6,-13.5)},frame:{yaw:0,pitch:22},state:'On Roxbro Place, Hotspur Street ahead.'},
        line:{pause:{kind:'stop',at:p(21.7,3.7)},when:{actor:'hotspur-left-car',at:p(-4.9,15.4)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(21.7,3.7)},when:{actor:'hotspur-left-car',at:p(50.8,3.0)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Hotspur Street know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Green Batt from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Green Batt from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Green Batt from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Hotspur Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'bondgate-without-zebra',
      title:'Zebra crossing',
      where:'Bondgate Without, the zebra crossing',
      instruction:'At the roundabout, follow the road ahead, please.',
      instructAt:p(636.0,299.0),
      starts:[{actor:'bondgate-without-zebra-pedestrian',at:p(636.0,299.0),delay:0}],
      endAt:p(720.3,350.3),
      quietUntil:p(1007.9,308.6),
      quiet:[{x:697,z:344,radius:8},{x:650,z:308,radius:42},{x:1003,z:419,radius:30},{x:1004,z:367,radius:30},{x:1006,z:284,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(656.9,314.1)},frame:{yaw:0,pitch:24},state:'On Bondgate Without, the crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(691.3,338.1)},when:{actor:'bondgate-without-zebra-pedestrian',at:p(698.0,343.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(691.3,338.1)},when:{actor:'bondgate-without-zebra-pedestrian',at:p(693.8,349.6)},frame:{yaw:0,pitch:30},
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
      id:'west-acres-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Ravensmede, right on to West Acres',
      instruction:'Take the next road on the right, then at the end of the road, turn right, please.',
      instructAt:p(967.5,337.4),
      starts:[{actor:'west-acres-right-car',at:p(967.5,337.4),delay:0}],
      endAt:p(1007.9,333.6),
      quietUntil:p(980.0,418.8),
      quiet:[{x:998,z:282,radius:18},{x:1005,z:315,radius:14},{x:1004,z:421,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(980.4,281.8)},frame:{yaw:0,pitch:22},state:'On Ravensmede, West Acres ahead.'},
        line:{pause:{kind:'stop',at:p(998.4,282.0)},when:{actor:'west-acres-right-car',at:p(1004.9,315.2)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(998.4,282.0)},when:{actor:'west-acres-right-car',at:p(1006.8,260.8)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on West Acres know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along West Acres from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming along West Acres from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming along West Acres from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and West Acres was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'bondgate-without-roundabout',
      title:'Roundabout, ahead (third exit)',
      where:'Alnmouth Road at the roundabout, ahead on to Bondgate Without',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(829.0,394.8),
      starts:[{actor:'bondgate-without-roundabout-car',at:p(829.0,394.8),delay:0}],
      endAt:p(685.0,335.3),
      quiet:[{x:717,z:358,radius:10},{x:749,z:370,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(757.9,374.2)},frame:{yaw:0,pitch:22},state:'On Alnmouth Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(731.3,366.0)},when:{actor:'bondgate-without-roundabout-car',at:p(727.6,340.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(731.3,366.0)},when:{actor:'bondgate-without-roundabout-car',at:p(724.7,383.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
      id:'bondgate-without-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Bondgate Without, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(545.9,233.9),
      starts:[{actor:'cyclist',at:p(545.9,233.9),delay:0}],
      endAt:p(505.4,212.0),
      selfCancel:false,
      quiet:[{x:505,z:212,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(527.6,223.5)},frame:{yaw:-15,pitch:28},state:'On Bondgate Without.'},
        stopped:{pause:{kind:'stop',at:p(505.4,212.0)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'bondgate-without-move-off',
      turn:'right',
      title:'Moving off',
      where:'Bondgate Without, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(505.4,212.0),
      starts:[{actor:'cyclist',at:p(545.9,233.9),delay:0}],
      endAt:p(474.8,195.1),
      quietUntil:p(439.7,176.0),
      quiet:[{x:505,z:212,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(505.4,212.0)},when:{actor:'cyclist',at:p(524.6,220.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(505.4,212.0)},when:{actor:'cyclist',at:p(474.9,195.1)},frame:{yaw:-170,pitch:26},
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
      id:'bondgate-without-crossing',
      title:'Pedestrian crossing',
      where:'Bondgate Without, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(201.6,-12.2),
      starts:[{actor:'bondgate-without-crossing-pedestrian',at:p(201.6,-12.2),delay:0}],
      lights:p(140.04,-65.00),
      endAt:p(119.4,-79.0),
      quiet:[{x:140,z:-65,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(175.7,-36.9)},lights:'red',frame:{yaw:0,pitch:24},state:'On Bondgate Without, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(146.9,-58.5)},lights:'red',when:{actor:'bondgate-without-crossing-pedestrian',at:p(139.4,-64.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(146.9,-58.5)},lights:'red',when:{actor:'bondgate-without-crossing-pedestrian',at:p(143.7,-70.2)},frame:{yaw:0,pitch:30},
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
      id:'clayport-crossing',
      title:'Pedestrian crossing',
      where:'Clayport Street, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-112.2,-130.9),
      starts:[{actor:'clayport-crossing-pedestrian',at:p(-112.2,-130.9),delay:0}],
      lights:p(-188.11,-100.87),
      endAt:p(-209.7,-88.2),
      quietUntil:p(15.3,-14.3),
      quiet:[{x:-188,z:-101,radius:18},{x:-284,z:-41,radius:30},{x:-259,z:19,radius:30},{x:43,z:9,radius:30},{x:-260,z:19,radius:30},{x:-286,z:-40,radius:30},{x:-130,z:-127,radius:30},{x:-92,z:18,radius:30},{x:19,z:10,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-146.8,-119.5)},lights:'red',frame:{yaw:0,pitch:24},state:'On Market Street, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-179.1,-103.6)},lights:'red',when:{actor:'clayport-crossing-pedestrian',at:p(-187.6,-99.9)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-179.1,-103.6)},lights:'red',when:{actor:'clayport-crossing-pedestrian',at:p(-190.9,-106.6)},frame:{yaw:0,pitch:30},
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
    }
  ]
},BEFORE));
