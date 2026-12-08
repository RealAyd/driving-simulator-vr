import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_VAN,MORETON_CAR,RING_CAR} from './uptonRoute2Paths';

/**
 * Upton route 2, Ford Road and Upton Road: eight challenges from the test centre on Arrowe Park Road: left out on to
 * Arrowe Park Road, through the Upton roundabout, the signal crossing on Arrowe Park Road, right at the Ford Road
 * lights, pulling up and moving off on Ford Road, right at the Upton Road lights, ahead at the Houghton Road lights, and
 * the first exit at the Upton roundabout, back down Arrowe Park Road into the test centre. Chosen from the map and the
 * published evidence (content/packs/upton/ROUTES.md). Scene upton-route-2 (OpenStreetMap). A practice route, not a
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'arrowe-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-338.1,-25.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-334.8,-52.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Arrowe Park Road. The lights are red.'}},
  // (In the junction: the oncoming car, not the map, sets when the car gets there.)
  'ford-road-lights':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-358.9,-340.3)},when:{actor:'moreton-car',at:p(-352.99,-362.06)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting in the junction to turn right into Ford Road. The lights are green.'}},
  'upton-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(392,-378.2)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Upton Road lights. They are red.'}},
  'houghton-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(218.2,35.4)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Houghton Road lights. They are red.'}},
  // (At the line: the Upton Road entry bends in to the roundabout, which comes into view only there.)
  'upton-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-300.9,129.7)},when:{actor:'ring-car',at:p(-312.47,108.71)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Upton roundabout.'}}
};

export const UPTON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'upton-2',
  title:'Upton: Ford Road and Upton Road',
  scene:'upton-route-2',
  briefing:'Upton, Ford Road and Upton Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-337.9,z:298.6,headingDeg:94},
  // Arrowe Park Road north through the Upton roundabout to the Ford Road lights, Ford Road east to Upton Road, Upton
  // Road south-west through the Houghton Road lights, the Upton roundabout, and back into the test centre's way in.
  through:pts([[-305,270],[-330,-100],[-300,-320],[-100,-275],[150,-250],[360,-363],[415,-330],[350,-180],[232,22],[0,112],[-310,200],[-336.9,300]]),
  shifts:[
    // Pulled in to the kerb on Ford Road (its cars are parked on the other side: room for the cyclist to pass).
    {from:p(14,-251.2),to:p(43.9,-250.7),left:.4}],
  actors:[
    {id:'leave-van',name:'blue van',colour:'#1e4a7a',speed:10,path:pts(LEAVE_VAN)},
    // On the crossing over Arrowe Park Road, from the right-hand kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-333.2,-52.5],[-344,-52.5]])},
    {id:'moreton-car',name:'grey car',colour:'#555b63',speed:10,path:pts(MORETON_CAR)},
    // Behind the car along Ford Road, past it at the kerb, and on towards Hannay Close.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, left on to Arrowe Park Road',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(-335.6,297.3),
      // (Set going as the car moves off, so it comes up Arrowe Park Road as the car reaches the line.)
      starts:[{actor:'leave-van',at:p(-335.6,297.3),delay:0}],
      endAt:p(-305.3,264.5),
      // The way out, Arrowe Park Road to the right (south), where the van comes from, and to the left.
      quiet:[{x:-298,z:299,radius:22},{x:-288,z:330,radius:30},{x:-304,z:268,radius:22}],
      place:{
        line:{pause:{kind:'stop',at:p(-302.9,300.1)},when:{actor:'leave-van',at:p(-292.58,312.16)},frame:{yaw:-60,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Arrowe Park Road.'},
        clear:{pause:{kind:'stop',at:p(-302.9,300.1)},when:{actor:'leave-van',at:p(-304.05,269.7)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Arrowe Park Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane of Arrowe Park Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Arrowe Park Road know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue van',
              message:'The blue van coming up Arrowe Park Road from the right was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the blue van coming up Arrowe Park Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the van went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or walking across the way out.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The van had gone by and Arrowe Park Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the van had gone by and Arrowe Park Road was clear.'
        }
      ]
    },
    {
      id:'arrowe-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Arrowe Park Road, the signal crossing by Sullivan Avenue',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-336.7,38.9),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-336.7,38.9),delay:0}],
      lights:p(-337.8,-49.7),
      endAt:p(-341.4,-81),
      // The crossing, and the approach to it.
      quiet:[{x:-338,z:-52,radius:22},{x:-338,z:-25,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-338.1,-25.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 40 mph.'},
        line:{pause:{kind:'stop',at:p(-339.2,-45.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-336.8,-52.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-339.2,-45.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-342.6,-52.5)},frame:{yaw:0,pitch:30},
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
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'ford-road-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Arrowe Park Road at the Ford Road lights, right into Ford Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-354.4,-265.5),
      // (Set going as the car comes up to wait, so it is there whatever held the car up on the way.)
      starts:[{actor:'moreton-car',at:p(-354.4,-265.5),delay:0}],
      lights:p(-357.3,-336.2),lightsAll:true,
      endAt:p(-318.8,-333.7),
      // The junction, Moreton Road ahead, where the grey car comes from, and Ford Road.
      quiet:[{x:-357,z:-340,radius:24},{x:-356,z:-380,radius:30},{x:-330,z:-338,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-358.2,-320.3)},frame:{yaw:0,pitch:20},state:'Approaching the Ford Road lights on green.'},
        centre:{pause:{kind:'stop',at:p(-358.9,-340.3)},when:{actor:'moreton-car',at:p(-352.99,-362.06)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right into Ford Road. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(-358.9,-340.3)},when:{actor:'moreton-car',at:p(-354.09,-310.35)},frame:{yaw:40,pitch:32},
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
            {kind:'required',id:'no-position',anyOf:['position-right'],fault:{level:'minor',heading:'Positioning - normal driving',title:'Not positioned for the right turn',
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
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
              message:'Green does not give you priority over oncoming traffic going ahead. The grey car coming down Moreton Road was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait in the junction: the grey car coming down Moreton Road was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Ford Road',
              message:'Before you turn, look into the road you are turning into (on your right): its crossing may have people on it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Ford Road is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'ford-road-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Ford Road, between Church Road and Hannay Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-15.7,-255.3),
      starts:[{actor:'cyclist',at:p(-15.7,-255.3),delay:0}],
      endAt:p(43.9,-250.7),
      selfCancel:false,
      // The pull-up, and Ford Road ahead.
      quiet:[{x:44,z:-251,radius:34},{x:90,z:-254,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-5.9,-253.1)},frame:{yaw:-15,pitch:28},state:'On Ford Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(43.9,-250.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the side roads behind and Hannay Close ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of a side road could not see past you.'}},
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
      id:'ford-road-move-off',
      turn:'right',
      title:'Moving off',
      where:'Ford Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(43.9,-250.7),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-15.7,-255.3),delay:0}],
      endAt:p(73.8,-253.4),
      // (And Ford Road on to the Upton Road lights: narrow, with cars parked along both kerbs, where traffic met the
      // car face to face and neither could pass; and the junction, kept clear from here so none is waiting in it.)
      quietUntil:p(417.8,-323.2),
      quiet:[{x:44,z:-251,radius:40},{x:80,z:-254,radius:18},{x:250,z:-300,radius:36},{x:300,z:-333,radius:36},{x:350,z:-362,radius:32},{x:428,z:-365,radius:28}],
      place:{
        check:{pause:{kind:'stop',at:p(43.9,-250.7)},when:{actor:'cyclist',at:p(30.94,-248.03)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(43.9,-250.7)},when:{actor:'cyclist',at:p(78.18,-253.76)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Ford Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'upton-road-lights',
      turn:'right',
      title:'Traffic lights, emerging right',
      where:'Ford Road, right at the lights on to Upton Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(339.8,-354.4),
      starts:[],
      // (Across the dual carriageway: its crossings and both halves are one set with the junction, held with it.)
      lights:p(416.2,-372.4),lightsAll:true,
      endAt:p(417.8,-323.2),
      // The junction, and Upton Road both ways, whose traffic crosses in front.
      quiet:[{x:428,z:-365,radius:28},{x:448,z:-400,radius:22},{x:420,z:-330,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(379,-375.5)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the lights at the end of Ford Road.'},
        line:{pause:{kind:'stop',at:p(411.5,-374.1)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(411.5,-374.1)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red, with Upton Road traffic crossing in front. The examiner had to stop the car.'}}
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
              message:'Green means go only if the way is clear. Look both ways along Upton Road for anyone late through the lights, on both halves of the dual carriageway, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along Upton Road, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'houghton-lights',
      title:'Traffic lights, ahead',
      where:'Upton Road at the Salacre Lane and Houghton Road lights, ahead',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(265.1,-9.4),
      starts:[],
      lights:p(192.6,50.7),lightsAll:true,
      endAt:p(163.4,70.3),
      quiet:[{x:190,z:56,radius:32}],
      place:{
        approach:{pause:{kind:'moving',at:p(222.1,32.3)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(205.1,44.6)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(205.1,44.6)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Salacre Lane and Houghton Road, and anyone crossing, at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead: a left signal says you are turning into Houghton Road.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red.'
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
              message:'Green means go only if the way is clear. Look across the junction for anyone late through the lights, or still crossing, before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look across the junction both ways, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'upton-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Upton Road at the Upton roundabout, first exit on to Arrowe Park Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-179.4,119.1),
      // (Set going as the car comes along Upton Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-179.4,119.1),delay:0}],
      // (The signal crossing on Upton Road just short of the roundabout is held green while the challenge is in hand.)
      lights:p(-254.1,119.5),
      endAt:p(-319.6,176.8),
      // The entry, the roundabout's north-east side, where the black car comes round from Arrowe Park Road, that arm,
      // and the exit on to Arrowe Park Road south.
      quiet:[{x:-302,z:130,radius:12},{x:-314,z:108,radius:16},{x:-330,z:80,radius:18},{x:-318,z:165,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-279.3,122.5)},frame:{yaw:0,pitch:22},state:'Approaching the Upton roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-300.9,129.7)},when:{actor:'ring-car',at:p(-312.47,108.71)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-300.9,129.7)},when:{actor:'ring-car',at:p(-331.43,144.89)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so everyone at the roundabout knows you are leaving on to Arrowe Park Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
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
              message:'The black car coming round the roundabout from Arrowe Park Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Arrowe Park Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on round towards the Upton Bypass and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on round towards the Upton Bypass.'
        }
      ]
    }
  ]
},BEFORE));
