import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CROYDON_CAR,LARKFIELD_CAR,PASS_CAR,RING_CAR,WARREN_CAR} from './westWickhamRoute3Paths';

/**
 * West Wickham (London) route 3, Bourne Way and Prestons Road: eight challenges from the test centre on Glebe Way: out
 * along Rose Walk and east along Glebe Way, the second exit at the Glebe Way roundabout on to Croydon Road over its
 * signal crossing, up Coney Hill Road into Bourne Way, straight ahead at the Station Hill mini-roundabout, Station Hill
 * and Warren Road, right into Prestons Road,
 * pulling up and moving off on it, right out on to Croydon Road, back through the Glebe Way roundabout and along Glebe
 * Way, left at the Glebe Way lights into Wickham Court Road and back into Rose Walk. Chosen from the map and the
 * published evidence (content/packs/west-wickham-london/ROUTES.md). Scene west-wickham-london-route-3 (OpenStreetMap). A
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
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** A right turn off the road across oncoming traffic: mirrors, signal, position; wait in the road; look into the road
 * you turn into, go. */
function rightTurn(o:{who:string;from:string;into:string}){
  return [
    {
      id:'approach',safe:'approach' as const,
      buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
      neutral:['mirror-left'],
      rules:[
        {kind:'before' as const,id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
        {kind:'required' as const,id:'no-signal',anyOf:['signal-right'],fault:{level:'minor' as const,heading:'Signals - necessary',title:'No signal for the right turn',
          message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
        {kind:'required' as const,id:'no-position',anyOf:['position-right'],fault:{level:'minor' as const,heading:'Positioning - normal driving',title:'Not positioned for the right turn',
          message:'Move to just left of the middle of the road to turn right: traffic behind can pass on your left.'}},
        {kind:'before' as const,id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor' as const,heading:'Signals - timed',title:'Moved over before signalling',
          message:'Mirrors, signal, then position: signal before you move over.'}},
        {kind:'distractor' as const,id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
      ],
      accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
      next:{then:'centre'},
      explain:'Interior and right mirrors, then signal right.'
    },
    {
      id:'centre',safe:'wait' as const,go:'go',wait:'give-way',
      buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
      neutral:['look-right','look-left','mirror-right'],
      rules:[
        {kind:'unsafe' as const,id:'turned-across',action:'go',fault:{level:'dangerous' as const,heading:'Judgement - crossing',title:`Turned across ${o.who}`,
          message:`${o.who[0]!.toUpperCase()}${o.who.slice(1)} coming ${o.from} towards you was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.`}},
        {kind:'distractor' as const,id:'flash',action:'flash-lights',fault:{level:'minor' as const,heading:'Response to signals - other road users',title:'Flashing headlights',
          message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
      ],
      accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
      next:{wait:'clear',go:'clear'},
      explain:`Wait: ${o.who} coming ${o.from} towards you was close, and it has priority over you turning right.`
    },
    {
      id:'clear',safe:'go' as const,go:'go',wait:'give-way',
      buttons:['look-left','look-right','mirror-right','give-way','go'],
      neutral:['look-left','mirror-right'],
      rules:[
        {kind:'required' as const,id:'check-turn',anyOf:['look-right'],when:'go' as const,fault:{level:'minor' as const,heading:'Junctions - observation',title:`No check into ${o.into}`,
          message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
        {kind:'hesitation' as const,id:'hesitation',fault:{level:'minor' as const,heading:'Progress - undue hesitation',title:'Missed a safe gap',
          message:`${o.who[0]!.toUpperCase()}${o.who.slice(1)} had gone by and nothing more was coming: this was the time to turn.`}}
      ],
      accepted:[['look-right','go'],['look-left','look-right','go']],
      next:{go:'done'},
      explain:`Check ${o.into} is clear to turn into, then go: nothing more was coming the other way.`
    }
  ];
}

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first taken where the
 * hazard is in view: at the line where a corner or the island hides it until there, in the road where the oncoming car
 * sets when the car gets there, on the move at the lights. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the roundabout's island hides the car coming round until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-52.2,212.6)},when:{actor:'ring-car',at:p(-52.7,237.7)},frame:{yaw:-55,pitch:40,shift:-4},
    state:'At the give way line of the Glebe Way roundabout.'}},
  'croydon-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(104.6,363)},lights:'red',when:{actor:'croydon-pedestrian',at:p(142.3,373.6)},panel:'right',frame:{yaw:0,pitch:50,shift:4},
    state:'Approaching the crossing. The lights are red.'}},
  // (At the line: the houses on the corner hide Larkfield Close to the right until there.)
  'station-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(781,-289.2)},when:{actor:'larkfield-car',at:p(774.8,-264.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Station Hill mini-roundabout.'}},
  'prestons-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(1049.3,-115.4)},when:{actor:'warren-car',at:p(1090.1,-113.2)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Warren Road to turn right into Prestons Road.'}},
  // (At the line: the houses on the corner hide Croydon Road to the right until there.)
  'croydon-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(748.5,402.8)},when:{actor:'croydon-car',at:p(780,428.2)},frame:{yaw:70,pitch:40,shift:-4},
    state:'At the end of Prestons Road.'}},
  'glebe-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-892.6,-268)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Glebe Way lights. They are red.'}}
};

