import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,KNOLL_CAR,LONDON_CAR,PYRCROFT_CAR,RING_CAR} from './chertseyRoute2Paths';

/**
 * Chertsey route 2, Chilsey Green Road and St Ann's Road: eight challenges from the test centre in the Hanworth Lane
 * business park, out by Hanworth Lane and The Knoll, ahead at The Knoll roundabout, over Bell Bridge Road's crossing
 * lights, left by the slip past the Pyrcroft Road roundabout, Chilsey Green Road (pulling up and moving off), right at
 * the Staines Road roundabout, Staines Road and St Ann's Road, Windsor Street, right into Guildford Street, Curfew Bell
 * Road and Abbots Way, left at the Pyrcroft Road lights, and back by Guildford Road and The Knoll roundabout. Chosen from
 * the map and the published evidence (content/packs/chertsey-london/ROUTES.md).
 * Scene chertsey-london-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
  'bell-bridge-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-53.3,428.2)},lights:'red',when:{actor:'bell-pedestrian',at:p(-42.6,403.9)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Bell Bridge Road at 30 mph. The crossing\'s lights are red.'}},
  // (At the line: the slip's end, where the traffic leaving the roundabout is in view.)
  'pyrcroft-slip':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-44.5,103.9)},when:{actor:'pyrcroft-car',at:p(-29.6,111.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the slip, by Pyrcroft Road.'}},
  'staines-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-400.1,-419)},when:{actor:'ring-car',at:p(-396.3,-443.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Staines Road roundabout.'}},
  'guildford-street-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(439.1,-244.5)},when:{actor:'london-car',at:p(468.9,-225.5)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting to turn right into Guildford Street.'}},
  'abbots-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(117.7,149.2)},lights:'red',when:{actor:'abbots-pedestrian',at:p(107.8,180.2)},panel:'right',frame:{yaw:0,pitch:40,shift:4},
    state:'On Abbots Way at 20 mph, the Pyrcroft Road lights ahead. They are red.'}},
  'knoll-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-62.9,448.8)},when:{actor:'knoll-car',at:p(-81.3,449.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of The Knoll roundabout.'}}
};

export const CHERTSEY_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'chertsey-london-2',
  title:'Chertsey: Chilsey Green Road and St Ann\'s Road',
  scene:'chertsey-london-route-2',
  briefing:'Chertsey, Chilsey Green Road and St Ann\'s Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:12.1,z:680.5,headingDeg:212.5},
  // The test centre's way out, Hanworth Lane, The Knoll, The Knoll roundabout, Bell Bridge Road, the slip past the
  // Pyrcroft Road roundabout, Pyrcroft Road, Chilsey Green Road, the Staines Road roundabout, Staines Road, St Ann's Road,
  // Windsor Street, Guildford Street, Curfew Bell Road, Abbots Way, Pyrcroft Road, Guildford Road, The Knoll roundabout,
  // The Knoll, Hanworth Lane and back into the test centre.
  through:pts([[-29.9,698],[-89.9,586],[-39.9,300],[-279,-203],[-11,-624],[107,-606],[356,-322],[364,-62],[149,110],[105,176],[55,381],[-89.9,586],[-29.9,698],[5,684]]),
  // Kept on the slip past the Pyrcroft Road roundabout where it leaves Bell Bridge Road (the planned line ran on up Bell
  // Bridge Road's lane and cut across the island). Pulled in to the kerb on Chilsey Green Road, short of Frithwald Road
  // (no cars parked along it: room for the cyclist). And kept left along Guildford Road's short link down to the A320,
  // off its kerb.
  shifts:[{from:p(-18.7,419.95),to:p(-28,423.5),left:.8},{from:p(-31,426.3),to:p(-39,426.9),left:-.4},{from:p(-41,428.2),to:p(-55.1,437.3),left:1.2},{from:p(-18,176.6),to:p(-18.5,156.8),left:4.9},{from:p(-213.7,-84),to:p(-224.2,-102),left:.5},
    // (Round the Staines Road roundabout into St Ann's Road: in from the edge of the road.)
    {from:p(-124.4,-691),to:p(-109,-688.2),left:1.4},{from:p(328,-496.3),to:p(338.3,-480),left:1.1}],
  actors:[
    // Across Bell Bridge Road at its crossing lights, from the car's left, on the red.
    {id:'bell-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-44.3,402.9],[-34.7,408.4]])},
    {id:'pyrcroft-car',name:'green car',colour:'#15803d',speed:9,path:pts(PYRCROFT_CAR)},
    // Behind the car along Chilsey Green Road, and out round it at the kerb.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',yields:true,path:pts(CYCLIST)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)},
    {id:'london-car',name:'grey car',colour:'#555b63',speed:9,path:pts(LONDON_CAR)},
    // Across Abbots Way at the Pyrcroft Road lights, from the kerb on the car's left, on the red.
    {id:'abbots-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[109.6,181],[98.1,176.1]])},
    {id:'knoll-car',name:'black car',colour:'#1f2328',speed:9,path:pts(KNOLL_CAR)}
  ],
  challenges:[
    {
      id:'bell-bridge-crossing',
      title:'Pedestrian crossing',
      where:'Bell Bridge Road, the crossing lights at Guildford Road',
      instruction:'Follow the road ahead, please.',
      // (Given as the car sets off, so the way out to The Knoll is in hand: in traffic, cars turning in and out of
      // Hanworth Lane's service road locked up round the car at the corner with The Knoll.)
      instructAt:p(12.1,680.5),
      // (Set going as the car comes off the roundabout, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'bell-pedestrian',at:p(-64.6,437.2),delay:0}],
      lights:p(-41.7,411.7),
      endAt:p(-39.5,387),
      // The crossing, Bell Bridge Road before it and beyond; and the way out: Hanworth Lane's service road, its corner
      // with The Knoll, and The Knoll.
      quiet:[{x:-40,z:406,radius:22},{x:-52,z:426,radius:12},{x:-39,z:385,radius:14},
        {x:-20,z:705,radius:25},{x:-50,z:688,radius:30},{x:-68,z:640,radius:30},{x:-78,z:580,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-53.3,428.2)},lights:'red',frame:{yaw:0,pitch:24},state:'On Bell Bridge Road at 30 mph, the crossing lights ahead.'},
        line:{pause:{kind:'stop',at:p(-44.7,416.7)},lights:'red',when:{actor:'bell-pedestrian',at:p(-42.6,403.9)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-44.7,416.7)},when:{actor:'bell-pedestrian',at:p(-36.5,407.4)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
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
      id:'pyrcroft-slip',
      turn:'left',
      title:'Emerging, left turn',
      where:'The slip from Bell Bridge Road, left on to Pyrcroft Road past its roundabout',
      instruction:'Keep to the left lane and follow the road round to the left, please.',
      instructAt:p(-24.8,141.7),
      // (Set going as the direction is given, so it comes out of the roundabout as the car gets to the slip's end.)
      starts:[{actor:'pyrcroft-car',at:p(-24.8,141.7),delay:0}],
      endAt:p(-99.5,68.8),
      // The slip's end, the way out of the roundabout on the right, where the green car comes from, and Pyrcroft Road.
      quiet:[{x:-50,z:98,radius:14},{x:-25,z:118,radius:18},{x:-90,z:74,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-32.5,120)},frame:{yaw:0,pitch:22},state:'On the slip past the Pyrcroft Road roundabout.'},
        line:{pause:{kind:'stop',at:p(-44.5,103.9)},when:{actor:'pyrcroft-car',at:p(-29.6,111.2)},frame:{yaw:-70,pitch:26},state:'At the end of the slip.'},
        clear:{pause:{kind:'stop',at:p(-44.5,103.9)},when:{actor:'pyrcroft-car',at:p(-58.1,91)},frame:{yaw:-30,pitch:26},state:'Still at the end of the slip.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic leaving the roundabout along Pyrcroft Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes out of the roundabout, on your right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming out of the roundabout on your right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming out of the roundabout on your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be slowing ahead on Pyrcroft Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and Pyrcroft Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the green car had gone by and Pyrcroft Road was clear.'
        }
      ]
    },
    {
      id:'chilsey-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Chilsey Green Road, short of Frithwald Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-212.1,-81.4),
      starts:[{actor:'cyclist',at:p(-212.1,-81.4),delay:0}],
      endAt:p(-224.2,-102),
      selfCancel:false,
      // The pull-up, and Chilsey Green Road behind it.
      quiet:[{x:-224,z:-102,radius:34},{x:-200,z:-62,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-213.7,-84)},frame:{yaw:-15,pitch:28},state:'On Chilsey Green Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-224.2,-102)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction: drivers coming out of the side road could not see past you.'}},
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
      id:'chilsey-move-off',
      turn:'right',
      title:'Moving off',
      where:'Chilsey Green Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-224.2,-102),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-212.1,-81.4),delay:0}],
      endAt:p(-260.2,-167.5),
      quiet:[{x:-224,z:-102,radius:50},{x:-250,z:-148,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(-224.2,-102)},when:{actor:'cyclist',at:p(-212.5,-84.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-224.2,-102)},when:{actor:'cyclist',at:p(-241.6,-133.5)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by along Chilsey Green Road and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'staines-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Chilsey Green Road at the Staines Road roundabout, right (third exit) on to Staines Road',
      instruction:'At the roundabout, take the third exit, that\'s to the right.',
      instructAt:p(-372.3,-368.6),
      // (Set going as the direction is given, from Staines Road: the decision is taken stopped at the line.)
      starts:[{actor:'ring-car',at:p(-372.3,-368.6),delay:0}],
      endAt:p(-373.8,-473.2),
      // The entry, the roundabout to the right, where the black car comes round from Staines Road, and the way out.
      quiet:[{x:-402,z:-424,radius:12},{x:-393,z:-446,radius:14},{x:-372,z:-468,radius:22},{x:-428,z:-426,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-390.3,-403.1)},frame:{yaw:0,pitch:22},state:'Approaching the Staines Road roundabout.'},
        line:{pause:{kind:'stop',at:p(-400.1,-419)},when:{actor:'ring-car',at:p(-396.3,-443.6)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-400.1,-419)},when:{actor:'ring-car',at:p(-425.1,-426.5)},frame:{yaw:-40,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving at St Ann\'s Road or Thorpe Road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for the third exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Staines Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Staines Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on round towards St Ann\'s Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on round towards St Ann\'s Road.'
        }
      ]
    },
    {
      id:'guildford-street-right',
      turn:'right',
      title:'Turning right, oncoming traffic',
      where:'Windsor Street, right into Guildford Street',
      instruction:'Take the next road on the right, please.',
      instructAt:p(381.5,-280.8),
      // (Set going as the direction is given, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'london-car',at:p(381.5,-280.8),delay:0}],
      endAt:p(435.3,-204.5),
      // The junction, London Street ahead, where the oncoming car comes from, and the mouth of Guildford Street.
      quiet:[{x:450,z:-236,radius:18},{x:478,z:-221,radius:26},{x:440,z:-212,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(413.5,-259.3)},frame:{yaw:0,pitch:20},state:'On Windsor Street, Guildford Street ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(439.1,-244.5)},when:{actor:'london-car',at:p(468.9,-225.5)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Guildford Street.'},
        clear:{pause:{kind:'stop',at:p(439.1,-244.5)},when:{actor:'london-car',at:p(419.6,-252.2)},frame:{yaw:30,pitch:32},
          state:'Still waiting to turn right.'}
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
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'Turning right, you give way to traffic coming the other way. The grey car coming along London Street, going ahead into Windsor Street, was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along London Street the other way was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Guildford Street',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Guildford Street is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'abbots-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Abbots Way at the Pyrcroft Road lights, left on to Pyrcroft Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(141.4,118.9),
      // (Set going as the car comes up to the lights, so they step out as it comes, whatever traffic held it up.)
      starts:[{actor:'abbots-pedestrian',at:p(141.4,118.9),delay:0}],
      // (The whole set held for the car: it turns through Pyrcroft Road's own stop lines on the way out.)
      lights:p(104.6,175.9),lightsAll:true,
      endAt:p(163.7,213.1),
      // (And Guildford Road kept quiet down to its link on to the A320: in traffic, a car coming up it and the car each
      // waited for the other there.)
      quietUntil:p(-15.2,418.1),
      // Abbots Way at the stop line, the junction and Pyrcroft Road the car turns on to; then Guildford Road.
      quiet:[{x:105,z:178,radius:14},{x:115,z:200,radius:16},{x:145,z:207,radius:16},{x:120,z:155,radius:12},
        {x:147,z:256,radius:35},{x:125,z:302,radius:35},{x:99,z:344,radius:35},{x:63,z:377,radius:35},{x:20,z:404,radius:35},{x:-8,z:415,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(117.7,149.2)},lights:'red',frame:{yaw:0,pitch:24},state:'On Abbots Way at 20 mph, the Pyrcroft Road lights ahead.'},
        line:{pause:{kind:'stop',at:p(108.5,170.7)},lights:'red',when:{actor:'abbots-pedestrian',at:p(107.8,180.2)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(108.5,170.7)},when:{actor:'abbots-pedestrian',at:p(100.9,177.3)},frame:{yaw:-10,pitch:30},
          state:'Still at the lights. They have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning on to Pyrcroft Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across Abbots Way. Speeding up to get through would put them at risk.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down'],['mirror-interior','mirror-left','slow-down','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, and slow down: the lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing Abbots Way in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look left along the crossing and into Pyrcroft Road before you turn: someone may be late across.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror',
              message:'Check the left mirror before you turn left: a cyclist can come up on your left while you wait at the lights.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the pedestrian was across your side: this was the time to go.'}}
          ],
          accepted:[['mirror-left','look-left','go'],['look-left','mirror-left','go'],['look-right','mirror-left','look-left','go']],
          next:{go:'done'},
          explain:'Left mirror and a look left along the crossing, then go: the lights were green and the pedestrian was across your side.'
        }
      ]
    },
    {
      id:'knoll-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Guildford Road at The Knoll roundabout, first exit into The Knoll',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-15.2,418.1),
      // (Set going as the direction is given, from Guildford Road: paced to come round as the car stops at the line.)
      starts:[{actor:'knoll-car',at:p(-15.2,418.1),delay:0}],
      endAt:p(-69.1,488.9),
      // (And The Knoll kept quiet until the car is on Hanworth Lane: in traffic, a car coming up it met the black car
      // and held the car up behind it.)
      quietUntil:p(-49.5,688.1),
      // The entry, the roundabout to the right, where the black car comes round, and the way out into The Knoll; then The
      // Knoll.
      quiet:[{x:-62,z:449,radius:12},{x:-80,z:449,radius:12},{x:-93,z:461,radius:12},{x:-70,z:478,radius:14},
        {x:-72,z:520,radius:30},{x:-78,z:570,radius:30},{x:-70,z:620,radius:30},{x:-56,z:670,radius:25}],
      place:{
        approach:{pause:{kind:'moving',at:p(-43.7,426.4)},frame:{yaw:0,pitch:22},state:'Approaching The Knoll roundabout.'},
        line:{pause:{kind:'stop',at:p(-62.9,448.8)},when:{actor:'knoll-car',at:p(-81.3,449.3)},frame:{yaw:-55,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-62.9,448.8)},when:{actor:'knoll-car',at:p(-69.6,469.4)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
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
              message:'A right signal says you are going round past The Knoll: everyone waiting at the other entries would be misled.'}},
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
              message:'The black car coming round the roundabout from Guildford Road, on your right, was close, about to come across your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Guildford Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off into The Knoll and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off into The Knoll.'
        }
      ]
    }
  ]
},BEFORE));
