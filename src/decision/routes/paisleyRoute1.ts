import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BURNBRAE_CAR,CYCLIST,EXIT_CAR,GRIFFIN_CAR,LINWOOD_CAR,ONCOMING_CAR,PEGASUS_CAR} from './paisleyRoute1Paths';

/**
 * Paisley, Linwood Road and Griffin Avenue: eight challenges from the test centre on West Avenue: left out of the test
 * centre on to West Avenue, Linwood Road (the A761) east, right (the third exit) at its roundabout with Burnbrae Drive,
 * Burnbrae Drive and Hillhead Drive (pulling up and moving off), back up Burnbrae Drive, ahead (the second exit) at the
 * same roundabout on to Saturn Avenue, left (the first exit) at the Griffin Avenue roundabout, Griffin Avenue, left (the
 * first exit) at the Pegasus Avenue roundabout, Pegasus Avenue south and West Avenue, and right into the test centre.
 * Chosen from the map and the published evidence (content/packs/paisley/ROUTES.md). Scene paisley-route-1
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
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the fences and parked vans along West Avenue hide the road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-297.7,-44.3)},when:{actor:'exit-car',at:p(-312.8,-16.8)},frame:{yaw:-50,pitch:40,shift:2},
    state:'At the end of the test centre\'s way out.'}},
  // (At the line: the island and the bend of the entry hide the traffic coming round until there.)
  'linwood-burnbrae-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-11.5,-10.4)},when:{actor:'burnbrae-car',at:p(-22.7,6.9)},frame:{yaw:-50,pitch:28,shift:2},
    state:'At the give way line of the roundabout at Burnbrae Drive.'}},
  // (At the line: the island and the bend of the entry hide the traffic coming round until there.)
  'burnbrae-saturn-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-22.7,30.4)},when:{actor:'linwood-car',at:p(-1.9,35.8)},frame:{yaw:-40,pitch:28,shift:2},
    state:'At the give way line of the roundabout at Burnbrae Drive.'}},
  // (At the line: the island and the bend of the entry hide the traffic coming round until there.)
  'griffin-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(138.2,-171.2)},when:{actor:'griffin-car',at:p(158.5,-170.2)},frame:{yaw:-40,pitch:28,shift:2},
    state:'At the give way line of the Griffin Avenue roundabout.'}},
  // (At the line: the island and the bend of the entry hide the traffic coming round until there.)
  'pegasus-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-187.5,-448.8)},when:{actor:'pegasus-car',at:p(-187.4,-471.0)},frame:{yaw:-60,pitch:22,shift:2},
    state:'At the give way line of the Pegasus Avenue roundabout.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'test-centre-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-287.5,-46.1)},when:{actor:'oncoming-car',at:p(-312.8,-16.8)},frame:{yaw:-20,pitch:22,shift:-2},
    state:'Waiting on West Avenue to turn right into the test centre.'}}
};

export const PAISLEY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'paisley-1',
  title:'Paisley: Linwood Road and Griffin Avenue',
  scene:'paisley-route-1',
  briefing:'Paisley, Linwood Road and Griffin Avenue: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-349.54,z:-84.46,headingDeg:127.52},
  // The test centre's way out, West Avenue, its roundabout, Linwood Road east, the Burnbrae Drive roundabout, Burnbrae
  // Drive, Hillhead Drive round to Burnbrae Drive, the roundabout again, Saturn Avenue, the Griffin Avenue roundabout,
  // Griffin Avenue, the Pegasus Avenue roundabout, Pegasus Avenue, West Avenue's roundabout and back into the test centre.
  through:pts([[-321,-61],[-262,-82],[-150,-100],[-9,42],[-14,93],[40,140],[86,176],[62,221],[18,268],[-54,309],[-89,353],[-141,313],[-69,215],[-4,122],[-28,48],[29,-15],[90,-102],[100,-250],[-53,-346],[-182,-447],[-252,-378],[-246,-317],[-185,-215],[-239,-113],[-294,-40],[-335,-70]]),
  // Pulled in to the kerb on Hillhead Drive, well past Rootes Place (never opposite a junction) and before the next corner: room for the cyclist to pass.
  // (And kept to the left of the splitter island at West Avenue's entry to its roundabout, and wide of the kerb at the
  // corner from Burnbrae Drive into the road to Hillhead Drive. Off the roundabout into West Avenue it goes
  // between the kerb's corner and the island's bollard; and on Pegasus Avenue it keeps left at the bend.)
  shifts:[{from:p(-53.2,309.8),to:p(-68.2,330.0),left:.5},{from:p(-244.9,-105.9),to:p(-234.2,-120.4),left:.9},{from:p(-4.0,109.6),to:p(7.8,120.2),left:-.8},
    {from:p(-234.8,-115.3),to:p(-236.7,-113),left:.52},{from:p(-249,-323),to:p(-241,-311),left:.2}],
  actors:[
    {id:'exit-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(EXIT_CAR)},
    {id:'burnbrae-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(BURNBRAE_CAR)},
    // Behind the car down Hillhead Drive, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'linwood-car',name:'black car',colour:'#1f2328',speed:10,path:pts(LINWOOD_CAR)},
    {id:'griffin-car',name:'green car',colour:'#15803d',speed:11,path:pts(GRIFFIN_CAR)},
    {id:'pegasus-car',name:'white car',colour:'#e5e7eb',speed:10,path:pts(PEGASUS_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre, emerging left',
      where:'Out of the test centre, left on to West Avenue',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-348.0,-83.2),
      starts:[{actor:'exit-car',at:p(-348.0,-83.2),delay:0}],
      endAt:p(-278.5,-62.6),
      // The way out's mouth, West Avenue to the right (south-west), where the orange car comes from, and to the north-east, where it and the car go.
      quiet:[{x:-294,z:-40,radius:14},{x:-312.8,z:-16.8,radius:20},{x:-277.3,z:-64.1,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-316.2,-58.8)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-297.7,-44.3)},when:{actor:'exit-car',at:p(-312.8,-16.8)},frame:{yaw:-70,pitch:30},state:'At the end of the test centre\'s way out.'},
        clear:{pause:{kind:'stop',at:p(-297.7,-44.3)},when:{actor:'exit-car',at:p(-273.7,-68.7)},frame:{yaw:-30,pitch:30},state:'Still at the end of the way out.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on West Avenue knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car was coming along West Avenue from the right, close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'Edging out put the car\'s nose into the orange car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along West Avenue from the right was close, in the lane you were turning into.'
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
              message:'The orange car had gone by and West Avenue was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the orange car had gone by and West Avenue was clear both ways.'
        }
      ]
    },
    {
      id:'linwood-burnbrae-roundabout',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'Linwood Road at the Burnbrae Drive roundabout, the third exit, on to Burnbrae Drive',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-68.4,-47.1),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'burnbrae-car',at:p(-68.4,-47.1),delay:0}],
      endAt:p(-20.3,52.0),
      // (And until the next one's are kept: nose to nose at the corner off Burnbrae Drive, or at the one into Hillhead Drive, neither car could go on.)
      quietUntil:p(88,183),
      // The entry, the roundabout, Burnbrae Drive, where the red car comes from, and Burnbrae Drive, where the car goes.
      quiet:[{x:-11.5,z:-10.4,radius:14},{x:-7.6,z:-8.3,radius:20},{x:-23.3,z:9.8,radius:18},{x:-20.3,z:52.0,radius:16},{x:8,z:122,radius:28},{x:16,z:264,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-34.6,-21.2)},frame:{yaw:0,pitch:22},state:'On Linwood Road, the roundabout at Burnbrae Drive ahead.'},
        line:{pause:{kind:'stop',at:p(-11.5,-10.4)},when:{actor:'burnbrae-car',at:p(-22.7,6.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-11.5,-10.4)},when:{actor:'burnbrae-car',at:p(15.1,-16.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the approach: you are going round past the first exits, to the third, on to Burnbrae Drive.'}},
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
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car was coming round from Burnbrae Drive, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Burnbrae Drive, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-right','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off up Saturn Avenue and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off up Saturn Avenue.'
        }
      ]
    },
    {
      id:'hillhead-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Hillhead Drive, on the straight past Rootes Place',
      instruction:'Pull up on the left at a convenient place, please.',
      // (Past the road on the left before it, or it seemed to mean that one.)
      instructAt:p(-17.8,266.0),
      starts:[{actor:'cyclist',at:p(8.0,260.5),delay:0}],
      selfCancel:false,
      endAt:p(-68.2,330.0),
      // The pull-up, Hillhead Drive behind it with its bend and the road in, and the three corners before that (nose to nose there, neither car could go on).
      quiet:[{x:-68.2,z:330,radius:34},{x:-4.3,z:253.0,radius:18},{x:16,z:264,radius:36},{x:51,z:137,radius:20},{x:86,z:178,radius:24},{x:76,z:214,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-53.2,309.8)},frame:{yaw:-15,pitch:28},state:'On Hillhead Drive.'},
        stopped:{pause:{kind:'stop',at:p(-68.2,330.0)},frame:{yaw:-15,pitch:28},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop: on the straight, clear of the bend and the side roads.'}},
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
      id:'hillhead-move-off',
      turn:'right',
      title:'Moving off',
      where:'Hillhead Drive, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-68.2,330.0),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(8.0,260.5),delay:0}],
      endAt:p(-80.7,345.4),
      quiet:[{x:-68.2,z:330,radius:40},{x:-4.3,z:253.0,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-68.2,330.0)},when:{actor:'cyclist',at:p(-57.2,314.0)},frame:{yaw:-160,pitch:22,shift:2},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-68.2,330.0)},when:{actor:'cyclist',at:p(-89.6,356.0)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist was coming up Hillhead Drive beside you, in your blind spot. The examiner had to stop the car.'}},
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
              message:'The cyclist had gone by and Hillhead Drive was clear behind: this was the time to go.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'burnbrae-saturn-roundabout',
      title:'Roundabout, ahead (second exit)',
      where:'Burnbrae Drive at its roundabout with Linwood Road, the second exit, on to Saturn Avenue',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-20.3,85.1),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'linwood-car',at:p(-20.3,85.1),delay:0}],
      endAt:p(23.1,-21.1),
      // The entry, the roundabout, Linwood Road east, where the black car comes from, and Saturn Avenue, where the car goes.
      quiet:[{x:-22.7,z:30.4,radius:14},{x:-20.8,z:26.4,radius:20},{x:1.1,z:35.2,radius:18},{x:23.1,z:-21.1,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-28.9,55.1)},frame:{yaw:0,pitch:22},state:'On Burnbrae Drive, the roundabout with Linwood Road ahead.'},
        line:{pause:{kind:'stop',at:p(-22.7,30.4)},when:{actor:'linwood-car',at:p(-1.9,35.8)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-22.7,30.4)},when:{actor:'linwood-car',at:p(-29.6,3.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signalled left too soon',
              message:'Going ahead, signal left only once you have passed the exit before yours: signalled now, it says you are taking the first exit.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Slow down for the roundabout: you may have to give way to traffic coming round from the right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car was coming round from Linwood Road east, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'Edging out put the car in the black car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Linwood Road east, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Linwood Road west and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Linwood Road west.'
        }
      ]
    },
    {
      id:'griffin-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Saturn Avenue at the Griffin Avenue roundabout, the first exit, on to Griffin Avenue',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(96.3,-112.5),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'griffin-car',at:p(125.3,-146.8),delay:0}],
      endAt:p(125.7,-207.0),
      // The entry, the roundabout, Griffin Avenue south-east, where the green car comes from, and Griffin Avenue, where the car goes.
      quiet:[{x:138.2,z:-171.2,radius:14},{x:139.1,z:-175.6,radius:20},{x:161.5,z:-170.0,radius:18},{x:195,z:-153,radius:34},{x:125.7,z:-207.0,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(129.8,-153.5)},frame:{yaw:0,pitch:22},state:'On Saturn Avenue, the roundabout with Griffin Avenue ahead.'},
        line:{pause:{kind:'stop',at:p(138.2,-171.2)},when:{actor:'griffin-car',at:p(158.5,-170.2)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(138.2,-171.2)},when:{actor:'griffin-car',at:p(132.7,-199.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach: you are taking the first exit, on to Griffin Avenue.'}},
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
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car was coming round from Griffin Avenue south-east, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'Edging out put the car in the green car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Griffin Avenue south-east, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off along Griffin Avenue and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off along Griffin Avenue.'
        }
      ]
    },
    {
      id:'pegasus-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Griffin Avenue at the Pegasus Avenue roundabout, the first exit, on to Pegasus Avenue',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-139.7,-412.4),
      // (Set going a little after the direction is given: whoever went round just ahead of the car has left the roundabout by then.)
      starts:[{actor:'pegasus-car',at:p(-139.7,-412.4),delay:5}],
      endAt:p(-213.0,-432.4),
      // The entry, the roundabout, Pegasus Avenue north, where the white car comes from, and Pegasus Avenue, where the car goes.
      quiet:[{x:-187.5,z:-448.8,radius:14},{x:-191.9,z:-449.4,radius:34},{x:-186.4,z:-473.9,radius:24},{x:-214,z:-478,radius:24},{x:-213.0,z:-432.4,radius:16},{x:-186,z:-208,radius:18},
        // (The side road on Pegasus Avenue's bend: a car out of it went slowly ahead of the white car, which touched it at the next corner.)
        {x:-268,z:-333.2,radius:7}],
      // (And until it is round the next corner: stopped there for a bus coming round, the car had the one behind drive up beside it.)
      quietUntil:p(-187,-175),
      place:{
        approach:{pause:{kind:'moving',at:p(-165.9,-435.9)},frame:{yaw:0,pitch:22},state:'On Griffin Avenue, the roundabout with Pegasus Avenue ahead.'},
        line:{pause:{kind:'stop',at:p(-187.5,-448.8)},when:{actor:'pegasus-car',at:p(-187.4,-471.0)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-187.5,-448.8)},when:{actor:'pegasus-car',at:p(-210.7,-435.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach: you are taking the first exit, on to Pegasus Avenue.'}},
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
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car was coming round from Pegasus Avenue north, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car in the white car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from Pegasus Avenue north, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone off down Pegasus Avenue and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone off down Pegasus Avenue.'
        }
      ]
    },
    {
      id:'test-centre-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'West Avenue, right into the test centre',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(-257.3,-88.8),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(-257.3,-88.8),delay:0}],
      endAt:p(-314.5,-53.9),
      // The junction, West Avenue ahead, where the grey car comes from, and the test centre's way in.
      quiet:[{x:-294,z:-40,radius:14},{x:-312.8,z:-16.8,radius:18},{x:-310.6,z:-50.8,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-270.1,-71.7)},frame:{yaw:0,pitch:20},state:'On West Avenue.'},
        centre:{pause:{kind:'stop',at:p(-287.5,-46.1)},when:{actor:'oncoming-car',at:p(-312.8,-16.8)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(-287.5,-46.1)},when:{actor:'oncoming-car',at:p(-276.8,-64.8)},frame:{yaw:-20,pitch:28},state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind and coming towards you knows you are turning into the test centre.'}},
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
              message:'The grey car coming along West Avenue towards you was close: turning across it forced it to brake hard. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only says you are there; others may take it as an invitation. Do not use it to give way or to ask for the way.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along West Avenue towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the test centre',
              message:'Look into the test centre before you turn: someone may be crossing its mouth or coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the test centre is clear, then turn: the grey car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