export const WEST_WICKHAM_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'west-wickham-london-3',
  title:'West Wickham (London): Bourne Way and Prestons Road',
  scene:'west-wickham-london-route-3',
  briefing:'West Wickham (London), Bourne Way and Prestons Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-704.06,z:-127.88,headingDeg:30.56},
  // Rose Walk, Glebe Way, the Glebe Way roundabout, Croydon Road, Coney Hill Road, Bourne Way, Station Hill, Warren Road,
  // Prestons Road, Croydon Road, Glebe Way into the roundabout, Glebe Way, Wickham Court Road and back into Rose Walk.
  through:pts([[-400,-25],[200,365],[300,200],[234,0],[300,-128],[600,-312],[875,-170],[980,-112],[940,143],[550,388],[206,370],[30,310],[-400,-25],[-800,-225],[-914,-170],[-750,-60],[-690,-150]]),
  // Pulled in to the kerb on Prestons Road (no side roads along it, no cars parked in the scene). (Back into the
  // Glebe Way roundabout by Glebe Way from Croydon Road, not by Addington Road: the planned line from Addington Road
  // runs over the splitter island's bollard, with the kerb too close to move it.)
  // (Out to the left round the end of the side road's middle line, which it cut by up to 2 m.)
  shifts:[{from:p(-670.9,-193.5),to:p(-677.3,-196.2),left:0.7,ease:5},{from:p(967.7,97.1),to:p(955.2,118.7),left:.35}],
  actors:[
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)},
    // Across the Croydon Road signal crossing from the left, on the red.
    {id:'croydon-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[142.9,370.5],[141.1,380.5]])},
    {id:'larkfield-car',name:'green car',colour:'#15803d',speed:8,path:pts(LARKFIELD_CAR)},
    {id:'warren-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(WARREN_CAR)},
    // Behind the car down Prestons Road, to its pull-up, out round it and on.
    {id:'pass-car',name:'grey car',colour:'#555b63',speed:10,yields:true,path:pts(PASS_CAR)},
    {id:'croydon-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(CROYDON_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      title:'Leaving the test centre: roundabout, second exit',
      where:'Glebe Way at the Glebe Way roundabout, second exit on to Glebe Way towards Croydon Road',
      instruction:'When you\'re ready, drive on, turn right at the end of the road, and at the roundabout take the second exit, please.',
      instructAt:p(-704.06,-127.88),
      // (Set going as the car comes along Glebe Way, so it comes round as the car gets to the line.)
      starts:[{actor:'ring-car',at:p(-266.4,62.5),delay:0}],
      endAt:p(0.4,262.5),
      // The roundabout, Addington Road south-west, where the black car comes from, Addington Road north and Glebe Way
      // south-east.
      quiet:[{x:-42,z:232,radius:32},{x:-90,z:300,radius:30},{x:0,z:185,radius:22},{x:0,z:262,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-149.9,140)},frame:{yaw:0,pitch:22},state:'On Glebe Way, approaching the roundabout.'},
        line:{pause:{kind:'stop',at:p(-52.2,212.6)},when:{actor:'ring-car',at:p(-52.7,237.7)},frame:{yaw:-55,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-52.2,212.6)},when:{actor:'ring-car',at:p(-9.1,197.8)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know what is behind.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal on the approach says you are taking the first exit, into Addington Road. For the second exit, give none until you pass it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round past the second exit: everyone waiting at the other entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no signal yet: for the second exit, signal left only once you pass the first.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round from Addington Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Addington Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Addington Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Addington Road.'
        }
      ]
    },
    {
      id:'croydon-crossing',
      title:'Pedestrian crossing',
      where:'Croydon Road, the signal crossing by Kingsway',
      instruction:'Follow the road ahead, please.',
      instructAt:p(42.6,305),
      starts:[{actor:'croydon-pedestrian',at:p(42.6,305),delay:0}],
      lights:p(139.5,373.2),
      endAt:p(204.6,356.9),
      quiet:[{x:140,z:376,radius:26},{x:110,z:366,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(104.6,363)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(132.6,371.9)},lights:'red',when:{actor:'croydon-pedestrian',at:p(142.3,373.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(132.6,371.9)},when:{actor:'croydon-pedestrian',at:p(141.1,380.5)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights on Croydon Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out to cross. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone stepping out to cross.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:{level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
              message:'Never sound the horn at someone crossing: it can startle them in the road.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'station-mini',
      title:'Mini-roundabout, straight ahead',
      where:'Bourne Way at the Station Hill mini-roundabout, ahead into Station Hill',
      instruction:'At the mini-roundabout, go straight ahead, please.',
      instructAt:p(704.6,-298.4),
      starts:[{actor:'larkfield-car',at:p(704.6,-298.4),delay:0}],
      endAt:p(827.4,-274.8),
      // The mini-roundabout, Larkfield Close to the right, where the green car comes from, Station Approach and Station
      // Hill.
      quiet:[{x:793,z:-287,radius:22},{x:765,z:-260,radius:24},{x:805,z:-320,radius:22},{x:827,z:-275,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(744.3,-293.4)},frame:{yaw:0,pitch:22},state:'On Bourne Way, approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(781,-289.2)},when:{actor:'larkfield-car',at:p(774.8,-264.1)},frame:{yaw:-60,pitch:30},
          state:'At the give way line of the mini-roundabout.'},
        clear:{pause:{kind:'stop',at:p(781,-289.2)},when:{actor:'larkfield-car',at:p(822.1,-335.4)},frame:{yaw:-15,pitch:30},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know what is behind.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are turning into Station Approach. Going straight ahead, give no signal.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round into Larkfield Close: the green car\'s driver would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: traffic from the right goes first.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming up Larkfield Close, on your right, was close, going straight over the mini-roundabout across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming up Larkfield Close, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went over. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on into Station Approach and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone into Station Approach.'
        }
      ]
    },
    {
      id:'prestons-right',
      turn:'right',
      title:'Junction, right turn',
      where:'Warren Road, right into Prestons Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(966.3,-116.1),
      // (Set going with the direction, so it is there whatever held the car up on the way.)
      starts:[{actor:'warren-car',at:p(966.3,-116.1),delay:0}],
      endAt:p(1047.6,-74.5),
      // The junction, Warren Road ahead, where the oncoming car comes from, and Prestons Road.
      quiet:[{x:1066,z:-114,radius:22},{x:1110,z:-115,radius:30},{x:1045,z:-75,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(1016.3,-115.7)},frame:{yaw:0,pitch:20},state:'On Warren Road.'},
        centre:{pause:{kind:'stop',at:p(1049.3,-115.4)},when:{actor:'warren-car',at:p(1090.1,-113.2)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Prestons Road.'},
        clear:{pause:{kind:'stop',at:p(1049.3,-115.4)},when:{actor:'warren-car',at:p(1020.1,-112.6)},frame:{yaw:30,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:rightTurn({who:'the white car',from:'along Warren Road',into:'Prestons Road'})
    },
    {
      id:'prestons-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Prestons Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(980.1,75.4),
      starts:[{actor:'pass-car',at:p(980.1,75.4),delay:0}],
      endAt:p(955.2,118.7),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:955,z:119,radius:34},{x:975,z:85,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(967.7,97.1)},frame:{yaw:-15,pitch:28},state:'On Prestons Road.'},
        stopped:{pause:{kind:'stop',at:p(955.2,118.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the junction behind you.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning into Prestons Road from Warren Road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junction; mirrors, then signal left.'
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
      id:'prestons-move-off',
      turn:'right',
      title:'Moving off',
      where:'Prestons Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(955.2,118.7),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'pass-car',at:p(980.1,75.4),delay:0}],
      endAt:p(932.8,157.8),
      quiet:[{x:955,z:119,radius:50},{x:925,z:168,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(955.2,118.7)},when:{actor:'pass-car',at:p(960,103.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(955.2,118.7)},when:{actor:'pass-car',at:p(940.2,144.1)},frame:{yaw:-170,pitch:26},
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
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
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
              message:'The grey car had gone by, on down Prestons Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the grey car had gone by.'
        }
      ]
    },
    {
      id:'croydon-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Prestons Road, right on to Croydon Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(783.1,369.5),
      // (Set going as the car moves off, so it comes along Croydon Road as the car gets to the line.)
      starts:[{actor:'croydon-car',at:p(877.8,241.3),delay:0}],
      endAt:p(690.2,408.6),
      // The junction, Croydon Road to the left, where the red car comes from, and to the right, where it goes.
      quiet:[{x:743,z:410,radius:22},{x:790,z:440,radius:30},{x:690,z:409,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(765.2,387.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Prestons Road.'},
        line:{pause:{kind:'stop',at:p(748.5,402.8)},when:{actor:'croydon-car',at:p(780,428.2)},frame:{yaw:70,pitch:26},state:'At the end of Prestons Road.'},
        clear:{pause:{kind:'stop',at:p(748.5,402.8)},when:{actor:'croydon-car',at:p(718.7,410.5)},frame:{yaw:10,pitch:26},state:'Still at the end of Prestons Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Croydon Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left, along Croydon Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Croydon Road from the left was close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view left was already clear: creeping forward only puts the front of the car out as the red car comes.'}}
          ],
          accepted:[['look-left','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Croydon Road from the left was close, in the lane you turn into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the red car went by. Look left again just before you go.'}},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right too: turning right, you cross the near lane, and its traffic comes from the right, along Croydon Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Croydon Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look left and right again, then go: the red car had gone by and Croydon Road was clear both ways.'
        }
      ]
    },
    {
      id:'glebe-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Glebe Way at the Glebe Way, High Street and Station Road lights, left into Wickham Court Road',
      instruction:'At the end of the road, turn left, please. Then at the traffic lights, turn left.',
      instructAt:p(-812,-241.3),
      starts:[],
      lights:p(-945.3,-278),lightsAll:true,
      endAt:p(-941,-232.3),
      // The junction, and Wickham Court Road south of it.
      quiet:[{x:-955,z:-280,radius:26},{x:-941,z:-232,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-892.6,-268)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Glebe Way lights.'},
        line:{pause:{kind:'stop',at:p(-941.8,-277.3)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-941.8,-277.3)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning into Wickham Court Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Station Road and High Street at risk.'}},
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
              message:'Green means go only if the way is clear. Look into Wickham Court Road for anyone late through the lights before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way into Wickham Court Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into Wickham Court Road, then go: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
