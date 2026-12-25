import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {FORT_CAR,LAWS_CAR,PASS_CAR,RING_CAR} from './pembrokeDockRoute4Paths';

/**
 * Pembroke Dock route 4, High Street and Pembroke Road: eight challenges from the test centre in the Royal Dockyard on
 * Admiralty Way: ahead at the Admiralty Way mini-roundabout, left at the crossroads into Melville Street, Pembroke Street,
 * Victoria Road and Bellevue Terrace, High Street (pulling up and moving off), Pembroke Road over its signal crossing,
 * left at the Bush Hill lights on to Ferry Lane, left into Bush Street, right at the Laws Street mini-roundabout, Laws
 * Street and Water Street, the first exit at the Pier Road roundabout on to Western Way, and home by Commercial Row,
 * Market Place, Meyrick Owen Way and Admiralty Way. Chosen from the map and the published evidence
 * (content/packs/pembroke-dock/ROUTES.md). Scene pembroke-dock-route-4 (OpenStreetMap). A practice route, not a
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

/** A mini-roundabout or roundabout: the approach (mirrors, signal), the line (give way to the right) and going. */
function giveWayRight(o:{turn:'left'|'right';who:string;from:string;going:string;roundabout?:boolean;exitNote?:string}){
  const signal=`signal-${o.turn}` as const,mirror=`mirror-${o.turn}` as const,other=o.turn==='left'?'mirror-right':'mirror-left';
  const kind=o.roundabout?'roundabout':'mini-roundabout';
  return [
    {
      id:'approach',safe:'approach' as const,
      buttons:['mirror-interior',mirror,other,'signal-left','signal-right','speed-up'],
      neutral:[other],
      rules:[
        {kind:'before' as const,id:'mirrors-before-signal',action:signal,needs:['mirror-interior',mirror],fault:MIRRORS_FIRST},
        {kind:'required' as const,id:'no-signal',anyOf:[signal],fault:{level:'minor' as const,heading:'Signals - necessary',title:`No signal for the ${o.turn} turn`,
          message:`Signal ${o.turn} on the approach, so everyone at the ${kind} knows where you are going${o.exitNote??''}.`}},
        {kind:'distractor' as const,id:'wrong-signal',action:o.turn==='left'?'signal-right':'signal-left',fault:o.turn==='left'?WRONG_LEFT:WRONG_RIGHT},
        {kind:'distractor' as const,id:'speed-up',action:'speed-up',fault:{level:'serious' as const,heading:'Junctions - approach speed',title:`Sped up to the ${kind}`,
          message:`Slow down for a ${kind}: ${o.who} was coming ${o.from}, on your right.`}}
      ],
      accepted:[['mirror-interior',mirror,signal],[mirror,'mirror-interior',signal]],
      next:{then:'line'},
      explain:`Interior and ${o.turn} mirrors, then signal ${o.turn}.`
    },
    {
      id:'line',safe:'wait' as const,go:'go',wait:'give-way',
      buttons:['look-right','look-left','creep','give-way','go'],
      neutral:['look-left'],
      rules:[
        {kind:'before' as const,id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor' as const,heading:'Junctions - observation',title:'Waited without looking right',
          message:`Look right first: at a ${kind} you give way to traffic coming from the right.`}},
        {kind:'unsafe' as const,id:'pulled-out',action:'go',fault:{level:'dangerous' as const,heading:'Junctions - observation',title:`Pulled out in front of ${o.who}`,
          message:`${o.who[0]!.toUpperCase()}${o.who.slice(1)} coming ${o.from}, on your right, was at the ${kind}, ${o.going} across your way. The examiner had to stop the car.`}},
        {kind:'distractor' as const,id:'creep',action:'creep',fault:{level:'serious' as const,heading:'Junctions - observation',title:`Crept out into ${o.who}'s way`,
          message:`The view right was already clear: creeping forward only puts the front of the car into ${o.who}'s way.`}}
      ],
      accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
      next:{wait:'clear',go:'clear'},
      explain:`Give way: ${o.who} coming ${o.from}, on your right, was there first, ${o.going} in front of you.`
    },
    {
      id:'clear',safe:'go' as const,go:'go',wait:'give-way',
      buttons:['look-right','look-left','give-way','go'],
      neutral:['look-left'],
      rules:[
        {kind:'required' as const,id:'fresh-look-right',anyOf:['look-right'],when:'go' as const,fault:{level:'minor' as const,heading:'Junctions - observation',title:'Out-of-date look right',
          message:`Your last look right was before ${o.who} went across. Look right again just before you go.`}},
        {kind:'hesitation' as const,id:'hesitation',fault:{level:'minor' as const,heading:'Progress - undue hesitation',title:'Missed a safe gap',
          message:`${o.who[0]!.toUpperCase()}${o.who.slice(1)} had gone and nothing more was coming: this was the time to go.`}}
      ],
      accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','go']],
      next:{go:'done'},
      explain:`Look both ways again, then go: ${o.who} had gone.`
    }
  ];
}

