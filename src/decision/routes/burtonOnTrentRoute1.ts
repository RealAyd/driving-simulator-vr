import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {A5121_CAR,CYCLIST,FOURTH_CAR,ONCOMING_CAR,PARK_CAR,SHOBNALL_CAR} from './burtonOnTrentRoute1Paths';

/**
 * Burton on Trent, Wellington Road and Parkway: eight challenges from the test centre on Wellington Park: the third exit
 * at the Wellington Park roundabout on the way out, right at the Wellington Road lights with someone crossing, ahead at
 * the Shobnall Road and Parkway roundabout, pulling up and moving off on Parkway, ahead at the Fourth Avenue roundabout,
 * left at the Wellington Road roundabout, and right at the test centre crossroads back into Wellington Park.
 * Chosen from the map and the published evidence (content/packs/burton-on-trent/ROUTES.md). Scene
 * burton-on-trent-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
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
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the garden centre's hedge hides Wellington Park's way in until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-51.7,615.3)},when:{actor:'park-car',at:p(-65.5,617.5)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Wellington Park roundabout.'}},
  'park-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-172.2,532.3)},lights:'red',when:{actor:'park-pedestrian',at:p(-196.7,498.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Wellington Park, the Wellington Road lights just ahead, at red.'}},
  // (At the line: the planting on the island hides the traffic coming round until there.)
  'shobnall-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(467.8,-600.5)},when:{actor:'shobnall-car',at:p(460.7,-617)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Parkway roundabout.'}},
  'fourth-avenue-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-163.8,-216.5)},when:{actor:'fourth-car',at:p(-174.5,-206.9)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Fourth Avenue roundabout.'}},
  'wellington-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-606.5,456.5)},when:{actor:'a5121-car',at:p(-621.1,456.5)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Wellington Road roundabout.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'park-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-216.7,485.1)},when:{actor:'oncoming-car',at:p(-181.2,469.9)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting in the junction on Wellington Road to turn right into Wellington Park. The lights are green.'}}
};

export const BURTON_ON_TRENT_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'burton-on-trent-1',
  title:'Burton on Trent: Wellington Road and Parkway',
  scene:'burton-on-trent-route-1',
  briefing:'Burton on Trent, Wellington Road and Parkway: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:33.0,z:497.8,headingDeg:216.9},
  // The test centre's yard and its way out, the Wellington Park roundabout, Wellington Park to the Wellington Road lights,
  // Wellington Road north-east to the Shobnall Road roundabout, Shobnall Road west to the Parkway roundabout, Parkway
  // south-west through the Callister Way, Fourth Avenue and Third Avenue roundabouts to the Wellington Road roundabout,
  // Wellington Road east to the test centre crossroads, Wellington Park, the roundabout, and the way back in.
  through:pts([[-31.1,580.0],[-129.9,576.9],[-206.4,483.4],[-184.6,464.7],[336.9,-202.1],[527.7,-462.2],[580.4,-526.2],[529.5,-588.7],[418.9,-594.9],[219.9,-629.5],[-78.7,-424.8],[-93.8,-375.7],[-130.6,-300.3],[-327.6,38.5],[-589.5,340.3],[-583.0,478.2],[-409.6,508.5],[-206.4,483.4],[-129.9,576.9],[-0.5,539.7],[24.2,507.2]]),
  shifts:[
    // Round the small Wellington Park roundabout to the third exit: kept in from the kerb on the way off (the car ran
    // wide on to the pavement there).
    {from:p(-66.1,634.8),to:p(-73.4,626.3),left:-1.4},
    {from:p(-76.1,613),to:p(-82.4,608),left:.6},
    // Back in to the roundabout from Wellington Park: out from the bollard on its splitter (with traffic, waiting at
    // the line, the car touched it).
    {from:p(-79.3,607.4),to:p(-73.9,611.8),left:.35},
    // Right out of Wellington Park at the lights: along the way across between the carriageways to its end before
    // turning on to Wellington Road (the line cut the corner of the middle island).
    {from:p(-204,485.3),to:p(-203.9,477.4),left:1.2},
    // Right into Wellington Park at the lights: round the corner of the middle island, not across it.
    {from:p(-218.8,487.6),to:p(-209.6,485.3),left:1.1},
    // Parkway's splitter islands at the Fourth Avenue roundabout (in and out) and the Third Avenue roundabout (in): out
    // from the bollards on their noses.
    {from:p(-162.9,-225.3),to:p(-163.9,-210.6),left:.8},
    {from:p(-170.9,-178.9),to:p(-178,-169),left:.8},
    {from:p(-507.4,216.7),to:p(-518.1,228.5),left:.8}
  ],
  // (No pull-in to the kerb for the stop on Parkway: the car stops in its lane, and the cyclist goes out round it.)
  actors:[
    {id:'park-car',name:'white car',colour:'#e5e7eb',speed:7,path:pts(PARK_CAR)},
    // On the signal crossing over Wellington Park at the lights, from the pavement on the car's left across to the far one.
    {id:'park-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-198.3,499.6],[-196.7,498.4],[-194.6,497],[-192.6,495.5],[-190.9,494.4],[-188.9,492.9]])},
    {id:'shobnall-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(SHOBNALL_CAR)},
    // Along Parkway from behind the car stopped in its lane, past it, and on south-west.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'fourth-car',name:'red car',colour:'#dc2626',speed:8,path:pts(FOURTH_CAR)},
    {id:'a5121-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(A5121_CAR)},
    {id:'oncoming-car',name:'black car',colour:'#1f2328',speed:11,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre, roundabout',
      where:'The way out of the test centre at the Wellington Park roundabout, third exit on to Wellington Park',
      instruction:'When you\'re ready, drive on. At the roundabout, take the third exit, please.',
      instructAt:p(33.0,497.8),
      starts:[{actor:'park-car',at:p(33.0,497.8),delay:0}],
      endAt:p(-81.6,608.6),
      quiet:[{x:-62,z:627,radius:18},{x:-92,z:598,radius:26},{x:-38,z:641,radius:18},{x:-45,z:605,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-29.8,580.7)},frame:{yaw:0,pitch:22},state:'On the way out of the test centre, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-51.7,615.3)},when:{actor:'park-car',at:p(-65.5,617.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-51.7,615.3)},when:{actor:'park-car',at:p(-42.9,638.8)},frame:{yaw:-15,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Wellington Park, is the third, past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, into the garden centre: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is past 12 o\'clock. The roundabout is small, so keep to the left on the way in.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming round the roundabout from Wellington Park, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from Wellington Park, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone off into the garden centre and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone off into the garden centre. Keep the right signal on until you pass Maple Way, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'park-lights',
      turn:'right',
      title:'Pedestrian crossing at the lights, right turn',
      where:'Wellington Park at the Wellington Road lights, right on to Wellington Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-122.7,583.0),
      starts:[{actor:'park-pedestrian',at:p(-160.8,550.0),delay:0}],
      lights:p(-192.2,501.3),
      endAt:p(-179.3,460.9),
      quiet:[{x:-194,z:497,radius:16},{x:-178,z:524,radius:20},{x:-205,z:480,radius:22},{x:-175,z:462,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-172.2,532.3)},lights:'red',frame:{yaw:0,pitch:24},state:'On Wellington Park, the Wellington Road lights ahead, at red.'},
        line:{pause:{kind:'stop',at:p(-189.6,505.2)},lights:'red',when:{actor:'park-pedestrian',at:p(-194.6,497.0)},frame:{yaw:0,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-189.6,505.2)},lights:'red',when:{actor:'park-pedestrian',at:p(-188.9,492.9)},frame:{yaw:0,pitch:30},state:'Still at the lights.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','slow-down','speed-up','horn'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Wellington Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','slow-down'],['mirror-right','mirror-interior','signal-right','slow-down']],
          next:{then:'line'},
          explain:'Interior and right mirrors, signal right, then slow down: the lights were red, with someone crossing.'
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
          buttons:['look-right','look-left','mirror-interior','mirror-right','give-way','go'],
          neutral:['mirror-interior','mirror-right'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across Wellington Park.'
        }
      ]
    },
    {
      id:'shobnall-roundabout',
      title:'Roundabout, ahead',
      where:'Shobnall Road at the Parkway roundabout, second exit on to Parkway',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(582.3,-555.7),
      starts:[{actor:'shobnall-car',at:p(582.3,-555.7),delay:0}],
      endAt:p(415.0,-594.6),
      quiet:[{x:448,z:-609,radius:26},{x:432,z:-640,radius:24},{x:438,z:-578,radius:20},{x:412,z:-597,radius:16},{x:480,z:-601,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(493.5,-600.2)},frame:{yaw:0,pitch:22},state:'On Shobnall Road at 30 mph, the Parkway roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(467.8,-600.5)},when:{actor:'shobnall-car',at:p(460.7,-617)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(467.8,-600.5)},when:{actor:'shobnall-car',at:p(441.3,-578.6)},frame:{yaw:-15,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past Parkway, back along Shobnall Road: the drivers waiting to come on would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror, and no signal on the way in for the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round the roundabout from Shobnall Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Shobnall Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off into Bass Cottages and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off into Bass Cottages. Signal left once you pass Bass Cottages, the exit before yours.'
        }
      ]
    },
    {
      id:'parkway-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Parkway, between the Shobnall Road and Callister Way roundabouts',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(287.7,-616.7),
      starts:[],
      selfCancel:false,
      endAt:p(148.8,-625.4),
      quiet:[{x:149,z:-625,radius:40},{x:190,z:-628,radius:34}],
      place:{
        approach:{pause:{kind:'moving',at:p(198.7,-628.0)},frame:{yaw:-15,pitch:28},state:'On Parkway at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(148.8,-625.4)},frame:{yaw:20,pitch:30},state:'Stopped at the side of the road.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and driveways.'}},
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
      id:'parkway-move-off',
      turn:'right',
      title:'Moving off',
      where:'Parkway, from the side of the road',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(148.8,-625.4),
      starts:[{actor:'cyclist',at:p(148.8,-625.4),delay:0}],
      endAt:p(114.6,-618.3),
      quiet:[{x:149,z:-625,radius:40},{x:190,z:-628,radius:34}],
      place:{
        check:{pause:{kind:'stop',at:p(148.8,-625.4)},when:{actor:'cyclist',at:p(164.7,-627.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the side of the road, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(148.8,-625.4)},when:{actor:'cyclist',at:p(120.4,-619.5)},frame:{yaw:-170,pitch:26},
          state:'Still stopped at the side of the road.'}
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
          accepted:[['mirror-interior','mirror-right','signal-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirrors, signal and blind spot, then wait: the cyclist was coming past.'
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
              message:'The cyclist had gone by, on along Parkway, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'fourth-avenue-roundabout',
      title:'Roundabout, ahead',
      where:'Parkway at the Fourth Avenue roundabout, second exit, on along Parkway',
      instruction:'At the roundabout, follow the road ahead, second exit, please.',
      instructAt:p(-121.3,-317.2),
      starts:[{actor:'fourth-car',at:p(-121.3,-317.2),delay:0}],
      endAt:p(-185.7,-154.9),
      quiet:[{x:-168,z:-195,radius:26},{x:-202,z:-207,radius:24},{x:-138,z:-178,radius:22},{x:-182,z:-162,radius:18},{x:-160,z:-232,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-157.6,-240.3)},frame:{yaw:0,pitch:22},state:'On Parkway at 30 mph, the Fourth Avenue roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-163.8,-216.5)},when:{actor:'fourth-car',at:p(-174.5,-206.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-163.8,-216.5)},when:{actor:'fourth-car',at:p(-144.5,-184.7)},frame:{yaw:-15,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past Parkway into Fourth Avenue: the drivers waiting to come on would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror, and no signal on the way in for the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round the roundabout from Fourth Avenue, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Fourth Avenue, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Sixth Avenue and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off along Sixth Avenue. Signal left once you pass Sixth Avenue, the exit before yours.'
        }
      ]
    },
    {
      id:'wellington-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Parkway at the Wellington Road roundabout, first exit on to Wellington Road',
      instruction:'At the roundabout, turn left, first exit, please.',
      instructAt:p(-571.9,304.2),
      starts:[{actor:'a5121-car',at:p(-571.9,304.2),delay:0}],
      endAt:p(-538.4,479.2),
      quiet:[{x:-626,z:485,radius:38},{x:-682,z:517,radius:28},{x:-572,z:480,radius:24},{x:-609,z:440,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-609.5,432.7)},frame:{yaw:0,pitch:22},state:'On Parkway, the Wellington Road roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-606.5,456.5)},when:{actor:'a5121-car',at:p(-621.1,456.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-606.5,456.5)},when:{actor:'a5121-car',at:p(-578.1,479.5)},frame:{yaw:10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past Wellington Road: the drivers waiting to come on would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: you are taking the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming round the roundabout from Wellington Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming round from Wellington Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone off east along Wellington Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the silver car had gone off east along Wellington Road, ahead of you.'
        }
      ]
    },
    {
      id:'park-right',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Wellington Road at the test centre crossroads, right into Wellington Park',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-440.5,497.5),
      starts:[{actor:'oncoming-car',at:p(-440.5,497.5),delay:0}],
      lights:p(-230.2,491.9),
      endAt:p(-182.4,512.2),
      quiet:[{x:-210,z:486,radius:24},{x:-172,z:460,radius:28},{x:-242,z:504,radius:24},{x:-193,z:500,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-283.3,514.3)},frame:{yaw:0,pitch:20},state:'On Wellington Road at 40 mph, the lights ahead on green.'},
        centre:{pause:{kind:'stop',at:p(-216.7,485.1)},when:{actor:'oncoming-car',at:p(-181.2,469.9)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(-216.7,485.1)},when:{actor:'oncoming-car',at:p(-236.9,503)},frame:{yaw:-40,pitch:32},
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
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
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
              message:'Green does not give you priority over oncoming traffic going ahead. The black car coming along Wellington Road towards you was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait in the junction: the black car coming along Wellington Road towards you was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Wellington Park',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Wellington Park, then go: the black car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
