import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {GREY_CAR,MINI_CAR,VAN} from './derbyAlvastonRoute2Paths';

/**
 * Derby (Alvaston), Radford Street and Harvey Road: eight challenges from the test centre off Belmore Way, right out of
 * the way in on to Belmore Way, the Raynesway Park roundabout, right at Raynesway Island (traffic lights) on to London
 * Road, Brighton Road and Radford Street (pulling up and moving off), right at the Radford Street mini-roundabout into
 * Benson Street, Coleman Street, left at the Coleman Street lights on to Harvey Road, the signal crossings on Harvey Road
 * and at Blue Peter Island, and back by Raynesway to Belmore Way. Chosen from the map and the published evidence
 * (content/packs/derby-alvaston/ROUTES.md). Scene derby-alvaston-route-2 (OpenStreetMap). A practice route, not a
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
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  'raynesway-island':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(479.8,-73.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching Raynesway Island in the right-hand lane. The lights are red.'}},
  // (At the line: the houses on the corner hide Benson Street until there.)
  'radford-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-347.3,353.2)},when:{actor:'mini-car',at:p(-369.4,359.2)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'coleman-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-597.7,501.2)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Harvey Road lights. They are red.'}},
  'harvey-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(3.5,371)},lights:'red',when:{actor:'harvey-pedestrian',at:p(33.2,360.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Harvey Road. The lights are red.'}},
  'blue-peter-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(438.2,181)},lights:'red',when:{actor:'island-pedestrian',at:p(461.4,168.2)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing at Blue Peter Island. The lights are red.'}}
};

export const DERBY_ALVASTON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'derby-alvaston-2',
  title:'Derby (Alvaston): Radford Street and Harvey Road',
  scene:'derby-alvaston-route-2',
  briefing:'Derby (Alvaston), Radford Street and Harvey Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:359.38,z:-598.46,headingDeg:59.51},
  // The test centre's way out, Belmore Way, the Raynesway Park roundabout, Raynesway, Raynesway Island, London Road,
  // Brighton Road, Bower Street, Radford Street, the Radford Street mini-roundabout, Benson Street, Coleman Street,
  // Harvey Road, Blue Peter Island, Shardlow Road, Raynesway Island, Raynesway, the Raynesway Park roundabout and Belmore
  // Way back towards the test centre.
  through:pts([[454,-478],[544,-327],[604,-282],[492,-92],[300,-62],[-0.6,-143.4],[-258.5,113.7],[-498,285],[-615,380],[-178,432],[34,363],
    [458,47],[485,-99],[574,-226],[538,-317],[451,-458],[434,-558]]),
  // Pulled in to the kerb on Radford Street, short of Kiwi Drive.
  shifts:[{from:p(-212.5,-8.8),to:p(-224.3,16.6),left:.35}],
  actors:[
    {id:'van',name:'white van',colour:'#e5e7eb',speed:8,path:pts(VAN)},
    // Behind the car down Radford Street, past it at the kerb, and on.
    {id:'grey-car',name:'grey car',colour:'#555b63',speed:9,path:pts(GREY_CAR)},
    {id:'mini-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(MINI_CAR)},
    // On the Harvey Road crossing, from the left kerb, late on the lights.
    {id:'harvey-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[32.5,358.4],[35.3,367.4]])},
    // On the crossing at Blue Peter Island, from the central island across the car's lane.
    {id:'island-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[465.1,176.4],[459.6,164.3]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Belmore Way',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(359.38,-598.46),
      starts:[{actor:'van',at:p(359.38,-598.46),delay:0}],
      endAt:p(406.3,-600.8),
      // The way out, and Belmore Way to the left (the dead end, where the van comes from) and to the right.
      // (And further up it: one slowed there and let on again was in the junction as the question came.)
      quiet:[{x:385,z:-614,radius:18},{x:375,z:-645,radius:26},{x:410,z:-595,radius:24},{x:430,z:-573,radius:16}],
      place:{
        line:{pause:{kind:'stop',at:p(384.6,-614)},when:{actor:'van',at:p(381.2,-638.8)},frame:{yaw:50,pitch:32},
          state:'At the end of the way out, at the edge of Belmore Way.'},
        clear:{pause:{kind:'stop',at:p(384.6,-614)},when:{actor:'van',at:p(414.2,-589.3)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Belmore Way.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well as right: turning right, you join the far lane of Belmore Way, and its traffic comes from the left, from the units at the dead end.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Belmore Way know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are turning right: a left signal misleads the van driver coming along Belmore Way.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the van',
              message:'The white van coming along Belmore Way from the left was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way'],['look-left','look-right','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Look both ways, signal right and wait: the white van coming along Belmore Way from the left was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again before you go: the near lane, which you cross, carries the traffic coming up from the roundabout.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the van went by. Look left again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The van had gone by and Belmore Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the van had gone by and Belmore Way was clear.'
        }
      ]
    },
    {
      id:'raynesway-island',
      turn:'right',
      title:'Roundabout with traffic lights, right turn',
      where:'Raynesway at Raynesway Island, right into London Road',
      instruction:'At the roundabout, turn right into London Road, please.',
      instructAt:p(537.6,-145.5),
      starts:[],
      lights:p(467.2,-45.6),lightsAll:true,
      endAt:p(427.8,-5.2),
      // (And Bower Street, the narrow way from Brighton Road to Radford Street, kept quiet until the car is through it:
      // with Skip ahead, a bus coming out of it met the car turning in.)
      quietUntil:p(-194.9,-46.9),
      // The roundabout, its entry from Raynesway and the way out on to London Road; Bower Street (clear of Brighton Road
      // itself, where a circle held traffic and so the car).
      quiet:[{x:452,z:-4,radius:24},{x:467,z:-46,radius:16},{x:420,z:-12,radius:16},
        {x:-152,z:-157,radius:9},{x:-162,z:-125,radius:16},{x:-178,z:-88,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(479.8,-73.8)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching Raynesway Island.'},
        line:{pause:{kind:'stop',at:p(467.2,-50.5)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(467.2,-50.5)},lights:'red',frame:{yaw:-30,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','lane-right','slow-down','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'London Road is past twelve o\'clock: signal right on the approach, and left once you pass Shardlow Road.'}},
            {kind:'required',id:'no-lane',anyOf:['lane-right'],fault:{level:'minor',heading:'Positioning - lane discipline',title:'Not in the right-hand lane',
              message:'Going round to the right, approach in the right-hand lane, so traffic for Shardlow Road can pass on your left.'}},
            {kind:'before',id:'signal-before-lane',action:'lane-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Changed lane before signalling',
              message:'Mirrors, signal, then move over: signal before you change lane.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at the roundabout were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic going round the roundabout at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','lane-right','slow-down'],['mirror-right','mirror-interior','signal-right','lane-right','slow-down']],
          next:{then:'line'},
          explain:'Interior and right mirrors, signal right, the right-hand lane, then slow down: the lights were red.'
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
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Green means go only if the way is clear. Look right, round the roundabout, for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the roundabout was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right round the roundabout, and left, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'radford-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Radford Street, short of Kiwi Drive',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-194.9,-46.9),
      starts:[{actor:'grey-car',at:p(-194.9,-46.9),delay:0}],
      endAt:p(-224.3,16.6),
      selfCancel:false,
      // The pull-up, and Kiwi Drive just ahead of it.
      quiet:[{x:-224,z:17,radius:34},{x:-243,z:52,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-209.6,-15.2)},frame:{yaw:-15,pitch:28},state:'On Radford Street.'},
        stopped:{pause:{kind:'stop',at:p(-224.3,16.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past Baker Street, well short of Kiwi Drive.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in or out of Kiwi Drive could not see past you.'}},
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
      id:'radford-move-off',
      turn:'right',
      title:'Moving off',
      where:'Radford Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-224.3,16.6),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'grey-car',at:p(-194.9,-46.9),delay:0}],
      endAt:p(-249.5,71),
      quiet:[{x:-224,z:17,radius:45},{x:-243,z:52,radius:16}],
      place:{
        check:{pause:{kind:'stop',at:p(-224.3,16.6)},when:{actor:'grey-car',at:p(-219,-0.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-224.3,16.6)},when:{actor:'grey-car',at:p(-238.9,47)},frame:{yaw:-170,pitch:26},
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
              message:'The grey car had gone by and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the grey car had gone by.'
        }
      ]
    },
    {
      id:'radford-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Radford Street at the Radford Street mini-roundabout, right into Benson Street',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-319.4,296.9),
      starts:[{actor:'mini-car',at:p(-319.4,296.9),delay:0}],
      endAt:p(-386.7,349.9),
      // The mini-roundabout, Benson Street to the right, where the blue car comes from, and Booth Street, where it goes.
      quiet:[{x:-354,z:366,radius:20},{x:-400,z:340,radius:30},{x:-320,z:356,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-339.8,337)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-347.3,353.2)},when:{actor:'mini-car',at:p(-369.4,359.2)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-347.3,353.2)},when:{actor:'mini-car',at:p(-315.5,353.9)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so everyone at the mini-roundabout knows you are turning into Benson Street.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the blue car was coming along Benson Street, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Benson Street, on your right, was at the mini-roundabout, going across your way into Booth Street. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Benson Street, on your right, was there first, going across in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went across. Look right again, into Benson Street, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone into Booth Street and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone.'
        }
      ]
    },
    {
      id:'coleman-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Coleman Street at the Harvey Road lights, left on to Harvey Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-605.4,428.6),
      starts:[],
      lights:p(-593.5,532.2),lightsAll:true,
      endAt:p(-546.8,534.5),
      // The junction, and Harvey Road both ways from it.
      quiet:[{x:-592,z:545,radius:22},{x:-560,z:537,radius:22},{x:-625,z:550,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-597.7,501.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Harvey Road lights.'},
        line:{pause:{kind:'stop',at:p(-594.2,527)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-594.2,527)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning on to Harvey Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic on Harvey Road, a 40 mph road, at risk.'}},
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
              message:'Green means go only if the way is clear. Look along Harvey Road both ways for anyone late through the lights before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Harvey Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look along Harvey Road both ways, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'harvey-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Harvey Road, the signal crossing by Siddons Street',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-29.7,382.2),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'harvey-pedestrian',at:p(-29.7,382.2),delay:0}],
      lights:p(31.3,363.7),
      endAt:p(64.6,349.1),
      // The crossing and the approach to it, and Siddons Street and Wyndham Street just past it.
      quiet:[{x:33,z:362,radius:22},{x:10,z:370,radius:18},{x:51,z:356,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(3.5,371)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(26.3,363.5)},lights:'red',when:{actor:'harvey-pedestrian',at:p(33.2,360.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(26.3,363.5)},lights:'red',when:{actor:'harvey-pedestrian',at:p(35.3,367.4)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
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
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone crossing.'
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
              message:'The lights were green and the pedestrian was across: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'blue-peter-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Harvey Road, the signal crossing at Blue Peter Island',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(364.8,212.8),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'island-pedestrian',at:p(364.8,212.8),delay:0}],
      lights:p(462.2,170.1),
      endAt:p(477.6,158.8),
      // The crossing and the approach to it (not the roundabout: traffic goes on round it).
      quiet:[{x:462,z:170,radius:20},{x:440,z:180,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(438.2,181)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(455.6,173.2)},lights:'red',when:{actor:'island-pedestrian',at:p(461.4,168.2)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(455.6,173.2)},lights:'red',when:{actor:'island-pedestrian',at:p(459.8,164.8)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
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
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone crossing from the island. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone crossing.'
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
              message:'The lights were green and the pedestrian was on the footway: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