/** A signal crossing at red with someone crossing, going straight on: slow down and stop; on green, go. */
function signalCrossing(road:string){
  return [
    {
      id:'approach',safe:'approach' as const,
      buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
      neutral:['mirror-left','mirror-right'],
      rules:[
        {kind:'before' as const,id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor' as const,heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
          message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
        {kind:'before' as const,id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor' as const,heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
          message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
        {kind:'required' as const,id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious' as const,heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
          message:`The crossing's lights on ${road} were red. Slow down in good time to stop at the line.`}},
        {kind:'distractor' as const,id:'speed-up',action:'speed-up',fault:{level:'dangerous' as const,heading:'Response to signals - traffic lights',title:'Sped up at a red light',
          message:'The lights were red with someone stepping out to cross. Speeding up to get through would put them at risk.'}},
        {kind:'distractor' as const,id:'horn',action:'horn',fault:HORN}
      ],
      accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
      next:{then:'line'},
      explain:'Interior mirror, then slow down: the crossing was at red, with someone stepping out to cross.'
    },
    {
      id:'line',safe:'wait' as const,go:'go',wait:'give-way',
      buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
      neutral:['look-right','look-left','mirror-interior'],
      rules:[
        {kind:'unsafe' as const,id:'red-light',action:'go',fault:{level:'dangerous' as const,heading:'Response to signals - traffic lights',title:'Went through a red light',
          message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
        {kind:'distractor' as const,id:'horn',action:'horn',fault:PED_HORN}
      ],
      accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
      next:{wait:'clear',go:'clear'},
      explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
    },
    {
      id:'clear',safe:'go' as const,go:'go',wait:'give-way',
      buttons:['look-right','look-left','mirror-interior','give-way','go'],
      neutral:['mirror-interior'],
      rules:[
        {kind:'required' as const,id:'check-crossing',anyOf:['look-right','look-left'],when:'go' as const,fault:{level:'minor' as const,heading:'Pedestrian crossings',title:'No check before going',
          message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
        {kind:'hesitation' as const,id:'hesitation',fault:{level:'minor' as const,heading:'Progress - undue hesitation',title:'Waited at a green light',
          message:'The lights were green and the crossing was clear: this was the time to go.'}}
      ],
      accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
      next:{go:'done'},
      explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
    }
  ];
}

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first taken where the
 * hazard is in view: at the line where a corner or the island hides it until there, on the move at the lights. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Fort Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1110.1,-78.7)},when:{actor:'fort-car',at:p(-1137.4,-80.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the crossroads, at the end of Melville Terrace.'}},
  'pembroke-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(619.2,543.5)},lights:'red',when:{actor:'pembroke-pedestrian',at:p(664.2,561.9)},panel:'right',frame:{yaw:0,pitch:50,shift:4},
    state:'Approaching the crossing. The lights are red.'}},
  'bushhill-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(991.6,656.2)},when:{actor:'slip-pedestrian',at:p(1036.9,656.4)},frame:{yaw:-5,pitch:44,shift:-3},
    state:'Approaching the Bush Hill lights on green.'}},
  // (At the turn: the pedestrian is in view crossing the end of Bush Street only from there.)
  'bush-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(797.4,195.3)},when:{actor:'bush-pedestrian',at:p(780,188)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Turning left into Bush Street.'}},
  // (At the line: the houses on the corner hide Laws Street to the right until there.)
  'laws-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-229.9,47.9)},when:{actor:'laws-car',at:p(-236.9,26.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Laws Street mini-roundabout.'}},
  // (At the line: the roundabout's island hides the car coming round until there.)
  'pier-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-163.8,-427.9)},when:{actor:'ring-car',at:p(-147.2,-449.7)},frame:{yaw:-55,pitch:40,shift:-4},
    state:'At the give way line of the Pier Road roundabout.'}}
};

