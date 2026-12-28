import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,GLEBE_PEDESTRIAN,HIGH_CAR,RING_CAR} from './westWickhamRoute4Paths';

/**
 * West Wickham (London) route 4, South Eden Park Road and High Street: eight challenges from the test centre on Glebe
 * Way: left out of Rose Walk on to Glebe Way, right at the Glebe Way lights into Station Road, left at the West Wickham
 * station lights into Beckenham Road, pulling up and moving off on South Eden Park Road, the first exit at the South
 * Eden Park Road roundabout on to Monks Orchard Road, back by the Wickham Road lights, the Wickham Road roundabout and
 * High Street over its signal crossing, straight on at the Glebe Way lights and back into Rose Walk. Chosen from the map
 * and the published evidence (content/packs/west-wickham-london/ROUTES.md). Scene west-wickham-london-route-4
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
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** Traffic lights met on red, going straight on or turning left: slow down and stop; on green, look and go. */
function redLights(o:{turn?:'left';road:string;into:string;danger:string}){
  const left=o.turn==='left';
  return [
    {
      id:'approach',safe:'approach' as const,
      buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
      neutral:left?['mirror-right']:['mirror-left','mirror-right'],
      rules:[
        ...(left?[
          {kind:'before' as const,id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
          {kind:'required' as const,id:'no-signal',anyOf:['signal-left'],fault:{level:'minor' as const,heading:'Signals - necessary',title:'No signal for the left turn',
            message:`Signal left on the approach, so the drivers behind know you are turning into ${o.into}.`}},
          {kind:'distractor' as const,id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
        ]:[
          {kind:'distractor' as const,id:'signal-left',action:'signal-left',fault:{level:'serious' as const,heading:'Signals - correctly',title:'Signal for the wrong way',
            message:`Going straight on to ${o.into}, give no signal: a left signal says you are turning.`}},
          {kind:'distractor' as const,id:'signal-right',action:'signal-right',fault:{level:'serious' as const,heading:'Signals - correctly',title:'Signal for the wrong way',
            message:`Going straight on to ${o.into}, give no signal: a right signal says you are turning.`}}
        ]),
        {kind:'before' as const,id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
        {kind:'required' as const,id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious' as const,heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
          message:'The lights were red. Slow down in good time to stop at the line.'}},
        {kind:'distractor' as const,id:'speed-up',action:'speed-up',fault:{level:'dangerous' as const,heading:'Response to signals - traffic lights',title:'Sped up at a red light',
          message:`The lights were red. Speeding up to get through puts the traffic coming out of ${o.danger} at risk.`}}
      ],
      accepted:left?[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']]:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
      next:{then:'line'},
      explain:left?'Interior and left mirrors, signal left, then slow down: the lights were red.':'Interior mirror, then slow down: the lights were red.'
    },
    {
      id:'line',safe:'wait' as const,go:'go',wait:'give-way',
      buttons:['look-right','look-left','mirror-interior','give-way','go'],
      neutral:['look-right','look-left','mirror-interior'],
      rules:[
        {kind:'unsafe' as const,id:'red-light',action:'go',fault:{level:'dangerous' as const,heading:'Response to signals - traffic lights',title:'Went through a red light',
          message:'The lights were red. The examiner had to stop the car.'}}
      ],
      accepted:[['give-way'],['mirror-interior','give-way']],
      next:{wait:'clear',go:'clear'},
      explain:'Wait at the line: the lights were red.'
    },
    {
      id:'clear',safe:'go' as const,go:'go',wait:'give-way',
      buttons:['look-right','look-left','mirror-interior','give-way','go'],
      neutral:['mirror-interior'],
      rules:[
        {kind:'required' as const,id:'check-junction',anyOf:['look-right','look-left'],when:'go' as const,fault:{level:'minor' as const,heading:'Junctions - observation',title:'No check before going',
          message:`Green means go only if the way is clear. Look into the junction and at the crossings for anyone late through the lights before you go on to ${o.into}.`}},
        {kind:'hesitation' as const,id:'hesitation',fault:{level:'minor' as const,heading:'Progress - undue hesitation',title:'Waited at a green light',
          message:`The lights were green and the way on to ${o.into} was clear: this was the time to go.`}}
      ],
      accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
      next:{go:'done'},
      explain:`Look both ways, then go: the lights were green and the way on to ${o.into} was clear.`
    }
  ];
}

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first taken where the
 * hazard is in view: in the junction where the oncoming car sets when the car gets there, at the line where the island
 * hides the car coming round until there, on the move at the lights. */
const BEFORE:Record<string,BeforeMerge>={
  'leave-test-centre':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(376.3,638.6)},when:{actor:'leave-test-centre-pedestrian',at:p(370.7,625.7)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'Waiting to turn left on to Glebe Way.'}},
  // (In the junction: the oncoming car, not the map, sets when the car gets there.)
  'glebe-right':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(114.1,544.3)},when:{actor:'high-car',at:p(56.8,530.2)},frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Glebe Way lights on green.'}},
  'station-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(110.9,126.9)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the station lights on Station Road. They are red.'}},
  // (At the line: the roundabout's island hides the car coming round until there.)
  'eden-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-544.4,-641.9)},when:{actor:'ring-car',at:p(-541,-670)},frame:{yaw:-55,pitch:40,shift:-4},
    state:'At the give way line of the South Eden Park Road roundabout.'}},
  'high-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-423.1,369.4)},lights:'red',when:{actor:'high-pedestrian',at:p(-392.6,374.1)},panel:'right',frame:{yaw:0,pitch:50,shift:4},
    state:'Approaching the crossing. The lights are red.'}},
  'glebe-ahead':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(57.9,530.4)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Glebe Way lights on High Street. They are red.'}}
};

