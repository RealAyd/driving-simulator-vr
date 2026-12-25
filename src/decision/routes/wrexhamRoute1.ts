import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BRADLEY_RIGHT_CAR,CROESNEWYDD_CROSSING_PEDESTRIAN,CROESNEWYDD_RIGHT_CAR,CROESNEWYDD_ROUNDABOUT_CAR,RUTHIN_CYCLIST} from './wrexhamRoute1Paths';

/**
 * Wrexham, Croesnewydd Road, Bradley Road and Ruthin Road: eight challenges on a loop from the test centre on Croesnewydd Road: right at the Croesnewydd Road roundabout, the Croesnewydd Road signal crossing, right out of Villiers Street on to Bradley Road, the Centenary Road lights, pulling up and moving off on Ruthin Road, right into Croesnewydd Road across oncoming traffic, and the Western Gateway lights. Chosen from the map and the published evidence (content/packs/wrexham/ROUTES.md).
 * Scene wrexham-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
  'croesnewydd-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(167.1,-39.1)},when:{actor:'croesnewydd-roundabout-car',at:p(191.0,-22.5)},frame:{yaw:-75,pitch:26,shift:0},
    state:'At the give way line of the roundabout.'}},
  'croesnewydd-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(604.9,228.8)},lights:'red',panel:'right',when:{actor:'croesnewydd-crossing-pedestrian',at:p(644.8,242.5)},frame:{yaw:0,pitch:44,shift:4},
    state:'On Croesnewydd Road, the crossing just ahead.'}},
  'bradley-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(932.9,489.4)},when:{actor:'bradley-right-car',at:p(928.7,529.9)},frame:{yaw:-50,pitch:26,shift:0},
    state:'At the end of Villiers Street, at the edge of Bradley Road.'}},
  'centenary-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(551.3,624.4)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Ruthin Road. They are red.'}},
  'croesnewydd-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-202.5,580.7)},when:{actor:'croesnewydd-right-car',at:p(-243.9,563.4)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Ruthin Road to turn right into Croesnewydd Road.'}},
  'western-gateway-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(18.2,286.6)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Croesnewydd Road. They are red.'}}
};

export const WREXHAM_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'wrexham-1',
  title:'Wrexham: Croesnewydd Road, Bradley Road and Ruthin Road',
  scene:'wrexham-route-1',
  briefing:'Wrexham, Croesnewydd Road, Bradley Road and Ruthin Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:48.1,z:7.5,headingDeg:37},
  through:pts([[93.4,-30.5],[256.5,26.6],[381.2,122.6],[511.2,203.6],[661.1,251.9],[813.1,292],[855.1,380.4],[892.5,482.5],[935.8,505.7],[929.4,535.2],[917.1,613.2],[868,662.6],[786.8,640.8],[723.6,630.7],[605.9,624.3],[438.6,617.9],[293.8,610.5],[148.9,607.3],[4,602.7],[-140.3,590.8],[-161.6,510.2],[-48.4,386.5],[28.7,264.5],[27.4,139.5],[21,98],[-3,-10]]),
  shifts:[{from:p(202.6,-35.3),to:p(208.6,-24.0),left:-0.6},{from:p(210.9,610.9),to:p(185.9,610.2),left:0.5}],
  actors:[
    {id:'croesnewydd-roundabout-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(CROESNEWYDD_ROUNDABOUT_CAR)},
    {id:'croesnewydd-crossing-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(CROESNEWYDD_CROSSING_PEDESTRIAN)},
    {id:'bradley-right-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(BRADLEY_RIGHT_CAR)},
    {id:'ruthin-cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(RUTHIN_CYCLIST)},
    {id:'croesnewydd-right-car',name:'black car',colour:'#1f2328',speed:8,path:pts(CROESNEWYDD_RIGHT_CAR)}
  ],
  challenges:[
    {
      id:'croesnewydd-roundabout',
      title:'Roundabout, ahead (second exit)',
      where:'Croesnewydd Road at the Rhyd Broughton Lane roundabout, ahead along Croesnewydd Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(94.2,-32.5),
      starts:[{actor:'croesnewydd-roundabout-car',at:p(94.2,-32.5),delay:0}],
      endAt:p(215.1,-17.4),
      quiet:[{x:187,z:-34,radius:14},{x:220,z:-10,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(135.4,-39.7)},frame:{yaw:0,pitch:22},state:'On Croesnewydd Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(167.1,-39.1)},when:{actor:'croesnewydd-roundabout-car',at:p(191.0,-22.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(167.1,-39.1)},when:{actor:'croesnewydd-roundabout-car',at:p(183.3,-49.0)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A left signal on the approach says you are leaving by the first exit. Going ahead, signal left only once you pass it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A right signal says you are going round past the second exit. Going ahead, give no signal on the approach.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming round from your right was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the white car had gone by.'
        }
      ]
    },
    {
      id:'croesnewydd-crossing',
      title:'Pedestrian crossing',
      where:'Croesnewydd Road, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(576.8,218.4),
      starts:[{actor:'croesnewydd-crossing-pedestrian',at:p(576.8,218.4),delay:0}],
      lights:p(646.5,245.1),
      endAt:p(676.4,255.5),
      quiet:[{x:644,z:246,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(604.9,228.8)},lights:'red',frame:{yaw:0,pitch:24},state:'On Croesnewydd Road, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(635.6,241.0)},lights:'red',when:{actor:'croesnewydd-crossing-pedestrian',at:p(643.9,244.8)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(635.6,241.0)},lights:'red',when:{actor:'croesnewydd-crossing-pedestrian',at:p(642.3,249.1)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
      id:'bradley-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Villiers Street, right on to Bradley Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(869.3,476.0),
      starts:[{actor:'bradley-right-car',at:p(869.3,476.0),delay:0}],
      endAt:p(935.3,515.7),
      quiet:[{x:941,z:491,radius:20},{x:925,z:549,radius:14},{x:833,z:473,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(900.6,482.6)},frame:{yaw:0,pitch:22},state:'On Villiers Street, Bradley Road ahead.'},
        line:{pause:{kind:'stop',at:p(932.9,489.4)},when:{actor:'bradley-right-car',at:p(928.7,529.9)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(932.9,489.4)},when:{actor:'bradley-right-car',at:p(940.1,480.3)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Bradley Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Bradley Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Bradley Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Bradley Road from the right was close.'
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
              message:'The blue car had gone by and Bradley Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'centenary-lights',
      title:'Traffic lights, ahead',
      where:'Ruthin Road, the Centenary Road lights, ahead',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(576.3,625.2),
      starts:[],
      lights:p(520.9,623.3),lightsAll:true,
      endAt:p(479.0,621.4),
      quiet:[{x:511,z:624,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(551.3,624.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Ruthin Road.'},
        line:{pause:{kind:'stop',at:p(526.3,623.4)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(526.3,623.4)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the junction for anyone late through before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'ruthin-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Ruthin Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(266.0,611.7),
      starts:[{actor:'ruthin-cyclist',at:p(266.0,611.7),delay:0}],
      endAt:p(186.1,610.7),
      selfCancel:false,
      quiet:[{x:202,z:611,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(211.0,611.4)},frame:{yaw:-15,pitch:28},state:'On Ruthin Road.'},
        stopped:{pause:{kind:'stop',at:p(186.1,610.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'ruthin-move-off',
      turn:'right',
      title:'Moving off',
      where:'Ruthin Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(186.1,610.7),
      starts:[{actor:'ruthin-cyclist',at:p(186.1,610.7),delay:0}],
      endAt:p(151.1,609.1),
      quiet:[{x:202,z:611,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(186.1,610.7)},when:{actor:'ruthin-cyclist',at:p(203.0,610.0)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(186.1,610.7)},when:{actor:'ruthin-cyclist',at:p(153.3,609.2)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
      id:'croesnewydd-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Ruthin Road, right into Croesnewydd Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-138.7,592.8),
      starts:[{actor:'croesnewydd-right-car',at:p(-138.7,592.8),delay:0}],
      endAt:p(-203.8,550.9),
      quiet:[{x:-214,z:578,radius:20},{x:-249,z:562,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-170.3,588.1)},frame:{yaw:0,pitch:20},state:'On Ruthin Road.'},
        centre:{pause:{kind:'stop',at:p(-202.5,580.7)},when:{actor:'croesnewydd-right-car',at:p(-243.9,563.4)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Croesnewydd Road.'},
        clear:{pause:{kind:'stop',at:p(-202.5,580.7)},when:{actor:'croesnewydd-right-car',at:p(-190.6,579.9)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming black car',
              message:'The black car was coming along Ruthin Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming along Ruthin Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Croesnewydd Road',
              message:'Look into Croesnewydd Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Croesnewydd Road is clear, then turn: the black car had gone by.'
        }
      ]
    },
    {
      id:'western-gateway-lights',
      title:'Traffic lights, ahead',
      where:'Croesnewydd Road, the Western Gateway lights, ahead',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(7.8,309.3),
      starts:[],
      lights:p(28.6,258.1),lightsAll:true,
      endAt:p(35.7,216.8),
      quiet:[{x:29,z:247,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(18.2,286.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Croesnewydd Road.'},
        line:{pause:{kind:'stop',at:p(27.3,263.4)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(27.3,263.4)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the junction for anyone late through before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then go: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
