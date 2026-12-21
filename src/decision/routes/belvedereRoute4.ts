import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,KHW_CAR,LEAVE_CAR,MINI_CAR,ONCOMING_CAR} from './belvedereRoute4Paths';

/**
 * Belvedere, King Harolds Way and Little Heath Road: eight challenges from the test centre on the Woolwich Road service
 * road: left on to Woolwich Road, Harold Avenue, Barnfield Road, Nuxley Road and Albert Road, left at the Woolwich Road
 * mini-roundabout back along Woolwich Road, left into Bedonwell Road's west end, Leckwith Avenue, left on to King Harolds Way and
 * Bedonwell Road, right into Lenham Road, Stapleton Road, Hythe Avenue and The Pantiles, left on to Little Heath Road,
 * the first exit at the Bedonwell Road roundabout, Bedonwell Road north (pulling up and moving off), its roundabout by
 * Nuxley Road, Nuxley Road, Barnfield Road's corner, Albert Road and left into the service road. Chosen from the map and
 * the published evidence (content/packs/belvedere-london/ROUTES.md). Scene belvedere-london-route-4 (OpenStreetMap). A
 * practice route, not a confirmed test route.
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
  // (At the line: the service road joins Woolwich Road at a shallow angle, the traffic coming from behind on the right.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(208.2,-588.5)},when:{actor:'leave-car',at:p(222.2,-593.6)},frame:{yaw:-110,pitch:40,shift:-4},
    state:'At the end of the service road.'}},
  // (At the line: the corner hides Woolwich Road to the right until there.)
  'woolwich-mini-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(312.1,-603.4)},when:{actor:'mini-car',at:p(327.1,-610.9)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'bedonwell-road-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(-462.1,-327.4)},when:{actor:'bedonwell-walker',at:p(-471.2,-318.8)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Woolwich Road, turning left into Bedonwell Road.'}},
  // (At the line: the fences on the corner hide King Harolds Way to the right until there.)
  'king-harolds-way-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-337.2,119.6)},when:{actor:'khw-car',at:p(-362.3,138.9)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Leckwith Avenue.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'lenham-road-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-44.4,-1.0)},when:{actor:'oncoming-car',at:p(-7.5,-9.3)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'Waiting on Bedonwell Road to turn right into Lenham Road.'}}
};

export const BELVEDERE_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'belvedere-london-4',
  title:'Belvedere: King Harolds Way and Little Heath Road',
  scene:'belvedere-london-route-4',
  briefing:'Belvedere, King Harolds Way and Little Heath Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:289.98,z:-579.91,headingDeg:275.2},
  // Woolwich Road, Harold Avenue, Barnfield Road, Nuxley Road, Albert Road, the mini-roundabout, Woolwich Road,
  // Bedonwell Road's west end, Leckwith Avenue, King Harolds Way, Lenham Road, The Pantiles, Little Heath
  // Road, Bedonwell Road, Nuxley Road, Albert Road and the service road back.
  through:pts([[114,-582],[117,-267],[350,-223],[398,-326],[290,-607],[-483,-323],[-343,126],[-45,0],[72,248],[106,406],[139,561],[139,648],[363,588],[429,470],[452,141],[396,6],[405,-319],[348,-508],[265,-582]]),
  // Pulled in to the kerb on Bedonwell Road (room for the cyclist to pass).
  shifts:[{from:p(418.4,287.5),to:p(426.6,263.9),left:.5},{from:p(115.3,-275.7),to:p(125.8,-265.2),left:-0.8},{from:p(316.9,-590.7),to:p(312.1,-603.6),left:0.6},{from:p(420.4,570.3),to:p(435.7,565.6),left:0.6},{from:p(304.7,-41.7),to:p(298.4,-54.9),left:0.6}],
  actors:[
    {id:'leave-car',name:'grey car',colour:'#6b7280',speed:9,path:pts(LEAVE_CAR)},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:8,path:pts(MINI_CAR)},
    // Along the footway on the car's side of Woolwich Road, across the mouth of Bedonwell Road.
    {id:'bedonwell-walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-477.1,-317.7],[-475.2,-318.1],[-473.2,-318.4],[-471.2,-318.8],[-469.3,-319.2],[-467.3,-319.6],[-465.4,-320.0],[-463.4,-320.3]])},
    {id:'khw-car',name:'blue car',colour:'#1d4ed8',speed:9,path:pts(KHW_CAR)},
    {id:'oncoming-car',name:'green car',colour:'#166534',speed:9,path:pts(ONCOMING_CAR)},
    // Behind the car along Bedonwell Road, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s one-way service road, left on to Woolwich Road',
      instruction:'When you\'re ready, drive along to the end of the road and turn left, please.',
      instructAt:p(290.0,-579.8),
      starts:[{actor:'leave-car',at:p(290.0,-579.8),delay:0}],
      endAt:p(174.1,-586.9),
      // The end of the service road, and Woolwich Road behind on the right, where the grey car comes from, and ahead.
      quiet:[{x:192,z:-591,radius:14},{x:222.2,z:-593.6,radius:16},{x:174.1,z:-586.9,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(228.5,-585.9)},frame:{yaw:0,pitch:22},state:'Driving along the test centre\'s one-way service road.'},
        line:{pause:{kind:'stop',at:p(208.2,-588.5)},when:{actor:'leave-car',at:p(222.2,-593.6)},frame:{yaw:-70,pitch:30},state:'At the end of the service road.'},
        clear:{pause:{kind:'stop',at:p(208.2,-588.5)},when:{actor:'leave-car',at:p(162.8,-585.5)},frame:{yaw:-30,pitch:30},state:'Still at the end of the service road.'}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car was coming along Woolwich Road from behind on the right, close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car\'s nose into the grey car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car was coming along Woolwich Road from behind on the right was close, in the lane you were joining.'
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
              message:'The grey car had gone by and Woolwich Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the grey car had gone by and Woolwich Road was clear.'
        }
      ]
    },
    {
      id:'woolwich-mini-left',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Albert Road at the Woolwich Road mini-roundabout, left on to Woolwich Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(334.9,-544.1),
      // (Set going as the direction is given: paced to come to the mini-roundabout as the car stops at the line.)
      starts:[{actor:'mini-car',at:p(334.9,-544.1),delay:0}],
      endAt:p(286.0,-604.7),
      // The mini-roundabout, Woolwich Road to the right, where the yellow car comes from, and Woolwich Road west, where the car goes.
      quiet:[{x:312.8,z:-610.9,radius:14},{x:338.0,z:-612.2,radius:14},{x:286.0,z:-604.7,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(321.1,-580.9)},frame:{yaw:0,pitch:22},state:'On Albert Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(312.1,-603.4)},when:{actor:'mini-car',at:p(327.1,-610.9)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(312.1,-603.4)},when:{actor:'mini-car',at:p(291.5,-605.2)},frame:{yaw:20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the mini-roundabout: you are turning left, on to Woolwich Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: you may have to give way to traffic from the right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming from Woolwich Road east, on your right, was there first. Give way to traffic from the right at a mini-roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the yellow car\'s way',
              message:'Edging out put the car in the yellow car\'s way. Wait at the line until it has gone.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car coming from Woolwich Road east, on your right, was there first.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone on along Woolwich Road and nothing else was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone on along Woolwich Road.'
        }
      ]
    },
    {
      id:'bedonwell-road-left',
      turn:'left',
      title:'Turning left into Bedonwell Road',
      where:'Woolwich Road, left into Bedonwell Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-404.6,-340.2),
      // (Set going as the direction is given: paced to come to the mouth of Bedonwell Road as the car gets there.)
      starts:[{actor:'bedonwell-walker',at:p(-439.5,-331.7),delay:0}],
      endAt:p(-465.6,-307.1),
      // Woolwich Road up to Bedonwell Road, its mouth, the footway across it, and Woolwich Road on past it.
      quiet:[{x:-439.5,z:-331.7,radius:16},{x:-471.4,z:-324.9,radius:14},{x:-466.3,z:-308.9,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-439.5,-331.7)},frame:{yaw:0,pitch:20},state:'On Woolwich Road at 30 mph.'},
        give:{pause:{kind:'stop',at:p(-462.1,-327.4)},when:{actor:'bedonwell-walker',at:p(-471.2,-318.8)},frame:{yaw:-30,pitch:32},state:'Turning left into Bedonwell Road.'},
        clear:{pause:{kind:'stop',at:p(-462.1,-327.4)},when:{actor:'bedonwell-walker',at:p(-463.4,-320.3)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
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
              message:'Someone was walking across the mouth of Bedonwell Road. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Bedonwell Road, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Bedonwell Road and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Bedonwell Road and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Bedonwell Road and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    },
    {
      id:'king-harolds-way-left',
      turn:'left',
      title:'Emerging left',
      where:'Leckwith Avenue, left on to King Harolds Way',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-373.4,60.1),
      starts:[{actor:'khw-car',at:p(-373.4,60.1),delay:0}],
      endAt:p(-309.9,111.0),
      // The junction, King Harolds Way to the right (south-west), where the blue car comes from, and to the north-east, where it and the car go.
      quiet:[{x:-336,z:125,radius:14},{x:-362.3,z:138.9,radius:16},{x:-309.9,z:111.0,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-350.4,100.1)},frame:{yaw:0,pitch:22},state:'On Leckwith Avenue, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-337.2,119.6)},when:{actor:'khw-car',at:p(-362.3,138.9)},frame:{yaw:-70,pitch:30},state:'At the end of Leckwith Avenue.'},
        clear:{pause:{kind:'stop',at:p(-337.2,119.6)},when:{actor:'khw-car',at:p(-309.4,110.7)},frame:{yaw:-30,pitch:30},state:'Still at the end of Leckwith Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on King Harolds Way knows where you are going.'}},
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
              message:'The blue car was coming along King Harolds Way from the right, close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car\'s nose into the blue car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car was coming along King Harolds Way from the right was close, in the lane you were turning into.'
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
              message:'The blue car had gone by and King Harolds Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the blue car had gone by and King Harolds Way was clear both ways.'
        }
      ]
    },
    {
      id:'lenham-road-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Bedonwell Road, right into Lenham Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-99.0,23.4),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(-99.0,23.4),delay:0}],
      quietUntil:p(409.3,573.8),
      endAt:p(-29.5,21.7),
      // The junction, Bedonwell Road ahead, where the green car comes from, Lenham Road, and the Little Heath Road roundabout ahead (kept clear until the car is near it).
      quiet:[{x:-36,z:-3,radius:14},{x:-7.5,z:-9.3,radius:18},{x:-30.7,z:16.9,radius:12},{x:439.4,z:560.9,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-72.9,11.2)},frame:{yaw:0,pitch:20},state:'On Bedonwell Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(-44.4,-1.0)},when:{actor:'oncoming-car',at:p(-7.5,-9.3)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Lenham Road.'},
        clear:{pause:{kind:'stop',at:p(-44.4,-1.0)},when:{actor:'oncoming-car',at:p(-64.0,10.7)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind and coming towards you knows you are turning into Lenham Road.'}},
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
              message:'The green car coming along Bedonwell Road towards you was close: turning across it forced it to brake hard. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only says you are there; others may take it as an invitation. Do not use it to give way or to ask for the way.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the green car coming along Bedonwell Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Lenham Road',
              message:'Look into Lenham Road before you turn: someone may be crossing its mouth or coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Lenham Road is clear, then turn: the green car had gone by.'
        }
      ]
    },
    {
      id:'little-heath-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Little Heath Road at the Bedonwell Road roundabout, the first exit, on to Bedonwell Road north',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(382.8,580.3),
      starts:[],
      endAt:p(438.8,527.3),
      // The entry, the roundabout, and Bedonwell Road, where the car goes.
      quiet:[{x:435.5,z:565.7,radius:14},{x:439.4,z:560.9,radius:14},{x:438.8,z:527.3,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(411.2,573.2)},frame:{yaw:0,pitch:22},state:'On Little Heath Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(435.5,565.7)},frame:{yaw:-60,pitch:28},state:'At the give way line. Nothing close is coming round.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach: you are taking the first exit, on to Bedonwell Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Slow down for the roundabout: you may have to give way to traffic coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: you were taking the first exit.'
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
      id:'bedonwell-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Bedonwell Road, south of Hythe Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(408.5,321.0),
      starts:[{actor:'cyclist',at:p(408.5,321.0),delay:0}],
      selfCancel:false,
      endAt:p(426.6,263.9),
      // The pull-up, and Bedonwell Road behind it.
      quiet:[{x:426.6,z:263.9,radius:34},{x:405.8,z:335.8,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(418.4,287.5)},frame:{yaw:-15,pitch:28},state:'On Bedonwell Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(426.6,263.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'bedonwell-move-off',
      turn:'right',
      title:'Moving off',
      where:'Bedonwell Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(426.6,263.9),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(408.5,321.0),delay:0}],
      endAt:p(435.9,237.5),
      quiet:[{x:426.6,z:263.9,radius:40},{x:405.8,z:335.8,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(426.6,263.9)},when:{actor:'cyclist',at:p(421.1,283.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(426.6,263.9)},when:{actor:'cyclist',at:p(437.5,232.0)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist was coming up Bedonwell Road beside you, in your blind spot. The examiner had to stop the car.'}},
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
              message:'The cyclist had gone by and Bedonwell Road was clear behind: this was the time to go.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    }
  ]
},BEFORE));
