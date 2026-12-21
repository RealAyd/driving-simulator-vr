import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BRANSTON_CAR,CYCLIST,ONCOMING_CAR} from './burtonOnTrentRoute3Paths';

/**
 * Burton on Trent, Anglesey Road and Branston Road: eight challenges from the test centre at Wellington Park: down to
 * the Wellington Park roundabout (third exit), right at the test centre crossroads, Wellington Road north-east to the
 * Shobnall Road roundabout (third exit), Shobnall Road east, Anglesey Road south, left into All Saints Road, right on to
 * Branston Road, right into Anglesey Road and north-west up it (pulling up and moving off), Shobnall Road, the roundabout
 * on to Wellington Road, Wellington Road south-west, left at the test centre crossroads, and the Wellington Park
 * roundabout back up to the centre. Chosen from the map and the published evidence
 * (content/packs/burton-on-trent/ROUTES.md). Scene burton-on-trent-route-3 (OpenStreetMap). A practice route, not a
 * confirmed test route.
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
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'all-saints-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(-17.4,8.6)},when:{actor:'allsaints-walker',at:p(-9.0,18.0)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Anglesey Road, turning left into All Saints Road.'}},
  // (At the line: the houses on the corner hide Branston Road to the right until there.)
  'branston-road-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(466.2,291.2)},when:{actor:'branston-car',at:p(453.6,316.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of All Saints Road.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'anglesey-road-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(338.8,548.5)},when:{actor:'oncoming-car',at:p(317.1,580.9)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'Waiting on Branston Road to turn right into Anglesey Road.'}},
  'crossroads-left':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-752.6,64.9)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the test centre crossroads on Wellington Road. The lights are red.'}}
};

export const BURTON_ON_TRENT_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'burton-on-trent-3',
  title:'Burton on Trent: Anglesey Road and Branston Road',
  scene:'burton-on-trent-route-3',
  briefing:'Burton on Trent, Anglesey Road and Branston Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-557.6,z:107.8,headingDeg:216.9},
  // Wellington Park, Wellington Road, Shobnall Road, Anglesey Road, All Saints Road, Branston Road, Anglesey Road,
  // Shobnall Road, Wellington Road and Wellington Park back.
  through:pts([[-796,94],[-253,-592],[138,-851],[149,-420],[-5,-149],[156,111],[399,403],[212,438],[68,267],[45,-236],[211,-528],[138,-851],[-253,-592],[-700,-25],[-796,94],[-591,150],[-566,117]]),
  // Pulled in to the kerb on Bedonwell Road (room for the cyclist to pass).
  shifts:[{from:p(-656.6,244.8),to:p(-664.0,236.3),left:-1.4},{from:p(-666.7,223.0),to:p(-673.0,218.0),left:0.6},{from:p(-669.9,217.4),to:p(-664.5,221.8),left:0.35},{from:p(133.5,357.3),to:p(117.3,338.3),left:.5}],
  actors:[
    // Along the footway on the car's side of Anglesey Road, across the mouth of All Saints Road.
    {id:'allsaints-walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-7.9,23.9],[-8.3,21.9],[-8.6,19.9],[-9.0,18.0],[-9.4,16.0],[-9.8,14.0],[-10.1,12.1],[-10.5,10.1]])},
    {id:'branston-car',name:'blue car',colour:'#1d4ed8',speed:9,path:pts(BRANSTON_CAR)},
    {id:'oncoming-car',name:'green car',colour:'#166534',speed:9,path:pts(ONCOMING_CAR)},
    // Behind the car along Anglesey Road, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre, roundabout (third exit)',
      where:'The centre\'s way at the Wellington Park roundabout, the third exit, on to Wellington Park',
      instruction:'When you\'re ready, drive down to the roundabout and take the third exit, please.',
      instructAt:p(-556.7,108.5),
      starts:[],
      endAt:p(-673.9,215.8),
      // The entry, the roundabout, and Wellington Park, where the car goes.
      quiet:[{x:-641.2,z:225.8,radius:14},{x:-645.4,z:242.5,radius:16},{x:-673.9,z:215.8,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-628.2,203.9)},frame:{yaw:0,pitch:22},state:'Coming down the centre\'s way to the Wellington Park roundabout.'},
        line:{pause:{kind:'stop',at:p(-641.2,225.8)},frame:{yaw:-60,pitch:28},state:'At the give way line. Nothing close is coming round.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the approach: you are going round past the first exits, to the third, on to Wellington Park.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit: everyone waiting there would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Slow down for the roundabout: you may have to give way to traffic coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: you were taking the third exit.'
        },
        {
          id:'line',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'serious',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to a roundabout: traffic coming round from the right has priority.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Crept when the way was clear',
              message:'Nothing was coming round: once you have looked right, go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing was coming round from the right: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, then go: nothing was coming round.'
        }
      ]
    },
    {
      id:'shobnall-roundabout',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'Wellington Road at the Shobnall Road and Wellington Street roundabout, the third exit, on to Shobnall Road east',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-45.2,-874.6),
      starts:[],
      endAt:p(50.7,-924.6),
      // The entry, the roundabout, and Shobnall Road east, where the car goes.
      quiet:[{x:-1.7,z:-925.9,radius:14},{x:4.0,z:-946.9,radius:18},{x:50.7,z:-924.6,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-16.7,-905.3)},frame:{yaw:0,pitch:22},state:'On Wellington Road, the Shobnall Road roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-1.7,-925.9)},frame:{yaw:-60,pitch:28},state:'At the give way line. Nothing close is coming round.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the approach: you are going round past the first exits, to the third, on to Shobnall Road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit: everyone waiting there would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Slow down for the roundabout: you may have to give way to traffic coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: you were taking the third exit.'
        },
        {
          id:'line',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'serious',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to a roundabout: traffic coming round from the right has priority.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Crept when the way was clear',
              message:'Nothing was coming round: once you have looked right, go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing was coming round from the right: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, then go: nothing was coming round.'
        }
      ]
    },
    {
      id:'all-saints-left',
      turn:'left',
      title:'Turning left into All Saints Road',
      where:'Anglesey Road, left into All Saints Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-29.7,-56.2),
      // (Set going as the direction is given: paced to come to the mouth of All Saints Road as the car gets there.)
      starts:[{actor:'allsaints-walker',at:p(-21.6,-14.1),delay:0}],
      endAt:p(2.9,21.0),
      // Anglesey Road up to All Saints Road, its mouth, the footway across it, and Anglesey Road on past it.
      quiet:[{x:-21.6,z:-14.1,radius:16},{x:-15.1,z:18.1,radius:14},{x:1.2,z:20.1,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-21.6,-14.1)},frame:{yaw:0,pitch:20},state:'On Anglesey Road at 30 mph.'},
        give:{pause:{kind:'stop',at:p(-17.4,8.6)},when:{actor:'allsaints-walker',at:p(-9.0,18.0)},frame:{yaw:-30,pitch:32},state:'Turning left into All Saints Road.'},
        clear:{pause:{kind:'stop',at:p(-17.4,8.6)},when:{actor:'allsaints-walker',at:p(-10.5,10.1)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'give'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'give',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'turned-into-walker',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned in across the pedestrian',
              message:'Someone was walking across the mouth of All Saints Road. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of All Saints Road, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check All Saints Road and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across All Saints Road and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check All Saints Road and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    },
    {
      id:'branston-road-right',
      turn:'right',
      title:'Emerging right',
      where:'All Saints Road, right on to Branston Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(409.1,256.7),
      starts:[{actor:'branston-car',at:p(409.1,256.7),delay:0}],
      endAt:p(455.3,317.9),
      // The junction, and Branston Road both ways.
      quiet:[{x:472,z:294,radius:14},{x:453.6,z:316.4,radius:16},{x:455.3,z:317.9,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(446.6,279.2)},frame:{yaw:0,pitch:22},state:'On All Saints Road, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(466.2,291.2)},when:{actor:'branston-car',at:p(453.6,316.4)},frame:{yaw:-70,pitch:30},state:'At the end of All Saints Road.'},
        clear:{pause:{kind:'stop',at:p(466.2,291.2)},when:{actor:'branston-car',at:p(490.0,268.7)},frame:{yaw:-10,pitch:30},state:'Still at the end of All Saints Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the road, so the traffic on Branston Road knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car was coming along Branston Road from the right, close, close. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car\'s nose into the blue car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car was coming along Branston Road from the right was close, close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Branston Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the blue car had gone by and Branston Road was clear both ways.'
        }
      ]
    },
    {
      id:'anglesey-road-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Branston Road, right into Anglesey Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(360.4,497.7),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(360.4,497.7),delay:0}],
      endAt:p(311.8,543.2),
      // The junction, Burton Road ahead, where the green car comes from, and Anglesey Road.
      quiet:[{x:333,z:556,radius:14},{x:317.1,z:580.9,radius:18},{x:315.9,z:546.2,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(351.5,520.2)},frame:{yaw:0,pitch:20},state:'On Branston Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(338.8,548.5)},when:{actor:'oncoming-car',at:p(317.1,580.9)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Anglesey Road.'},
        clear:{pause:{kind:'stop',at:p(338.8,548.5)},when:{actor:'oncoming-car',at:p(344.7,528.1)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind and coming towards you knows you are turning into Anglesey Road.'}},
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
              message:'The green car coming along Branston Road towards you was close: turning across it forced it to brake hard. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only says you are there; others may take it as an invitation. Do not use it to give way or to ask for the way.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the green car coming along Branston Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Anglesey Road',
              message:'Look into Anglesey Road before you turn: someone may be crossing its mouth or coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Anglesey Road is clear, then turn: the green car had gone by.'
        }
      ]
    },
    {
      id:'anglesey-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Anglesey Road, north-west of Branston Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(157.7,382.7),
      starts:[{actor:'cyclist',at:p(157.7,382.7),delay:0}],
      selfCancel:false,
      endAt:p(117.3,338.3),
      // The pull-up, and Anglesey Road behind it.
      quiet:[{x:117.3,z:338.3,radius:34},{x:168.1,z:393.4,radius:18},{x:199.1,z:426.0,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(133.5,357.3)},frame:{yaw:-15,pitch:28},state:'On Anglesey Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(117.3,338.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows what you are doing.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop: on the straight, clear of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop at or opposite a junction: you block the view and the way of anyone turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are pulling in on the left: a right signal tells everyone you are turning right.'}}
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
              message:'Put the handbrake on when you stop: the car can roll.'}},
            {kind:'required',id:'neutral',anyOf:['neutral'],fault:{level:'minor',heading:'Control - gears',title:'Left in gear',
              message:'Select neutral once the handbrake is on.'}},
            {kind:'required',id:'cancel',anyOf:['signal-off'],fault:{level:'minor',heading:'Signals - correctly',title:'Signal left on',
              message:'Cancel the signal once you have stopped: left on, it misleads everyone.'}},
            {kind:'before',id:'handbrake-first',action:'neutral',needs:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Neutral before the handbrake',
              message:'Handbrake first, then neutral, so the car cannot roll.'}},
            {kind:'distractor',id:'hazards',action:'hazards',fault:{level:'feedback',heading:'Signals - correctly',title:'Hazard lights not needed',
              message:'Hazard lights are for warning of an obstruction, not for an ordinary stop at the kerb.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['handbrake','neutral','signal-off'],['handbrake','signal-off','neutral'],['signal-off','handbrake','neutral']],
          next:{then:'done'},
          explain:'Handbrake on, neutral, and cancel the signal.'
        }
      ]
    },
    {
      id:'anglesey-move-off',
      turn:'right',
      title:'Moving off',
      where:'Anglesey Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(117.3,338.3),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(157.7,382.7),delay:0}],
      endAt:p(100.9,315.6),
      quiet:[{x:117.3,z:338.3,radius:40},{x:168.1,z:393.4,radius:18},{x:199.1,z:426.0,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(117.3,338.3)},when:{actor:'cyclist',at:p(131.3,352.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(117.3,338.3)},when:{actor:'cyclist',at:p(97.4,310.9)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the right mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-cyclist',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
              message:'The cyclist was coming up Anglesey Road beside you, in your blind spot. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal says the opposite.'}}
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
              message:'Look over your right shoulder just before you move off: the mirrors do not show everything beside you.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The cyclist had gone by and Anglesey Road was clear behind: this was the time to go.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'crossroads-left',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Wellington Road at the test centre crossroads, left into Wellington Park',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-723.8,33.5),
      starts:[],
      lights:p(-802,93),lightsAll:true,
      endAt:p(-777.5,114.4),
      // The crossroads: Wellington Road ahead, the yard opposite, and Wellington Park.
      quiet:[{x:-802,z:93,radius:22},{x:-777.5,z:114.4,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-752.6,64.9)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the test centre crossroads on Wellington Road.'},
        line:{pause:{kind:'stop',at:p(-771.3,80.5)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-771.3,80.5)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the lights, so everyone knows you are turning into Wellington Park.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red: slow down and stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. Wait at the stop line until they turn green. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Look into Wellington Park before you turn on the green: someone may still be crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Wellington Park was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Look both ways into Wellington Park, then turn left: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
