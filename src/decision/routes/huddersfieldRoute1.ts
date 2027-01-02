import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {A641_CAR,ALDER_CAR,CYCLIST,HOME_CAR,SHEEPRIDGE_CAR,WAITING_CAR} from './huddersfieldRoute1Paths';

/**
 * Huddersfield, Bradley Boulevard and Fartown Green Road: eight challenges from the test centre at the Chestnut Centre,
 * Sheepridge: right out of Chestnut Street on to Sheepridge Road, up Wiggan Lane and New House Road, pulling up and
 * moving off on Bradley Boulevard, ahead at the Ashbrow Road mini-roundabout, left out of Ashbrow Road on to Bradford
 * Road (A641), left at the Fartown Green Road lights over the pedestrian crossing, left at the Fartown Green Road
 * mini-roundabout up Woodhouse Hill, and right across oncoming traffic back into Chestnut Street. Chosen from the map
 * and the published evidence (content/packs/huddersfield/ROUTES.md). Scene huddersfield-route-1 (OpenStreetMap). A
 * practice route, not a confirmed test route.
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
  'fartown-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-485.8,532)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-489.6,559.1)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the Fartown Green Road lights on Bradford Road. They are red.'}},
  // (At the line: the houses on the corner of Alder Street hide its traffic until there.)
  'woodhouse-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-158.7,368.7)},when:{actor:'alder-car',at:p(-142.3,372.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Fartown Green Road mini-roundabout.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'test-centre-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(257.4,-114.6)},when:{actor:'home-car',at:p(288.5,-151.2)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Sheepridge Road to turn right into Chestnut Street.'}}
};

export const HUDDERSFIELD_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'huddersfield-1',
  title:'Huddersfield: Bradley Boulevard and Fartown Green Road',
  scene:'huddersfield-route-1',
  briefing:'Huddersfield, Bradley Boulevard and Fartown Green Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:310.15,z:-113.25,headingDeg:268.01},
  // Chestnut Street, Sheepridge Road, Wiggan Lane, New House Road, Bradley Boulevard, the Ashbrow Road mini-roundabout,
  // Ashbrow Road, Bradford Road (A641), the Fartown Green Road lights, Fartown Green Road, the mini-roundabout, Woodhouse
  // Hill, Sheepridge Road and back into Chestnut Street.
  through:pts([[390,-215],[494,-400],[430,-530],[155,-332],[-294,-73],[-466,201],[-348,510],[72,108],[240,-90],[330,-118]]),
  // Pulled in to the kerb on Bradley Boulevard (no cars parked on that side there: room for the cyclist to pass).
  shifts:[{from:p(-485.4,524),to:p(-486.9,541),left:0.6,ease:6},{from:p(108.8,-293.5),to:p(88,-279.6),left:1.95},
    // Waiting to turn right into Chestnut Street: kept 0.5 m left (Sheepridge Road is 6 m wide; the black car coming
    // the other way keeps 0.6 m nearer its own kerb to pass).
    {from:p(248.5,-103.8),to:p(260,-117.7),left:.5}],
  // Where Dewhurst Road comes on to Bradford Road: everyday cars came out there ahead of the car, and one was in the junction as the lights were asked about.
  // Where Woodhouse Hill comes out on Ashbrow Road: a bus and a queue of everyday cars stood locked in its mouth and on both sides of it, the car behind them.
  clear:[{x:-450,z:244,radius:12,from:p(-471,-60),to:p(-467,238)},{x:208,z:-58,radius:14,from:p(5,185),to:p(212,-62)},
    // (A bus ahead of the car stopped in the mouth of the test centre's road, and the black car touched it.)
    {x:225,z:-75,radius:40,from:p(72,108),to:p(257.4,-114.6)}],
  actors:[
    {id:'sheepridge-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(SHEEPRIDGE_CAR)},
    // Behind the car along Bradley Boulevard, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'waiting-car',name:'red car',colour:'#b91c1c',speed:7,waits:true,path:pts(WAITING_CAR)},
    {id:'a641-car',name:'grey car',colour:'#555b63',speed:11,path:pts(A641_CAR)},
    // On the crossing at the Fartown Green Road lights, from the left kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[-485.6,559.4],[-489.6,559.1],[-494.6,558.7],[-498.6,558.4],[-499.6,556.9],[-505.5,548.1]])},
    {id:'alder-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(ALDER_CAR)},
    {id:'home-car',name:'black car',colour:'#1f2328',speed:9,path:pts(HOME_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The end of Chestnut Street, right on to Sheepridge Road',
      instruction:'When you\'re ready, drive on, and at the end of the road turn right, please.',
      instructAt:p(310.1,-113.2),
      // (Set going as the car moves off, so it comes down Sheepridge Road as the car reaches the line.)
      starts:[{actor:'sheepridge-car',at:p(310.1,-113.2),delay:0}],
      endAt:p(275.5,-138.5),
      // The junction, Sheepridge Road to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:268,z:-121,radius:14},{x:298,z:-160,radius:20},{x:240,z:-92,radius:16}],
      place:{
        line:{pause:{kind:'stop',at:p(272.7,-117.4)},when:{actor:'sheepridge-car',at:p(282,-142.4)},frame:{yaw:-60,pitch:32},
          state:'At the end of Chestnut Street, at the edge of Sheepridge Road.'},
        clear:{pause:{kind:'stop',at:p(272.7,-117.4)},when:{actor:'sheepridge-car',at:p(251.5,-102.7)},frame:{yaw:20,pitch:32},
          state:'Still at the edge of Sheepridge Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning right, you cross the near lane of Sheepridge Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Sheepridge Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Sheepridge Road from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the white car coming down Sheepridge Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Sheepridge Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Sheepridge Road was clear both ways.'
        }
      ]
    },
    {
      id:'bradley-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Bradley Boulevard, past Sheepridge Grove',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(182.7,-356.9),
      starts:[{actor:'cyclist',at:p(182.7,-356.9),delay:0}],
      endAt:p(88,-279.6),
      selfCancel:false,
      // The pull-up, and Bradley Boulevard behind it.
      quiet:[{x:88,z:-280,radius:34},{x:125,z:-305,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(105.5,-291.3)},frame:{yaw:-15,pitch:28},state:'On Bradley Boulevard.'},
        stopped:{pause:{kind:'stop',at:p(88,-279.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Sheepridge Grove.'}},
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
      id:'bradley-move-off',
      turn:'right',
      title:'Moving off',
      where:'Bradley Boulevard, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(88,-279.6),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(182.7,-356.9),delay:0}],
      endAt:p(65.6,-266.4),
      // (And the cars parked just past it, where traffic would be held up meeting the car moving off.)
      quietUntil:p(33.6,-244.2),
      quiet:[{x:88,z:-280,radius:40},{x:125,z:-305,radius:18},{x:50,z:-255,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(88,-279.6)},when:{actor:'cyclist',at:p(97.9,-287.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(88,-279.6)},when:{actor:'cyclist',at:p(60,-262.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Bradley Boulevard, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'ashbrow-mini',
      title:'Mini-roundabout, ahead',
      where:'Bradley Boulevard at the Ashbrow Road mini-roundabout, second exit, ahead on Ashbrow Road',
      instruction:'At the mini-roundabout, take the second exit, please.',
      instructAt:p(-61.0,-187.0),
      // (Seen waiting at Ashbrow Road's line from the approach; set going once the car is round.)
      starts:[{actor:'waiting-car',at:p(-153.4,-133.4),delay:1}],
      endAt:p(-153.4,-133.4),
      // The mini-roundabout, Ashbrow Road east, where the red car waits, Ashbrow Road west, the way off, and Bradley
      // Boulevard, where the red car goes.
      quiet:[{x:-142,z:-142,radius:16},{x:-170,z:-125,radius:16},{x:-112,z:-126,radius:14},{x:-110,z:-160,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-125.8,-149.4)},frame:{yaw:15,pitch:30,shift:-2},
          state:'On Bradley Boulevard at the mini-roundabout. Nothing is coming from the right; a car waits at Ashbrow Road, on your left.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','look-right','look-left','give-way','go'],
          neutral:['mirror-right','mirror-left','look-left'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round to the right: you are going ahead, and the red car waiting on your left would be misled.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
              message:'Going ahead at a mini-roundabout this small, give no signal: there is no room to signal left after the first exit, and a left signal on the approach says you are turning into Ashbrow Road east.'}},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to the mini-roundabout: traffic coming from the right has priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'Nothing was coming from the right. The red car waiting at Ashbrow Road, on your left, gives way to you: there was no one to give way to.'}}
          ],
          accepted:[['mirror-interior','look-right','go'],['mirror-interior','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior mirror, no signal, look right, then carry on without stopping: nothing was coming from the right, and the red car waiting on your left gives way to you.'
        }
      ]
    },
    {
      id:'a641-emerge',
      turn:'left',
      title:'Emerging, turn left',
      where:'The end of Ashbrow Road, left on to Bradford Road (A641)',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-418.8,-99.7),
      // (Set going as the direction is given, so it comes down Bradford Road as the car reaches the line.)
      starts:[{actor:'a641-car',at:p(-418.8,-99.7),delay:0}],
      endAt:p(-469.6,-53),
      // The junction, Bradford Road north, where the grey car comes from, Bradford Road south, where it goes, and the
      // gap across to the far carriageway.
      quiet:[{x:-476,z:-73,radius:14},{x:-485,z:-115,radius:22},{x:-468,z:-40,radius:18},{x:-490,z:-73,radius:10}],
      place:{
        line:{pause:{kind:'stop',at:p(-466.8,-77.9)},when:{actor:'a641-car',at:p(-479.4,-95.5)},frame:{yaw:-60,pitch:32},
          state:'At the end of Ashbrow Road, at the edge of Bradford Road.'},
        clear:{pause:{kind:'stop',at:p(-466.8,-77.9)},when:{actor:'a641-car',at:p(-468,-46.8)},frame:{yaw:20,pitch:32},
          state:'Still at the edge of Bradford Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: Bradford Road is one way here, and all its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Bradford Road know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming down Bradford Road from the right was close, at 40 mph, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the grey car coming down Bradford Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior','look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go: the next one comes at 40 mph.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Bradford Road was clear: this was the time to go, briskly, up to the speed of the road.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone by and Bradford Road was clear.'
        }
      ]
    },
    {
      id:'fartown-lights',
      turn:'left',
      title:'Traffic lights and pedestrian crossing, left turn',
      where:'Bradford Road at the Fartown Green Road lights, over the pedestrian crossing and left on to Fartown Green Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-480.8,446.3),
      // (Set going as the car comes up to the lights, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-484.4,510.1),delay:0}],
      lights:p(-491.5,551.3),lightsAll:true,
      endAt:p(-466,556.3),
      // Bradford Road on the approach, the crossing, the junction, Fartown Green Road, where the car goes, and Bradford
      // Road south.
      quiet:[{x:-486,z:522,radius:22},{x:-492,z:559,radius:12},{x:-490,z:572,radius:18},{x:-468,z:557,radius:16},{x:-498,z:590,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-485.8,532)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-487.6,559.3)},frame:{yaw:0,pitch:30},
          state:'On Bradford Road, the Fartown Green Road lights ahead. They are red.'},
        line:{pause:{kind:'stop',at:p(-488.2,547.8)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-489.6,559.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(-488.2,547.8)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-498.6,558.4)},frame:{yaw:10,pitch:30},
          state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning on to Fartown Green Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing.'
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
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing for anyone late across, and Fartown Green Road for anyone on its crossing, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Check the crossing and Fartown Green Road, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'woodhouse-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Fartown Green Road at the Alder Street mini-roundabout, first exit, left up Woodhouse Hill',
      instruction:'At the mini-roundabout, take the first exit, please.',
      instructAt:p(-214.4,393.7),
      // (Set going as the direction is given, so it comes up Alder Street whatever traffic held the car up on the way.)
      starts:[{actor:'alder-car',at:p(-214.4,393.7),delay:0}],
      endAt:p(-138.7,344.5),
      // The mini-roundabout, Alder Street, where the blue car comes from, Woodhouse Hill, where it goes and the car's way
      // off, and Fartown Green Road back from the line to Ballroyd Road (traffic coming down it met the car on the way).
      quiet:[{x:-148,z:363,radius:16},{x:-136,z:395,radius:18},{x:-136,z:340,radius:14},{x:-175,z:377,radius:12},
        {x:-200,z:389,radius:14},{x:-226,z:401,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-178.6,378.3)},frame:{yaw:0,pitch:22},state:'On Fartown Green Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-158.7,368.7)},when:{actor:'alder-car',at:p(-142.3,372.1)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-158.7,368.7)},when:{actor:'alder-car',at:p(-136.6,341.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach: you are taking the first exit, up Woodhouse Hill.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the mini-roundabout',
              message:'Approach a mini-roundabout at a speed you can stop from at the line: traffic was coming from Alder Street, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming from Alder Street, on your right, was going round in front of you up Woodhouse Hill. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming from Alder Street, on your right, was going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone on up Woodhouse Hill and nothing more was coming from Alder Street: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone on up Woodhouse Hill.'
        }
      ]
    },
    {
      id:'test-centre-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Sheepridge Road, right into Chestnut Street and the test centre',
      instruction:'Take the next road on the right, please.',
      instructAt:p(215.5,-63.6),
      // (Set going as the direction is given, so it comes down Sheepridge Road as the car comes up to wait.)
      starts:[{actor:'home-car',at:p(215.5,-63.6),delay:0}],
      endAt:p(296,-115.8),
      // The junction, Sheepridge Road to the north-east, where the black car comes from, Chestnut Street, and the lane
      // beside the car, where the black car goes.
      quiet:[{x:265,z:-121,radius:16},{x:295,z:-160,radius:26},{x:285,z:-116,radius:14},{x:240,z:-92,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(237.1,-89.9)},frame:{yaw:0,pitch:20},state:'On Sheepridge Road.'},
        centre:{pause:{kind:'stop',at:p(257.4,-114.6)},when:{actor:'home-car',at:p(288.5,-151.2)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Chestnut Street.'},
        clear:{pause:{kind:'stop',at:p(257.4,-114.6)},when:{actor:'home-car',at:p(242.7,-91.9)},frame:{yaw:40,pitch:32},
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
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The black car coming down Sheepridge Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming down Sheepridge Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Chestnut Street',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Chestnut Street is clear to turn into, then go: the black car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
