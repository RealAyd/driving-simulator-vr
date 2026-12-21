import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,ERITH_CAR,KENTISH_CAR,LEAVE_VAN,LOWER_CAR,MINI_CAR,ONCOMING_CAR} from './belvedereRoute3Paths';

/**
 * Belvedere, Picardy Road and Lower Road: eight challenges from the test centre on the Woolwich Road service road: left
 * on to Woolwich Road, Harold Avenue, Barnfield Road, Nuxley Road and Albert Road back to the Woolwich Road
 * mini-roundabout, ahead into Heron Hill, Lessness Park, Orchard Road and Kentish Road, left on to Picardy Road and up it,
 * right on to Lower Road, through the Picardy Manorway junction, right into Poplar Mount, Halt Robin Road west (pulling
 * up and moving off), Upper Park Road, right on to Erith Road, left at the Picardy Road mini-roundabout into Nuxley Road,
 * Albert Road and left into the service road. Chosen from the map and the published evidence
 * (content/packs/belvedere-london/ROUTES.md). Scene belvedere-london-route-3 (OpenStreetMap). A practice route, not a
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
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the service road joins Woolwich Road at a shallow angle, the traffic coming from behind on the right.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-591.7,391.5)},when:{actor:'leave-van',at:p(-579.3,386.6)},frame:{yaw:-110,pitch:40,shift:-4},
    state:'At the end of the service road.'}},
  // (At the line: the corner hides Woolwich Road to the right until there.)
  'heron-hill-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-487.8,376.6)},when:{actor:'mini-car',at:p(-472.8,369.1)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the houses on the corner hide Picardy Road to the right until there.)
  'picardy-road-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-36.0,8.7)},when:{actor:'kentish-car',at:p(-26.1,40.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Kentish Road.'}},
  // (At the line: the buildings on the corner hide Lower Road to the right until there.)
  'lower-road-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(96.5,-389.0)},when:{actor:'lower-car',at:p(124.8,-376.0)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Picardy Road.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'poplar-mount-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(610.8,-326.5)},when:{actor:'oncoming-car',at:p(650.3,-333.2)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'Waiting on Lower Road to turn right into Poplar Mount.'}},
  // (At the line: the hedges on the corner hide Erith Road to the right until there.)
  'erith-road-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(187.1,314.8)},when:{actor:'erith-car',at:p(157.0,324.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Upper Park Road.'}}
};

export const BELVEDERE_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'belvedere-london-3',
  title:'Belvedere: Picardy Road and Lower Road',
  scene:'belvedere-london-route-3',
  briefing:'Belvedere, Picardy Road and Lower Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-510.02,z:400.09,headingDeg:275.2},
  // Picardy Road, its end at Lower Road, Lower Road east, Poplar Mount, Halt Robin Road, Upper Park Road, Erith Road, and
  // Nuxley Road, Albert Road and the service road back.
  through:pts([[-30,0],[-37,-142],[110,-388],[256,-331],[450,-310],[620,-328],[608,-236],[591,-184],[460,-185],[300,-191],[200,-163],[159,-112],[132,59],[178,229],[186,320],[-254,508],[-395,661],[-452,472],[-535,398]]),
  // Pulled in to the kerb on Halt Robin Road (room for the cyclist to pass).
  shifts:[{from:p(263.1,-180.4),to:p(240.5,-170.0),left:.5},{from:p(-684.6,704.0),to:p(-674.2,714.7),left:-0.8},{from:p(-483.1,389.1),to:p(-487.7,376.2),left:0.6}],
  actors:[
    {id:'leave-van',name:'white van',colour:'#f3f4f6',speed:9,path:pts(LEAVE_VAN)},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(MINI_CAR)},
    {id:'kentish-car',name:'silver car',colour:'#cbd5e1',speed:8,path:pts(KENTISH_CAR)},
    {id:'lower-car',name:'blue car',colour:'#1d4ed8',speed:8,path:pts(LOWER_CAR)},
    {id:'oncoming-car',name:'green car',colour:'#166534',speed:9,path:pts(ONCOMING_CAR)},
    // Behind the car along Halt Robin Road, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'erith-car',name:'black car',colour:'#111827',speed:9,path:pts(ERITH_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s one-way service road, left on to Woolwich Road',
      instruction:'When you\'re ready, drive along to the end of the road and turn left, please.',
      instructAt:p(-510.0,400.2),
      starts:[{actor:'leave-van',at:p(-510.0,400.2),delay:0}],
      endAt:p(-622.8,392.7),
      // The end of the service road, and Woolwich Road behind on the right, where the van comes from, and ahead.
      quiet:[{x:-608,z:389,radius:14},{x:-579.3,z:386.6,radius:16},{x:-622.8,z:392.7,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-568.4,394.6)},frame:{yaw:0,pitch:22},state:'Driving along the test centre\'s one-way service road.'},
        line:{pause:{kind:'stop',at:p(-591.7,391.5)},when:{actor:'leave-van',at:p(-579.3,386.6)},frame:{yaw:-70,pitch:30},state:'At the end of the service road.'},
        clear:{pause:{kind:'stop',at:p(-591.7,391.5)},when:{actor:'leave-van',at:p(-638.7,394.6)},frame:{yaw:-30,pitch:30},state:'Still at the end of the service road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on Woolwich Road knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van was coming along Woolwich Road from behind on the right, close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white van\'s way',
              message:'Edging out put the car\'s nose into the white van\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white van was coming along Woolwich Road from behind on the right was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: a car overtaking parked cars, or a cyclist, can be in your lane coming the other way.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone by and Woolwich Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the white van had gone by and Woolwich Road was clear.'
        }
      ]
    },
    {
      id:'heron-hill-mini',
      title:'Mini-roundabout, ahead (second exit)',
      where:'Albert Road at the Woolwich Road mini-roundabout, ahead into Heron Hill',
      instruction:'At the mini-roundabout, take the second exit, please.',
      instructAt:p(-465.1,435.7),
      // (Set going as the direction is given: paced to come to the mini-roundabout as the car stops at the line.)
      starts:[{actor:'mini-car',at:p(-465.1,435.7),delay:0}],
      endAt:p(-485.0,352.0),
      // The mini-roundabout, Woolwich Road to the right, where the red car comes from, and Heron Hill, where the car goes.
      quiet:[{x:-487.2,z:369.1,radius:14},{x:-461.9,z:367.7,radius:14},{x:-485.0,z:352.0,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-479.2,399.2)},frame:{yaw:0,pitch:22},state:'On Albert Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-487.8,376.6)},when:{actor:'mini-car',at:p(-472.8,369.1)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-487.8,376.6)},when:{actor:'mini-car',at:p(-508.3,374.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'Going ahead, signal left only once you have passed the exit before yours: signalled now, it says you are taking the first exit.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for the mini-roundabout: you may have to give way to traffic coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead, the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car was coming along Woolwich Road, on your right, close. Give way to traffic coming round. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Woolwich Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'picardy-road-left',
      turn:'left',
      title:'Emerging left',
      where:'Kentish Road, left on to Picardy Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-100.1,25.0),
      starts:[{actor:'kentish-car',at:p(-100.1,25.0),delay:0}],
      endAt:p(-37.8,-19.9),
      // The junction, Picardy Road to the right (south), where the silver car comes from, and to the north, where it and the car go.
      quiet:[{x:-29,z:10,radius:14},{x:-26.1,z:40.3,radius:16},{x:-37.8,z:-19.9,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-58.8,14.5)},frame:{yaw:0,pitch:22},state:'On Kentish Road, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-36.0,8.7)},when:{actor:'kentish-car',at:p(-26.1,40.3)},frame:{yaw:-70,pitch:30},state:'At the end of Kentish Road.'},
        clear:{pause:{kind:'stop',at:p(-36.0,8.7)},when:{actor:'kentish-car',at:p(-37.5,-18.6)},frame:{yaw:-30,pitch:30},state:'Still at the end of Kentish Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on Picardy Road knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car was coming up Picardy Road from the right, close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'Edging out put the car\'s nose into the silver car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car was coming up Picardy Road from the right was close, in the lane you were turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: a car overtaking parked cars, or a cyclist, can be in your lane coming the other way.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and Picardy Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the silver car had gone by and Picardy Road was clear both ways.'
        }
      ]
    },
    {
      id:'lower-road-right',
      turn:'right',
      title:'Emerging right',
      where:'Picardy Road, right on to Lower Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(57.6,-341.9),
      starts:[{actor:'lower-car',at:p(57.6,-341.9),delay:0}],
      endAt:p(123.3,-380.6),
      // The junction, and Lower Road both ways.
      quiet:[{x:100,z:-393,radius:14},{x:124.8,z:-376.0,radius:16},{x:123.3,z:-380.6,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(80.2,-372.5)},frame:{yaw:0,pitch:22},state:'On Picardy Road, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(96.5,-389.0)},when:{actor:'lower-car',at:p(124.8,-376.0)},frame:{yaw:-70,pitch:30},state:'At the end of Picardy Road.'},
        clear:{pause:{kind:'stop',at:p(96.5,-389.0)},when:{actor:'lower-car',at:p(76.2,-406.5)},frame:{yaw:-10,pitch:30},state:'Still at the end of Picardy Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the road, so the traffic on Lower Road knows where you are going.'}},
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
              message:'The blue car was coming along Lower Road from the right, close, close. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car\'s nose into the blue car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car was coming along Lower Road from the right was close, close.'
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
              message:'The blue car had gone by and Lower Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the blue car had gone by and Lower Road was clear both ways.'
        }
      ]
    },
    {
      id:'poplar-mount-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Lower Road, right into Poplar Mount',
      instruction:'Take the next road on the right, please.',
      instructAt:p(541.9,-311.5),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(541.9,-311.5),delay:0}],
      endAt:p(624.4,-302.5),
      // The junction, Lower Road ahead, where the green car comes from, and Poplar Mount.
      quiet:[{x:620,z:-328,radius:14},{x:650.3,z:-333.2,radius:18},{x:623.4,z:-307.4,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(580.7,-319.0)},frame:{yaw:0,pitch:20},state:'On Lower Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(610.8,-326.5)},when:{actor:'oncoming-car',at:p(650.3,-333.2)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Poplar Mount.'},
        clear:{pause:{kind:'stop',at:p(610.8,-326.5)},when:{actor:'oncoming-car',at:p(592.2,-318.3)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind and coming towards you knows you are turning into Poplar Mount.'}},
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
              message:'The green car coming along Lower Road towards you was close: turning across it forced it to brake hard. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only says you are there; others may take it as an invitation. Do not use it to give way or to ask for the way.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the green car coming along Lower Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Poplar Mount',
              message:'Look into Poplar Mount before you turn: someone may be crossing its mouth or coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Poplar Mount is clear, then turn: the green car had gone by.'
        }
      ]
    },
    {
      id:'halt-robin-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Halt Robin Road, east of Gideon Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(296.3,-189.4),
      starts:[{actor:'cyclist',at:p(296.3,-189.4),delay:0}],
      selfCancel:false,
      endAt:p(240.5,-170.0),
      // The pull-up, and Halt Robin Road behind it.
      quiet:[{x:240.5,z:-170.0,radius:34},{x:310.7,z:-185.7,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(263.1,-180.4)},frame:{yaw:-15,pitch:28},state:'On Halt Robin Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(240.5,-170.0)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'halt-robin-move-off',
      turn:'right',
      title:'Moving off',
      where:'Halt Robin Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(240.5,-170.0),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(296.3,-189.4),delay:0}],
      endAt:p(213.1,-164.0),
      quiet:[{x:240.5,z:-170.0,radius:40},{x:310.7,z:-185.7,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(240.5,-170.0)},when:{actor:'cyclist',at:p(258.1,-179.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(240.5,-170.0)},when:{actor:'cyclist',at:p(206.7,-163.0)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist was coming up Halt Robin Road beside you, in your blind spot. The examiner had to stop the car.'}},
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
              message:'The cyclist had gone by and Halt Robin Road was clear behind: this was the time to go.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'erith-road-right',
      turn:'right',
      title:'Emerging right',
      where:'Upper Park Road, right on to Erith Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(182.2,245.2),
      starts:[{actor:'erith-car',at:p(182.2,245.2),delay:0}],
      endAt:p(161.1,327.5),
      // The junction, and Erith Road both ways.
      quiet:[{x:186,z:320,radius:14},{x:157.0,z:324.9,radius:16},{x:161.1,z:327.5,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(185.4,291.3)},frame:{yaw:0,pitch:22},state:'On Upper Park Road, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(187.1,314.8)},when:{actor:'erith-car',at:p(157.0,324.9)},frame:{yaw:-70,pitch:30},state:'At the end of Upper Park Road.'},
        clear:{pause:{kind:'stop',at:p(187.1,314.8)},when:{actor:'erith-car',at:p(215.4,311.5)},frame:{yaw:-10,pitch:30},state:'Still at the end of Upper Park Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the road, so the traffic on Erith Road knows where you are going.'}},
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
              message:'The black car was coming along Erith Road from the right, close, close. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'Edging out put the car\'s nose into the black car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car was coming along Erith Road from the right was close, close.'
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
              message:'The black car had gone by and Erith Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the black car had gone by and Erith Road was clear both ways.'
        }
      ]
    }
  ]
},BEFORE));