export const WEST_WICKHAM_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'west-wickham-london-4',
  title:'West Wickham (London): South Eden Park Road and High Street',
  scene:'west-wickham-london-route-4',
  briefing:'West Wickham (London), South Eden Park Road and High Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:345.89,z:692.55,headingDeg:30.56},
  // Rose Walk, Glebe Way, Station Road, Beckenham Road, South Eden Park Road, the roundabout, Monks Orchard Road, Wickham
  // Road, High Street, Glebe Way and back into Rose Walk.
  through:pts([[300,585],[150,549],[102,444],[134,280],[-34,-59],[-307,-361],[-469,-542],[-722,-266],[-827,208],[-700,369],[-286,407],[150,549],[311,584],[360,660],[323,733]]),
  // Pulled in to the kerb on South Eden Park Road (no cars parked along it in the scene: room for the cyclist to pass).
  // And kept left of the splitter island's bollard leaving the Wickham Road roundabout on to High Street (the line
  // passed 1.6 m from it, and the car touched it).
  // (Those the car's lane made needless are out: tools/centres/needless_shifts.mjs.)
  // (Out to the left round the end of the side road's middle line, which it cut by up to 2 m.)
  shifts:[{from:p(200.9,559.6),to:p(206,567),left:1.3,ease:10},{from:p(-238.4,-281.3),to:p(-267.2,-313.2),left:0.6}],
  actors:[
    {id:'leave-test-centre-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(GLEBE_PEDESTRIAN)},
    {id:'high-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(HIGH_CAR)},
    // Behind the car along South Eden Park Road, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // Across the High Street signal crossing from the left, on the red.
    {id:'high-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-392.1,371.7],[-394.5,382.5]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: left turn, someone crossing',
      where:'Rose Walk by the test centre, left on to Glebe Way',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(345.89,692.55),
      starts:[{actor:'leave-test-centre-pedestrian',at:p(360.9,666.7),delay:0}],
      endAt:p(346.2,612.1),
      quiet:[{x:380,z:630,radius:18},{x:420,z:645,radius:28},{x:345,z:612,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(368.7,654.9)},frame:{yaw:0,pitch:22},state:'Waiting to turn left on to Glebe Way.'},
        mouth:{pause:{kind:'stop',at:p(376.3,638.6)},when:{actor:'leave-test-centre-pedestrian',at:p(370.7,625.7)},frame:{yaw:10,pitch:30},state:'Waiting to turn left on to Glebe Way.'},
        clear:{pause:{kind:'stop',at:p(376.3,638.6)},when:{actor:'leave-test-centre-pedestrian',at:p(373.8,618.7)},frame:{yaw:10,pitch:30},state:'Still waiting to turn left on to Glebe Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time: you are turning left, into Glebe Way.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'The pedestrian was crossing Glebe Way. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing Glebe Way, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right too before you go: someone may be coming along from there.'}},
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Before you turn, look into Glebe Way again: someone else may be about to cross.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Glebe Way was clear: this was the time to turn.'}}
          ],
          accepted:[['look-right','look-left','mirror-left','go'],['look-left','look-right','mirror-left','go'],['mirror-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right and left and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'glebe-right',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Glebe Way at the Glebe Way, High Street and Station Road lights, right into Station Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(162.4,553.3),
      // (Set going as the car comes up to the lights. Asked about 37 m short of where the two would meet, it is still 8 m short of there as the car
      // stops in the junction to wait.)
      starts:[{actor:'high-car',at:p(162.4,553.4),delay:0}],
      lights:p(104.7,542.2),lightsAll:true,
      endAt:p(93.8,489.1),
      // The junction, High Street opposite, where the oncoming blue car comes from, and Station Road to the right.
      quiet:[{x:95,z:540,radius:24},{x:50,z:528,radius:30},{x:94,z:495,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(142.7,549.6)},frame:{yaw:0,pitch:20},state:'Approaching the Glebe Way lights on green.'},
        centre:{pause:{kind:'stop',at:p(98.5,541.2)},when:{actor:'high-car',at:p(62.7,531.3)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(98.5,541.2)},when:{actor:'high-car',at:p(115,540.8)},frame:{yaw:40,pitch:32},
          state:'Still waiting in the junction.'}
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
              message:'Move to just left of the middle of the road to turn right: traffic behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The blue car coming along High Street towards you, straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait in the junction: the blue car coming along High Street was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Station Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Station Road is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'station-lights',
      title:'Traffic lights, straight ahead',
      where:'Station Road at the West Wickham station lights, straight on to Beckenham Road',
      instruction:'At the traffic lights, go straight ahead, please.',
      instructAt:p(134,208.4),
      starts:[],
      lights:p(105.6,113.3),lightsAll:true,
      endAt:p(82.6,75.4),
      // The junction, and Beckenham Road past it.
      quiet:[{x:100,z:95,radius:26},{x:80,z:72,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(110.9,126.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the station lights.'},
        line:{pause:{kind:'stop',at:p(106.6,119.4)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(106.6,119.4)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:redLights({road:'Station Road',into:'Beckenham Road',danger:'Red Lodge Road and Ravenswood Crescent'})
    },
    {
      id:'eden-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'South Eden Park Road, on the straight past St David\'s Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-211.5,-251.7),
      starts:[{actor:'cyclist',at:p(-211.5,-251.7),delay:0}],
      endAt:p(-265.2,-311),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:-265,z:-311,radius:34},{x:-240,z:-282,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-238.4,-281.3)},frame:{yaw:-15,pitch:28},state:'On South Eden Park Road.'},
        stopped:{pause:{kind:'stop',at:p(-265.2,-311)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of St David\'s Close could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the side roads; mirrors, then signal left.'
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
      id:'eden-move-off',
      turn:'right',
      title:'Moving off',
      where:'South Eden Park Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-265.2,-311),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-211.5,-251.7),delay:0}],
      endAt:p(-291.7,-340.9),
      quiet:[{x:-265,z:-311,radius:50},{x:-300,z:-350,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(-265.2,-311)},when:{actor:'cyclist',at:p(-252.2,-301.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-265.2,-311)},when:{actor:'cyclist',at:p(-285.6,-335.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along South Eden Park Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'eden-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'South Eden Park Road at the roundabout, first exit on to Monks Orchard Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-478.6,-549.4),
      // (Set going as the car comes up to the roundabout, so it comes round as the car gets to the line.)
      starts:[{actor:'ring-car',at:p(-478.6,-549.4),delay:0}],
      endAt:p(-589.9,-611.3),
      // The roundabout, South Eden Park Road north, where the black car comes from, Links Way and Monks Orchard Road.
      quiet:[{x:-550,z:-665,radius:34},{x:-533,z:-720,radius:26},{x:-590,z:-700,radius:20},{x:-590,z:-612,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-516.7,-595.7)},frame:{yaw:0,pitch:22},state:'Approaching the roundabout.'},
        line:{pause:{kind:'stop',at:p(-544.4,-641.9)},when:{actor:'ring-car',at:p(-541,-670)},frame:{yaw:-55,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-544.4,-641.9)},when:{actor:'ring-car',at:p(-573,-640.7)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so the drivers waiting to come on know you are leaving there.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round past Monks Orchard Road: everyone waiting at the other entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round from South Eden Park Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from South Eden Park Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Monks Orchard Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Monks Orchard Road.'
        }
      ]
    },
    {
      id:'high-crossing',
      title:'Pedestrian crossing',
      where:'High Street, the signal crossing by Surrey Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-452.7,364.3),
      starts:[{actor:'high-pedestrian',at:p(-452.7,364.3),delay:0}],
      lights:p(-396.4,374.6),
      endAt:p(-364.3,381.3),
      quiet:[{x:-394,z:377,radius:26},{x:-420,z:370,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-423.1,369.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(-401.4,373.5)},lights:'red',when:{actor:'high-pedestrian',at:p(-392.6,374.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-401.4,373.5)},when:{actor:'high-pedestrian',at:p(-394.5,382.5)},frame:{yaw:0,pitch:30},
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
              message:'The crossing\'s lights on High Street were red. Slow down in good time to stop at the line.'}},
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
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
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
      id:'glebe-ahead',
      title:'Traffic lights, straight ahead',
      where:'High Street at the Glebe Way, Station Road and Wickham Court Road lights, straight on to Glebe Way',
      instruction:'At the traffic lights, go straight ahead, please.',
      instructAt:p(-12.7,515.9),
      starts:[],
      lights:p(85.7,535.6),lightsAll:true,
      endAt:p(116.9,541.1),
      // The junction, and Glebe Way past it.
      quiet:[{x:95,z:540,radius:26},{x:120,z:542,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(57.9,530.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Glebe Way lights.'},
        line:{pause:{kind:'stop',at:p(80.3,534.6)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(80.3,534.6)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:redLights({road:'High Street',into:'Glebe Way',danger:'Station Road and Wickham Court Road'})
    }
  ]
},BEFORE));
