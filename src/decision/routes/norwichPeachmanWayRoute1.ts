import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BROADLAND_CAR,CYCLIST,MINI_CAR,PLUMSTEAD_CAR,RING_CAR,YARMOUTH_CAR} from './norwichPeachmanWayRoute1Paths';

/**
 * Norwich (Peachman Way), Green Lane North and Dussindale: eight challenges from the test centre at 16a Peachman Way,
 * Broadland Business Park: the second exit at the Peachman Way roundabout out of the test centre, the first exit at the
 * Broadland Way roundabout, pulling up and moving off on Green Lane, left out of Green Lane North on to Plumstead Road
 * East, the signal crossing on Dussindale Drive, left at the Dussindale Drive mini-roundabout on to Yarmouth Road, and
 * the first exit at the Yarmouth Road roundabout on the way back. Chosen from the map and the published evidence
 * (content/packs/norwich-peachman-way/ROUTES.md). Scene norwich-peachman-way-route-1 (OpenStreetMap). A practice
 * route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};
const SPEED_UP:Fault={level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
  message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the units and planting on the corner hide Peachman Way to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(260.7,298.4)},when:{actor:'ring-car',at:p(270.2,321.5)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Peachman Way roundabout, out of the test centre.'}},
  // (At the line: the island's planting hides the traffic coming round from Broadland Way until there.)
  'broadland-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(506.6,285.5)},when:{actor:'broadland-car',at:p(522.9,310.2)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Broadland Way roundabout.'}},
  // (At the line: the hedges on the corner hide Plumstead Road to the right until there.)
  'plumstead-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-219.7,-1162.3)},when:{actor:'plumstead-car',at:p(-196.5,-1181.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Green Lane North, at the crossroads with Plumstead Road.'}},
  'dussindale-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-388.4,404.9)},lights:'red',when:{actor:'dussindale-pedestrian',at:p(-418,425.7)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Dussindale Drive, the signal crossing just ahead, at red.'}},
  // (At the line: the trees on the corner hide Yarmouth Road to the right until there.)
  'dussindale-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-600.5,950.7)},when:{actor:'mini-car',at:p(-624,974)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the island's planting hides the traffic coming round from the A47 until there.)
  'yarmouth-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(616.8,1158.2)},when:{actor:'yarmouth-car',at:p(628.8,1191.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Yarmouth Road roundabout.'}}
};

export const NORWICH_PEACHMAN_WAY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'norwich-peachman-way-1',
  title:'Norwich (Peachman Way): Green Lane North and Dussindale',
  scene:'norwich-peachman-way-route-1',
  briefing:'Norwich (Peachman Way), Green Lane North and Dussindale: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:133.5,z:311,headingDeg:339},
  // The car park's front aisle, the test centre's road east to the Peachman Way roundabout, Cranley Road, the Broadland
  // Way roundabout, Green Lane and Green Lane North to Plumstead Road East, Dussindale Drive south through Dussindale to
  // the mini-roundabout, Yarmouth Road east to the Yarmouth Road roundabout, Broadland Way north to the Poppy Way
  // roundabout, Peachman Way round to the Peachman Way roundabout, the test centre's road, and the car park's west aisle.
  through:pts([[205,285],[425,290],[364,-464],[-223,-1168],[-480,-1041],[-595,619],[-625,785],[-606,962],[-105,1000],[371,1108],
    [633,1000],[420,812],[208,640],[262,390],[255,305],[104.2,296.2]]),
  // Pulled in to the kerb on Green Lane, between the cars parked at the kerb (no side roads along this stretch, and room
  // for the cyclist to pass).
  shifts:[{from:p(452.8,-35.9),to:p(446.7,-65.3),left:.5}],
  actors:[
    {id:'ring-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(RING_CAR)},
    {id:'broadland-car',name:'green car',colour:'#16a34a',speed:8,path:pts(BROADLAND_CAR)},
    // Along Green Lane from behind the car at the kerb, past it, and on north.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'plumstead-car',name:'white car',colour:'#e5e7eb',speed:10,path:pts(PLUMSTEAD_CAR)},
    // On the signal crossing on Dussindale Drive, from the pavement on the car's left across to the far one.
    {id:'dussindale-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-417.1,427],[-418,425.7],[-418.9,424.3],[-419.7,423],[-420.5,421.7],[-421.4,420.3],[-422.3,419]])},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:7,path:pts(MINI_CAR)},
    {id:'yarmouth-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(YARMOUTH_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      title:'Leaving the test centre: roundabout, ahead',
      where:'The test centre\'s road at the Peachman Way roundabout, second exit, on to Cranley Road',
      instruction:'At the roundabout, take the second exit, please.',
      // (The start of the car's planned line: the route comes back along the test centre's road past it at the end.)
      instructAt:p(132.1,311.6),
      // (Set going as the car moves off, so it comes round as the car reaches the line.)
      starts:[{actor:'ring-car',at:p(132.1,311.6),delay:0}],
      endAt:p(324.6,287.7),
      // The entry, the roundabout, Peachman Way, where the silver car comes from, Brook Road, where it goes, and Cranley
      // Road, where the car goes.
      quiet:[{x:262,z:298,radius:12},{x:286,z:306,radius:26},{x:268,z:345,radius:20},{x:278,z:262,radius:16},{x:318,z:288,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(231.3,293.2)},frame:{yaw:0,pitch:22},state:'On the test centre\'s road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(260.7,298.4)},when:{actor:'ring-car',at:p(270.2,321.5)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(260.7,298.4)},when:{actor:'ring-car',at:p(278.9,269.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know who is behind you.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Brook Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:SPEED_UP}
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
              message:'Look right first: at a roundabout you give way to traffic coming round from the right, here from Peachman Way.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming round the roundabout from Peachman Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming round from Peachman Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone off up Brook Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the silver car had gone off up Brook Road. Signal left once you pass Brook Road.'
        }
      ]
    },
    {
      id:'broadland-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Cranley Road at the Broadland Way roundabout, first exit, on to Green Lane',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(408.6,279.3),
      // (Set going as the car comes along Cranley Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'broadland-car',at:p(408.6,279.3),delay:0}],
      endAt:p(503,180),
      // The entry, the roundabout, Broadland Way, where the green car comes from, Green Lane, where the car goes, and Smee
      // Lane, where the green car goes.
      quiet:[{x:507,z:286,radius:12},{x:533,z:294,radius:26},{x:546,z:345,radius:20},{x:516,z:250,radius:18},{x:565,z:262,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(483.2,284.6)},frame:{yaw:0,pitch:22},state:'On Cranley Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(506.6,285.5)},when:{actor:'broadland-car',at:p(522.9,310.2)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(506.6,285.5)},when:{actor:'broadland-car',at:p(557.3,268.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Green Lane.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:SPEED_UP}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Green Lane.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Broadland Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Broadland Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off along Smee Lane and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off along Smee Lane.'
        }
      ]
    },
    {
      id:'green-lane-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Green Lane, north of the Broadland Way roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(466.5,27.6),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(446.7,-65.3),
      selfCancel:false,
      // The pull-up, and the stretch of Green Lane behind it.
      quiet:[{x:447,z:-65,radius:34},{x:455,z:-25,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(451.6,-40.7)},frame:{yaw:-15,pitch:28},state:'On Green Lane, north of the roundabout.'},
        stopped:{pause:{kind:'stop',at:p(446.7,-65.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of junctions and of the cars parked at the kerb.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of a side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of junctions; mirrors, then signal left.'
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
      id:'green-lane-move-off',
      turn:'right',
      title:'Moving off',
      where:'Green Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(446.7,-65.3),
      // (Set going as the car stops at the kerb, 60 m behind it.)
      starts:[{actor:'cyclist',at:p(446.7,-65.3),delay:0}],
      endAt:p(442,-90),
      // (Kept to until the car is off the single-track stretch of Green Lane North: with traffic, a car coming the other
      // way met the car there, with no room to pass.)
      quietUntil:p(-16.2,-965.4),
      // The kerb and the stretch of Green Lane behind it; and the single-track stretch of Green Lane North, from the end of
      // its two-lane part past Middle Road to the houses.
      quiet:[{x:447,z:-65,radius:40},{x:455,z:-25,radius:30},{x:223,z:-542,radius:40},{x:235,z:-611,radius:40},{x:240,z:-680,radius:40},
        {x:212,z:-743,radius:40},{x:160,z:-790,radius:40},{x:109,z:-837,radius:40},{x:61,z:-887,radius:40},{x:9,z:-935,radius:40}],
      place:{
        check:{pause:{kind:'stop',at:p(446.7,-65.3)},when:{actor:'cyclist',at:p(452.8,-51.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(446.7,-65.3)},when:{actor:'cyclist',at:p(445,-88.4)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on up Green Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'plumstead-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Green Lane North, left on to Plumstead Road East',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-140.3,-1109),
      // (Set going as the car comes up Green Lane North, so it is there whatever held the car up on the way.)
      starts:[{actor:'plumstead-car',at:p(-140.3,-1109),delay:0}],
      endAt:p(-258.7,-1148.6),
      // The crossroads, Plumstead Road to the right, where the white car comes from, Heath Road opposite, and Plumstead Road
      // East to the left, where it and the car go.
      quiet:[{x:-222,z:-1166,radius:16},{x:-190,z:-1186,radius:26},{x:-238,z:-1190,radius:14},{x:-262,z:-1147,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-194.3,-1144.8)},frame:{yaw:0,pitch:22},state:'Approaching the end of Green Lane North.'},
        line:{pause:{kind:'stop',at:p(-219.7,-1162.3)},when:{actor:'plumstead-car',at:p(-196.5,-1181.4)},frame:{yaw:-70,pitch:26},state:'At the end of Green Lane North.'},
        clear:{pause:{kind:'stop',at:p(-219.7,-1162.3)},when:{actor:'plumstead-car',at:p(-248.5,-1153.5)},frame:{yaw:-20,pitch:26},state:'Still at the end of Green Lane North.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Plumstead Road and in Heath Road opposite know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Plumstead Road, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Plumstead Road from the right at 30 mph was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Plumstead Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming up Plumstead Road East, and anyone turning out of Heath Road opposite.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Plumstead Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and the crossroads was clear.'
        }
      ]
    },
    {
      id:'dussindale-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Dussindale Drive, the signal crossing by Roundhead Court',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-331,374.6),
      // (Set going as the car comes along Dussindale Drive, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'dussindale-pedestrian',at:p(-331,374.6),delay:0}],
      lights:p(-417.3,421.5),
      endAt:p(-434.2,435.2),
      // The crossing, the approach to it, and Dussindale Drive past it.
      quiet:[{x:-420,z:423,radius:16},{x:-395,z:408,radius:18},{x:-442,z:440,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-388.4,404.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-411.6,419.5)},lights:'red',when:{actor:'dussindale-pedestrian',at:p(-420.5,421.7)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-411.6,419.5)},lights:'red',when:{actor:'dussindale-pedestrian',at:p(-422.3,419)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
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
              message:'The lights at the crossing were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights at the crossing were red, with someone crossing.'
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
      id:'dussindale-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Dussindale Drive at the Yarmouth Road mini-roundabout, left on to Yarmouth Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-606.9,846.4),
      // (Set going as the car comes down Dussindale Drive, so it is there whatever held the car up at the lights.)
      starts:[{actor:'mini-car',at:p(-606.9,846.4),delay:0}],
      endAt:p(-576.4,962.2),
      // The zebra and the mini-roundabout, Yarmouth Road to the right, where the yellow car comes from, and Yarmouth Road
      // to the left, where it and the car go. (Yarmouth Road to the left wider: with Skip ahead, a car coming along it from
      // the east and turning up Dussindale Drive met the yellow car on the mini-roundabout.)
      quiet:[{x:-603,z:921,radius:10},{x:-606,z:960,radius:20},{x:-632,z:982,radius:24},{x:-570,z:964,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-600.5,936.1)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-600.5,950.7)},when:{actor:'mini-car',at:p(-624,974)},frame:{yaw:-50,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-600.5,950.7)},when:{actor:'mini-car',at:p(-576.3,962.2)},frame:{yaw:10,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to turn left at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for Yarmouth Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming along Yarmouth Road, on your right, was going over the mini-roundabout, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car on Yarmouth Road, on your right, was coming over the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went over. Look right again, along Yarmouth Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone on along Yarmouth Road and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone on along Yarmouth Road ahead of you.'
        }
      ]
    },
    {
      id:'yarmouth-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Yarmouth Road at the Yarmouth Road roundabout, first exit, on to Broadland Way',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(522,1154.4),
      // (Set going as the car comes along Yarmouth Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'yarmouth-car',at:p(522,1154.4),delay:0}],
      endAt:p(644.1,1126.9),
      // The entry, the roundabout's west and south sides, where the blue car comes round from the A47, its way in, Broadland
      // Way, where the car goes, and Maple Way, where the blue car goes.
      quiet:[{x:617,z:1158,radius:12},{x:630,z:1190,radius:18},{x:655,z:1205,radius:16},{x:683,z:1228,radius:18},{x:640,z:1132,radius:16},{x:690,z:1150,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(591.5,1162.5)},frame:{yaw:0,pitch:22},state:'On Yarmouth Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(616.8,1158.2)},when:{actor:'yarmouth-car',at:p(628.8,1191.4)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(616.8,1158.2)},when:{actor:'yarmouth-car',at:p(687.1,1147.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Broadland Way.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:SPEED_UP}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Broadland Way.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right, here from the A47.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the roundabout from the A47, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from the A47, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Maple Way and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Maple Way.'
        }
      ]
    }
  ]
},BEFORE));
