import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,MINI_CAR,ONCOMING_CAR,SMEATON_CAR,STUB_CAR} from './aylesburyRoute3Paths';

/**
 * Aylesbury, Smeaton Close, Rabans Lane west and Arncott Way: eight challenges from the test centre at Bell Business
 * Park: right out of the business park on to Smeaton Close, Smeaton Close south-east to the Trenchard Street roundabout
 * (third exit), Coldharbour Way west, round the Coldharbour Way roundabout on to Brunel Road, left at the Rabans Lane
 * mini-roundabout, Rabans Lane west, Bessemer Crescent and Edison Road, left back on to Rabans Lane, right at the
 * mini-roundabout, Brunel Road (pulling up and moving off), the third exit at the Coldharbour Way roundabout, Arncott Way,
 * right into Chelsea Road, Hampstead Close and back along Arncott Way, the first exit at the Coldharbour Way roundabout,
 * and Brunel Road and Smeaton Close's arm back to the business park. Chosen from the map and the published evidence
 * (content/packs/aylesbury/ROUTES.md). Scene aylesbury-route-3 (OpenStreetMap). A practice route, not a confirmed test
 * route.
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
  // (At the line: the parked cars by the way out hide Smeaton Close to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(146.5,-121.6)},when:{actor:'smeaton-car',at:p(175.0,-103.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the business park\'s way out.'}},
  // (At the line: the buildings on the corner hide the road to the right until there.)
  'rabans-mini-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-41.3,-150.4)},when:{actor:'mini-car',at:p(-34.3,-167.9)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the fence on the corner hides Rabans Lane to the right until there.)
  'rabans-lane-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-214.2,-72.9)},when:{actor:'stub-car',at:p(-240.2,-52.9)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Edison Road.'}},
  // (Where the car waits to turn: the oncoming car, not the map, sets when it gets there.)
  'chelsea-road-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-46.6,156.3)},when:{actor:'oncoming-car',at:p(-83.8,169.0)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'Waiting on Arncott Way to turn right into Chelsea Road.'}}
};

export const AYLESBURY_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'aylesbury-3',
  title:'Aylesbury: Smeaton Close and Rabans Lane west',
  scene:'aylesbury-route-3',
  briefing:'Aylesbury, Smeaton Close and Rabans Lane west: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:131.16,z:-107.72,headingDeg:46.55},
  // The business park's service way, Smeaton Close, the Trenchard Street roundabout, Coldharbour Way, the Brunel Road
  // roundabout, Brunel Road, the Rabans Lane mini-roundabout, Rabans Lane west, Bessemer Crescent, Edison Road, Rabans
  // Lane, the mini-roundabout, Brunel Road, the roundabout, Arncott Way, Chelsea Road, Hampstead Close, Arncott Way, the
  // roundabout, Brunel Road and Smeaton Close's arm back.
  through:pts([[151,-124],[195,-90],[322,5],[366,39],[422,81],[454,116],[439,167],[373,208],[320,168],[265,117],[228,66],[181,18],[89,-48],[-37,-147],[-85,-136],[-188,-81],[-230,-57],[-262,-48],[-321,-69],[-457,-107],[-558,-143],[-253,-107],[-234,-97],[-213,-67],[-188,-81],[-85,-136],[-37,-147],[29,-88],[181,18],[228,66],[194,102],[22,124],[-39,151],[-57,158],[-164,102],[-188,174],[-114,224],[-107,212],[-39,151],[22,124],[194,102],[216,44],[181,18],[146,-8],[195,-90],[151,-124],[125,-100]]),
  // Pulled in to the kerb on Brunel Road (room for the cyclist to pass); kept left of the splitter island at Smeaton
  // Close's entry to the Trenchard Street roundabout, and wide of the kerb at the bend from Bessemer Crescent into Edison
  // Road, at the corner from Hampstead Close on to Arncott Way and turning into the business park at the end.
  shifts:[{from:p(21.3,-94.7),to:p(41.7,-80.2),left:.5},{from:p(-553.9,-137.2),to:p(-553.7,-149.3),left:-.8},{from:p(-123.7,218.9),to:p(-110.3,219.5),left:-.8},{from:p(161.7,-114.5),to:p(150.0,-121.3),left:-.7},{from:p(429.9,199.2),to:p(423.0,214.6),left:.6}],
  actors:[
    {id:'smeaton-car',name:'white car',colour:'#e5e7eb',speed:7,path:pts(SMEATON_CAR)},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:7,path:pts(MINI_CAR)},
    // Behind the car along Brunel Road, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // Out of the yards at Rabans Lane's west end.
    {id:'stub-car',name:'white van',colour:'#f3f4f6',speed:8,path:pts(STUB_CAR)},
    {id:'oncoming-car',name:'green car',colour:'#0f766e',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre, emerging right',
      where:'The business park\'s way out, right on to Smeaton Close',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(132.6,-109.0),
      starts:[{actor:'smeaton-car',at:p(132.6,-109.0),delay:0}],
      quietUntil:p(432.5,190.1),
      endAt:p(172.5,-109.5),
      // The way out's mouth, and Smeaton Close, where the white car comes from and the car goes.
      quiet:[{x:151,z:-124,radius:14},{x:175.0,z:-103.8,radius:18},{x:172.5,z:-109.5,radius:16},{x:420.6,z:219.5,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(134.2,-110.4)},frame:{yaw:0,pitch:22},state:'Driving out along the business park\'s way out.'},
        line:{pause:{kind:'stop',at:p(146.5,-121.6)},when:{actor:'smeaton-car',at:p(175.0,-103.8)},frame:{yaw:-70,pitch:30},state:'At the end of the way out.'},
        clear:{pause:{kind:'stop',at:p(146.5,-121.6)},when:{actor:'smeaton-car',at:p(128.8,-101.6)},frame:{yaw:-10,pitch:30},state:'Still at the end of the way out.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the road, so the traffic on Smeaton Close knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car was coming up Smeaton Close from the right, turning in past you, close, close. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car\'s nose into the white car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car was coming up Smeaton Close from the right, turning in past you was close, close.'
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
              message:'The white car had turned in past you and Smeaton Close was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the white car had turned in past you and Smeaton Close was clear.'
        }
      ]
    },
    {
      id:'trenchard-roundabout',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'Smeaton Close at the Trenchard Street roundabout, the third exit, on to Coldharbour Way west',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(448.1,153.5),
      starts:[],
      endAt:p(380.8,215.0),
      // The entry, the roundabout, and Coldharbour Way west, where the car goes.
      quiet:[{x:422.5,z:215.4,radius:14},{x:420.6,z:219.5,radius:16},{x:380.8,z:215.0,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(432.0,192.0)},frame:{yaw:0,pitch:22},state:'On Smeaton Close, the Trenchard Street roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(422.5,215.4)},frame:{yaw:-60,pitch:28},state:'At the give way line. Nothing close is coming round.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the approach: you are going round past the first exits, to the third, on to Coldharbour Way.'}},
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
          id:'line',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'serious',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to a roundabout: traffic coming round from the right has priority.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Crept when the way was clear',
              message:'Nothing was coming round: once you have looked right, go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing was coming round from the right: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, then go: nothing was coming round.'
        }
      ]
    },
    {
      id:'rabans-mini-left',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Brunel Road at the Rabans Lane mini-roundabout, left on to Rabans Lane',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(3.0,-104.8),
      // (Set going as the direction is given: paced to come to the mini-roundabout as the car stops at the line.)
      starts:[{actor:'mini-car',at:p(3.0,-104.8),delay:0}],
      endAt:p(-72.3,-141.0),
      // The mini-roundabout, Rabans Lane north-east, where the red car comes from, and Rabans Lane, where the car goes.
      quiet:[{x:-45,z:-156,radius:14},{x:-26.3,z:-175.3,radius:14},{x:-70.6,z:-142.0,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-24.6,-131.8)},frame:{yaw:0,pitch:22},state:'On Brunel Road at 30 mph, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-41.3,-150.4)},when:{actor:'mini-car',at:p(-34.3,-167.9)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-41.3,-150.4)},when:{actor:'mini-car',at:p(-27.8,-139.9)},frame:{yaw:20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the mini-roundabout: you are turning left, on to Rabans Lane.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: you may have to give way to traffic from the right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming from Rabans Lane north-east, on your right, was there first. Give way to traffic from the right at a mini-roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming from Rabans Lane north-east, on your right, was there first.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off down Brunel Road and nothing else was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off down Brunel Road.'
        }
      ]
    },
    {
      id:'rabans-lane-left',
      turn:'left',
      title:'Emerging left',
      where:'Edison Road, left on to Rabans Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-271.1,-112.0),
      starts:[{actor:'stub-car',at:p(-271.1,-112.0),delay:0}],
      endAt:p(-187.2,-82.2),
      // The junction, Rabans Lane to the right (south-west), where the van comes from, and to the north-east, where it and the car go.
      quiet:[{x:-213,z:-67,radius:14},{x:-240.2,z:-52.9,radius:14},{x:-187.2,z:-82.2,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-227.0,-92.4)},frame:{yaw:0,pitch:22},state:'On Edison Road, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-214.2,-72.9)},when:{actor:'stub-car',at:p(-240.2,-52.9)},frame:{yaw:-70,pitch:30},state:'At the end of Edison Road.'},
        clear:{pause:{kind:'stop',at:p(-214.2,-72.9)},when:{actor:'stub-car',at:p(-183.5,-84.5)},frame:{yaw:-30,pitch:30},state:'Still at the end of Edison Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on Rabans Lane knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van was coming along Rabans Lane from the right, close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white van\'s way',
              message:'Edging out put the car\'s nose into the white van\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white van was coming along Rabans Lane from the right was close, in the lane you were turning into.'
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
              message:'The white van had gone by and Rabans Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the white van had gone by and Rabans Lane was clear both ways.'
        }
      ]
    },
    {
      id:'brunel-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Brunel Road, on the straight down to the Coldharbour Way roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-6.3,-116.2),
      starts:[{actor:'cyclist',at:p(-6.3,-116.2),delay:0}],
      selfCancel:false,
      endAt:p(41.7,-80.2),
      // The pull-up, and Brunel Road behind it.
      quiet:[{x:41.7,z:-80.2,radius:34},{x:-16.4,z:-127.3,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(21.3,-94.7)},frame:{yaw:-15,pitch:28},state:'On Brunel Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(41.7,-80.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows what you are doing.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop: on the straight, clear of the side roads and the roundabout.'}},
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
      id:'brunel-move-off',
      turn:'right',
      title:'Moving off',
      where:'Brunel Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(41.7,-80.2),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-6.3,-116.2),delay:0}],
      quietUntil:p(57.8,108.2),
      endAt:p(65.0,-64.7),
      quiet:[{x:41.7,z:-80.2,radius:40},{x:-16.4,z:-127.3,radius:18},{x:195.7,z:103.1,radius:20},{x:133.3,z:95.6,radius:24},{x:73.9,z:102.9,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(41.7,-80.2)},when:{actor:'cyclist',at:p(25.5,-90.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(41.7,-80.2)},when:{actor:'cyclist',at:p(70.7,-61.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist was coming up Brunel Road beside you, in your blind spot. The examiner had to stop the car.'}},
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
              message:'The cyclist had gone by and Brunel Road was clear behind: this was the time to go.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'chelsea-road-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Arncott Way, right into Chelsea Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(16.5,125.9),
      // (Set going as the direction is given: paced to come along as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(16.5,125.9),delay:0}],
      quietUntil:p(-102.8,204.2),
      endAt:p(-76.1,144.8),
      // The junction, Arncott Way ahead, where the green car comes from, and Chelsea Road.
      quiet:[{x:-55,z:158,radius:14},{x:-83.8,z:169.0,radius:18},{x:-72.0,z:147.7,radius:12},{x:-114.4,z:221.9,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-19.2,142.0)},frame:{yaw:0,pitch:20},state:'On Arncott Way at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(-46.6,156.3)},when:{actor:'oncoming-car',at:p(-83.8,169.0)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Chelsea Road.'},
        clear:{pause:{kind:'stop',at:p(-46.6,156.3)},when:{actor:'oncoming-car',at:p(-28.8,145.0)},frame:{yaw:40,pitch:32},state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind and coming towards you knows you are turning into Chelsea Road.'}},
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
              message:'The green car coming along Arncott Way towards you was close: turning across it forced it to brake hard. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only says you are there; others may take it as an invitation. Do not use it to give way or to ask for the way.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the green car coming along Arncott Way towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Chelsea Road',
              message:'Look into Chelsea Road before you turn: someone may be crossing its mouth or coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Chelsea Road is clear, then turn: the green car had gone by.'
        }
      ]
    },
    {
      id:'brunel-roundabout-left',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'Arncott Way at the Coldharbour Way roundabout, the first exit, on to Brunel Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(140.7,94.7),
      starts:[],
      endAt:p(226.6,65.7),
      // The entry, the roundabout, and Brunel Road, where the car goes.
      quiet:[{x:205.6,z:99.7,radius:14},{x:209.7,z:98.2,radius:16},{x:226.6,z:65.7,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(180.4,99.4)},frame:{yaw:0,pitch:22},state:'On Arncott Way, the Coldharbour Way roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(205.6,99.7)},frame:{yaw:-60,pitch:28},state:'At the give way line. Nothing close is coming round.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach: you are taking the first exit, on to Brunel Road.'}},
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
          id:'line',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'serious',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to a roundabout: traffic coming round from the right has priority.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Crept when the way was clear',
              message:'Nothing was coming round: once you have looked right, go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing was coming round from the right: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, then go: nothing was coming round.'
        }
      ]
    }
  ]
},BEFORE));
