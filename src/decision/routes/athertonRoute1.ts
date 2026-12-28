import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,EXIT_CAR,MINI_CAR,ONCOMING_CAR,RING_CAR,TALBOT_CAR} from './athertonRoute1Paths';

/**
 * Atherton (Manchester), Bag Lane and Wigan Road: eight challenges from the test centre on Gibfield Park Avenue: right
 * out of the test centre on to Gibfield Park Avenue, round its roundabout on to Bag Lane, ahead at the Nelson Street
 * mini-roundabout, right at the Gloucester Street lights, ahead (the second exit) at the Wigan Road roundabout, west
 * along Wigan Road (the A577) to the Talbot Roundabout (right, the fourth exit), pulling up and moving off on Gibfield
 * Park Way, and back by Gibfield Park Avenue, right into the test centre. Chosen from the map and the published evidence
 * (content/packs/atherton-manchester/ROUTES.md). Scene atherton-manchester-route-1 (OpenStreetMap). A practice route,
 * not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the parked cars and the hedge along Gibfield Park Avenue hide the road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-256,-309.8)},when:{actor:'exit-car',at:p(-223.5,-329.8)},frame:{yaw:-70,pitch:36,shift:-4},
    state:'At the end of the test centre\'s way out.'}},
  // (At the line: the houses on the corner hide Nelson Street to the right until there.)
  'nelson-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(204.9,-130.4)},when:{actor:'mini-car',at:p(218.1,-111.7)},frame:{yaw:-50,pitch:36,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'gloucester-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(435.1,23)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Gloucester Street lights on Bag Lane. They are red.'}},
  // (At the line: the island and the bend of the entry hide the traffic coming round until there.)
  'wigan-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(246.5,190.4)},when:{actor:'ring-car',at:p(226.8,194.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Wigan Road roundabout.'}},
  'talbot-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-289.7,385.2)},when:{actor:'talbot-car',at:p(-306.4,377.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Talbot Roundabout.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'test-centre-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-271.9,-315.8)},when:{actor:'oncoming-car',at:p(-231.7,-326.9)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'Waiting on Gibfield Park Avenue to turn right into the test centre.'}}
};

export const ATHERTON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'atherton-manchester-1',
  title:'Atherton (Manchester): Bag Lane and Wigan Road',
  scene:'atherton-manchester-route-1',
  briefing:'Atherton (Manchester), Bag Lane and Wigan Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-241.14,z:-265.25,headingDeg:341.16},
  // The test centre's way out, Gibfield Park Avenue and its roundabout, Bag Lane, the Nelson Street mini-roundabout,
  // the Gloucester Street lights, Gloucester Street, the Wigan Road roundabout, Wigan Road west, the Talbot Roundabout,
  // Gibfield Park Way north, its roundabout with Gibfield Park Avenue, and back into the test centre.
  through:pts([[-252,-312],[-60,-385],[0,-330],[218,-125],[440,55],[330,140],[150,215],[-260,370],[-367,300],[-420,-180],[-380,-280],[-262,-312],[-240,-268]]),
  // Pulled in to the kerb on Gibfield Park Way (no side roads along it here: room for the cyclist to pass).
  shifts:[{from:p(-415.7,139.3),to:p(-417.7,114.4),left:.5}],
  // (The roundabout with Gibfield Park Avenue, kept clear a little sooner: a car that came on just before went round outside the learner's, and once
  // level each waited for the other, 41 s.)
  clear:[{x:-439,z:-260,radius:30,from:p(-418.9,-73.4),to:p(-453.4,-255.7)}],
  actors:[
    {id:'exit-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(EXIT_CAR)},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:7,path:pts(MINI_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    {id:'talbot-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(TALBOT_CAR)},
    // Behind the car up Gibfield Park Way, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre, emerging right',
      where:'Out of the test centre, right on to Gibfield Park Avenue',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-241,-265.3),
      starts:[{actor:'exit-car',at:p(-241,-265.3),delay:0}],
      endAt:p(-231.6,-330.3),
      // The way out's mouth, Gibfield Park Avenue to the right (east), where the orange car comes from, and to the west,
      // where it goes.
      quiet:[{x:-258,z:-318,radius:14},{x:-225,z:-330,radius:20},{x:-190,z:-342,radius:18},{x:-295,z:-305,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-250.8,-293.6)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-256,-309.8)},when:{actor:'exit-car',at:p(-223.5,-329.8)},frame:{yaw:-70,pitch:30},state:'At the end of the way out.'},
        clear:{pause:{kind:'stop',at:p(-256,-309.8)},when:{actor:'exit-car',at:p(-299.8,-302.6)},frame:{yaw:-10,pitch:30},state:'Still at the end of the way out.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the way out, so the traffic on Gibfield Park Avenue knows where you are going.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car was coming along Gibfield Park Avenue from the right, close, in the near lane. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'Edging out put the car\'s nose into the orange car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Gibfield Park Avenue from the right was close, in the lane you were crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you pull out: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come along since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Gibfield Park Avenue was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: Gibfield Park Avenue was clear both ways.'
        }
      ]
    },
    {
      id:'nelson-mini',
      title:'Mini-roundabout, ahead',
      where:'Bag Lane at the Nelson Street mini-roundabout, ahead along Bag Lane',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(109.8,-193.8),
      // (Set going as the direction is given: paced to come to the mini-roundabout as the car stops at the line.)
      starts:[{actor:'mini-car',at:p(109.8,-193.8),delay:1.8}],
      endAt:p(244.1,-118.2),
      // The mini-roundabout, Nelson Street to the right, where the red car comes from, and Wood Street to the left,
      // where it goes.
      quiet:[{x:218,z:-125,radius:14},{x:221,z:-95,radius:14},{x:224,z:-150,radius:12},{x:250,z:-116,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(180.3,-139)},frame:{yaw:0,pitch:22},state:'On Bag Lane, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(204.9,-130.4)},when:{actor:'mini-car',at:p(218.1,-111.7)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(204.9,-130.4)},when:{actor:'mini-car',at:p(222,-145.7)},frame:{yaw:20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: you may have to give way to traffic from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up Nelson Street, on your right, was there first, going across in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone across.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up Nelson Street, on your right, was there first, going across in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come up Nelson Street since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone up Wood Street and nothing else was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the red car had gone up Wood Street.'
        }
      ]
    },
    {
      id:'gloucester-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Bag Lane, right at the Gloucester Street lights',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(395.8,-77.3),
      starts:[],
      lights:p(438.1,50.4),lightsAll:true,
      endAt:p(414.9,79.6),
      // The junction, Bag Lane south, whose traffic comes the other way, and Gloucester Street both ways.
      quiet:[{x:442,z:62,radius:22},{x:448,z:90,radius:16},{x:470,z:50,radius:16},{x:415,z:79,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(435.1,23)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Gloucester Street lights on Bag Lane.'},
        line:{pause:{kind:'stop',at:p(438.4,44.5)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(438.4,44.5)},lights:'red',frame:{yaw:20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Gloucester Street traffic crossing in front. The examiner had to stop the car.'}}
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
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look both ways along Gloucester Street for anyone late through the lights before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along Gloucester Street, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'wigan-roundabout',
      title:'Roundabout, ahead (second exit)',
      where:'Gloucester Street at the Wigan Road roundabout, the second exit, on to Wigan Road west',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(301.7,152.9),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(301.7,152.9),delay:0}],
      endAt:p(212.4,208.4),
      // The entry, the roundabout, Wigan Road west, where the black car comes from and the car goes, Prestwich Street,
      // and Wigan Road east, where the black car goes.
      quiet:[{x:230,z:202,radius:16},{x:200,z:204,radius:14},{x:172,z:201,radius:18},{x:220,z:172,radius:14},{x:258,z:216,radius:18},{x:290,z:232,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(255.1,182)},frame:{yaw:0,pitch:22},state:'On Gloucester Street, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(246.5,190.4)},when:{actor:'ring-car',at:p(226.8,194.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(246.5,190.4)},when:{actor:'ring-car',at:p(278.3,222.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'A left signal on the approach says you are taking the first exit, on to Wigan Road east: signal left only once you are past it.'}},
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
              message:'The black car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'Edging out put the car in the black car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Wigan Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Wigan Road and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Wigan Road.'
        }
      ]
    },
    {
      id:'talbot-roundabout',
      turn:'right',
      title:'Roundabout, turn right (fourth exit)',
      where:'Wigan Road at the Talbot Roundabout, the fourth exit, on to Gibfield Park Way',
      instruction:'At the roundabout, take the fourth exit, please.',
      instructAt:p(-206.1,330.5),
      // (Set going as the direction is given, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'talbot-car',at:p(-206.1,330.5),delay:0}],
      endAt:p(-336.3,358.3),
      // The entry, the roundabout, Gibfield Park Way, where the blue car comes from and the car goes, and Atherleigh Way,
      // where the blue car goes.
      quiet:[{x:-288,z:388,radius:14},{x:-308,z:397,radius:26},{x:-335,z:355,radius:18},{x:-318,z:432,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-277.1,367.2)},frame:{yaw:0,pitch:22},state:'On Wigan Road, the Talbot Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-289.7,385.2)},when:{actor:'talbot-car',at:p(-306.4,377.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-289.7,385.2)},when:{actor:'talbot-car',at:p(-291.4,412.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are going round past three exits to Gibfield Park Way.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Slow down for the roundabout: you may have to give way to traffic coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: you were taking the fourth exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car was coming round from Gibfield Park Way, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car in the blue car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Gibfield Park Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-right','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by, on round towards Atherleigh Way, and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone by, on round towards Atherleigh Way.'
        }
      ]
    },
    {
      id:'gibfield-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Gibfield Park Way, on the straight north of the Talbot Roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-395.9,232.1),
      starts:[{actor:'cyclist',at:p(-395.9,232.1),delay:0}],
      endAt:p(-417.7,114.4),
      selfCancel:false,
      // The pull-up, and Gibfield Park Way behind it.
      quiet:[{x:-418,z:114,radius:34},{x:-405,z:190,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-415.7,139.3)},frame:{yaw:-15,pitch:28},state:'On Gibfield Park Way.'},
        stopped:{pause:{kind:'stop',at:p(-417.7,114.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the roundabout and the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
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
      id:'gibfield-move-off',
      turn:'right',
      title:'Moving off',
      where:'Gibfield Park Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-417.7,114.4),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-395.9,232.1),delay:0}],
      endAt:p(-418.7,86.4),
      quiet:[{x:-418,z:114,radius:40},{x:-405,z:190,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-417.7,114.4)},when:{actor:'cyclist',at:p(-414.3,134.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-417.7,114.4)},when:{actor:'cyclist',at:p(-418.4,80.4)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on up Gibfield Park Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'test-centre-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Gibfield Park Avenue, right into the test centre',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(-391,-274.8),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(-391,-274.8),delay:0}],
      endAt:p(-247.1,-291.5),
      // The junction, Gibfield Park Avenue ahead, where the grey car comes from, and the test centre's way in.
      quiet:[{x:-258,z:-318,radius:14},{x:-230,z:-327,radius:18},{x:-195,z:-340,radius:18},{x:-250,z:-295,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-305.8,-303.7)},frame:{yaw:0,pitch:20},state:'On Gibfield Park Avenue.'},
        centre:{pause:{kind:'stop',at:p(-271.9,-315.8)},when:{actor:'oncoming-car',at:p(-231.7,-326.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(-271.9,-315.8)},when:{actor:'oncoming-car',at:p(-302.3,-301.7)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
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
              message:'The grey car was coming along Gibfield Park Avenue towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Gibfield Park Avenue towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the test centre',
              message:'Look into the test centre\'s way in before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the test centre\'s way in is clear, then turn: the grey car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
