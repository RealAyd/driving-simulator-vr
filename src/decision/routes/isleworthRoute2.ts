import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BRIDGE_CAR,GREY_CAR,ONCOMING_CAR,TWICK_CAR,WORTON_CAR} from './isleworthRoute2Paths';

/**
 * Isleworth (Fleming Way), Bridge Road and London Road: eight challenges from the test centre at Unit 8, The Wireless
 * Factory, Fleming Way, left out of Fleming Way on to Worton Road, the second exit at the Bridge Road mini-roundabout,
 * right at the London Road lights, the London Road zebra, pulling up and moving off on St. John's Road, round by
 * Grainger Road and Linkfield Road, right out of Linkfield Road on to Twickenham Road, right into Worton Road and home,
 * left into Fleming Way. Chosen from the map and the published evidence (content/packs/isleworth-fleming-way/ROUTES.md).
 * Scene isleworth-fleming-way-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Bridge Road until there.)
  'bridge-road-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-350,436.2)},when:{actor:'bridge-car',at:p(-368.3,424.2)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'london-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-710.3,-21.2)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the London Road lights. They are red.'}},
  'london-road-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-420.1,-292.5)},when:{actor:'zebra-pedestrian',at:p(-404.4,-308)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On London Road, the zebra crossing just ahead.'}},
  // (At the line: the corner hides Twickenham Road until there.)
  'linkfield-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(741.4,-100.3)},when:{actor:'twick-car',at:p(747,-77.6)},frame:{yaw:-75,pitch:40,shift:-4},
    state:'At the end of Linkfield Road.'}},
  // (In the junction: traffic, not the map, sets when the car gets there.)
  'worton-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(670,362.1)},when:{actor:'oncoming-car',at:p(663.5,401.5)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting in the junction to turn right into Worton Road.'}}
};

export const ISLEWORTH_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'isleworth-fleming-way-2',
  title:'Isleworth: Bridge Road and London Road',
  scene:'isleworth-fleming-way-route-2',
  briefing:'Isleworth, Bridge Road and London Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:188.37,z:458.55,headingDeg:352.05},
  // Fleming Way, Worton Road west, Bridge Road, London Road, St. John's Road, Grainger Road, Linkfield Road, Twickenham
  // Road, Worton Road east and back into Fleming Way.
  through:pts([[60,437],[-530,307],[-488,-237],[-100,-444],[220,-144],[402,-144],[600,-146],[727,194],[401,389],[192.6,477],[111.6,570]]),
  // Pulled in to the kerb on St. John's Road, past St. John's Court. And kept right turning left into Fleming Way off
  // Worton Road: the corner is tight, and the car's line cut it on to the footway.
  shifts:[{from:p(165.3,-188.6),to:p(187.7,-168.7),left:.35},{from:p(195.6,422),to:p(188.7,441),left:-1}],
  actors:[
    {id:'worton-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(WORTON_CAR)},
    {id:'bridge-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(BRIDGE_CAR)},
    // On the London Road zebra, from the left kerb.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-406.3,-309.5],[-400,-303.6]])},
    // Behind the car along St. John's Road, past it at the kerb, and left into Nottingham Road.
    {id:'grey-car',name:'grey car',colour:'#555b63',speed:8,path:pts(GREY_CAR)},
    {id:'twick-car',name:'black car',colour:'#1f2328',speed:9,path:pts(TWICK_CAR)},
    {id:'oncoming-car',name:'green car',colour:'#15803d',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre',
      where:'Fleming Way, left on to Worton Road',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(188.37,458.55),
      starts:[{actor:'worton-car',at:p(188.37,458.55),delay:0}],
      endAt:p(156.7,430.5),
      // The way out, and Worton Road to the right, where the orange car comes from, and to the left.
      quiet:[{x:185,z:440,radius:20},{x:215,z:415,radius:30},{x:150,z:432,radius:26}],
      place:{
        line:{pause:{kind:'stop',at:p(184.3,429.4)},when:{actor:'worton-car',at:p(205.9,418.5)},frame:{yaw:-70,pitch:32},
          state:'At the end of Fleming Way, at the edge of Worton Road.'},
        clear:{pause:{kind:'stop',at:p(184.3,429.4)},when:{actor:'worton-car',at:p(141.8,432.2)},frame:{yaw:-30,pitch:32},
          state:'Still at the edge of Worton Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane of Worton Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Worton Road know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are turning left: a right signal misleads everyone on Worton Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Worton Road from the right was a second or two away, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the orange car coming along Worton Road from the right was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car came by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you, or coming out of the Ruskin Road mini-roundabout.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Worton Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Worton Road was clear.'
        }
      ]
    },
    {
      id:'bridge-road-mini',
      title:'Mini-roundabout, ahead',
      where:'Worton Road at the Bridge Road mini-roundabout, second exit into Bridge Road',
      instruction:'At the mini-roundabout, take the second exit, please.',
      instructAt:p(-273,460.3),
      starts:[{actor:'bridge-car',at:p(-273,460.3),delay:0}],
      endAt:p(-398.5,404.6),
      // The mini-roundabout, Bridge Road, where the blue car comes from, and Worton Road to the south-west, where it goes.
      quiet:[{x:-362,z:432,radius:20},{x:-395,z:405,radius:30},{x:-395,z:458,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-321.1,447.6)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-350,436.2)},when:{actor:'bridge-car',at:p(-368.3,424.2)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-350,436.2)},when:{actor:'bridge-car',at:p(-392.9,458.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking Worton Road, the first exit: the blue car coming down Bridge Road would be misled.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are going ahead into Bridge Road, the second exit: a right signal says you are going round past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the blue car was coming down Bridge Road, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Bridge Road, on your right, was at the mini-roundabout, turning right round it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Bridge Road, on your right, was there first, turning round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went round. Look right again, up Bridge Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone along Worton Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone.'
        }
      ]
    },
    {
      id:'london-road-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Bridge Road at the London Road lights, right on to London Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-674.1,32.9),
      starts:[],
      lights:p(-739.2,-67.1),lightsAll:true,
      endAt:p(-712.9,-103.1),
      // The junction, and London Road both ways from it.
      quiet:[{x:-745,z:-80,radius:24},{x:-715,z:-102,radius:22},{x:-775,z:-70,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-710.3,-21.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the London Road lights at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-737.8,-62.4)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-737.8,-62.4)},lights:'red',frame:{yaw:20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the drivers behind know you are turning on to London Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic on London Road at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','slow-down'],['mirror-right','mirror-interior','signal-right','slow-down']],
          next:{then:'line'},
          explain:'Interior and right mirrors, signal right, then slow down: the lights were red.'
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
              message:'Green means go only if the way is clear. Look along London Road both ways for anyone late through the lights, and for people on the crossing, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and London Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look along London Road both ways, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'london-road-zebra',
      title:'Zebra crossing',
      where:'London Road, the zebra crossing by Thornbury Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-466.9,-255),
      starts:[{actor:'zebra-pedestrian',at:p(-466.9,-255),delay:0}],
      endAt:p(-385,-328.1),
      quiet:[{x:-403,z:-306,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-420.1,-292.5)},frame:{yaw:0,pitch:22},state:'On London Road at 30 mph, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-411.3,-300.7)},when:{actor:'zebra-pedestrian',at:p(-404.4,-308)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-411.3,-300.7)},when:{actor:'zebra-pedestrian',at:p(-400.3,-303.9)},frame:{yaw:0,pitch:30},
          state:'Still at the zebra crossing.'}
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
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a zebra crossing',
              message:'The pedestrian was stepping on to the zebra. Speeding up to get over first puts them at risk.'}},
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
            {kind:'unsafe',id:'zebra',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on to the zebra with someone crossing',
              message:'The pedestrian was on the zebra crossing in front of you. Give way to anyone on a zebra. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was on the zebra crossing in front of you.'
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
      id:'st-johns-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'St. John\'s Road, past St. John\'s Court',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(131.5,-225.4),
      starts:[{actor:'grey-car',at:p(131.5,-225.4),delay:0}],
      endAt:p(187.7,-168.7),
      selfCancel:false,
      // The pull-up, and St. John's Court on the way to it.
      quiet:[{x:188,z:-169,radius:34},{x:160,z:-193,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(160.5,-193.7)},frame:{yaw:-15,pitch:28},state:'On St. John\'s Road at 20 mph.'},
        stopped:{pause:{kind:'stop',at:p(187.7,-168.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the grey car behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: past St. John\'s Court, clear of the junctions.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of St. John\'s Court could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place past St. John\'s Court, clear of the junctions; mirrors, then signal left.'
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
      id:'st-johns-move-off',
      turn:'right',
      title:'Moving off',
      where:'St. John\'s Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(187.7,-168.7),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'grey-car',at:p(131.5,-225.4),delay:0}],
      endAt:p(244.5,-131.8),
      quiet:[{x:188,z:-169,radius:50},{x:210,z:-155,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(187.7,-168.7)},when:{actor:'grey-car',at:p(169,-183.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(187.7,-168.7)},when:{actor:'grey-car',at:p(216.6,-170.6)},frame:{yaw:-170,pitch:26},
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
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the grey car',
              message:'The grey car was just behind you, coming past. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the grey car behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the grey car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The grey car had gone by, turning into Nottingham Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the grey car had gone by.'
        }
      ]
    },
    {
      id:'linkfield-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Linkfield Road, right on to Twickenham Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(669.2,-120.3),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'twick-car',at:p(707.4,-108.7),delay:0}],
      endAt:p(748.9,-62.5),
      // The junction, Twickenham Road to the right (south), where the black car comes from, and to the north, where it goes.
      quiet:[{x:750,z:-98,radius:22},{x:745,z:-50,radius:34},{x:757,z:-135,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(707.4,-108.7)},frame:{yaw:0,pitch:22},state:'Approaching the end of Linkfield Road at 20 mph.'},
        line:{pause:{kind:'stop',at:p(741.4,-100.3)},when:{actor:'twick-car',at:p(747,-77.6)},frame:{yaw:-75,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(741.4,-100.3)},when:{actor:'twick-car',at:p(757,-129)},frame:{yaw:-40,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Twickenham Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic in the near lane of Twickenham Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming up Twickenham Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s lane.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming up Twickenham Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Turning right, you join the far lane: look left for traffic coming down Twickenham Road before you go.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car passed. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Twickenham Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: Twickenham Road was clear both ways.'
        }
      ]
    },
    {
      id:'worton-right',
      turn:'right',
      title:'Right turn across traffic',
      where:'Twickenham Road, right into Worton Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(678.1,280.5),
      // (Set going as the car comes up to the junction, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(672.1,320.1),delay:0}],
      endAt:p(627.4,376.5),
      // The junction, Twickenham Road to the south, where the oncoming car comes from, and Worton Road, where the car turns.
      quiet:[{x:668,z:368,radius:24},{x:660,z:420,radius:34},{x:640,z:373,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(672.1,320.1)},frame:{yaw:0,pitch:20},state:'On Twickenham Road, the Worton Road junction ahead.'},
        centre:{pause:{kind:'stop',at:p(670,362.1)},when:{actor:'oncoming-car',at:p(663.5,401.5)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(670,362.1)},when:{actor:'oncoming-car',at:p(667.5,335.7)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','mirror-interior','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The green car coming up Twickenham Road the other way, going ahead, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['mirror-interior','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait in the junction: the green car coming the other way was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Worton Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look both ways, into Worton Road on your right, then go: nothing more was coming the other way.'
        }
      ]
    }
  ]
},BEFORE));
