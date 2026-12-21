import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BUCK_CAR,CYCLIST,RICK_CAR,SHEN_CAR,WHADDON_CAR,WILTON_VAN} from './bletchleyRoute4Paths';

/**
 * Bletchley, Rickley Lane and Whaddon Way: eight challenges from the test centre on Wilton Avenue: left on to Wilton
 * Avenue, right on to Church Green Road, ahead at the Rickley Lane mini-roundabout, Rickley Lane north (pulling up and
 * moving off), left at the Whaddon Way mini-roundabout, Whaddon Way, left into Warwick Road, Lancaster Gate, Tattenhoe
 * Lane, left on to Buckingham Road, the mini-roundabouts at Newton Road and Shenley Road, Shenley Road north, right on to
 * Church Green Road, right at the Rickley Lane mini-roundabout, and Wilton Avenue back to the centre. Chosen from the map
 * and the published evidence (content/packs/bletchley/ROUTES.md). Scene bletchley-route-4 (OpenStreetMap). A practice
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
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the building on the corner hides Wilton Avenue to the right until there; the mirror on the corner shows it.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(561.4,127.3)},when:{actor:'wilton-van',at:p(561.9,99.1)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out.'}},
  // (At the line: the trees on the corner hide Whaddon Way to the right until there.)
  'whaddon-mini-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-73.9,-390.5)},when:{actor:'whaddon-car',at:p(-72.1,-407.7)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'warwick-road-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(-707.9,202.6)},when:{actor:'warwick-walker',at:p(-710.2,215.2)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Whaddon Way, turning left into Warwick Road.'}},
  // (At the line: the hedges on the corner hide Buckingham Road to the right until there.)
  'buckingham-road-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-610.7,535.3)},when:{actor:'buck-car',at:p(-634.9,551.5)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Tattenhoe Lane.'}},
  // (At the line: the fences on the corner hide Church Green Road to the right until there.)
  'church-green-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-179.8,220.4)},when:{actor:'shen-car',at:p(-2.0,199.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Shenley Road.'}},
  // (At the line: the hedges on the corner hide the road to the right until there.)
  'rickley-mini-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(344.2,66.3)},when:{actor:'rick-car',at:p(362.8,68.8)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}}
};

export const BLETCHLEY_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bletchley-4',
  title:'Bletchley: Rickley Lane and Whaddon Way',
  scene:'bletchley-route-4',
  briefing:'Bletchley, Rickley Lane and Whaddon Way: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:586.8,z:154.5,headingDeg:196},
  // Wilton Avenue, Church Green Road, Rickley Lane, Whaddon Way, Warwick Road, Kenilworth Drive's end, Lancaster Gate,
  // Tattenhoe Lane, Buckingham Road, Shenley Road, Church Green Road and Wilton Avenue back.
  through:pts([[544,164],[350,60],[300,20],[180,-150],[0,-320],[-150,-320],[-307,-176],[-560,60],[-640,250],[-556,291],[-666,431],[-400,456],[-188,300],[-177,214],[135,176],[350,60],[544,164],[556,111]]),
  // Pulled in to the kerb on Bedonwell Road (room for the cyclist to pass).
  shifts:[{from:p(310.2,29.6),to:p(295.6,9.4),left:.5},{from:p(-612.7,531.3),to:p(-591.9,540.3),left:-1.4}],
  actors:[
    {id:'wilton-van',name:'silver van',colour:'#cbd5e1',speed:8,path:pts(WILTON_VAN)},
    // Behind the car along Rickley Lane, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'whaddon-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(WHADDON_CAR)},
    // Along the footway on the car's side of Whaddon Way, across the mouth of Warwick Road.
    {id:'warwick-walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-714.5,219.4],[-713.0,218.0],[-711.6,216.6],[-710.2,215.2],[-708.8,213.8],[-707.4,212.4],[-705.9,211.0],[-704.5,209.6]])},
    {id:'buck-car',name:'blue car',colour:'#1d4ed8',speed:9,path:pts(BUCK_CAR)},
    {id:'shen-car',name:'grey car',colour:'#6b7280',speed:9,path:pts(SHEN_CAR)},
    {id:'rick-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(RICK_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The test centre\'s way out, left on to Wilton Avenue',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(586.6,154.5),
      starts:[{actor:'wilton-van',at:p(586.6,154.5),delay:0}],
      endAt:p(548.7,153.1),
      // The way out's mouth, and Wilton Avenue to the right, where the van comes from, and to the left, where it and the car go.
      quiet:[{x:555,z:127,radius:14},{x:561.9,z:99.1,radius:16},{x:548.7,z:153.1,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(583.3,132.6)},frame:{yaw:0,pitch:22},state:'Driving out round the test centre building.'},
        line:{pause:{kind:'stop',at:p(561.4,127.3)},when:{actor:'wilton-van',at:p(561.9,99.1)},frame:{yaw:-70,pitch:30},state:'At the end of the way out.'},
        clear:{pause:{kind:'stop',at:p(561.4,127.3)},when:{actor:'wilton-van',at:p(547.0,157.0)},frame:{yaw:-30,pitch:30},state:'Still at the end of the way out.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on Wilton Avenue knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver van',
              message:'The silver van was coming down Wilton Avenue from the right, close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver van\'s way',
              message:'Edging out put the car\'s nose into the silver van\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver van was coming down Wilton Avenue from the right was close, in the lane you were joining.'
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
              message:'The silver van had gone by and Wilton Avenue was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the silver van had gone by and Wilton Avenue was clear.'
        }
      ]
    },
    {
      id:'rickley-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Rickley Lane, between the mini-roundabout and Corrigan Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(336.1,52.9),
      starts:[{actor:'cyclist',at:p(336.1,52.9),delay:0}],
      selfCancel:false,
      endAt:p(295.6,9.4),
      // The pull-up, and Rickley Lane behind it.
      quiet:[{x:295.6,z:9.4,radius:34},{x:346.0,z:62.7,radius:18},{x:388.1,z:71.9,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(310.2,29.6)},frame:{yaw:-15,pitch:28},state:'On Rickley Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(295.6,9.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop: on the straight, clear of the side roads.'}},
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
      id:'rickley-move-off',
      turn:'right',
      title:'Moving off',
      where:'Rickley Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(295.6,9.4),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(336.1,52.9),delay:0}],
      endAt:p(280.2,-14.0),
      quiet:[{x:295.6,z:9.4,radius:40},{x:346.0,z:62.7,radius:18},{x:388.1,z:71.9,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(295.6,9.4)},when:{actor:'cyclist',at:p(307.4,24.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(295.6,9.4)},when:{actor:'cyclist',at:p(276.5,-19.5)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist was coming up Rickley Lane beside you, in your blind spot. The examiner had to stop the car.'}},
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
              message:'The cyclist had gone by and Rickley Lane was clear behind: this was the time to go.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'whaddon-mini-left',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Rickley Lane at the Whaddon Way mini-roundabout, left on to Whaddon Way',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(17.6,-301.7),
      // (Set going as the direction is given: paced to come to the mini-roundabout as the car stops at the line.)
      starts:[{actor:'whaddon-car',at:p(17.6,-301.7),delay:0}],
      endAt:p(-98.0,-375.4),
      // The mini-roundabout, Whaddon Way to the right, where the red car comes from, and Whaddon Way south-west, where the car goes.
      quiet:[{x:-80.0,z:-396.6,radius:14},{x:-65.6,z:-416.6,radius:14},{x:-98.0,z:-375.4,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-56.0,-375.3)},frame:{yaw:0,pitch:22},state:'On Rickley Lane, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-73.9,-390.5)},when:{actor:'whaddon-car',at:p(-72.1,-407.7)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-73.9,-390.5)},when:{actor:'whaddon-car',at:p(-94.1,-379.7)},frame:{yaw:20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the mini-roundabout: you are turning left, on to Whaddon Way.'}},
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
              message:'The red car coming from Whaddon Way north, on your right, was there first. Give way to traffic from the right at a mini-roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming from Whaddon Way north, on your right, was there first.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone on along Whaddon Way and nothing else was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone on along Whaddon Way.'
        }
      ]
    },
    {
      id:'warwick-road-left',
      turn:'left',
      title:'Turning left into Warwick Road',
      where:'Whaddon Way, left into Warwick Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-670.0,165.5),
      // (Set going as the direction is given: paced to come to the mouth of Warwick Road as the car gets there.)
      starts:[{actor:'warwick-walker',at:p(-691.5,186.5),delay:0}],
      endAt:p(-701.9,224.9),
      // Whaddon Way up to Warwick Road, its mouth, the footway across it, and Whaddon Way on past it.
      quiet:[{x:-691.5,z:186.5,radius:16},{x:-713.7,z:210.2,radius:14},{x:-703.2,z:223.4,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-691.5,186.5)},frame:{yaw:0,pitch:20},state:'On Whaddon Way at 30 mph.'},
        give:{pause:{kind:'stop',at:p(-707.9,202.6)},when:{actor:'warwick-walker',at:p(-710.2,215.2)},frame:{yaw:-30,pitch:32},state:'Turning left into Warwick Road.'},
        clear:{pause:{kind:'stop',at:p(-707.9,202.6)},when:{actor:'warwick-walker',at:p(-704.5,209.6)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'give'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'give',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'turned-into-walker',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned in across the pedestrian',
              message:'Someone was walking across the mouth of Warwick Road. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Warwick Road, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Warwick Road and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Warwick Road and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Warwick Road and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    },
    {
      id:'buckingham-road-left',
      turn:'left',
      title:'Emerging left',
      where:'Tattenhoe Lane, left on to Buckingham Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-638.8,482.0),
      starts:[{actor:'buck-car',at:p(-638.8,482.0),delay:0}],
      endAt:p(-583.5,537.1),
      // The junction, Buckingham Road to the right (west), where the blue car comes from, and to the east, where it and the car go.
      quiet:[{x:-608,z:541,radius:14},{x:-634.9,z:551.5,radius:16},{x:-583.5,z:537.1,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-622.4,516.2)},frame:{yaw:0,pitch:22},state:'On Tattenhoe Lane, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-610.7,535.3)},when:{actor:'buck-car',at:p(-634.9,551.5)},frame:{yaw:-70,pitch:30},state:'At the end of Tattenhoe Lane.'},
        clear:{pause:{kind:'stop',at:p(-610.7,535.3)},when:{actor:'buck-car',at:p(-577.6,534.2)},frame:{yaw:-30,pitch:30},state:'Still at the end of Tattenhoe Lane.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of the road, so the traffic on Buckingham Road knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car was coming along Buckingham Road from the right, close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car\'s nose into the blue car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car was coming along Buckingham Road from the right was close, in the lane you were turning into.'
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
              message:'The blue car had gone by and Buckingham Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the blue car had gone by and Buckingham Road was clear both ways.'
        }
      ]
    },
    {
      id:'church-green-right',
      turn:'right',
      title:'Emerging right',
      where:'Shenley Road, right on to Church Green Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-188.6,282.2),
      starts:[{actor:'shen-car',at:p(-188.6,282.2),delay:0}],
      endAt:p(-151.2,210.7),
      // The junction, and Church Green Road both ways.
      quiet:[{x:-177,z:214,radius:14},{x:-2.0,z:199.2,radius:16},{x:-151.2,z:210.7,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-182.9,242.2)},frame:{yaw:0,pitch:22},state:'On Shenley Road, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-179.8,220.4)},when:{actor:'shen-car',at:p(-2.0,199.2)},frame:{yaw:-70,pitch:30},state:'At the end of Shenley Road.'},
        clear:{pause:{kind:'stop',at:p(-179.8,220.4)},when:{actor:'shen-car',at:p(-31.8,202.8)},frame:{yaw:-10,pitch:30},state:'Still at the end of Shenley Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end of the road, so the traffic on Church Green Road knows where you are going.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car was coming along Church Green Road from the right, close, close. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car\'s nose into the grey car\'s lane. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car was coming along Church Green Road from the right was close, close.'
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
              message:'The grey car had gone by and Church Green Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right, left and right again, then go: the grey car had gone by and Church Green Road was clear both ways.'
        }
      ]
    },
    {
      id:'rickley-mini-right',
      turn:'right',
      title:'Mini-roundabout, turn right',
      where:'Church Green Road at the Rickley Lane mini-roundabout, right on to Church Green Road east',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(301.0,110.1),
      // (Set going as the direction is given: paced to come to the mini-roundabout as the car stops at the line.)
      starts:[{actor:'rick-car',at:p(301.0,110.1),delay:0}],
      endAt:p(365.0,62.1),
      // The mini-roundabout, Church Green Road east, where the white car comes from, and Church Green Road east, where the car goes.
      quiet:[{x:350.1,z:60.0,radius:14},{x:371.9,z:75.1,radius:14},{x:365.0,z:62.1,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(330.3,85.1)},frame:{yaw:0,pitch:22},state:'On Church Green Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(344.2,66.3)},when:{actor:'rick-car',at:p(362.8,68.8)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(344.2,66.3)},when:{actor:'rick-car',at:p(338.5,78.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the mini-roundabout: you are turning right, on to Church Green Road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: you may have to give way to traffic from the right.'}}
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
              message:'The white car coming from Church Green Road east, on your right, was there first. Give way to traffic from the right at a mini-roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car in the white car\'s way. Wait at the line until it has gone.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming from Church Green Road east, on your right, was there first.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may have come since you last looked.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing else was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