export const PEMBROKE_DOCK_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'pembroke-dock-4',
  title:'Pembroke Dock: High Street and Pembroke Road',
  scene:'pembroke-dock-route-4',
  briefing:'Pembroke Dock, High Street and Pembroke Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-1058.73,z:-280.91,headingDeg:194.12},
  // Admiralty Way, Melville Terrace, Melville Street, Pembroke Street, Victoria Road, Bellevue Terrace, High Street,
  // Pembroke Road, Ferry Lane, Bush Street, Laws Street, Water Street, the Pier Road roundabout, Western Way, Commercial
  // Row, Market Place, Meyrick Owen Way and back up Admiralty Way past the start.
  through:pts([[-1105,-110],[-984,-36],[-824,79],[-794,179],[-739,299],[-600,415],[-108,440],[576,528],[1000,670],[912,336],[700,204],[0,81],[-217,-100],[-200,-300],[-350,-330],[-433.5,-274.3],[-919.9,-102.2],[-1042.9,-287.6]]),
  // Pulled in to the kerb on High Street (no cars parked along it in the scene: room for the grey car to pass).
  shifts:[{from:p(-460.9,439.4),to:p(-430.9,440.9),left:.35}],
  actors:[
    {id:'fort-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(FORT_CAR)},
    // Behind the car along High Street, to its pull-up, out round it and on.
    {id:'pass-car',name:'grey car',colour:'#555b63',speed:10,yields:true,path:pts(PASS_CAR)},
    // Across the Pembroke Road signal crossing from the left, on the red.
    {id:'pembroke-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[665.6,558.2],[661.6,568.4]])},
    // On the crossing over the left-turn lane into Ferry Lane, from the left-hand kerb across the car's lane, late on the
    // lights.
    {id:'slip-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[1035.4,652.7],[1038.4,660.1]])},
    // Across the end of Bush Street, as the car turns in.
    {id:'bush-pedestrian',name:'pedestrian',colour:'#6d28d9',speed:1.3,kind:'pedestrian',waits:true,path:pts([[781.4,184.3],[778.6,191.7]])},
    {id:'laws-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(LAWS_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'Melville Terrace at the crossroads, left into Melville Street',
      instruction:'When you\'re ready, drive on, go straight ahead at the mini-roundabout, then turn left at the crossroads, please.',
      instructAt:p(-1058.73,-280.91),
      // (Set going as the car comes down Melville Terrace, so it is there whatever the start.)
      starts:[{actor:'fort-car',at:p(-1096,-139.1),delay:0}],
      endAt:p(-1073.4,-59.5),
      // (And Melville Street, narrow with cars parked, the Market Street and Pembroke Street mini-roundabouts kept quiet
      // until the car is in Pembroke Street.)
      quietUntil:p(-824,79),
      // The mini-roundabout and its arms, the crossroads, Fort Road to the right, where the red car comes from, Melville
      // Terrace ahead, Melville Street, and the two mini-roundabouts along it.
      quiet:[{x:-1083,z:-192,radius:22},{x:-1115,z:-200,radius:20},{x:-1050,z:-185,radius:20},{x:-1112,z:-71,radius:22},{x:-1145,z:-82,radius:30},
        {x:-1120,z:-40,radius:20},{x:-1065,z:-57,radius:24},{x:-1000,z:-40,radius:40},{x:-930,z:-22,radius:40},{x:-878,z:-8,radius:22},{x:-807,z:9,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1104.7,-100.1)},frame:{yaw:0,pitch:22},state:'Approaching the crossroads on Melville Terrace at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-1110.1,-78.7)},when:{actor:'fort-car',at:p(-1137.4,-80.2)},frame:{yaw:-70,pitch:26},state:'At the give way line at the crossroads.'},
        clear:{pause:{kind:'stop',at:p(-1110.1,-78.7)},when:{actor:'fort-car',at:p(-1066,-57.5)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come up to the crossroads, so the drivers on Fort Road and Melville Street know where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes from the right, along Fort Road and over the crossroads.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Fort Road from the right, going straight over into Melville Street, was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Fort Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be coming along Melville Street, or out of Melville Terrace opposite.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and the crossroads was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and the crossroads was clear.'
        }
      ]
    },
    {
      id:'high-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'High Street, on the straight between High Street Close and Britannia Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-539.9,428.1),
      starts:[{actor:'pass-car',at:p(-539.9,428.1),delay:0}],
      endAt:p(-430.9,440.9),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:-431,z:441,radius:34},{x:-480,z:440,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-460.9,439.4)},frame:{yaw:-15,pitch:28},state:'On High Street at 20 mph.'},
        stopped:{pause:{kind:'stop',at:p(-430.9,440.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction: drivers coming out of High Street Close or Britannia Road could not see past you.'}},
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
      id:'high-move-off',
      turn:'right',
      title:'Moving off',
      where:'High Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-430.9,440.9),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'pass-car',at:p(-539.9,428.1),delay:0}],
      endAt:p(-391,442.8),
      quiet:[{x:-431,z:441,radius:50},{x:-380,z:443,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(-430.9,440.9)},when:{actor:'pass-car',at:p(-447.9,443.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-430.9,440.9)},when:{actor:'pass-car',at:p(-400,443.2)},frame:{yaw:-170,pitch:26},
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
              message:'The grey car had gone by, on along High Street, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the grey car had gone by.'
        }
      ]
    },
    {
      id:'pembroke-crossing',
      title:'Pedestrian crossing',
      where:'Pembroke Road, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(580.8,532.5),
      starts:[{actor:'pembroke-pedestrian',at:p(580.8,532.5),delay:0}],
      lights:p(661.3,560.7),
      endAt:p(712.6,579.1),
      quiet:[{x:663,z:563,radius:26},{x:630,z:548,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(619.2,543.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(656.2,558.6)},lights:'red',when:{actor:'pembroke-pedestrian',at:p(664.2,561.9)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(656.2,558.6)},when:{actor:'pembroke-pedestrian',at:p(661.6,568.4)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
      },
      stages:signalCrossing('Pembroke Road')
    },
    {
      id:'bushhill-lights',
      turn:'left',
      title:'Pedestrian crossing at the traffic lights, left turn',
      where:'Pembroke Road at the Bush Hill lights, left on to Ferry Lane over the crossing',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(932.7,645.2),
      // (Set going as the car comes up to the lights, so they are on the crossing as it gets there, whatever held it up.)
      starts:[{actor:'slip-pedestrian',at:p(991.6,656.2),delay:0}],
      lights:p(1033.2,657.9),lightsAll:true,
      endAt:p(1028.5,617.4),
      // The junction, the crossing over the left-turn lane, Ferry Lane to the left, and Bush Hill and Buttermilk Lane
      // across the junction.
      quiet:[{x:1050,z:665,radius:30},{x:1037,z:656,radius:14},{x:1030,z:620,radius:22},{x:1065,z:700,radius:24},{x:1095,z:700,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(991.6,656.2)},frame:{yaw:0,pitch:20},state:'Approaching the Bush Hill lights on green.'},
        line:{pause:{kind:'stop',at:p(1027.6,657.3)},when:{actor:'slip-pedestrian',at:p(1036.9,656.4)},frame:{yaw:0,pitch:32},
          state:'At the stop line. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(1027.6,657.3)},when:{actor:'slip-pedestrian',at:p(1038.4,660.1)},frame:{yaw:-10,pitch:32},
          state:'Waiting at the stop line, short of the crossing. The lights are green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time so the drivers behind and the people at the crossing know you are turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up for the green',
              message:'Green means go if it is safe: someone was still on the crossing in front of you, so you need a speed you can stop from.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look along the crossing and into Ferry Lane, the way you are turning, first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove at someone still crossing',
              message:'Someone was still on the crossing over the left-turn lane, in your way. Your green does not make them vanish: wait until they are clear. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['mirror-interior','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: someone was still on the crossing in front of you, in your lane.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Before you go, look again along the crossing and into Ferry Lane: is anyone else stepping out?'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian had crossed, past your lane, and the lights were still green: this was the time to go.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look along the crossing and into Ferry Lane again, then go: the pedestrian was past your lane.'
        }
      ]
    },
    {
      id:'bush-left',
      turn:'left',
      title:'Junction, left turn, someone crossing the side road',
      where:'Ferry Lane, left into Bush Street',
      instruction:'Take the next road on the left, please.',
      instructAt:p(919,392.9),
      // (Set going as the car comes up to the turn, so they are crossing as it gets there, whatever held it up.)
      starts:[{actor:'bush-pedestrian',at:p(822.2,229.6),delay:0}],
      endAt:p(734.6,189.5),
      // The turn, the end of Bush Street, and Ferry Lane past it.
      quiet:[{x:790,z:192,radius:26},{x:805,z:200,radius:16},{x:760,z:175,radius:22},{x:740,z:187,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(822.2,229.6)},frame:{yaw:0,pitch:22},state:'On Ferry Lane, coming up to the turn at 20 mph.'},
        line:{pause:{kind:'stop',at:p(797.4,195.3)},when:{actor:'bush-pedestrian',at:p(780,188)},frame:{yaw:-10,pitch:30},
          state:'Turning into Bush Street.'},
        clear:{pause:{kind:'stop',at:p(797.4,195.3)},when:{actor:'bush-pedestrian',at:p(778.6,191.7)},frame:{yaw:-10,pitch:30},
          state:'Still at the end of Bush Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time so the drivers behind and the people at the end of Bush Street know you are turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Slow down for the turn: you need a speed you can stop from if someone is crossing the end of the road.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into Bush Street, the way you are turning, first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned at someone crossing',
              message:'Someone was crossing the end of Bush Street. People crossing a road you are turning into have priority: wait until they are clear. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['mirror-interior','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: someone was crossing the end of Bush Street, and people crossing a road you turn into have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Before you go, look into Bush Street again: is anyone else stepping out?'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian had crossed, past your way in: this was the time to go.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into Bush Street again, then go: the pedestrian had crossed.'
        }
      ]
    },
    {
      id:'laws-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Bush Street at the Laws Street mini-roundabout, right into Laws Street',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-173.6,56.6),
      // (Set going as the car comes along Bush Street, so it comes down Laws Street as the car gets to the line.)
      starts:[{actor:'laws-car',at:p(-104.4,67.1),delay:0}],
      endAt:p(-238.3,14.7),
      // The mini-roundabout, Laws Street to the right, where the blue car comes from, Albion Road ahead and Laws Street to the left, where it goes.
      quiet:[{x:-242,z:45,radius:22},{x:-250,z:90,radius:30},{x:-275,z:40,radius:22},{x:-236,z:0,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-203.3,52.2)},frame:{yaw:0,pitch:22},state:'On Bush Street, approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-229.9,47.9)},when:{actor:'laws-car',at:p(-236.9,26.1)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-229.9,47.9)},when:{actor:'laws-car',at:p(-247.6,91.2)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:giveWayRight({turn:'right',who:'the blue car',from:'down Laws Street',going:'going straight over'})
    },
    {
      id:'pier-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Water Street at the Pier Road roundabout, first exit on to Western Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-177.3,-340),
      // (Set going as the car comes up Water Street, so it comes round as the car gets to the line.)
      starts:[{actor:'ring-car',at:p(-177.3,-340),delay:0}],
      endAt:p(-215.7,-460.7),
      // The roundabout, London Road, where the black car comes from, Pier Road, Western Way and Water Street.
      quiet:[{x:-164,z:-457,radius:30},{x:-120,z:-430,radius:25},{x:-172,z:-500,radius:22},{x:-215,z:-461,radius:20},{x:-164,z:-420,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-166.4,-399)},frame:{yaw:0,pitch:22},state:'Approaching the Pier Road roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-163.8,-427.9)},when:{actor:'ring-car',at:p(-147.2,-449.7)},frame:{yaw:-55,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-163.8,-427.9)},when:{actor:'ring-car',at:p(-194.4,-459.3)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:giveWayRight({turn:'left',who:'the black car',from:'round from London Road',going:'going on round',roundabout:true,exitNote:' (Western Way)'})
    }
  ]
},BEFORE));
