import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CANNINGTON_CAR,CORPORATION_CAR,CYCLIST,MINI_CAR,PEASLEY_CAR,STANDISH_CAR} from './stHelensRoute4Paths';

/**
 * St Helens, Linkway and Chalon Way: eight challenges from the test centre on Navigation Road: right on to Pocket Nook
 * Street, left at the Standish Street lights into Atlas Street, Parr Street west, Peasley Cross roundabout on to Linkway
 * East, ahead at Cannington roundabout on to Linkway West, right at the Canal Street lights, ahead at the Chalon Way
 * mini-roundabout, Chalon Way (pulling up and moving off), Shaw Street, left on to Corporation Street, Hall Street, right
 * on to Standish Street, ahead at the lights on to Pocket Nook Street and left into Navigation Road. Chosen from the map
 * and the published evidence (content/packs/st-helens-liverpool/ROUTES.md). Scene st-helens-liverpool-route-4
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'standish-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(514,-493.4)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Pocket Nook Street, the Standish Street lights ahead. They are red.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'peasley-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(321.4,-58.6)},when:{actor:'peasley-car',at:p(298,-61)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Peasley Cross roundabout.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'cannington-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-2.4,417.9)},when:{actor:'cannington-car',at:p(-19,401)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Cannington roundabout.'}},
  // (At the line: the mini-roundabout's traffic from the right is in view only there.)
  'chalon-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-511.7,31.1)},when:{actor:'mini-car',at:p(-497,44)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Chalon Way mini-roundabout.'}},
  // (At the line: the buildings on the corner hide Corporation Street to the right until there.)
  'shaw-street-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(93,-198.1)},when:{actor:'corporation-car',at:p(116.4,-205.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the stop line at the end of Shaw Street.'}},
  // (At the line: the houses on the corner hide Standish Street to the right until there.)
  'hall-street-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(256.7,-522.2)},when:{actor:'standish-car',at:p(283.1,-528.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Hall Street.'}}
};

export const ST_HELENS_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'st-helens-liverpool-4',
  title:'St Helens: Linkway and Chalon Way',
  scene:'st-helens-liverpool-route-4',
  briefing:'St Helens, Linkway and Chalon Way: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:530.3,z:-565.2,headingDeg:117},
  // Navigation Road, Pocket Nook Street west, Atlas Street, Parr Street west, Peasley Cross, Linkway East, Cannington,
  // Linkway West, Chalon Way, Shaw Street, Corporation Street, Hall Street, Standish Street, Pocket Nook Street and Navigation Road.
  through:pts([[525,-492],[459,-502],[474,-455],[491,-349],[484,-241],[478,-200],[350,-110],[212,188],[145,299],[14,397],[-69,427],[-99,389],[-152,351],[-434,219],
    [-523,158],[-556,106],[-574,70],[-552,46],[-510,31],[-489,30],[-460,33],[-420,37],[-320,32],[-279,33],[-211,100],[-140,134],[-40,96],[-15,68],[18,17],
    [55,-20],[71,-115],[84,-162],[98,-209],[50,-212],[26,-214],[105,-308],[159,-369],[211,-449],[264,-533],[329,-519],[397,-498],[459,-502],[525,-492],
    [530,-540]]),
  shifts:[
    // Round the right turn from Canal Street on to Chalon Way West, kept off the traffic island on the inside of the turn.
    {from:p(-570.7,80.2),to:p(-566.1,57.3),left:1.0},
    // Pulled in to the kerb on Chalon Way West (room for the cyclist to pass).
    {from:p(-353.1,27.8),to:p(-303.3,31.9),left:0.4}],
  actors:[
    {id:'peasley-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(PEASLEY_CAR)},
    {id:'cannington-car',name:'green car',colour:'#16a34a',speed:8,path:pts(CANNINGTON_CAR)},
    {id:'mini-car',name:'red car',colour:'#dc2626',speed:7,path:pts(MINI_CAR)},
    // Behind the car along Chalon Way West, past it at the kerb, and on towards Chalon Way East.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'corporation-car',name:'white van',colour:'#e5e7eb',speed:8,path:pts(CORPORATION_CAR)},
    {id:'standish-car',name:'grey car',colour:'#6b7280',speed:8,path:pts(STANDISH_CAR)}
  ],
  challenges:[
    {
      id:'standish-lights',
      turn:'left',
      title:'Leaving the test centre: traffic lights, left turn',
      where:'Pocket Nook Street, left at the Standish Street lights into Atlas Street',
      instruction:'When you\'re ready, drive out of the test centre and turn right, then at the end of the road turn right, and at the traffic lights turn left, please.',
      instructAt:p(530.3,-565.2),
      starts:[],
      lights:p(478.5,-500.9),lightsAll:true,
      endAt:p(474.1,-463),
      // The Standish Street lights, Standish Street ahead, and Atlas Street, where the car goes.
      quiet:[{x:472,z:-494,radius:20},{x:474,z:-463,radius:16},{x:440,z:-498,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(514,-493.4)},lights:'red',frame:{yaw:0,pitch:22},state:'On Pocket Nook Street, the Standish Street lights ahead.'},
        line:{pause:{kind:'stop',at:p(488.4,-497.8)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(488.4,-497.8)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with people crossing at the junction. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing over Atlas Street and your left mirror for a cyclist before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Check the crossing and your left side, then turn left: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'peasley-roundabout',
      title:'Roundabout, second exit',
      where:'Parr Street at Peasley Cross roundabout, second exit, on to Linkway East',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(387.6,-127.7),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'peasley-car',at:p(387.6,-127.7),delay:0}],
      endAt:p(291.6,16.8),
      // The entry from Parr Street (not the roundabout itself, where the blue car comes round).
      quiet:[{x:330,z:-85,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(347.1,-98.7)},frame:{yaw:0,pitch:22},state:'On Parr Street, Peasley Cross roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(321.4,-58.6)},when:{actor:'peasley-car',at:p(298,-61)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(321.4,-58.6)},when:{actor:'peasley-car',at:p(342.2,-27.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A left signal on the approach says you are taking the first exit, into Peasley Cross Lane. Taking the second, signal left only once you pass it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A right signal says you are going round past the exit ahead. Going ahead, give no signal on the approach.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round from Linkway East, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Linkway East, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off into Peasley Cross Lane and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off into Peasley Cross Lane.'
        }
      ]
    },
    {
      id:'cannington-roundabout',
      title:'Roundabout, ahead',
      where:'Linkway East at Cannington roundabout, ahead on to Linkway West',
      instruction:'At the roundabout, follow the road ahead, please.',
      instructAt:p(34.3,385.4),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'cannington-car',at:p(34.3,385.4),delay:0}],
      endAt:p(-96.9,393),
      // The entry from Linkway East.
      quiet:[{x:5,z:410,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(9.3,401.8)},frame:{yaw:0,pitch:22},state:'On Linkway East, Cannington roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-2.4,417.9)},when:{actor:'cannington-car',at:p(-19,401)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-2.4,417.9)},when:{actor:'cannington-car',at:p(-7.3,465)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A left signal on the approach says you are taking an earlier exit. Going ahead, signal left only once you pass the exit before yours.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A right signal says you are going round past the exit ahead. Going ahead, give no signal on the approach.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round from Linkway West, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Linkway West, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off down James Roby Way and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off down James Roby Way.'
        }
      ]
    },
    {
      id:'chalon-mini',
      title:'Mini-roundabout, ahead',
      where:'Chalon Way West, ahead at the mini-roundabout by Water Street',
      instruction:'At the traffic lights, turn right, then at the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-551.6,116.9),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-551.6,116.9),delay:0}],
      endAt:p(-478.6,23.9),
      // The entry from the west (not the mini-roundabout itself, where the red car comes round), and the Canal Street junction the car turns right at to get there: with traffic, pattern 14, a car coming the other way through it and the car held each other up.
      quiet:[{x:-525,z:35,radius:10},{x:-575,z:70,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-542.7,42.2)},frame:{yaw:0,pitch:22},state:'On Chalon Way West, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-511.7,31.1)},when:{actor:'mini-car',at:p(-497,44)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-511.7,31.1)},when:{actor:'mini-car',at:p(-504.4,16.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A left signal says you are turning into Water Street. Going ahead along Chalon Way, give no signal on the approach.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A right signal says you are going round past the exit ahead. Going ahead, give no signal on the approach.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the mini-roundabout',
              message:'Approach a mini-roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round from Chalon Way to the right, going into Water Street, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Chalon Way to the right, going into Water Street, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone into Water Street and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone into Water Street.'
        }
      ]
    },
    {
      id:'chalon-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Chalon Way West, on the straight before Chalon Way East',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-353.1,27.8),
      // (Set going as the direction is given, behind the car.)
      starts:[{actor:'cyclist',at:p(-353.1,27.8),delay:0}],
      endAt:p(-303.3,31.9),
      selfCancel:false,
      // The pull-up (not the road behind, where the cyclist comes from: traffic stopped short of it held the cyclist up).
      quiet:[{x:-303,z:32,radius:34}],
      place:{
        approach:{pause:{kind:'moving',at:p(-323.3,30.3)},frame:{yaw:-15,pitch:28},state:'On Chalon Way West at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-303.3,31.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, clear of the car park entrance behind you.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of the car park entrance behind you could not see past you.'}},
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
      id:'chalon-move-off',
      turn:'right',
      title:'Moving off',
      where:'Chalon Way West, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-303.3,31.9),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-353.1,27.8),delay:0}],
      endAt:p(-247.3,44.2),
      quiet:[{x:-303,z:32,radius:40},{x:-247,z:44,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-303.3,31.9)},when:{actor:'cyclist',at:p(-310.3,33.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-303.3,31.9)},when:{actor:'cyclist',at:p(-258.1,35.4)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Chalon Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'shaw-street-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Shaw Street, left on to Corporation Street',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(81.8,-152.5),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'corporation-car',at:p(81.8,-152.5),delay:0}],
      endAt:p(41.6,-211),
      // Shaw Street behind the car only: traffic held short of Corporation Street would wait there for the car, and the car for it (with Skip ahead, 77 s).
      quiet:[{x:90,z:-172,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(86,-172.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Shaw Street.'},
        line:{pause:{kind:'stop',at:p(93,-198.1)},when:{actor:'corporation-car',at:p(116.4,-205.8)},frame:{yaw:-60,pitch:30},state:'At the stop line at the end of Shaw Street.'},
        clear:{pause:{kind:'stop',at:p(93,-198.1)},when:{actor:'corporation-car',at:p(78.5,-208.4)},frame:{yaw:-20,pitch:30},state:'Still at the stop line at the end of Shaw Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Corporation Street knows where you are going.'}},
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
              message:'Look right first: the white van coming along Corporation Street from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van coming along Corporation Street from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white van\'s way',
              message:'Edging out put the car\'s nose into the white van\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white van coming along Corporation Street from the right, in the lane you were joining was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white van went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone by and Corporation Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white van had gone by and Corporation Street was clear.'
        }
      ]
    },
    {
      id:'hall-street-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Hall Street, right on to Standish Street',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(222.2,-466),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'standish-car',at:p(222.2,-466),delay:0}],
      endAt:p(304.5,-527.1),
      // Hall Street behind the car only (nothing held in Standish Street, where traffic would wait for the car and the car for it).
      quiet:[{x:245,z:-505,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(243.3,-500)},frame:{yaw:0,pitch:22},state:'Approaching the end of Hall Street.'},
        line:{pause:{kind:'stop',at:p(256.7,-522.2)},when:{actor:'standish-car',at:p(283.1,-528.1)},frame:{yaw:-60,pitch:30},state:'At the end of Hall Street.'},
        clear:{pause:{kind:'stop',at:p(256.7,-522.2)},when:{actor:'standish-car',at:p(248.6,-537.7)},frame:{yaw:-20,pitch:30},state:'Still at the end of Hall Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Standish Street knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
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
              message:'Look right first: the grey car coming along Standish Street from the right was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming along Standish Street from the right was close, in the near lane, the one you cross. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car\'s nose into the grey car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming along Standish Street from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Standish Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the grey car had gone by and Standish Street was clear.'
        }
      ]
    }
  ]
},BEFORE));
