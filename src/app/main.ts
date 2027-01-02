import {goneTown,saveCentre,savedCentre} from './savedCentre';
import {NotArrived,OWN_PLACES,fetchOwnPlace,ownPlace,ownPlaceName} from './ownPlaces';
import {nearPlane} from './nearPlane';
import {reviewAsk,markReviewed} from './reviewPrompt';
import {noticeOf} from '../decision/notice';
import {withPassedTraffic} from '../decision/passing';
import {withStops} from '../decision/stopLines';
import {withStepsOff} from '../decision/onFootAt';
import {Viewport} from '@babylonjs/core/Maths/math.viewport';
import locationJson from '../../content/locations/representative-residential-straight.json';
import crossingJson from '../../content/scenarios/crossing-restricted-view.json';
import movingOffJson from '../../content/scenarios/moving-off-safely.json';
import movingOffIntroJson from '../../content/scenarios/moving-off-intro.json';
import movingOffLocationJson from '../../content/locations/residential-moving-off.json';
import movingOffRubric from '../../content/rubrics/moving-off.json';
import brentwoodGuidedJson from '../../content/scenarios/brentwood-guided-traversal.json';
import kingsRoadZebraJson from '../../content/scenarios/brentwood-kings-road-zebra.json';
import goodmayesFreeDriveJson from '../../content/scenarios/goodmayes-free-drive.json';
import carParkLessonJson from '../../content/scenarios/car-park-lesson.json';
import {
  INFO,degToRad,headingDelta,localDirectionToWorld,localToWorld,parseLocation,parseScenario,
  type AttemptConditions,type AttemptResult,type FollowingVehicleActorDef,type PassingVehicleActorDef,type PedestrianActorDef,type Pose,type Scenario
} from '../contracts';
import {CyclistModels,CYCLIST_CREDIT} from '../actors/cyclistModel';
import {busVisual,cyclistVisual,deliveryCyclistVisual,motorbikeVisual,pedestrianFigure,vehicleVisual,walkerFigure} from '../actors/actorVisuals';
import {ROAD_USER_MODELS,RoadUserModel} from '../assets/roadUserModels';
import {preloadPhotos} from '../world/photoTextures';
import {VehicleLights,findLamps,type LampLayout,stillLamps} from '../actors/vehicleLights';
import {Bus,BUS_SIZE,BUS_TALL} from '../actors/bus';
import {setWork,TALL,WORK,WORK_IDS,isBig,type WorkId} from '../actors/vehicleKinds';
import {looksOf} from '../assets/workShapes';
import {workVisual} from '../actors/workVisual';
import {WorkVehicles} from '../assets/workVehicles';
import {busColours} from '../assets/busColours';
import {parkVans} from '../world/parkedVans';
import {appearance,crowdSteps,personPose,type Person} from '../world/crowd';
import {isWith} from '../world/peopleWith/way';
import {GOES} from '../world/peopleWith/things';
import {drivingView} from '../world/roundabouts';
import {ownWays} from '../actors/ownWays';
import {edgeStrips,roadEndAhead,ROAD_END_ID} from '../world/roadEnds';
import {Visits} from './visits';
import {PeopleRenderer} from '../world/peopleMesh';
import {AnimatedPeople} from '../world/animatedPeople';
import {BusStopBoarding} from '../world/boarding';
import {Weather,conditionsFrom,conditionsFromName,conditionsName,type Conditions} from '../world/weather';
import {installNightLight} from '../world/nightLight';
import {conditionsForDrive,falls,roadLampsOn,startsWith,trafficPace} from '../world/weatherChoice';
import {installWetAndWhite} from '../world/wetAndWhite';
import {ExtraWeather} from '../world/extraWeather';
import {sunAhead} from '../world/lowSun';
import type {OnRoad} from '../world/falling';
import type {Lamp} from '../world/streetscape';
import {junctionMouths,mouthPoint} from '../world/junctionControls';
import {signageSteps,type SignPlan} from '../world/signage';
import {placeLabel,type PlaceLabel} from '../world/placeLabel';
import {signageMeshSteps,type BuiltSignage} from '../world/signageMesh';
import {FOLLOWER_HALF_LENGTH,FOLLOWER_HALF_WIDTH,FollowingVehicle} from '../actors/followingVehicle';
import {PassingVehicle} from '../actors/passingVehicle';
import {PEDESTRIAN_RADIUS,Pedestrian,onwardFrom,onwardPath} from '../actors/pedestrian';
import {Soundscape,type RoadUserSound} from '../audio/soundscape';
import {MenuMusic} from '../audio/menuMusic';
import {Traffic,type TrafficCar} from '../actors/traffic';
import {RoadNetwork} from '../test/route';
import {ownWay} from '../test/ownWay';
import {routeLanePath} from '../test/routePath';
import {registerCorridor} from '../experiments/corridorMask';
import {FreeDriveAssist} from '../test/freeDriveAssist';
import {SHOW_ME,TELL_ME,pick,tellMeChoices,type ShowMeQuestion,type TellMeQuestion} from '../test/vehicleChecks';
import {CAR_CONTROLS,CarControls,type CarControlId} from '../vehicle/carControls';
import {CarControlsPanel,askTellMe,hideQuestion} from '../ui/carControlsPanel';
import {DRIVE_TOUR,DECISION_TOUR,SCENARIO_VIEW_TOUR,HOME_TOUR,PLACE_TOUR,SCENARIOS_TOUR,Tutorial} from '../ui/tutorial';
import {nextTip,type ControllerNames,type TipInput} from '../ui/controlTips';
import {LESSONS,planLesson,type Lesson} from '../lessons/syllabus';
import {CORRECTIONS,Instructor} from '../lessons/instructor';
import {DIFFICULTIES,SET_TRAFFIC,savedDifficulty,saveDifficulty,type Difficulty} from './difficulty';
import type {ExaminerListener} from '../test/examiner';
import {setupIllustrations} from '../ui/routeIllustration';
import {Examiner,planMock} from '../test/examiner';
import {atRedLight} from '../test/pullUp';
import {ExaminerVoice} from '../test/voice';
import {MockTestAssessor} from '../assessment/mockTest';
import goodmayesMockTestJson from '../../content/scenarios/goodmayes-mock-test.json';
import goodmayesLessonJson from '../../content/scenarios/goodmayes-lesson.json';
import {DriverBody} from '../cockpit/driverBody';
import {buildArea} from '../generator/area';
import {centreMap} from '../generator/centreMaps';
import {placeToGeo,type Geo} from '../preview/geo';
import {initStreetPhoto} from '../ui/streetPhoto';
import {centreRequest,setUpAreaSearch,setUpCentreBrowser,TEST_CENTRES} from '../ui/areaSearch';
import {chapterPage,deepLinkPath,focusOf,nextRoute,resolveDeepLink,type DeepLink} from './deepLink';
import {showRecentToast} from '../access/recent';
import {fullScreenNow,installed,portraitTouch,preferLandscape,setUpFullscreen} from '../ui/fullscreen';
import {Assessor} from '../assessment/assessor';
import {MovingOffAssessor} from '../assessment/movingOff';
import {CAR_MODELS,CarModel,PROP_ASSETS,PropLibrary,bakeParkedCars,loadCarModels,type ParkedCar} from '../assets/models';
import {addLPlates} from '../cockpit/lPlates';
import {learnerCarModel,roadUserCarModels,useVehicleSet,vehicleCredit} from '../assets/carSpecs';
import {BUS_MODELS,DEFAULT_PAINT,LEARNER_PAINT,PANEL_VAN,PARKED_CAR_COLOURS,VAN_PAINT,parkedSize,type CarModelId} from '../assets/carSpecs';
import {RouteSummary} from '../assessment/routeSummary';
import {ViewPracticeSummary} from '../assessment/viewPractice';
import {STEERING_RATIO,buildCockpit} from '../cockpit/cockpitModel';
import {ALL_MIRRORS,Mirror} from '../cockpit/mirror';
import {lookDone,sweepFor,sweepKind,sweepPlan,type SweepUser} from '../cockpit/lookAround';
import {ObservationTracker,type ObservationSource,type ObservationTarget} from '../cockpit/observation';
import {DriverHead,SHOULDER_POINTS} from '../cockpit/seat';
import {shareAlike} from '../engine/oneProgram';
import {warmUp} from '../engine/warm';
import {applyPose,configureScene,groundAt,onGround,setGround} from '../engine/babylonAdapter';
import {Camera,Engine,FreeCamera,Matrix,Quaternion,Scene,TransformNode,Vector3} from '../engine/babylon';
import {BodyMotion} from '../cockpit/bodyMotion';
import {FixedStepClock} from '../engine/clock';
import {PerfProbe} from '../engine/perfProbe';
import {PerfOverlay,perfOverlayWanted} from '../ui/perfOverlay';
import {pickQualityProfile} from '../engine/quality';
import {KeyboardInput,type InputAction,type ViewTarget} from '../input/keyboard';
import {SteerRamp} from '../input/steerRamp';
import {TILT_SENSITIVITY,TiltSteering,isLandscape,type TiltPermission} from '../input/tilt';
import {ScenarioRunner,type Outcome} from '../scenarios/scenarioRunner';
import {ZoneTracker} from '../scenarios/zones';
import {openAttemptStore} from '../storage/attempts';
import {Hud,setText} from '../ui/hud';
import {renderResults} from '../ui/results';
import {applyTextSize,loadTextSize,openGlossary} from '../ui/glossary';
import {inApp} from './inApp';
import {drillsDone,lessonsDone,markDrillDone,markLessonDone} from '../lessons/progress';
import {cleanRuns,recordRun,streakLabel,weakSpot} from '../lessons/coaching';
import {CHAPTERS,chapterProgress,manoeuvreDrill,nextToLearn,progressLabel,type Chapter,type ChapterItem} from '../lessons/chapters';
import {MANOEUVRE_BRIEFING,MANOEUVRE_NAMES,MOVE_OFF_WORDS,isBayPark,type ManoeuvreKind} from '../test/manoeuvres';
import {BayHighlight} from '../world/carParkMesh';
import {BayReferenceMarks} from '../world/bayReferenceMesh';
import {RearCamera} from '../cockpit/rearCamera';
import {BayDemo,bayReference,baySide,mirrorToLine,type BayRef,type DemoOutput} from '../test/bayCoach';
import {BayFraming} from '../cockpit/bayFraming';
import {BAY_REVERSE_LOOKAHEAD,bayPaths} from '../world/carPark';
import {bayReading} from '../examiner/rules';
import {markSheet,type SheetExtras} from '../ui/markSheet';
import type {SimModule} from '../contracts';
import {SteeringAssist} from '../vehicle/steeringAssist';
import {barrierBlocks,motorwayOf} from '../motorway/layout';
import {MotorwayTraffic} from '../motorway/traffic';
import {MotorwayAssist} from '../motorway/steering';
import {MotorwayCoach,startOf} from '../motorway/coach';
import {VehicleController,type ControlSource} from '../vehicle/vehicleController';
import {buildWorld,worldSteps} from '../world/buildWorld';
import {layoutStreetscape} from '../world/streetscape';
import {kerbFootprints,thinCarParks,townscapeSteps,type KerbFootprint} from '../world/townscape';
import {finishSteps} from '../decision/finishPlace';
import {lightWays} from '../world/lightView';
import {onCrossing} from '../world/zebraBeacons';
import {clearSteps,settleSteps} from '../world/settleSpawn';
import {STRETCH,all,inStretches,type Steps} from '../world/steps';
import {buildStreetscape,parkedFootprints,sectionKey,type BuiltStreetscape} from '../world/streetscapeMesh';
import type {StreamRange} from '../world/cellStream';
import {CompositeCollisions,pointToBox,type DynamicFootprint} from '../world/collisions';
import {StaticObstacles} from '../world/obstacles';
import {pointAtAlong,sampleRoad,surfaceAt} from '../world/roadGeometry';
import {bankColliders} from '../world/lanes/banks';
import {laneWay} from '../world/lanes/way';
import {LaneUsers,onLane} from '../actors/laneUsers';
import {laneFigure,laneVisual} from '../actors/laneUserVisuals';
import {LANE_WORDS} from '../lessons/laneCoach';
import {buildLane} from '../world/lanes/banksMesh';
import {buildGuide} from '../world/guide';
import {buildSignalHeads} from '../world/signals';
import {TrafficSignals} from '../world/trafficSignals';
import {buildRoadworks} from '../world/roadworks/draw';
import {isTemporary,lightsFor} from '../world/roadworks/lights';
import {inWayOf,pickWorks,seededRandom,standingOn} from '../world/roadworks/place';
import {placeWorks,worksFootprints,type Works} from '../world/roadworks/works';
import {lookFirst} from '../actors/stepOut';
import {takesUp} from '../world/peopleWith/takesUp';
import {PeopleWith} from '../world/peopleWith/peopleWith';
import {hasPatrols,patrolsReady,schoolPatrols,type SchoolPatrols} from '../world/peopleWith/schoolPatrols';
import {SEAT,buildSignalLights,type LightPole} from '../world/signalLights';
import {StreetModels} from '../world/streetModels';
import {loneTrees,plantTrees,woodFloors,type Woodland} from '../world/trees';
import {NONE,personId,type LeftOut} from '../world/leaveOut';
import {layAreas} from '../world/groundAreas';
import {layoutClearOfSea,seaColliders,type Sea} from '../world/sea';
import {HouseModels} from '../world/houseModels';
import {StreetKit} from '../world/streetKit';
import {SunShadows,rendererName,shadowsWanted} from '../world/shadows';
import {drape,type Terrain} from '../world/terrain';
import {SeatedXr,detectXr} from '../xr/xrSession';
import {yawPitch} from '../xr/headOrientation';
import {HeadTracker,PhoneViewer} from '../xr/phoneViewer';
import {MENU,ViewerHud,type GazeItem} from '../xr/viewerHud';
import {ControllerInput,DRIVE_ACTIONS,DRIVE_ACTION_LABEL,STANDARD_EXTRA,type PadLike,EXTRA_ACTIONS,EXTRA_ACTION_LABEL,describeBinding,loadBindings,loadCheckedDevice,saveBindings,saveCheckedDevice,storageWorks,type ControllerState,type DriveAction,type ExtraAction} from '../xr/controllerInput';
import {SETTINGS_LIMITS,VIEWER_SLOTS,activeSettings,applySettings,clampSettings,defaultSettings,loadViewers,saveViewers,type ViewerSettings} from '../xr/viewerSettings';
import {LEARNER_CAR,MOTORWAY_CAR,type Controls} from '../vehicle/kinematics';
import {VIEWER_PROFILES,estimatedScreenWidthMm,type ScreenInfo} from '../xr/viewerProfiles';
import {EventLog} from './eventLog';
import {Session} from './session';
import {Access,type DriveSummary,type PaidDrive} from '../access/access';
import {setUpTheme} from '../ui/theme';
import {reloadWhenStale} from './staleBuild';
import {fetchArriving} from '../assets/arriving';
import {AdaptiveScale,settleLevel} from '../engine/renderScale';
import {StillPicture} from '../engine/stillPicture';
import {DecisionRunner,type DecisionRunResult,type RunnerScene} from '../decision/runner';
import type {DecisionRoute} from '../decision/route';
import {findSet,listedCentres,setCentre,SETS,SET_IDS,type SetEntry} from '../decision/sets';
import {SetLoader} from '../decision/sets/load';
import {easeWheel} from '../cockpit/wheelSmoothing';
import {approachLanes,decisionPath,decisionPathSteps,junctionDiscs,laneTaken,rightWays,ringWays,routeBlocks,startRoads,streetFurniture,turnsOn} from '../decision/plan';
import {commitFor,rightAnswer} from '../decision/commit';
import {FIRST_EXITS} from '../decision/firstExits';
import {actorDefs} from '../decision/actors';
import {decisionReport} from '../decision/report';
import {ACTION_LOOK} from '../decision/actions';
import {isAmber} from '../decision/amber';
import {DecisionPanel} from '../ui/decisionPanel';
import {RoomBehind} from '../decision/roomBehind';
import {outOfSight,picturedAt} from '../decision/busy';
import {BUSY_SETS} from '../decision/busySets';
import {bareRound,frameQuestion,leaveOut,fromCar,inTheWay,lightsInTheWay,tallThings,type Frame,type Free,type Shot,type Tall} from '../decision/framing';
import {gapLabel,type JudgedGap} from '../decision/gap';
import {renderDecisionResults} from '../ui/decisionResults';

const LOOK_SENSITIVITY=.004;
const SIM_STEP=1/60;
/** Indicators flash by wall-clock time (seconds): on while the scene is paused, for a decision about a signal. */
const flashTime=()=>performance.now()/1000;
/** On every set's button in Scenarios. */
const DECISION_ICON='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
/** A set's everyday traffic is kept within this far of the car (metres): a car further off comes back nearer, out of sight. */
const DECISION_RANGE=180;
/** A place with roads further than this from its middle (metres; over 2 km across) builds its scenery near the car only. */
const LARGE_AREA=1000;
/** How far round the car a large area's houses and street (fog closes in by 650 m), and parked cars (drawn to 160 m), are kept built. */
const STREET_RANGE:StreamRange={near:450,far:600},PARKED_RANGE:StreamRange={near:220,far:320};
/** A phone's: a whole town of houses and parked cars at once is several hundred megabytes, and a phone's browser
 * closes a page that takes that much. (Parked cars are not drawn past 160 m, a phone's mirrors past 150 m.) */
const PHONE_STREET_RANGE:StreamRange={near:200,far:290},PHONE_PARKED_RANGE:StreamRange={near:180,far:250};
/** Trees: as far as they stand out from the ground. */
const TREE_RANGE:StreamRange={near:360,far:440},PHONE_TREE_RANGE:StreamRange={near:220,far:290};
/** The most frames a second a phone draws. */
const FRAME_CAP=30;
/** Settling the picture's sharpness while loading: a frame may take this long (ms), two thirds of one at FRAME_CAP (a drive is dearer
 * than its first moments), and no level is waited for longer than this. */
const SETTLE_BUDGET_MS=22,SETTLE_LATE_MS=2500;
/** Milliseconds a frame spent building a large area's scenery as the car moves. */
const STREAM_MS=4;
/** The same in a frame that is not drawn: behind a menu, and behind the loading card (a press there waits for nothing). */
const STREAM_STILL_MS=8,STREAM_COVERED_MS=24;
/** Whether a place is large enough to build its scenery near the car only (and has no terrain to drape it on). */
const largeArea=(l:{roads:ReadonlyArray<{centreline:ReadonlyArray<{x:number;z:number}>}>},terrain:unknown)=>
  !terrain&&l.roads.some(r=>r.centreline.some(p=>Math.max(Math.abs(p.x),Math.abs(p.z))>LARGE_AREA));
/** 'stick': a game controller's stick (in the headset; 'buttons' there are the controller's steer buttons). */
type SteeringMode='assist'|'tilt'|'buttons'|'stick';
const EARLY_STOP_HINT_SECONDS=8;
const HORIZONTAL_FOV=degToRad(95);
/** What a question is about is kept this far below the top of the screen, clear of the buttons there (pixels). */
const QUESTION_TOP=60;
/** Looking ahead, the camera glances slightly down (as a seated driver does), so the wheel and hands are in view.
 * Camera only: the head direction, and so observations, are unchanged. Not applied to mirror and shoulder views. */
const FORWARD_GLANCE=degToRad(11);
/** While a mirror view is selected the view narrows, like focusing on the glass (door mirrors are smaller). */
const MIRROR_FOCUS_FOV={interior:degToRad(50),door:degToRad(40)};
/** Recorded voices (tools/voice/make_voice.mjs): the instructor (Sonia) and the examiner (Ryan). */
const INSTRUCTOR_CLIPS='voice/',EXAMINER_CLIPS='voice/examiner/';

function byId<T extends HTMLElement>(id:string):T{
  const el=document.getElementById(id);
  if(!el)throw new Error(`Missing #${id}`);
  return el as T;
}

/** Per-exercise road users, scoring and visuals; rebuilt whenever an exercise starts. */
interface ExerciseRuntime{
  scenario:Scenario;
  /** Parked practice in the phone viewer: not assessed, not saved. */
  familiarisation:boolean;
  modules:SimModule[];
  /** A lesson's instructor. */
  instructor:Instructor|MotorwayCoach|null;
  /** Those met on a country lane (the Country roads lessons). */
  laneUsers:LaneUsers|null;
  runner:ScenarioRunner;
  zones:ZoneTracker;
  assist:SteeringAssist|null;
  /** The free-driving assistance (no route): its way ahead is kept up to date each frame. */
  freeAssist:FreeDriveAssist|null;
  /** After the end of a route (a test's or a lesson's): the free drive's assistance takes over. */
  afterRoute:FreeDriveAssist|null;
  pedestrian:Pedestrian|null;
  follower:FollowingVehicle|null;
  passers:PassingVehicle[];
  buses:Bus[];
  traffic:Traffic|MotorwayTraffic|null;
  /** Mock test: the examiner (directions; the Task button repeats the last). */
  examiner:Examiner|null;
  /** Traffic lights running at this location (generated areas), or null. */
  trafficSignals:TrafficSignals|null;
  /** Timing variation in use this attempt, if the scenario has any. */
  readonly variant:Scenario['variants'][number]|null;
  chooseVariant(forced?:string|null):void;
  /** Records whether the vehicle step that just ran produced a collision. */
  afterVehicleStep(firstNewEvent:number):void;
  finish(outcome:Outcome):AttemptResult;
  current():unknown[];
  renderVisuals():void;
  dispose():void;
}

export async function boot():Promise<void>{
  const hud=new Hud();
  const session=new Session();
  session.onChange(state=>hud.showOnly(state,session.error));
  // ---- Visits: how the app is used (visits.ts), named by the screen showing ----
  let visitDrive='';
  const shown=(id:string)=>{const el=document.getElementById(id);return !!el&&!el.hidden};
  const visits=new Visits(()=>{
    if(shown('busy'))return 'loading';
    if(shown('screen-account'))return `account:${byId('screen-account').dataset['mode']??'account'}`;
    if(shown('screen-about'))return 'about';
    if(session.state==='running')return `drive:${visitDrive}`;
    if(session.state==='paused')return `paused:${visitDrive}`;
    if(session.state==='finished')return `results:${visitDrive}`;
    if(session.state!=='ready')return session.state;
    const place=(document.getElementById('place-title')?.textContent??'').toLowerCase()||'places';
    if(shown('exercise-detail'))return `exercise:${(document.getElementById('exercise-title')?.textContent??'').slice(0,40)}`;
    if(shown('place-list'))return place;
    return 'home';
  });
  const driveKind=(id:string)=>id.endsWith('-mock-test')?'mock test':id.endsWith('-lesson')?'lesson':id.endsWith('-free-drive')?'free drive':'drill';
  /** Draws the street only when it has changed, while no drive is running. */
  const still=new StillPicture();
  // ---- Loading: building a place or starting a drive blocks the page for a few seconds; say so first ----
  const busyBox=byId('busy'),busyText=byId('busy-text'),busyStep=byId('busy-step'),busyPct=byId('busy-pct'),busyBar=byId('busy-bar');
  /** Lets the browser draw (two frames; a moment at most, should frames not come, as in a hidden tab). */
  const drawn=()=>new Promise<void>(r=>{let done=false;const go=()=>{if(!done){done=true;r()}};requestAnimationFrame(()=>requestAnimationFrame(go));setTimeout(go,120)});
  type Report=(percent:number,step?:string)=>Promise<void>;
  const report:Report=async(percent,step)=>{
    const p=Math.max(1,Math.min(100,Math.round(percent)));
    busyPct.textContent=`${p}%`;busyBar.style.width=`${p}%`;busyBar.parentElement!.setAttribute('aria-valuenow',String(p));
    if(step!==undefined)busyStep.textContent=step;
    await drawn();
  };
  /** The pictures of the street drawn so far; and until each mirror has had its turn since the `from`th (a second at most: none are
   * drawn in a hidden tab), so that a loading card never goes from in front of the place before. */
  let pictures=0;
  const whole=async(from:number,seen:(share:number)=>void)=>{for(const end=performance.now()+1000;pictures-from<quality.mirrorUpdateInterval&&performance.now()<end;){seen((pictures-from)/quality.mirrorUpdateInterval);await drawn()}};
  /** The work is so much of the bar, the first pictures the rest: the first of all takes a slow phone seconds. It comes to 100% as the card goes. */
  const TO_DRAW=92;
  /** What waits for the loading screen to go, in turn. */
  const whenShown:Array<()=>void>=[];
  /** Shows the loading screen (1–100%), lets the browser draw it, runs `work` (which reports as it goes), hides it. A drive begun behind it
   * stands still until it has gone: nothing is asked, said or driven where nobody sees it. */
  const withLoading=async<T,>(text:string,work:(report:Report)=>T|Promise<T>):Promise<T>=>{
    busyText.textContent=text;busyStep.textContent='';busyBox.hidden=false;clock.hold('loading');
    await report(1);
    try{
      const result=await work((percent,step)=>report(percent*TO_DRAW/100,step));
      still.ask();const from=pictures;await report(TO_DRAW);await whole(from,share=>void report(TO_DRAW+(100-TO_DRAW)*share));void report(100);
      return result;
    }finally{busyBox.hidden=true;clock.hold('loading',false);for(const f of whenShown.splice(0))f()}
  };
  /** Above none while a place is being built: the last picture stays behind the loading screen (drawing half a street takes time from it). */
  let laying=0;
  const paced=async<S extends [number,string?],T>(steps:Generator<void|S,T,void>,stage?:(...of:S)=>Promise<void>):Promise<T>=>{
    laying++;
    try{return await inStretches(steps,stage)}finally{laying--}
  };
  /** Builds a place with the loading screen's percent going from `from` to `to`. */
  let streetKitLoading:Promise<void>|null=null;
  let warmed:unknown=null;
  /** Building it is so much of that; getting ready to draw it the rest (its materials' programs). */
  const BUILT=.97;
  const loadLocation=async(id:string,rep:Report,from=0,to=100,set=false)=>{
    await streetKitLoading;
    // (Whoever sees children over the road here is there from the start, not some seconds into the drive: only a free drive has them, and
    // they are fetched as the streets are built. Another kind of drive opened first asks for them as a free drive starts.)
    const here=locations.get(id),patrols=here&&!set&&driveMode==='free'&&conditions.time==='day'?patrolsReady(scene,here):null;
    patrols?.catch(()=>{/* said below, once waited for */});
    const built=warmed===world&&place.id===id?to:from+(to-from)*BUILT;
    await paced(locationStages(id),(p,step)=>rep(from+(built-from)*p/100,step));
    await patrols;
    // (The place's own only, and once: the car models' templates are never drawn as they stand.)
    if(warmed===world)return;
    laying++;
    try{await warmUp(world.root.getChildMeshes(),undefined,share=>void rep(built+(to-built)*share))}finally{laying--}
    warmed=world;
  };
  // ---- Tutorial: the home and driving tours, first time by themselves, and from the Tutorial buttons ----
  const tutorial=new Tutorial();
  /** A first Scenarios drive whose own tour (the camera button) is still to come: the driving tour waits for it. */
  let viewTourToCome=false;
  /** The driving tour with the drive held still (the clock stops until it is finished). */
  const driveTour=(once:boolean)=>{
    // (Not in a headset: the tour is on the page, which cannot be seen there.)
    if(session.state!=='running'||tutorial.active||viewer.active||xr.wanted)return;
    // (Behind the loading screen, nothing it points at can be seen yet.)
    if(once&&(!busyBox.hidden||viewTourToCome)){setTimeout(()=>driveTour(true),200);return}
    clock.hold('tour');
    const done=()=>clock.hold('tour',false);
    if(!once)tutorial.start(DRIVE_TOUR,done);else if(!tutorial.startOnce('drive',DRIVE_TOUR,done))done();
  };
  /** Opened by a link (deepLink.ts): until what it names is there, or is not to be had. */
  let linked=deepLinkPath(location.search)!==null;
  /** The home tour, once the home screen is really what is looked at (asked at each way to it): not behind a loading card, nor over what a
   * link opens. */
  const homeTour=()=>void setTimeout(()=>{if(session.state==='ready'&&!linked&&busyBox.hidden&&byId('home-main').offsetParent&&!tutorial.active)tutorial.startOnce('home',HOME_TOUR)},400);
  session.onChange(state=>{
    if(state==='ready')homeTour();
    else if(state==='running')setTimeout(()=>driveTour(true),700);
    else tutorial.close();
  });
  byId('tutorial-home').addEventListener('click',()=>tutorial.start(byId('place-list').hidden?HOME_TOUR:PLACE_TOUR));
  byId('hud-tutorial').addEventListener('click',()=>driveTour(false));
  // Inside the Practical app: nothing sold, no VR offered (the page is marked for its styles).
  inApp();
  hud.showOnly('loading');
  // The Traffic Cars pack by default; ?cars=current: the earlier set; ?cars=mixed: with the new Peugeot 208 and pickup; ?cars=new: the new pack; ?cars=kenney: the Kenney Car Kit; ?cars=pack20: the 20-vehicle pack; ?cars=traffic: the Traffic Cars pack. Before any street is laid out.
  {const cars=new URLSearchParams(location.search).get('cars');useVehicleSet(cars==='mixed'?'mixed':cars==='new'?'new':cars==='kenney'?'kenney':cars==='pack20'?'pack20':cars==='current'?'current':'traffic')}
  // A page from before an update: reload for the current version (not during a drive).
  reloadWhenStale(()=>session.state==='running');
  // Every failure is shown on screen rather than leaving a blank canvas.
  // An unexpected error: the learner is asked to reload; what it was goes to the console (and the page, for tests), never the screen.
  const unexpected=(detail:string)=>{
    console.error('Unexpected error:',detail);
    byId('error-message').dataset['detail']=detail;
    session.fail('Reload to try again.');
  };
  const failed=(e:unknown)=>unexpected(String((e as Error)?.message??e));
  // (With no error of its own it is not this app's: another site's script, sign-in say, or a browser's notice.)
  window.addEventListener('error',event=>{if(event.error)unexpected(event.message||'Unexpected error');else console.warn('[Driving Practice] not the app\'s:',event.message)});
  // Something fetched or made ready in the background: a drive goes on without it, and so does a menu when it did not
  // arrive. (What the learner asked for says itself that it failed: `failed`.)
  const NOT_ARRIVED=/failed to fetch|load failed|networkerror|network connection|module script failed|dynamically imported module|unable to (?:pre)?load/i;
  window.addEventListener('unhandledrejection',event=>{
    const what=String((event.reason as Error)?.message??event.reason);
    if(session.state==='running'||session.state==='paused'||busyBox.hidden&&NOT_ARRIVED.test(what))console.warn('[Driving Practice] went on without:',what);
    else unexpected(what);
  });
  byId('error-reload').addEventListener('click',()=>location.reload());

  const canvas=byId<HTMLCanvasElement>('sim-canvas');
  const quality=pickQualityProfile(location.search,matchMedia('(pointer: coarse)').matches,innerWidth);
  const tilesWanted=new URLSearchParams(location.search).get('tiles')!=='0';
  let backdrop:import('../experiments/tilesBackdrop').TilesBackdrop|null=null;
  /** A phone that is not keeping up (frames under 10 a second) sheds work a step at a time: `slowSeconds` of slow frames
   * since the last step, `driveSeconds` into the drive (the first few, while everything loads, do not count), `shed` the
   * steps taken (1: mirrors drawn half as often and coarser 3D map tiles; 2: the 3D map tiles given up for this route),
   * and whether the last route's tiles were given up (the next route's start coarser). */
  let slowSeconds=0,driveSeconds=0,shed=0,tilesDropped=false;
  const SHED_SETTLE=8,SHED_AFTER=4;
  const hideTilesCredit=()=>{const box=document.getElementById('tiles-backdrop-credit')?.parentElement;if(box)box.style.display='none'};
  let engine:Engine;
  try{
    // (Scenarios show the real place beyond the built world from Google's 3D tiles, unless ?tiles=0: the tiles need
    // 64-bit matrices, and the plug-in that
    // cuts the built world to its strip is registered before any material is made.)
    if(tilesWanted)registerCorridor();
    engine=new Engine(canvas,quality.antialias,{stencil:true,preserveDrawingBuffer:false,useHighPrecisionMatrix:tilesWanted},true);
    shareAlike(engine);
    // (Without WebGL 2 the houses are drawn black.)
    if(engine.webGLVersion<2){engine.dispose();throw new Error('No WebGL 2')}
  }catch(error){
    session.fail('This browser could not start 3D graphics (WebGL). Try an up-to-date Chrome, Edge, Safari or Firefox.');
    throw error;
  }
  // Babylon counts its scaling level in CSS pixels; the levels here count the screen's own pixels (an iPhone has three
  // to each CSS pixel: at level 1 in CSS pixels it drew a third as many each way, at 1.5 under a fifth).
  const devicePixels=Math.min(window.devicePixelRatio||1,quality.id==='phone'?3:2);
  const setSharpness=(level:number)=>engine.setHardwareScalingLevel(level/devicePixels);
  setSharpness(quality.hardwareScaling);
  // (Sharper while the phone keeps up. Struggling at the start's level, one step coarser rather than half the frame
  // rate; never as coarse as one device pixel in three, which was too blurry.)
  const sharpness=quality.id==='phone'?new AdaptiveScale(quality.hardwareScaling,2.5,{cap:new URLSearchParams(location.search).get('fps')!=='60'?FRAME_CAP:0}):null;

  /** While set, each frame is drawn at once (no cap) and to its end, and its cost (ms) goes here: settleSharpness. */
  let frameCost:((ms:number)=>void)|null=null;
  /** What a frame costs at a level: the dearest of three (the mirrors take turns, one a frame), after three to warm up. */
  const costAt=(level:number)=>new Promise<number>(done=>{
    setSharpness(level);
    const costs:number[]=[],end=()=>{clearTimeout(late);frameCost=null;done(Math.max(...costs.slice(-3)))},late=setTimeout(()=>{costs.push(Infinity);end()},SETTLE_LATE_MS);
    frameCost=ms=>{costs.push(ms);if(costs.length===6)end()};
  });
  /** Behind the loading screen: the picture as sharp as this phone can draw it, from the drive's first frame. */
  const settleSharpness=async():Promise<void>=>{
    if(!sharpness)return;
    // (Its shaders and textures first: they are not the cost of a frame.)
    await Promise.race([scene.whenReadyAsync(),new Promise(r=>setTimeout(r,SETTLE_LATE_MS))]);
    sharpness.settle(await settleLevel(quality.hardwareScaling,costAt,SETTLE_BUDGET_MS));
    setSharpness(sharpness.level);
  };

  installNightLight();installWetAndWhite();
  const scene=new Scene(engine);
  configureScene(scene);
  // Day or night, dry or rain: from the address (?time=night, ?weather=rain), else the driver's own choice, else by day
  // (driving tests are) and dry or raining as it is now where the drive is (?weather=live asks for that even under test automation, which otherwise drives in
  // the day and dry, so its pictures do not change with the clock).
  const weather=new Weather(scene,quality);
  /** The bay to park in during a bay parking drill (hidden otherwise). */
  const bayHighlight=new BayHighlight(scene);
  const CONDITIONS_KEY='dp-conditions';
  const askedConditions=(()=>{const q=new URLSearchParams(location.search);return q.get('weather')==='live'?null:q.has('time')||q.has('weather')?conditionsFrom(location.search):null})();
  const savedConditions=()=>{try{return localStorage.getItem(CONDITIONS_KEY)}catch{return null}};
  /** The drive follows the weather now unless the address or the driver chose conditions. */
  const followsWeather=()=>!askedConditions&&savedConditions()===null&&(!navigator.webdriver||new URLSearchParams(location.search).get('weather')==='live');
  /** Where the weather is followed: the drive's test centre, else the driver's centre, else London. */
  const LONDON={lat:51.5074,lon:-0.1278};
  let weatherAt=LONDON;
  let liveWeather=false;
  /** The Settings choice: Live while the weather is followed. */
  const showConditions=()=>{for(const r of document.querySelectorAll<HTMLInputElement>('input[name="conditions"]'))r.checked=r.value===(followsWeather()?'live':conditionsName(chosenConditions))};
  /** What the driver chose (or the weather outside), and what this drive is driven in (weatherChoice.ts `conditionsForDrive`). */
  let chosenConditions:Conditions=askedConditions??(followsWeather()?{time:'day',rain:false}:conditionsFromName(savedConditions()));
  let conditions=chosenConditions,driveKindNow:{mock:boolean;asks:boolean;seed:number}|null=null;
  const settleConditions=()=>{conditions=driveKindNow?conditionsForDrive(chosenConditions,{...driveKindNow,follows:followsWeather(),exact:!!askedConditions}):chosenConditions;applyConditions()};
  session.onChange(state=>{if(state==='ready'&&driveKindNow){driveKindNow=null;settleConditions();showCredit()}});
  let streetLamps:readonly Lamp[]=[];
  /** What can stand between the camera and a road user (decision/framing.ts). */
  let tall:readonly Tall[]=[];
  /** How far the camera behind the car may be from it here (roomBehind.ts). */
  let roomBehind=new RoomBehind([]);
  /** How tall one of the everyday road users is (metres). */
  const heightOf=(c:TrafficCar)=>c.as?WORK[c.as].height:c.kind==='bus'?BUS_TALL:1.6;
  /** The buses, lorries and tall vans beside and behind the car, the route's and the traffic's. */
  const busesNear=(p:{x:number;z:number}):Tall[]=>[...(runtime?.traffic?.cars??[]).filter(c=>c.visible&&heightOf(c)>TALL).map(c=>({pose:c.pose,halfWidth:c.halfWidth,halfLength:c.halfLength,height:heightOf(c)})),
    ...(runtime?.buses??[]).filter(b=>b.visible).map(b=>({pose:b.pose,...BUS_SIZE,height:BUS_TALL}))]
    .filter(b=>Math.hypot(b.pose.position.x-p.x,b.pose.position.z-p.z)<18)
    .map(b=>({x:b.pose.position.x,z:b.pose.position.z,heading:b.pose.heading,halfWidth:b.halfWidth,halfDepth:b.halfLength,height:b.height,from:0}));
  /** The poles of the traffic lights running now. */
  let lightPoles:readonly LightPole[]=[];
  let lights:ReturnType<typeof buildSignalLights>|null=null;
  let conditionsCar:TransformNode|null=null;
  let extraWeather:ExtraWeather|null=null;
  const applyConditions=()=>{
    // (While starting up there is no car yet, nor the rest of this: applied once it is there.)
    if(!conditionsCar)return;
    // (A low sun is ahead of the car as the drive starts, and stays there.)
    if(conditions.air==='low-sun')weather.lowSun=sunAhead(vehicle.state.heading);
    weather.apply(conditions,streetLamps);extraWeather?.apply(conditions,place,vehicle.state.position,weather.lowSun);still.ask();
    // (Changed part-way through a drive: the headlights and wipers come on, as they are at the start of one.)
    if(runtime){carControls.switchOn('wipers',falls(conditions));for(const c of startsWith(conditions))carControls.switchOn(c)}
  };
  /** By day; rain from the forecast for this hour there (dry when it cannot be had). */
  const followWeather=async(at:{lat:number;lon:number})=>{
    weatherAt=at;
    if(!followsWeather())return;
    const rain=await fetchArriving(`/api/weather?lat=${at.lat.toFixed(2)}&lon=${at.lon.toFixed(2)}`,{credentials:'omit'})
      .then(r=>r.ok?r.json() as Promise<{rain?:boolean}>:null).then(r=>r?{rain:!!r.rain}:null).catch(()=>null);
    if(!followsWeather()||weatherAt!==at)return;
    liveWeather=!!rain;
    chosenConditions={time:'day',rain:!!rain?.rain};
    settleConditions();showConditions();showCredit();
  };
  /** Other road users drive with their lights on after dark and in rain, fog and snow. */
  const roadLightsOn=()=>roadLampsOn(conditions);
  /** The places there are so far: the small streets, and each map once it is fetched (ownPlaces.ts) or built (openArea). */
  const locations=new Map([locationJson,movingOffLocationJson].map(raw=>{const l=ownPlace(raw);return [l.id,l] as const}));
  /** Real ground heights where a place has them (content/terrain); the world is laid on them once dressed. */
  const grounds=new Map<string,Terrain>();
  const coming=new Map<string,Promise<void>>();
  const fetchPlace=(id:string):Promise<void>|undefined=>{
    if(locations.has(id))return;
    let c=coming.get(id);
    if(!c)coming.set(id,c=fetchOwnPlace(id).then(({location,ground})=>{if(ground)grounds.set(id,ground);locations.set(id,location)}).finally(()=>coming.delete(id)));
    return c;
  };
  const scenarios=new Map([crossingJson,movingOffJson,movingOffIntroJson,brentwoodGuidedJson,kingsRoadZebraJson,goodmayesFreeDriveJson,goodmayesMockTestJson,goodmayesLessonJson,carParkLessonJson].map(raw=>{
    const s=parseScenario(raw);
    if(!locations.has(s.locationId)&&!OWN_PLACES.includes(s.locationId))throw new Error(`Scenario ${s.id} is for unknown location ${s.locationId}`);
    return [s.id,s] as const;
  }));
  // The world is rebuilt when an exercise takes place somewhere else.
  let place=locations.get(parseLocation(locationJson).id)!;
  let terrain=grounds.get(place.id)??null;
  setGround(terrain?(x,z)=>terrain!.heightAt(x,z):null);
  let world=buildWorld(scene,place,quality,terrain,largeArea(place,terrain)?STREET_RANGE:null);
  /** The sea at the places that have it (public/sea), by location. */
  const seas=new Map<string,Sea>();
  // Sun shadows near the car (the sun belongs to the world, so they are remade with it).
  const shadowsOn=shadowsWanted(location.search,rendererName(engine._gl as WebGLRenderingContext|null));
  let shadows=shadowsOn?new SunShadows(scene,world.sun,quality):null;
  let staticObstacles=new StaticObstacles(place.blocks);
  /** Whether (x, z) is on a carriageway of the place being driven (the assisted steering's path keeps the car on it). */
  const onCarriageway=(x:number,z:number)=>surfaceAt(place,x,z)?.kind==='carriageway';
  /** The way along a planned mock test's or lesson's roads, as the assisted car drives it: past parked cars and islands' bollards. */
  const lanesOf=(legs:Parameters<typeof routeLanePath>[0])=>{const standing=[...kerbCars,...furniture];return ownWay(place,routeLanePath(legs,standing,drivingView(place).junctions,onCarriageway),standing)};
  // Streets from map data: a start facing somewhere to go (RoadNetwork.startNear), worked out once per place.
  // Set as the place's own start before its streets are laid out, so parked cars keep clear of where the car is.
  const settled=new WeakSet<typeof place>();
  function* settleStart(l:typeof place):Steps{
    if(settled.has(l))return;
    settled.add(l);
    yield* settleSteps(l);
  }
  const spawnOf=(l:typeof place):Pose=>{
    if(l.motorway)return startOf(motorwayOf(l)!,'join').pose;
    all(settleStart(l));
    return {position:{x:l.spawn.position.x,y:0,z:l.spawn.position.z},heading:degToRad(l.spawn.headingDeg)};
  };
  /** What each place was last opened for (the scenario set driven there, or its map), and what the streets standing were built for:
   * every set of a test centre has the same place id, and each has streets, signs and parked cars of its own. */
  const openedFor=new Map<string,unknown>();
  /** The test centres opened that have a bigger map (generator/centreMaps.ts), by place, and whether they stand on it now. */
  const mappedCentres=new Map<string,{request:import('../generator/area').AreaRequest;moved:boolean}>();
  let builtFor:unknown=place.id,builds=0;
  /** Building a place, in stages: [percent done, what comes next] after each (the loading screen shows them). */
  function* locationStages(id:string):Generator<void|[number,string?],void,void>{
    const wanted=openedFor.get(id)??id;
    // (The same again, as after "Try again": the streets stand.)
    if(place.id===id&&builtFor===wanted){locations.set(id,place);return}
    builtFor='';
    yield [3,'Clearing away the last place'];
    // (The houses' and shops' own materials go with them: those on no mesh now, their section freed, too.)
    streets?.dispose();scenery=[];streets=null;woods=null;leftOut=NONE;placedAt=null;
    // (Gone until the new place's sun has its own: frames are still drawn while the place is built.)
    shadows?.dispose();shadows=null;
    backdrop?.dispose();backdrop=null;
    hideTilesCredit();
    world.dispose();
    place=locations.get(id)!;
    yield* settleStart(place);
    terrain=grounds.get(place.id)??null;
    setGround(terrain?(x,z)=>terrain!.heightAt(x,z):null);
    yield [8,'Laying the roads and buildings'];
    world=yield* worldSteps(scene,place,quality,terrain,largeArea(place,terrain)?STREET_RANGE:null,terrain?null:seas.get(place.id)??null);
    if(shadowsOn){shadows=new SunShadows(scene,world.sun,quality);shadows.castOnlyUnder(cockpit.root)}
    placeModels();
    yield* dressStages(40,97);
    vehicle.setSpawn(spawnOf(place));
    hud.setStatus('');
    showCredit();
    builtFor=wanted;builds++;
    yield [100];
  }
  const useLocation=(id:string)=>{for(const _ of locationStages(id)){/* all at once */}};
  // Scenery models for the location; any that are unavailable leave the simple shapes in place.
  const props=new PropLibrary(scene);
  const placeModels=()=>{
    const root=world.root;
    for(const m of place.models)void props.place(root,m.asset,`model-${m.id}`,m.position.x,m.position.z,m.facingDeg).then(node=>{
      if(node)node.position.y+=groundAt(m.position.x,m.position.z);
      if(node&&m.replacesBlock)scene.getMeshByName(m.replacesBlock)?.setEnabled(false);
    });
  };
  placeModels();
  // Houses, gardens and street furniture (streetscape) and parked cars; collisions match what is drawn.
  let carModels=new Map<CarModelId,CarModel|null>();
  let sceneryStats={houses:0,parkedCars:0,colliders:0};
  /** Diagnostics: the cars parked in the scene. */
  let parkedList:Array<{model:string;colour:string;x:number;z:number}>=[];
  let signPlan:SignPlan={panels:[],shelters:[],canopies:[],colliders:[]};
  let signage:BuiltSignage|null=null;
  let crowd:Person[]=[];
  /** A decision test's own bus is got on to as the learner comes this near it (metres): seen from behind it, not over before. */
  const GETS_ON=34;
  /** People at bus stops getting on the background buses (this drive's). */
  let boarding:BusStopBoarding|null=null;
  /** Cars parked at the kerb (generated areas): background traffic passes them. */
  let kerbCars:KerbFootprint[]=[];
  /** Roadworks on the streets now: a set's own, or this drive's; and the streets as they are without a drive's. */
  let works:Works[]=[];
  let bare:{kerbCars:KerbFootprint[];colliders:typeof place.blocks;standing:ReturnType<typeof standingOn>;parked:ReturnType<typeof bakeParkedCars>|null}|null=null;
  /** Posts, lamps, trees and signs: a sign of roadworks stands beside one, not in it. */
  const standsThere=(x:number,z:number)=>!!staticObstacles.firstCollision({position:{x,y:0,z},heading:0},.35,.35);
  /** A drive's roadworks put on the streets, and those parked there away while they last (none: the streets as they were). */
  const setWorks=(next:Works[])=>{
    if(!bare||!works.length&&!next.length)return;
    works=next;
    const away=inWayOf(next),{kerbCars:cars,colliders,parked}=bare;
    kerbCars=[...cars.filter(c=>!away(c)),...next.flatMap(worksFootprints)];
    if(!cars.some(away)&&!parkedAway)return;
    parkedAway=cars.some(away);
    const again=parked?.without(away)??[];
    if(terrain&&again.length){
      // (Built flat, as all of it is: laid on the ground by themselves.)
      const lift=new TransformNode('parked-again',scene);
      for(const m of again)m.parent=lift;
      drape(lift,terrain);
      for(const m of again)m.parent=world.root;
      lift.dispose();
    }
    staticObstacles=new StaticObstacles(colliders.filter(c=>!(c.id.startsWith('kerb-car')&&away(c.position))));
  };
  let parkedAway=false;
  /** The posts and bollards on the road itself (traffic islands), which a decision test's way keeps clear of. */
  let furniture:ReturnType<typeof streetFurniture>=[];
  let people!:PeopleRenderer;
  let animatedPeople:AnimatedPeople|null=null,peopleWith:PeopleWith|null=null,cyclistModels:CyclistModels|null=null;
  /** Street furniture models (asset Batch A); null until loaded. */
  let streetModels:StreetModels|null=null;
  /** Terraced house models (the owner's pack); null until loaded. `?houses=drawn` keeps the drawn houses. */
  let houseModels:HouseModels|null=null;
  /** The London street kit (a pub, a restaurant, a Victorian house, street furniture); null until loaded, or with `?houses=drawn`. */
  let streetKit:StreetKit|null=null;
  /**
   * A large area's houses and parked cars, built near the car only and freed far from it (all of a 3 km area at once
   * ran a phone's browser out of memory): updated as the car moves. Empty for a small area (all built at once).
   */
  let scenery:Array<{update(x:number,z:number,until?:number):number;readonly timing:{cells:number;ms:number;slowestStep:number}}>=[];
  /** A large area's roads, houses and parked cars round where the car has just been put, built at once (not a few
   * milliseconds a frame: a drive begun part-way along a route would otherwise start among empty streets). */
  const buildNear=(p:{x:number;z:number})=>{placedAt={x:p.x,z:p.z};for(const s of scenery)s.update(p.x,p.z,Infinity)};
  /** Where the car was last put in this place (before a drive begins, its scenery is kept round there). */
  let placedAt:{x:number;z:number}|null=null;
  /** The houses and shops (and their sections, built near the car only in a large area). */
  let streets:BuiltStreetscape|null=null,woods:Woodland|null=null,leftOut:LeftOut=NONE;
  /** Shows the signs on buildings whose section is built (shop names never hang where no building is drawn). */
  const showBuildingSigns=()=>{if(signage)for(const [key,m] of signage.sections){const on=!streets||streets.built(key);if(m.isEnabled()!==on)m.setEnabled(on)}};
  /** Dressing the place in stages, reporting percent from `from` to `to`. */
  function* dressStages(from:number,to:number):Generator<void|[number,string],void,void>{
    const at=(k:number)=>from+(to-from)*k;
    yield [at(0),'Planning houses, shops and parked cars'];
    const layout=layoutStreetscape(place)??(yield* townscapeSteps(place));
    const sea=terrain?null:seas.get(place.id)??null;
    if(layout&&sea)layoutClearOfSea(layout,sea);
    // (On a phone, every other car of a car park: left out of the plan itself, so what is not drawn is not in the way either.)
    const phone=quality.id==='phone';
    if(layout&&phone)thinCarParks(layout);
    yield;
    // (Where the signs are first: no van stands by one.)
    const signsHere=yield* signageSteps(place,layout);
    if(layout)parkVans(place,layout,signsHere);
    streetLamps=layout?.lamps??[];
    yield [at(.25),'Building houses and gardens'];
    // (And the vehicles a decision route parks, and the cars in a car park's bays: passed as the kerb's own are.)
    kerbCars=[...kerbFootprints(layout),...place.blocks.filter(b=>b.id.startsWith('route-parked-')||b.id.startsWith('bay-car-')).map(b=>({x:b.position.x,z:b.position.z,heading:degToRad(b.headingDeg),halfWidth:b.size.width/2,halfLength:b.size.depth/2}))];
    const parked:ParkedCar[]=[
      ...place.blocks.filter(b=>b.vehicleModel&&b.vehicleModel in CAR_MODELS).map(b=>({model:b.vehicleModel as CarModelId,colour:b.colour??DEFAULT_PAINT,x:b.position.x,y:0,z:b.position.z,heading:degToRad(b.headingDeg)})),
      ...(layout?.cars??[]).map(c=>({model:c.model,colour:c.colour,x:c.x,y:c.y,z:c.z,heading:c.heading,...(c.van?{van:c.van}:{})}))
    ];
    parkedList=parked.map(c=>({model:c.model,colour:c.colour,x:c.x,z:c.z}));
    const vans=place.blocks.filter(b=>b.vehicleModel===PANEL_VAN.id).map(b=>({x:b.position.x,y:0,z:b.position.z,heading:degToRad(b.headingDeg),width:b.size.width,length:b.size.depth,height:b.size.height,colour:b.colour??VAN_PAINT}));
    // Houses, street furniture and parked cars are built near the car only wherever nothing is draped over terrain
    // (a small street is all near: nothing changes there); the roads themselves only in a large area.
    const near=!terrain,start=spawnOf(place).position;
    scenery=world.roads?[world.roads]:[];
    const edges=edgeStrips(place);
    streets=layout||vans.length>0||edges.length>0?buildStreetscape(scene,layout,world.root,parkedFootprints(parked),vans,near?(phone?PHONE_STREET_RANGE:STREET_RANGE):null,{edges,houses:houseModels,kit:streetKit,ground:(x,z)=>surfaceAt(place,x,z)}):null;
    if(streets)scenery.push(streets);
    yield;
    const lone=loneTrees(place.woods);
    if(place.areas.length)scenery.push(layAreas(scene,[...woodFloors(place.areas,lone.woods),...(layout?.ground??[])],world.root,{paved:place.ground==='paved',hills:!!terrain,sea},near?(phone?PHONE_STREET_RANGE:STREET_RANGE):null));
    yield;
    woods=layout?.trees.length||place.woods.length?plantTrees(scene,[...(layout?.trees??[]),...lone.trees],lone.woods,world.root,terrain?(x,z)=>terrain!.heightAt(x,z):null,near?(phone?PHONE_TREE_RANGE:TREE_RANGE):null):null;
    if(woods)scenery.push(woods);
    yield [at(.55),'Parking cars'];
    const baked=bakeParkedCars(scene,world.root,parked,carModels,near?(phone?PHONE_PARKED_RANGE:PARKED_RANGE):null);
    scenery.push(baked);
    for(const s of scenery)while(s.update(start.x,start.z,performance.now()+STRETCH)>0)yield;
    if(!near)scenery=woods?[woods]:[];
    yield [at(.7),'Signs, bus stops and people'];
    signPlan=signsHere;
    // (A kit pub or restaurant has its own name on it: the drawn signs of the building it stands in for are left out.)
    const kitBuildings=streets?.kitBuildings;
    if(kitBuildings?.size)signPlan={...signPlan,panels:signPlan.panels.filter(p=>!kitBuildings.has(/^(?:fascia|board|cross|hanging)-(.+)$/.exec(p.id)?.[1]??''))};
    // Modelled shelters replace the drawn ones (the plan, and so the colliders, are unchanged).
    const modelShelters=!!streetModels?.has('shelter');
    // Signs on a building are drawn with its section of the street (only while that is built: large areas).
    const sectionOfBuilding=new Map((layout?.town?.buildings??[]).map(t=>[t.id,sectionKey(t.ring[0]!.x,t.ring[0]!.z)]));
    yield;
    signage=yield* signageMeshSteps(scene,modelShelters?{...signPlan,shelters:[]}:signPlan,world.root,
      p=>near?sectionOfBuilding.get(/^(?:fascia|board|cross|hanging)-(.+)$/.exec(p.id)?.[1]??'')??null:null);
    yield;
    tall=tallThings(place,layout,signPlan);roomBehind=new RoomBehind(tall);
    showBuildingSigns();
    if(modelShelters)streetModels!.placeShelters(world.root,signPlan.shelters);
    streetModels?.replaceBeacons(world.root,place);
    // Background people on the pavements (scenery: no colliders, never in the road, never assessed).
    crowd=yield* crowdSteps(place,layout,signPlan);
    people=new PeopleRenderer(scene,world.root);
    people.animated=animatedPeople;peopleWith?.forget();people.things=peopleWith;
    for(const p of crowd)people.add({id:p.id,look:p.look,...(p.child?{child:true}:{}),...(p.kind==='walker'&&p.extra?{extra:true}:{}),...(isWith(p)?{with:p.with}:{}),pose:t=>boarding?boarding.pose(p.id,personPose(p,t),t):personPose(p,t),
      visible:()=>!leftOut.has(personId(p.id))&&(p.kind!=='stander'||(boarding?.visible(p.id)??true))});
    yield;
    // (A country lane's banks and passing places: the Country roads lessons' scenes only.)
    buildLane(scene,place,world.root);
    const colliders=[...place.blocks,...(layout?.colliders??[]),...signPlan.colliders,...(sea?seaColliders(sea):[]),...(motorwayOf(place)?barrierBlocks(motorwayOf(place)!):[]),...bankColliders(place)];
    staticObstacles=new StaticObstacles(colliders);
    // (A set's roadworks are part of its streets; a drive's come and go with the drive, on these.)
    works=placeWorks(place,standsThere);
    bare={kerbCars,colliders,standing:standingOn(layout),parked:baked};parkedAway=false;
    kerbCars=[...kerbCars,...works.flatMap(worksFootprints)];
    yield;
    furniture=streetFurniture(place,colliders);
    sceneryStats={houses:(layout?.houses.length??0)+(layout?.town?.buildings.length??0),parkedCars:parked.length,colliders:colliders.length};
    yield [at(.88),'Laying it on the ground'];
    if(terrain)drape(world.root,terrain);
    applyConditions();
  }
  const dressLocation=()=>{for(const _ of dressStages(0,100)){/* all at once */}};
  // ODbL requires the OpenStreetMap credit wherever its map data is shown.
  const showCredit=()=>{
    const osm=place.sources.some(source=>source.licence.includes('ODbL'));
    // The test car set's models are CC BY 4.0: their authors are credited while they are on screen.
    const cars=vehicleCredit();
    const met=liveWeather&&followsWeather()&&conditions===chosenConditions?'weather: MET Norway (CC BY 4.0)':'';
    byId('hud-credit').hidden=!osm&&!terrain&&!cars&&!met&&!cyclistModels;
    // Terrain data (AWS Terrain Tiles: SRTM, EU-DEM/Copernicus and others) asks for attribution too.
    byId('hud-credit').textContent=[osm?'Map data © OpenStreetMap contributors (ODbL) · area-inspired, not an official test route':'',terrain?'terrain: AWS Terrain Tiles (Mapzen; SRTM, Copernicus)':'',cars,cyclistModels?CYCLIST_CREDIT:'',met].filter(Boolean).join(' · ');
  };
  const store=await openAttemptStore();
  // Car models (content/assets/register.json): other road users and parked cars; simple shapes for any that cannot load.
  // Only the parked cars and street furniture are needed to lay out the first place; the home screen does not wait for
  // the rest (on a slow connection that was most of a minute): moving cars, buses and the learner's own car load
  // meanwhile and a drive waits for them (drivingModels). Animated people start once the home screen is up.
  // (The surfaces' photos load alongside: the first place shows its drawn textures until they come.)
  preloadPhotos(scene);
  const drawnHouses=new URLSearchParams(location.search).get('houses')==='drawn';
  const [loadedParked,loadedStreet,loadedHouses]=await Promise.all([loadCarModels(scene),StreetModels.load(scene),
    drawnHouses?null:HouseModels.load(scene,quality.id==='phone')]);
  let singleDecker:CarModel|null=null,doubleDecker:CarModel|null=null;
  // Red buses (asset Batch A): each deck falls back to the other, then to the drawn bus.
  const busModels:{single:CarModel|null;double:CarModel|null}={single:null,double:null};
  // Other road users' cars alternate between the models that loaded (simple shapes if none did).
  let roadUserCars:CarModel[]=[];
  // Vans, lorries, the ambulance and the fire engine: shapes of our own, made when first wanted.
  const work=new WorkVehicles(scene);
  // The learner's own car: its own model (the Peugeot 208), else the first road user's.
  let carModel:CarModel|null=null;
  /** A route's own road user: a van where the questions call it a van, a car where they call it a car. */
  const routeCarModel=(name:string|undefined,i:number)=>{
    const van=/\bvan\b/.test(name??''),fit=roadUserCars.filter(m=>(m.spec.id==='tc-minivan')===van),from=fit.length?fit:roadUserCars;
    return from.length?from[i%from.length]!:null;
  };
  const roadUserModel=(i:number)=>roadUserCars.length?roadUserCars[i%roadUserCars.length]!:null;
  // The owner's UK pack (tools/assets/uk-pack): the motorbike, and the delivery cyclist (about one cyclist in four).
  const packModels:{motorbike:RoadUserModel|null;deliveryCyclist:RoadUserModel|null}={motorbike:null,deliveryCyclist:null};
  const drivingModels=Promise.all([Promise.all(roadUserCarModels().map(spec=>CarModel.load(scene,spec,quality.id==='phone'?'lite':'full'))),CarModel.load(scene,learnerCarModel()),CarModel.load(scene,BUS_MODELS.single),CarModel.load(scene,BUS_MODELS.double),
    RoadUserModel.load(scene,ROAD_USER_MODELS.motorbike),RoadUserModel.load(scene,ROAD_USER_MODELS.deliveryCyclist)])
    .then(([roadUserModels,learnerModel,single,double,motorbike,deliveryCyclist])=>{
      packModels.motorbike=motorbike;packModels.deliveryCyclist=deliveryCyclist;
      singleDecker=single;doubleDecker=double;
      busModels.single=single??double;busModels.double=double??single;
      roadUserCars=roadUserModels.filter((m):m is CarModel=>m!==null);
      carModel=learnerModel??roadUserCars[0]??null;
      makeLearnerBody();
      drivingModelsReady=true;
    });
  let drivingModelsReady=false;
  carModels=loadedParked;
  streetModels=loadedStreet;
  houseModels=loadedHouses;
  dressLocation();
  // (The pub, the restaurant and what stands outside them are for mapped streets (planStreetKit): fetched after the first place, a
  // small street with none, and waited for by the next, `loadLocation`.)
  streetKitLoading=drawnHouses?null:StreetKit.load(scene,quality.id==='phone').then(kit=>{streetKit=kit});

  const clock=new FixedStepClock(SIM_STEP);
  // The phone may take the graphics card back (an iPhone does, from a page put away) and mostly gives it back at once: the
  // drive waits for it. Not given back in five seconds of being looked at, it is said, with Reload, not left dark.
  let lostTimer=0;
  engine.onContextLostObservable.add(()=>{
    clock.hold('lost');
    const loading=!drivingModelsReady;let seconds=0;
    clearInterval(lostTimer);
    lostTimer=window.setInterval(()=>{if(!document.hidden&&++seconds>=5){clearInterval(lostTimer);session.fail('Reload to try again.')}},1000);
    engine.onContextRestoredObservable.addOnce(()=>{
      clearInterval(lostTimer);
      // (What was on its way to it comes back as something else: the mirrors showed a wall. Nothing is under way yet.)
      if(loading&&session.state==='ready')location.reload();else clock.hold('lost',false);
    });
  });
  const events=new EventLog(()=>clock.time);
  /** The car's position about once a second during the attempt (the mock test report draws it). */
  const driveTrack:Array<{t:number;x:number;z:number}>=[];
  const input=new KeyboardInput(window,window,document);
  const spawn=spawnOf(place);

  // ---- Learner car (single movement owner) with optional steering assistance ----
  let runtime:ExerciseRuntime|null=null;
  // ---- Decision mock test: the car drives itself and the learner decides at each challenge (src/decision) ----
  /** The decision route opened last, and the place it was opened on: the place itself, not its id (every set of a test
   * centre, and a lesson on one of their scenes, has the same id). */
  let decisionAsked:DecisionRoute|null=null,decisionPlace:typeof place|null=null;
  const onDecisionPlace=(sc:{locationId:string})=>!!decisionAsked&&!!decisionPlace&&locations.get(sc.locationId)===decisionPlace;
  let reviewHref='',reviewIsReview=false;
  const reviewMemory={get:(k:string)=>{try{return localStorage.getItem(k)}catch{return null}},set:(k:string,v:string)=>{try{localStorage.setItem(k,v)}catch{/* this visit only */}}};
  /** The decision test being driven: its runner, a challenge being practised (null: the whole test), whether the
   * scene is held still for a decision, and how it went once finished. */
  /** The junctions of the place a decision test drives (the car gives way at each it drives through). */
  let decisionJunctions:Array<{x:number;z:number;radius:number}>=[];
  let decision:{route:DecisionRoute;scenarioId:string;runner:DecisionRunner;practice:number|null;frozen:boolean;result:DecisionRunResult|null}|null=null;
  // The learner's own signal is in the lit half of its flash: it goes on flashing at a question too (standing still in the dark half,
  // the car looked as if it were not signalling).
  const signalLit=()=>vehicle.indicators.isLit(clock.time+(decision?.frozen?flashTime():0));
  let steeringMode:SteeringMode=quality.id==='phone'?'assist':'buttons';
  const tilt=new TiltSteering();
  let tiltSteer=0;
  const buttonSteer=new SteerRamp();
  const dynamicFootprints:DynamicFootprint[]=[];
  let vehicle!:VehicleController;
  const controls:ControlSource={read:()=>{
    const keys=input.read();
    // A decision test: the runner drives (pedals and steering); the learner's controls are not used.
    if(decision&&runtime?.scenario.id===decision.scenarioId)return lastControls=decision.runner.controls();
    // Watch (a model bay park): the sim's own driver on the pedals, the assistance steering; the learner's controls unused.
    if(watching&&runtime?.assist){
      const a=runtime.assist,reverse=input.reverse;
      const steer=!reverse?a.steer({...vehicle.pose,steerAngle:vehicle.state.steerAngle},vehicle.state.speed):a.canReverse?a.steerReverse(vehicle.pose,vehicle.state.speed):0;
      return lastControls={throttle:watchOut.throttle,brake:watchOut.brake,steer,reverse};
    }
    const mode=steeringNow();
    // In the headset only the checked controller steers (its stick or steer buttons); screen and keys are not used.
    const headset=viewer.active&&viewerMode==='driving';
    // On the screen a game controller drives alongside the touch controls (its stick or steer buttons override
    // the assistance, as the screen's Steer buttons do).
    const pad=padOnScreen()?controllerState:null;
    // Called once per fixed simulation step.
    const c={...keys,steer:buttonSteer.update(headset?(mode==='buttons'?controllerState?.steerButtons??0:0):keys.steer||pad?.steerButtons||0,SIM_STEP)};
    if(headset&&mode==='stick')c.steer=controllerState?.stick??0;
    if(pad){
      if(pad.stick!==0)c.steer=pad.stick;
      c.throttle=Math.max(c.throttle,pad.values.accelerate);
      c.brake=Math.max(c.brake,pad.values.brake);
    }
    // On a motorway assisted steering keeps the lane, and a press to a side goes over one (motorway/steering.ts).
    if(mode==='assist'&&runtime?.assist instanceof MotorwayAssist){runtime.assist.press(c.steer||(headset?controllerState?.steerButtons||controllerState?.stick||0:0),vehicle.pose,vehicle.state.speed);c.steer=0}
    // The driver's own button/key steering always overrides tilt and the assistance.
    // Assisted steering follows the lane forwards only; reversing is steered by the driver (straight back otherwise).
    if(mode==='assist'&&runtime?.freeAssist&&c.steer===0)runtime.freeAssist.update(vehicle.pose,vehicle.indicators.state,vehicle.state.speed);
    // Past the end of the route (driving on after "pull up when it's safe"): along the road, as in a free drive, not
    // straight on over the next corner (the route's last point carried on in a straight line: into a building).
    let assistNow=runtime?.assist??null;
    // (Not parking in a bay: the path ends in the bay, where the car stops, not on along the aisle.)
    // (Its last metres too, on the way there: what comes right after the end is slowed for in time.)
    const after=mode==='assist'?pastRoute():null;
    if(after&&assistNow){
      if(c.steer===0)after.updateAfter(assistNow,legsNow(),vehicle.pose,vehicle.indicators.state,vehicle.state.speed);
      assistNow=after.assist;
    }
    // (Reversing in a manoeuvre: the assistance follows its reverse path where it has one.)
    const steer=c.steer!==0?c.steer:mode==='tilt'?tiltSteer:mode==='assist'&&assistNow&&vehicle.state.speed>=0&&!keys.reverse?assistNow.steer({...vehicle.pose,steerAngle:vehicle.state.steerAngle},vehicle.state.speed)
      :mode==='assist'&&runtime?.assist?.canReverse&&keys.reverse?runtime.assist.steerReverse(vehicle.pose,vehicle.state.speed):0;
    // In the phone viewer only the checked physical controller drives the car.
    const viewerDrive=viewerControls(steer);
    // Assisted steering also eases off for a bend too tight for the speed (only what keeps the car on the road: the
    // speed a test expects is slower, and still the learner's to judge).
    const bendBrake=mode==='assist'&&c.steer===0&&assistNow&&vehicle.state.speed>0&&!keys.reverse?assistNow.brakeFor(vehicle.pose,vehicle.state.speed):0;
    // And stops before the end of a road that only ends (a cul-de-sac, the edge of the area), with no route to follow; and keeps a sharp turn slow until it is round.
    const roadEnd=mode==='assist'?endWatch():null;
    const endBrake=roadEnd&&c.steer===0&&vehicle.state.speed>=0&&!keys.reverse?Math.max(roadEnd.brakeForEnd(vehicle.pose,vehicle.state.speed),roadEnd.brakeForTurn(vehicle.pose,vehicle.state.speed)):0;
    const assistBrake=Math.max(bendBrake,endBrake);
    lastControls=viewerDrive??{throttle:assistBrake>0?0:c.throttle,brake:Math.max(c.brake,assistBrake),steer,reverse:!!keys.reverse,...(assistBrake>0?{driverBrake:c.brake}:{})};
    // The tell me question comes before the drive: the car stays where it is until it is answered. A parked
    // practice (an introduction, or sitting in the car in the headset) holds the car whatever key or button is pressed.
    if(runtime?.examiner?.phase==='tell-me'||parkedOnly())lastControls={throttle:0,brake:1,steer:0};
    return lastControls;
  }};
  let lastControls:Controls={throttle:0,brake:0,steer:0};
  /**
   * The assistance that stops the car before a road's end, where it is steering with no route: a free drive's, or the
   * one that takes over past the end of a test's or lesson's route. (Not an exercise on a street of its own, whose
   * road is driven to its end.)
   */
  const endWatch=():FreeDriveAssist|null=>{
    if(!runtime)return null;
    if(runtime.freeAssist)return driveKind(runtime.scenario.id)==='free drive'?runtime.freeAssist:null;
    return pastRoute();
  };
  /** The legs of the route being driven (none in a manoeuvre, whose way is its own). */
  const legsNow=()=>runtime?.examiner&&!runtime.examiner.manoeuvre?runtime.examiner.legs:null;
  /** The assistance that goes on from the end of a test's or lesson's route, once it is what steers. */
  const pastRoute=():FreeDriveAssist|null=>{
    const after=runtime?.afterRoute,route=runtime?.assist;
    return after&&route&&!runtime?.examiner?.manoeuvre?.bay&&after.follows(route,legsNow(),vehicle.pose)?after:null;
  };
  /** Watch: the model bay park being driven (null: the learner drives), its pedals this frame, and Watch asked for
   * on the briefing (the next start is watched). */
  let watching:BayDemo|null=null,watchOut:DemoOutput={throttle:0,brake:1},watchNext=false,watchOver=false,watchFast=false;
  /** How many times real time the simulation runs: twice while watching at double speed. */
  const simRate=()=>watching&&watchFast?2:1;
  /** A parked practice: the car cannot move, nothing is scored or saved, and it needs no session. */
  const parkedOnly=()=>!!runtime&&(runtime.familiarisation||runtime.scenario.stationary);
  // ---- Sound: starts with the first tap or key press (browsers allow audio only after one) ----
  const sound=new Soundscape();
  const examinerVoice=new ExaminerVoice();
  // Sound stays on: resumed after each spoken sentence, when the page comes back, and checked each second.
  examinerVoice.onSpoken=()=>sound.revive();
  // Recorded sentences, played through the car's sound (the device's voice for anything else): the examiner's in
  // Ryan's voice, the instructor's (lessons, practice) in Sonia's.
  examinerVoice.audio=()=>sound.context;
  // Quiet music in the menus, up to the start of a drive; it makes way for any voice.
  const music=new MenuMusic();
  music.audio=()=>sound.context;
  music.wake=()=>sound.revive();
  const soundKind=()=>sound.playAs(session.state==='ready'?'ambient':'playback');
  examinerVoice.onSpeaking=speaking=>{sound.duck(speaking);music.set({speaking});if(speaking)soundKind()};
  session.onChange(state=>{
    music.set({menus:state==='ready'});
    // (With the phone on silent, the music fading out would be heard if the drive's kind of sound began before it ended.)
    if(music.sounding)setTimeout(soundKind,1000);else soundKind();
  });
  void examinerVoice.loadClips(INSTRUCTOR_CLIPS);
  void examinerVoice.loadClips(EXAMINER_CLIPS);
  document.addEventListener('visibilitychange',()=>{music.set({hidden:document.hidden});if(!document.hidden)void sound.keepAlive()});
  addEventListener('pagehide',()=>music.set({hidden:true}));
  addEventListener('pageshow',()=>{music.set({hidden:document.hidden});void sound.keepAlive()});
  setInterval(()=>{if(session.state==='running')void sound.keepAlive()},1000);
  /** The lesson chosen on the lesson list (a lesson scenario runs it). */
  let chosenLessonId:string|null=null;
  /** One of the test's manoeuvres on its own (Learn › Manoeuvres): the manoeuvres lesson, asked for straight away. */
  let chosenManoeuvre:ManoeuvreKind|null=null;
  /** How hard: traffic, mock test length, lesson reminders (home screen; remembered on this device). */
  let difficulty:Difficulty=savedDifficulty();
  // Lights, washers and wipers, demisters, horn and window (the Controls panel; the show me questions use them).
  const carControls=new CarControls(events);
  /** The tell me question in the headset (the screen's card cannot be seen there): its answers, and the one chosen. */
  let viewerTellMe:{q:TellMeQuestion;choices:string[];chosen:string|null;answer:(text:string)=>void}|null=null;
  /** A show me question asked while driving: in the headset, the car's controls show on the dashboard until used. */
  let viewerShowMe:{q:ShowMeQuestion;until:number}|null=null;
  const pressControl=(id:CarControlId)=>{
    if(session.state!=='running')return;
    carControls.press(id);
    if(id==='horn')sound.horn();
  };
  const controlsPanel=new CarControlsPanel(carControls,pressControl);
  // Safari starts audio only from a completed tap (touchend, pointerup, click) or a key, not from pointerdown.
  for(const type of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(type,()=>{void sound.unlock().then(()=>music.set({tapped:true}));examinerVoice.unlock()},{capture:true});
  let soundActive=false;
  let edgeTimer=0,edgeWarned=false;
  vehicle=new VehicleController(spawn,controls,{
    surfaceHeightAt:(x,z)=>surfaceAt(place,x,z)?.height??null,
    groundHeight:0,
    // (Up on a roundabout's island is off the road.)
    surfaceKindAt:(x,z)=>{const kind=surfaceAt(place,x,z)?.kind;return kind&&kind!=='island'?kind:'none'}
  },new CompositeCollisions({firstCollision:(pose,w,l)=>staticObstacles.firstCollision(pose,w,l)},dynamicFootprints),events);

  // ---- Cockpit, mirrors, camera ----
  const vehicleNode=new TransformNode('learner-car',scene);
  const head=new DriverHead();
  const cockpit=buildCockpit(scene,vehicleNode,head.seat);
  shadows?.castOnlyUnder(cockpit.root);
  // The original hands and arms are drawn; `?driver=1` tries a people model's arms reaching them instead (experimental).
  let driverBody:DriverBody|null=null;
  // ?routeSeed=N: the same mock test route every time (tests, or to drive a route again); otherwise a new one each test.
  const sets=new SetLoader();
  const illustrations=setupIllustrations(byId('drive-map'));
  let mockPreview:{scenario:Scenario;seed:number}|null=null;
  let planned:{route:DecisionRoute;location:typeof place;cars:typeof kerbCars;path:ReturnType<typeof decisionPath>}|null=null;
  /** The way a set is driven on the place as it stands, worked out once: its pictures, its start and every "Try again" ask for it. */
  const wayOf=(route:DecisionRoute)=>{
    if(planned?.route!==route||planned.location!==place||planned.cars!==kerbCars)planned={route,location:place,cars:kerbCars,path:decisionPath(place,route,[...kerbCars,...furniture])};
    return planned.path;
  };
  /** Worked out while the loading screen is up, the page going on: seconds of it on a slow phone, and with Start already there it stood still. */
  const planWay=async(route:DecisionRoute)=>{
    const location=place,cars=kerbCars,path=await paced(decisionPathSteps(place,route,[...cars,...furniture]));
    planned={route,location,cars,path};
  };
  const routeSeed=Number(new URLSearchParams(location.search).get('routeSeed'))||null;
  if(new URLSearchParams(location.search).get('driver')==='1')
    void DriverBody.load(scene,cockpit.root,head.seat.eye,...(new URLSearchParams(location.search).get('driverModel')?[`assets/models/people/${new URLSearchParams(location.search).get('driverModel')}.glb`]:[])).then(d=>{driverBody=d;if(d)cockpit.hideSimpleArms()});
  const seatNode=new TransformNode('driver-seat',scene);
  seatNode.parent=vehicleNode;
  seatNode.position.set(head.seat.eye.x,head.seat.eye.y,head.seat.eye.z);
  const mirrors=ALL_MIRRORS.map(spec=>new Mirror(scene,vehicleNode,cockpit.root,spec,quality,head.seat.eye));
  extraWeather=new ExtraWeather(scene,quality,cockpit.root,mirrors.filter(m=>m.spec.id!=='interior').map(m=>({glass:m.glass,width:m.spec.width,height:m.spec.height})));
  /** The vehicles about, for their spray and their lamps in fog. */
  const onTheRoad=():OnRoad[]=>{
    const lamps=roadLightsOn(),r=runtime,on=(p:Pose,speed:number,halfLength:number,halfWidth:number,tall:number,own=false):OnRoad=>
      ({x:p.position.x,y:groundAt(p.position.x,p.position.z),z:p.position.z,heading:p.heading,speed,halfLength,halfWidth,tall,lamps,own});
    return [on(vehicle.pose,vehicle.state.speed,vehicle.halfLength,vehicle.halfWidth,1.5,true),
      ...(r?.traffic?.cars??[]).filter(c=>c.visible&&c.kind!=='cycle').map(c=>on(c.pose,c.speed,c.halfLength,c.halfWidth,c.kind==='bus'?3:1.5)),
      ...(r?.follower?[on(r.follower.pose,r.follower.speed,FOLLOWER_HALF_LENGTH,.9,1.5)]:[]),
      ...(r?.passers??[]).filter(p=>p.present&&p.def.body!=='pedestrian'&&p.def.body!=='cyclist').map(p=>on(p.pose,p.started?p.speed:0,p.size.halfLength,p.size.halfWidth,p.size.halfLength>4?3:1.5)),
      ...(r?.buses??[]).filter(b=>b.visible).map(b=>on(b.pose,b.speed,BUS_SIZE.halfLength,BUS_SIZE.halfWidth,3))];
  };
  /** The other lamps lit about: the traffic lights', and the street's after dark. */
  const lampsAbout=()=>[...(lights?.lit(camera.position.x,camera.position.z,250)??[]).map(l=>({x:l.x,y:l.y,z:l.z,r:l.colour[0]!,g:l.colour[1]!,b:l.colour[2]!,strength:.6,size:.55})),
    ...(conditions.time==='day'?[]:streetLamps).filter(l=>Math.hypot(l.x-camera.position.x,l.z-camera.position.z)<200).map(l=>({x:l.x+Math.sin(l.heading)*.8,y:groundAt(l.x,l.z)+l.y+5.7,z:l.z-Math.cos(l.heading)*.8,r:1,g:.86,b:.64,strength:.6,size:2.4}))];
  conditionsCar=vehicleNode;applyConditions();
  // The learner's own car as seen from behind (hidden from the driver's seat), made once its model has loaded.
  let learnerBody:TransformNode|null=null;
  // L plates, front and back: this is the learner's car.
  let lPlates:ReturnType<typeof addLPlates>|null=null;
  // Its lamps (brake, indicators, head and tail, reversing), lit as the driver works the controls.
  let learnerLights:VehicleLights|null=null,learnerLamps:TransformNode|null=null,learnerLayout:LampLayout|null=null;
  function makeLearnerBody(){
    if(learnerBody||!carModel)return;
    learnerBody=carModel.instantiate(vehicleNode,'learner-car',LEARNER_PAINT,4.3);
    lPlates=addLPlates(learnerBody);
    learnerLamps=new TransformNode('learner-car-lamps',scene);learnerLamps.parent=vehicleNode;
    learnerLayout=findLamps(vehicleNode,learnerBody.getChildMeshes(false),{vertexColours:true,highBrake:true});
    learnerLights=new VehicleLights(scene,learnerLamps,'learner-car',learnerLayout,carModel.lens(learnerBody));
    learnerBody.setEnabled(false);lPlates.setEnabled(false);learnerLamps.setEnabled(false);
  }
  const learnerBox=scene.getMeshByName('car-body');
  /** The instructor's reference points while parking in a bay: the line and the point on the car, marked. */
  const bayRefs=new BayReferenceMarks(scene,vehicleNode);

  let learnerTravelled=0;

  const camera=new FreeCamera('driver-camera',Vector3.Zero(),scene);
  camera.inputs.clear();
  camera.minZ=nearPlane(false);
  camera.maxZ=3000;
  // (Its up is worked out every frame. Otherwise Babylon does so only when the roll changes: after the seat's view, which
  // leans with the car, the view from behind kept the up of that moment, and leaned over once the car had turned a corner.)
  camera.updateUpVectorFromRotation=true;
  /** The reversing camera's picture, while reversing in or out of a bay. */
  const rearCamera=new RearCamera(scene,camera,vehicleNode,quality);
  // Fix the horizontal field of view so wide phone screens (19.5:9) do not
  // stretch the cockpit and squeeze the road.
  camera.fovMode=Camera.FOVMODE_HORIZONTAL_FIXED;
  camera.fov=HORIZONTAL_FOV;
  scene.activeCamera=camera;

  // ---- Views: mirrors and shoulder checks ----
  const viewAim:Record<ViewTarget,{yaw:number;pitch:number}>={
    'interior':head.aimAt(ALL_MIRRORS[0].glass),
    'right-door':head.aimAt(ALL_MIRRORS[1].glass),
    'left-door':head.aimAt(ALL_MIRRORS[2].glass),
    'right-shoulder':head.aimAt(SHOULDER_POINTS.right),
    'left-shoulder':head.aimAt(SHOULDER_POINTS.left)
  };
  // A view button turns the head to that view and stays there until Forward,
  // another view, or a swipe. Keys (desktop) hold the view while pressed.
  let heldBy:'touch'|'key'|null=null;
  let heldView:ViewTarget|null=null;
  const VIEW_LABELS:Record<ViewTarget|'forward'|'free',string>={
    interior:'Interior mirror','left-door':'Left mirror','right-door':'Right mirror',
    'left-shoulder':'Left shoulder','right-shoulder':'Right shoulder',forward:'Forward',free:'Looking around'
  };
  const showView=(view:ViewTarget|'forward'|'free')=>{
    const label=byId('hud-view-label');
    label.textContent=`View: ${VIEW_LABELS[view]}`;
    label.classList.toggle('mirror',view!=='forward'&&view!=='free');
    // Looking ahead needs no label (it would sit over the interior mirror); any other view says what it is.
    label.classList.toggle('forward',view==='forward');
    for(const b of document.querySelectorAll<HTMLButtonElement>('[data-view]')){
      b.classList.toggle('selected',b.dataset.view===view);
      b.setAttribute('aria-pressed',String(b.dataset.view===view));
    }
  };
  const holdView=(view:ViewTarget|null,by:'touch'|'key')=>{
    if(session.state!=='running')return;
    heldBy=view?by:null;
    heldView=view;
    head.hold(view?viewAim[view]:null);
    if(view)events.emit('view.selected',{view,by});
    showView(view??'forward');
  };
  /** Back to looking ahead, from a held view or from free look. */
  const forwardView=()=>{
    heldBy=null;heldView=null;
    head.hold({yaw:0,pitch:0});
    head.hold(null);
    showView('forward');
  };
  const selectView=(view:ViewTarget|'forward')=>{
    if(session.state!=='running')return;
    endSweep(false);
    // A view button is a driver's view: back to the driver's seat first.
    if(behind){setBehind(false);if(view==='forward')return}
    if(view==='forward'||heldView===view)forwardView();
    else holdView(view,'touch');
  };
  input.onView=view=>{if(view)endSweep(false);return view?holdView(view,'key'):heldBy==='key'&&holdView(null,'key')};
  /** A direction this recent (seconds) is the turn coming. */
  const TURN_FRESH=30;
  // ---- 360° observation: one press turns the head through the moment's checks, holding on anyone there ----
  let sweepTimer=0,sweeping=false;
  /** Still where it was parked: the drive's start or a pull-up, not yet moved off (blind spots are checked only then). */
  let carParked=true;
  const lookButton=byId<HTMLButtonElement>('look-around');
  const endSweep=(forward:boolean)=>{
    clearTimeout(sweepTimer);
    if(!sweeping)return;
    sweeping=false;lookButton.classList.remove('selected');lookButton.setAttribute('aria-pressed','false');
    if(forward&&session.state==='running'){forwardView();if(sweepFromBehind)setBehind(true,true)}
    sweepFromBehind=false;
  };
  /** The look round began in the behind view: back to it after (the looks themselves are from the driver's seat). */
  let sweepFromBehind=false;
  /** Everyone on the road near the car (scripted road users, the car following, background traffic). */
  const sweepUsers=():SweepUser[]=>{
    const r=runtime;if(!r)return [];
    return [
      ...r.passers.filter(p=>p.present).map(p=>({id:p.id,name:p.def.name??p.id,kind:p.def.body,pose:p.pose,speed:p.speed})),
      ...(r.follower?[{id:r.follower.id,name:'car',kind:'car' as const,pose:r.follower.pose,speed:0}]:[]),
      ...(r.traffic?.cars.filter(c=>c.visible).map(c=>({id:c.id,name:c.as??c.kind,kind:sweepKind(c),pose:c.pose,speed:c.speed}))??[]),
      ...(r.laneUsers?.users.filter(u=>u.visible).map(u=>({id:u.id,name:u.body,kind:u.body==='walker'?'pedestrian' as const:u.body==='cyclist'?'cyclist' as const:u.body==='van'?'van' as const:'car' as const,pose:u.pose,speed:u.speed}))??[])
    ];
  };
  const lookAround=()=>{
    if(session.state!=='running'||decision)return;
    if(sweeping){endSweep(true);return}
    if(behind){setBehind(false);sweepFromBehind=true}
    // (What each view shows is read as the head gets there: the road moves on during the sweep.)
    // (The turn coming: the examiner's last direction, said in the last half minute.)
    const said=[...events.events].reverse().find(e=>e.type==='examiner.direction'&&clock.time-e.time<TURN_FRESH);
    const turn=said?.payload['turn']==='left'||said?.payload['turn']==='right'?said.payload['turn'] as 'left'|'right':null;
    const views=sweepFor({lane:runtime?.instructor instanceof MotorwayCoach?runtime.instructor.side:null,speed:Math.abs(vehicle.state.speed),reversing:input.reverse,indicator:vehicle.indicators.state,turn,
      parked:carParked||runtime?.examiner?.phase==='manoeuvre'});
    const seen:string[]=[];
    sweeping=true;lookButton.classList.add('selected');lookButton.setAttribute('aria-pressed','true');
    const step=(i:number)=>{
      const view=views[i];
      if(!view||session.state!=='running'){
        events.emit('view.sweep',{views:views.slice(0,i),seen});
        endSweep(true);return;
      }
      const st=sweepPlan([view],vehicle.pose,sweepUsers())[0]!;
      holdView(view,'touch');
      // (Who is there, said while the head holds on them.)
      if(st.sees){seen.push(st.sees.id);byId('hud-view-label').textContent=st.line!}
      const from=clock.time;
      const next=()=>{
        // (A headset turns by the learner's own head: only the time counts.)
        const rested=xr.active||viewer.active?Infinity:observation.rested(view);
        if(session.state!=='running'||lookDone(clock.time-from,st,rested))step(i+1);
        else sweepTimer=window.setTimeout(next,30);
      };
      sweepTimer=window.setTimeout(next,st.seconds*1000/simRate());
    };
    step(0);
  };
  lookButton.addEventListener('pointerdown',event=>{event.preventDefault();lookAround()});
  const observationSource=():ObservationSource=>
    xr.active||viewer.active?'head direction':heldBy==='touch'?'touch view button':heldBy==='key'?'keyboard view key'
    :quality.id==='phone'?'swipe-controlled view':'mouse-controlled view';
  const observationTargets:ObservationTarget[]=[
    {id:'interior',position:pose=>localToWorld(pose,ALL_MIRRORS[0].glass),angularRadius:degToRad(9)},
    {id:'right-door',position:pose=>localToWorld(pose,ALL_MIRRORS[1].glass),angularRadius:degToRad(8)},
    {id:'left-door',position:pose=>localToWorld(pose,ALL_MIRRORS[2].glass),angularRadius:degToRad(8)},
    {id:'right-shoulder',position:pose=>localToWorld(pose,SHOULDER_POINTS.right),angularRadius:degToRad(20)},
    {id:'left-shoulder',position:pose=>localToWorld(pose,SHOULDER_POINTS.left),angularRadius:degToRad(20)}
  ];
  const observation=new ObservationTracker(observationTargets,()=>vehicle.pose,pose=>head.eyeWorld(pose),pose=>head.lookWorld(pose),events);

  /** Where the driver sits, on the ground. */
  const driverAt=()=>{const {position:p,heading:h}=vehicle.pose;return {x:p.x+Math.cos(h)*SEAT.right,z:p.z+Math.sin(h)*SEAT.right}};
  // ---- Exercise setup ----
  function buildExercise(source:Scenario,familiarisation=false):ExerciseRuntime{
    // Familiarisation keeps the exercise's place and road users but the car stays parked and nothing is assessed.
    const scenario:Scenario=familiarisation&&!source.stationary
      ?{...source,stationary:true,rubricId:'none',end:{...source.end,completeAfterSeconds:source.end.completeAfterSeconds??180}}
      :source;
    dynamicFootprints.length=0;
    // (A motorway lesson's car gets to the traffic's speed, and past the limit if the learner lets it.)
    vehicle.params=place.motorway?MOTORWAY_CAR:LEARNER_CAR;
    const pedDef=scenario.actors.find((a):a is PedestrianActorDef=>a.kind==='pedestrian');
    const followerDef=scenario.actors.find((a):a is FollowingVehicleActorDef=>a.kind==='following-vehicle');
    const pedestrian=pedDef?new Pedestrian(pedDef,events,(p,r)=>pointToBox(p.x,p.z,vehicle.pose,vehicle.halfWidth,vehicle.halfLength)<r):null;
    const follower=followerDef?new FollowingVehicle(followerDef,()=>vehicle.pose,()=>Math.max(0,vehicle.state.speed)):null;
    const learnerFootprint=()=>({pose:vehicle.pose,halfWidth:vehicle.halfWidth,halfLength:vehicle.halfLength,speed:vehicle.state.speed});
    const passers=ownWays(place,scenario.actors.filter((a):a is PassingVehicleActorDef=>a.kind==='passing-vehicle'))
      .map(d=>new PassingVehicle(d,learnerFootprint,events));
    if(pedestrian){
      pedestrian.onward=onwardPath(place,pedestrian.def);
      dynamicFootprints.push({id:pedestrian.id,shape:()=>({kind:'circle',x:pedestrian.position.x,z:pedestrian.position.z,radius:PEDESTRIAN_RADIUS})});
    }
    if(follower){
      dynamicFootprints.push({id:follower.id,shape:()=>({kind:'box',pose:follower.pose,halfWidth:FOLLOWER_HALF_WIDTH,halfLength:FOLLOWER_HALF_LENGTH})});
    }
    for(const p of passers)dynamicFootprints.push({id:p.id,shape:()=>({kind:'box',...takesUp(p)}),active:()=>p.present});
    // The route and the vehicle safety questions come from one number (?routeSeed= repeats them).
    const testSeed=mockPreview&&mockPreview.scenario===scenario?mockPreview.seed:routeSeed??Math.floor(Math.random()*1e9);
    mockPreview=null;
    const net=new RoadNetwork(place);
    // Roadworks on some free drives and mock tests, on the way ahead (a set has its own). ?works=0: none; 1: always, where there is a good place; lights: with lights.
    const asked=new URLSearchParams(location.search).get('works');
    if(!place.works?.length)setWorks((()=>{
      const mock=scenario.rubricId==='mock-test',from=scenario.start?{x:scenario.start.position.x,z:scenario.start.position.z,heading:degToRad(scenario.start.headingDeg)}:(p=>({x:p.position.x,z:p.position.z,heading:p.heading}))(spawnOf(place));
      if(asked==='0'||familiarisation||scenario.stationary||!place.streetParking||scenario.actors.length||onDecisionPlace(scenario)||!mock&&scenario.rubricId!=='none')return [];
      const at=net.locate(from.x,from.z,from.heading),random=seededRandom(testSeed);
      if(!at)return [];
      const way=mock?planMock(net,at,DIFFICULTIES[difficulty].mockMetres,testSeed):null;
      const w=pickWorks(place,way?{legs:way.legs,turns:way.steps.map(s=>s.distance)}:{legs:net.wayAhead(at,null,1000).legs,anywhere:true},{...bare!.standing,parked:[]},random,standsThere,asked==='lights'?'lights':asked==='1');
      return w?[w]:[];
    })());
    // Traffic lights from the map (generated areas): they run, traffic obeys them, a mock test marks the learner.
    // Exercises that set their own signals (scenario `signals`) keep those instead.
    const temporary=works.filter(w=>w.lights).map(w=>lightsFor(w,()=>traffic?.inWorks(w)??false));
    const trafficSignals=place.signals.length+temporary.length>0&&Object.keys(scenario.signals).length===0?new TrafficSignals(place,temporary):null;
    // (A scenario's own road users stop at red too.)
    if(trafficSignals)for(const p of passers)p.signals=()=>trafficSignals.stops;
    const signalLights=trafficSignals?buildSignalLights(scene,trafficSignals.stops.filter(s=>!isTemporary(s.group)),(x:number,z:number)=>surfaceAt(place,x,z)?.kind==='carriageway',onCrossing(place),lightWays(place,scenario.assistPath),driverAt):null;
    lights=signalLights;lightPoles=signalLights?.poles??[];
    for(const pole of lightPoles)dynamicFootprints.push({id:pole.id,shape:()=>({kind:'circle',x:pole.x,z:pole.z,radius:.1})});
    const roadworks=works.length?buildRoadworks(scene,works,()=>trafficSignals?.stops??[]):null;
    for(const t of works.flatMap(w=>w.things))dynamicFootprints.push({id:t.id,shape:()=>({kind:'box',pose:{position:{x:t.x,y:0,z:t.z},heading:t.heading},halfWidth:t.halfWidth,halfLength:t.halfLength})});
    // Background traffic on generated areas' roads: solid, never assessed.
    // (A decision test's streets are busier: the car drives itself, and the traffic is what is to be read.)
    const decisionStreets=onDecisionPlace(scenario);
    const level=decisionStreets?{...DIFFICULTIES[difficulty],traffic:SET_TRAFFIC}:DIFFICULTIES[difficulty];
    const busStops=place.furniture.filter(f=>f.kind==='bus-stop').map(f=>f.position);
    // (A lollipop person outside a school, by day: in a free drive only, never in a set.)
    const patrols:SchoolPatrols|null=hasPatrols({freeDrive:driveKind(scenario.id)==='free drive',set:decisionStreets,day:conditions.time==='day'})?schoolPatrols(scene,place,{obstacles:staticObstacles,works:works.flatMap(w=>w.things),learner:learnerFootprint,traffic:()=>traffic,groundAt:(x,z)=>surfaceAt(place,x,z)?.height??0}):null;
    dynamicFootprints.push(...patrols?.footprints??[]);
    const unseen=outOfSight(tall),pictured=picturedAt(tall,{halfAcross:HORIZONTAL_FOV/2,halfUp:Math.atan(Math.tan(HORIZONTAL_FOV/2)*canvas.clientHeight/canvas.clientWidth)});
    const motorway=motorwayOf(place),motorwayLesson=motorway&&scenario.rubricId==='lesson'&&!familiarisation?LESSONS.find(l=>l.id===chosenLessonId)?.motorway??'join':null;
    world.motorway?.showSignals(motorwayLesson==='drive');
    const traffic:Traffic|MotorwayTraffic|null=motorway?new MotorwayTraffic(motorway,{count:{easy:10,standard:16,test:24}[difficulty],...(routeSeed?{seed:routeSeed}:{}),pace:()=>trafficPace(conditions),
      learner:()=>({pose:vehicle.pose,speed:vehicle.state.speed,indicator:vehicle.indicators.state}),signals:()=>coach?.signals??null}):place.streetParking>0?new Traffic(place,{count:level.traffic.cars+level.traffic.buses+level.traffic.cycles,buses:level.traffic.buses,cycles:level.traffic.cycles,busStops,
      parked:kerbCars.filter(c=>!('works' in c)),works,learner:()=>({pose:vehicle.pose,speed:vehicle.state.speed}),signals:()=>trafficSignals?.stops??[],pace:()=>trafficPace(conditions),
      // (A decision test keeps the junction in hand to its own road users; the exercise's road users are followed.)
      keepClear:()=>decision&&runtime?.scenario.id===decision.scenarioId?decision.runner.keepClear():[],
      ...(decisionStreets?{ways:()=>decision?.runner.waysAhead()??[],named:()=>decision?.runner.named()??[],learnerWay:()=>decision&&runtime?.scenario.id===decision.scenarioId?decision.runner.way():null,
        ...(decisionAsked&&BUSY_SETS.has(decisionAsked.id)?{moments:()=>decision&&runtime?.scenario.id===decision.scenarioId?decision.runner.moments():[],alike:()=>decision&&runtime?.scenario.id===decision.scenarioId?decision.runner.alike():[],hidden:p=>unseen(vehicle.pose,p),pictured}:{})}:{}),
      // (Oncoming traffic down the learner's road too: the car keeps to its lane.)
      oncoming:decisionStreets,careful:decisionStreets,motorbikes:!decisionStreets,
      // (A set has the same vans and lorries every time; a free drive, its own.)
      work:navigator.webdriver?place.id:`${place.id} ${Math.random()}`,...(decisionStreets?{...setWork(decisionAsked!),range:DECISION_RANGE,offLimits:startRoads(place,decisionAsked!)}:{}),
      others:()=>[...patrols?.others()??[],...passers.filter(p=>p.present).map(p=>({id:p.id,speed:p.started?p.speed:0,...takesUp(p,true),
      wants:p.wants?{step:p.wants,for:p.wanting}:null,
      // (Its way ahead, for one on the move on wheels: about 5 s of it, at least 10 m: a bus pulling up at a mini-roundabout it is about to go round stops short of it.)
      ahead:()=>p.def.body==='pedestrian'||!p.started?[]:p.pathAhead(Math.max(10,p.speed*5))}))]}):null;
    boarding=traffic&&!motorway&&level.traffic.buses>0?new BusStopBoarding(busStops,crowd.filter(p=>p.kind==='stander')):null;
    // (The stop level with its front, on its left: the one across the road may be nearer, and people came over the road to get on.)
    const stopOf=({position:p,heading:h}:Pose,half:number)=>{
      let best=-1,least=12;
      busStops.forEach((q,k)=>{const dx=q.x-p.x-Math.sin(h)*half,dz=q.z-p.z+Math.cos(h)*half,d=Math.hypot(dx,dz);if(d<least&&dx*Math.cos(h)+dz*Math.sin(h)<0){least=d;best=k}});
      return best;
    };
    const ownBuses=()=>passers.filter(p=>p.def.body==='bus'&&p.present&&!p.started&&Math.hypot(p.pose.position.x-vehicle.state.position.x,p.pose.position.z-vehicle.state.position.z)<GETS_ON)
      .map(p=>({stop:stopOf(p.pose,p.size.halfLength),pose:p.pose,halfLength:p.size.halfLength,halfWidth:p.size.halfWidth}));
    for(const c of traffic?.cars??[])dynamicFootprints.push({id:c.id,shape:()=>({kind:'box',pose:c.pose,halfWidth:c.halfWidth,halfLength:c.halfLength}),active:()=>c.visible});
    // Background buses: solid road users that slow for the learner; never assessed.
    const buses=scenario.buses.map(d=>new Bus(d,place,learnerFootprint));
    for(const b of buses)dynamicFootprints.push({id:b.id,shape:()=>({kind:'box',pose:b.pose,halfWidth:BUS_SIZE.halfWidth,halfLength:BUS_SIZE.halfLength}),active:()=>b.visible});
    const groundAt=(x:number,z:number)=>surfaceAt(place,x,z)?.height??0;
    // A country lane's own road users (a lesson there: no other traffic is on it).
    const lane=scenario.rubricId==='lesson'&&!familiarisation?laneWay(place):null;
    const laneUsers=lane?new LaneUsers(lane,onLane(lane,()=>({x:vehicle.state.position.x,z:vehicle.state.position.z,heading:vehicle.state.heading,speed:vehicle.state.speed})),()=>clock.time,testSeed):null;
    const onTheLane=laneUsers?.users??[];
    for(const u of onTheLane)dynamicFootprints.push({id:u.id,shape:()=>({kind:'box',pose:u.pose,halfWidth:u.halfWidth,halfLength:u.halfLength}),active:()=>u.visible});
    const figures=[...onTheLane.flatMap((u,k)=>u.body==='walker'?[laneFigure(u,appearance(k*17+11),groundAt)]:[]),...(pedestrian?[pedestrianFigure(pedestrian,groundAt)]:[]),
      // (Road users on foot that walk a path: a decision test's pedestrians.)
      ...passers.filter(p=>p.def.body==='pedestrian').map((p,i)=>walkerFigure(p,appearance(i*17+11),groundAt)),...patrols?.figures??[]];
    for(const f of figures)people.add(f);
    // Road users' lamps: brake lamps from their speed (simulation time), head and tail lamps after dark and in rain.
    const lamps=(speed:()=>number)=>({time:flashTime,speed,simTime:()=>clock.time,lightsOn:roadLightsOn});
    // (Scenarios with the 3D map beyond the built strip: a road user outside the strip is not drawn, as the roads and
    // ground there are not: it stood in the sky over the map's lower ground.)
    const drawn=(at:{position:{x:number;z:number}})=>backdrop?.inStrip(at.position.x,at.position.z)??true;
    const town=busColours(place.name);
    for(const m of new Set([singleDecker,doubleDecker]))m?.relivery(town);
    const visuals=[
      ...onTheLane.flatMap((u,k)=>u.body==='walker'?[]:[laneVisual(scene,u,k+testSeed%5,{cars:roadUserCars,work,cyclists:()=>cyclistModels,lamps})]),
      ...(traffic?.cars.map((c,i)=>c.as?workVisual(scene,work,c.id,c.as,()=>c.look??0,()=>c.pose,()=>c.visible&&drawn(c.pose),{side:()=>c.indicating??'off',...lamps(()=>c.speed)},roadUserCars)
        :c.kind==='bus'
        ?busVisual(scene,{id:c.id,get pose(){return c.pose},get visible(){return c.visible&&drawn(c.pose)},get indicating(){return c.indicating??'off'},def:{colour:town.body}},BUS_SIZE,lamps(()=>c.speed),busModels[i%2?'double':'single'])
        :c.kind==='cycle'?cyclistVisual(scene,c.id,c.colour,()=>c.pose,()=>c.visible&&drawn(c.pose),()=>cyclistModels,()=>Math.random()<.25?deliveryCyclistVisual(scene,c.id,c.colour,()=>c.pose,()=>c.visible&&drawn(c.pose),packModels.deliveryCyclist):vehicleVisual(scene,c.id,c.colour,()=>c.pose,'cyclist',()=>c.visible&&drawn(c.pose)))
        :c.kind==='motorbike'?motorbikeVisual(scene,c.id,()=>c.pose,()=>c.visible&&drawn(c.pose),packModels.motorbike)
        :vehicleVisual(scene,c.id,()=>c.colour,()=>c.pose,'car',()=>c.visible&&drawn(c.pose),roadUserModel(i),4.3,{side:()=>c.indicating??'off',...lamps(()=>c.speed)}))??[]),

      ...(follower?[vehicleVisual(scene,follower.id,follower.def.colour,()=>follower.pose,'car',()=>true,carModel,2*FOLLOWER_HALF_LENGTH,{side:()=>'off',...lamps(()=>follower.speed)})]:[]),
      ...passers.flatMap((p,i)=>p.def.body==='pedestrian'?[]:p.def.body==='motorbike'?[motorbikeVisual(scene,p.id,()=>p.pose,()=>p.present&&drawn(p.pose),packModels.motorbike)]:p.def.body==='cyclist'?[cyclistVisual(scene,p.id,p.def.colour,()=>p.pose,()=>p.present&&drawn(p.pose),()=>cyclistModels,()=>vehicleVisual(scene,p.id,p.def.colour,()=>p.pose,'cyclist',()=>p.present&&drawn(p.pose)))]:p.def.body==='bus'
        ?[busVisual(scene,{id:p.id,get pose(){return p.pose},get visible(){return p.present&&drawn(p.pose)},get indicating(){return p.indicating},def:{colour:p.def.colour}},BUS_SIZE,lamps(()=>p.started?p.speed:0),busModels.double)]
        :[vehicleVisual(scene,p.id,p.def.colour,()=>p.pose,p.def.body,()=>p.present&&drawn(p.pose),routeCarModel(p.def.name,i+1),2*p.size.halfLength,{side:()=>p.indicating,...lamps(()=>p.started?p.speed:0)})]),
      ...buses.map(b=>busVisual(scene,b,BUS_SIZE,{...lamps(()=>b.speed),time:()=>clock.time},busModels[b.def.deck]))
    ];
    // Route guidance on the road is optional: off for an independent attempt, on while learning the controls.
    const guided=!!scenario.guide&&showGuide;
    const guide=guided?buildGuide(scene,scenario.guide!.path,scenario.guide!.arrows):null;
    const signals=buildSignalHeads(scene,place,scenario.signals);
    streetModels?.replaceSignalHeads(scenario.signals);
    if(terrain)for(const name of ['signal-heads','exercise-guide']){const n=scene.getTransformNodeByName(name);if(n)drape(n,terrain)}
    // Signal poles are solid, like lamp columns.
    for(const pole of signals.poles)dynamicFootprints.push({id:pole.id,shape:()=>({kind:'circle',x:pole.x,z:pole.z,radius:.1})});

    // Mock test: the examiner's route and directions, and the marking.
    // A lesson runs the same route, directions and marking as a mock test, with an instructor coaching on top.
    const lesson:Lesson|null=scenario.rubricId==='lesson'&&!familiarisation?LESSONS.find(l=>l.id===chosenLessonId)??LESSONS[0]!:null;
    const mock=(scenario.rubricId==='mock-test'||!!lesson)&&!familiarisation&&!motorway;
    // The examiner speaks on a mock test, the instructor in a lesson.
    // (And on a decision test: it is a mock test, the examiner's directions.)
    const decisionDrive=onDecisionPlace(scenario);
    examinerVoice.use(mock&&!lesson||decisionDrive?EXAMINER_CLIPS:INSTRUCTOR_CLIPS);
    const mockAssessor=mock?new MockTestAssessor({location:place,events,now:()=>clock.time,
      learner:()=>({pose:vehicle.pose,speed:vehicle.state.speed,indicator:vehicle.indicators.state,surface:vehicle.surfaceKind}),
      traffic:()=>(traffic?.cars??[]).filter(c=>c.visible).map(c=>({x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed})),
      parked:kerbCars,signals:()=>trafficSignals?.stops??[]}):null;
    let finishTest:()=>void=()=>{};
    /** A lesson's report: the instructor's notes, and from the marking only what the instructor does not cover
     *  (safety: speed, kerbs, collisions, lights, positioning), with no pass or fail. */
    const COACHED=/^(mirrors-change-direction|signals-|junctions-approach-speed|moving-off-safety|normal-stops|mirrors-change-speed|vehicle-checks)/;
    const lessonResult=(r:AttemptResult):AttemptResult=>{
      if(!lesson||!instructor)return r;
      // (What the instructor corrected on the way is in the notes already.)
      const findings=r.findings.filter(f=>!COACHED.test(f.ruleId)&&!(f.ruleId in CORRECTIONS));
      const notes=[...(lessonMissing?[`${INFO}${lessonMissing}`]:[]),...instructor.notes()];
      const c=instructor.counts;
      const {mockTest:_,...rest}=r;
      return {...rest,rubricVersion:'lesson-0.1',findings,notes,lesson:{number:lesson.number,title:onlyManoeuvre?MANOEUVRE_NAMES[onlyManoeuvre]:lesson.title,junctions:c.manoeuvres,good:c.good,improve:c.improve+findings.length,...(laneUsers&&lesson.lane?{lane:true as const}:{})}};
    };
    // Assisted steering follows the examiner's route in the left lane (src/test/routePath.ts), and the new route
    // after a wrong turn.
    let routeAssist:SteeringAssist|null=null;
    const coach:MotorwayCoach|null=motorway&&motorwayLesson?new MotorwayCoach({road:motorway,lesson:motorwayLesson,words:lesson?.say??'',events,now:()=>clock.time,traffic:traffic as MotorwayTraffic,reminders:level.reminders,
      learner:()=>({pose:vehicle.pose,speed:Math.abs(vehicle.state.speed),indicator:vehicle.indicators.state}),
      say:text=>{examinerVoice.say(text,true);hud.setTask(text)},unsay:text=>{examinerVoice.unsay(text);if(byId('hud-task').textContent===text)hud.setTask('',false)},
      finish:how=>runner.finish(how)}):null;
    const instructor:Instructor|null=lesson&&!motorway?new Instructor({location:place,lesson,events,now:()=>clock.time,...(laneUsers&&lesson.lane?{lane:laneUsers}:{}),
      learner:()=>({x:vehicle.state.position.x,z:vehicle.state.position.z,heading:vehicle.state.heading,speed:Math.abs(vehicle.state.speed),indicator:vehicle.indicators.state}),
      traffic:()=>(traffic?.cars??[]).filter(c=>c.visible).map(c=>({x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed})),
      signals:()=>trafficSignals?.stops??[],parked:kerbCars,
      say:text=>{examinerVoice.say(text,true);hud.setTask(text)},show:text=>hud.setTask(text),
      unsay:text=>{examinerVoice.unsay(text);if(byId('hud-task').textContent===text)hud.setTask(runtime?.examiner?.lastSaid??examiner?.lastSaid??'',false)},
      reminders:level.reminders,pulledUp:()=>{carParked=true},assisted:()=>steeringNow()==='assist',next:()=>examiner?.steps[examiner.index]?.at??null}):null;
    // The examiner tells the marking and the instructor about each direction.
    const listeners:ExaminerListener[]=[mockAssessor,instructor].filter((x):x is NonNullable<typeof x>=>!!x);
    const listener:ExaminerListener={
      direction:step=>{for(const l of listeners)l.direction?.(step)},done:(step,ok)=>{for(const l of listeners)l.done?.(step,ok)},
      pullUp:()=>{for(const l of listeners)l.pullUp?.()},pulledUp:()=>{carParked=true;for(const l of listeners)l.pulledUp?.()},
      tellMe:(q,ok,a)=>{for(const l of listeners)l.tellMe?.(q,ok,a)},showMe:q=>{for(const l of listeners)l.showMe?.(q);viewerShowMe={q,until:clock.time+60}},
      manoeuvreStart:k=>{for(const l of listeners)l.manoeuvreStart?.(k)},manoeuvreDone:(k,f,n,skipped)=>{for(const l of listeners)l.manoeuvreDone?.(k,f,n,skipped)}};
    const lessonScore=(r:import('../test/route').Route)=>lesson?r.steps.reduce((n,st)=>n+lesson.score(st),0)+(lesson.routeScore?.(r,place)??0):0;
    const onlyManoeuvre=lesson?.id==='manoeuvres'?chosenManoeuvre:null;
    // (A manoeuvre on its own: only the move-off words are spoken, recorded like the manoeuvre's own requests; its
    // briefing is on the screen. A sentence with no clip is the phone's own voice, which on iPhone can stall the rest.)
    const lessonWords=lesson?{briefing:`${onlyManoeuvre?'':`${lesson.say} `}${MOVE_OFF_WORDS}`,
      pullUp:laneUsers&&lesson.lane?LANE_WORDS.end:'That\'s the end of the lesson route. Pull up on the left at the next safe place, please.',
      end:'Well done. Let\'s go through how it went.'}:null;
    const examiner=mock?new Examiner(net,()=>{
      const {x,z}=vehicle.state.position,h=vehicle.state.heading,fx=Math.sin(h),fz=-Math.cos(h);
      // Traffic stopped just in front: queueing, not pulling up.
      const blocked=(traffic?.cars??[]).some(c=>{const dx=c.pose.position.x-x,dz=c.pose.position.z-z,a=dx*fx+dz*fz;return c.visible&&a>0&&a<12&&Math.abs(dx*fz-dz*fx)<2});
      return {x,z,heading:h,speed:Math.abs(vehicle.state.speed),blocked,atLights:atRedLight(trafficSignals?.stops??[],x,z,h)};
    },{
      target:lesson?.length??level.mockMetres,seed:testSeed,events,listener,
      // A lesson: its own route (the topic's junctions), the instructor's words, no vehicle safety questions.
      ...(lesson?{
        planner:(start,target,seed)=>planLesson(net,lesson,place,start,target,seed),
        words:lessonWords!,toTheEnd:!!lesson.routeScore&&!lesson.goal,
        alone:s=>level.reminders&&s.kind==='roundabout'&&lesson.coaching.includes('roundabout')
      }:{tellMe:pick(TELL_ME,testSeed),showMe:pick(SHOW_ME,Math.floor(testSeed/7))}),
      askTellMe:q=>{
        hud.setTask(examiner!.lastSaid,false);
        // On the screen (a card), and in the headset (cards to look at): whichever answers it closes both.
        const answer=(text:string)=>{viewerTellMe=null;hideQuestion();examiner!.answerTellMe(text)};
        viewerTellMe={q,choices:tellMeChoices(q,testSeed),chosen:null,answer};
        askTellMe(q,testSeed,answer);
        tipAside();
      },
      say:text=>{examinerVoice.say(text);hud.setTask(text)},onComplete:()=>finishTest(),
      onPlan:()=>{const path=lanesOf(examiner!.legs);if(path.length>1)routeAssist?.setPath(path,vehicle.pose);routeAssist?.setReversePath(null)},
      // The manoeuvres (DVSA: one of them on every test, the emergency stop on about one in three); a lesson's own.
      manoeuvres:onlyManoeuvre?[onlyManoeuvre]:lesson?lesson.manoeuvres??[]:[...(testSeed%3===0?['emergency-stop' as const]:[]),testSeed%2===0?'parallel-park' as const:'pull-up-right' as const],
      ...(onlyManoeuvre?{manoeuvresOnly:true}:{}),
      manoeuvreInput:{location:place,parked:kerbCars,now:()=>clock.time,
        learner:()=>({x:vehicle.state.position.x,z:vehicle.state.position.z,heading:vehicle.state.heading,speed:vehicle.state.speed,indicator:vehicle.indicators.state}),
        looks:()=>{const out:Array<{time:number;target:string}>=[];for(let i=events.events.length-1;i>=0&&out.length<40;i--){const e=events.events[i]!;if(e.type==='observation.dwell')out.push({time:e.time,target:String(e.payload['target'])})}return out},
        traffic:()=>(traffic?.cars??[]).filter(c=>c.visible).map(c=>({x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed})),
        flash:text=>hud.flash(text),
        show:text=>hud.setTask(text),
        // (The bay to park in: green, with a pin where to stop before reversing in, or where to turn in.)
        target:bay=>{
          if(!bay){bayHighlight.show(null);return}
          const l=vehicle.state,p=bayPaths(bay,{x:l.position.x,z:l.position.z,heading:l.heading},2.1);
          bayHighlight.show(bay,onlyManoeuvre==='reverse-bay'?p.stopPlace:p.turnPlace);
        },
        setPath:(forward,reverse,tight)=>{
          if(forward)routeAssist?.setPath(forward);
          else if(!reverse){const path=lanesOf(examiner!.legs);if(path.length>1)routeAssist?.setPath(path,vehicle.pose)}
          routeAssist?.setReversePath(reverse,tight?BAY_REVERSE_LOOKAHEAD:undefined);
        }}}):null;
    if(examiner){
      examiner.reset();
      const path=lanesOf(examiner!.legs);
      if(path.length>1)routeAssist=new SteeringAssist(path,vehicle.params);
    }
    // A lesson about something these streets do not have (no mini-roundabout, no lights): said once at the start.
    const lessonMissing=lesson?.needs&&examiner&&lessonScore({steps:examiner.steps,legs:examiner.legs,length:0})===0
      ?`There are no ${lesson.needs} on these streets, so we'll practise the routine on the junctions there are. Try a test centre that has some.`:null;
    if(lessonMissing&&lessonWords)lessonWords.briefing+=` ${lessonMissing}`;
    const zones=new ZoneTracker(place,scenario.zones,()=>({x:vehicle.state.position.x,z:vehicle.state.position.z,speed:vehicle.state.speed}),events);
    const assist=motorway?new MotorwayAssist(motorway,vehicle.params,startOf(motorway,motorwayLesson??'join').pose):scenario.assistPath?new SteeringAssist(scenario.assistPath,vehicle.params):routeAssist;
    // Free driving (no route): the assistance keeps to the lane, past parked cars and islands' bollards, and takes the turning signalled.
    const inWay=[...kerbCars,...furniture],freeAssist=assist?null:new FreeDriveAssist(net,inWay,vehicle.params);
    const afterRoute=routeAssist&&assist===routeAssist&&!laneUsers?new FreeDriveAssist(net,inWay,vehicle.params):null;
    const road=place.roads[0]!;
    let lastCollision:string|null=null;
    // A mock test lasts as long as the level says (the examiner ends it when the route is done).
    const runner=new ScenarioRunner(scenario.rubricId==='mock-test'?{...scenario,end:{...scenario.end,timeLimitSeconds:level.mockSeconds}}:scenario,zones,new Map(pedestrian?[[pedestrian.id,pedestrian]]:[]),()=>{
      const {x,z}=vehicle.state.position;
      // Wrong way is judged against the exercise route where there is one (junctions join several roads).
      // Free driving on a road network: the nearest road, either way along it unless it is one-way.
      let r=road,s=sampleRoad(road,x,z);
      if(!assist)for(const other of place.roads){if(other===road)continue;const o=sampleRoad(other,x,z);if(o.distance<s.distance){r=other;s=o}}
      let roadHeading=assist?assist.headingAt(x,z):Math.atan2(s.direction.x,-s.direction.z);
      if(!assist&&place.roads.length>1&&!r.oneway&&Math.abs(headingDelta(vehicle.state.heading,roadHeading))>Math.PI/2)roadHeading+=Math.PI;
      return {surface:vehicle.surfaceKind,heading:vehicle.state.heading,roadHeading,collidedWith:lastCollision};
    },events);
    runner.onMessage=text=>hud.setTask(text);
    finishTest=()=>runner.finish('completed');

    const crossing=pedestrian?place.crossings.find(c=>c.id===pedestrian.def.crossingId)??null:null;
    const assessor=scenario.rubricId==='crossing-restricted-view'&&pedestrian&&crossing?new Assessor({
      events:()=>events.events,
      learner:()=>({pose:vehicle.pose,speed:vehicle.state.speed,halfWidth:vehicle.halfWidth,halfLength:vehicle.halfLength}),
      followerGap:()=>follower?follower.gap:null,
      zones,crossing,pedestrian,now:()=>clock.time,restriction:scenario.restrictedViewBy
    },events):null;
    const routeJunctions=!familiarisation&&scenario.zones.some(z=>z.id==='rb1-entry')?[
      {name:'Mini-roundabout 1',approachZone:'rb1-approach',entryZone:'rb1-entry',signal:'left' as const},
      {name:'Mini-roundabout 2',approachZone:'rb2-approach',entryZone:'rb2-entry',signal:null}
    ]:null;
    const route=routeJunctions?new RouteSummary(routeJunctions,zones,()=>heldView==='right-door'?0:head.yaw,()=>events.events):null;
    const movingOff=scenario.rubricId==='moving-off'?new MovingOffAssessor({
      events:()=>events.events,
      learner:()=>({pose:vehicle.pose,speed:vehicle.state.speed,halfWidth:vehicle.halfWidth,halfLength:vehicle.halfLength,indicator:vehicle.indicators.state}),
      roadUsers:passers,now:()=>clock.time
    },movingOffRubric,events):null;
    const practice=assessor||route||movingOff||coach?null:new ViewPracticeSummary(()=>events.events);

    // The car's controls: off at the start of each attempt (and any question card closed).
    const controlsModule:SimModule={id:'car-controls',fixedUpdate:dt=>carControls.update(dt),
      reset:()=>{carControls.reset();hideQuestion();controlsPanel.open(false);viewerTellMe=null;viewerShowMe=null},dispose(){}};
    // Assisted steering on a lane: into the passing place on the left for one coming, and back to the last one when asked to.
    let steered='';
    const laneSteering:SimModule|null=laneUsers&&routeAssist?{id:'lane-steering',reset(){steered=''},dispose(){},fixedUpdate(){
      const way=instructor?.lane?.steering();
      if(!way||way.key===steered)return;
      steered=way.key;routeAssist!.setPath(way.path(),vehicle.pose);routeAssist!.setReversePath(way.back());
    }}:null;
    const modules:SimModule[]=[
      controlsModule,...(laneUsers?[laneUsers]:[]),...(trafficSignals?[trafficSignals]:[]),...(instructor?[instructor]:[]),...(laneSteering?[laneSteering]:[]),...(coach?[coach]:[]),
      ...(pedestrian?[pedestrian]:[]),...(follower?[follower]:[]),...passers,...patrols?.modules??[],...buses,...(traffic?[traffic]:[]),
      zones,runner,observation,...(examiner?[examiner]:[]),...(mockAssessor?[mockAssessor]:[]),...(assessor?[assessor]:[]),...(practice?[practice]:[]),...(route?[route]:[]),...(movingOff?[movingOff]:[])
    ];
    const names=Object.fromEntries(passers.map(p=>[p.id,p.name]));
    let variant:Scenario['variants'][number]|null=null;
    return {
      scenario,familiarisation,modules,instructor:coach??instructor,laneUsers,runner,zones,assist:assist??freeAssist?.assist??null,freeAssist,afterRoute,pedestrian,follower,passers,buses,traffic,examiner,trafficSignals,
      get variant(){return variant},
      chooseVariant(forced){
        // A different timing each attempt (or a forced one for tests), applied before the modules reset.
        if(scenario.variants.length===0)return;
        variant=scenario.variants.find(v=>v.id===forced)??scenario.variants[Math.floor(Math.random()*scenario.variants.length)]!;
        for(const p of passers){
          const t=variant.actors[p.id];
          if(t)p.setTiming(t.delaySeconds,t.speed);
        }
      },
      afterVehicleStep(firstNewEvent){
        lastCollision=null;
        for(let i=firstNewEvent;i<events.events.length;i++){
          const e=events.events[i]!;
          if(e.type==='vehicle.collision'){if(!e.payload['struck'])lastCollision=String(e.payload['obstacleId']);sound.collision(Number(e.payload['speed'])||0)}
        }
      },
      finish(outcome){
        examinerVoice.stop();
        const base:AttemptResult=coach&&lesson?{scenarioId:scenario.id,rubricVersion:'lesson-0.1',outcome,findings:[],notes:coach.notes(),durationSeconds:runner.elapsed,finishedAt:new Date().toISOString(),
          lesson:{number:lesson.number,title:lesson.title,junctions:coach.counts.manoeuvres,good:coach.counts.good,improve:coach.counts.improve}}:mockAssessor?lessonResult(mockAssessor.finish(scenario.id,outcome,runner.elapsed)):assessor?assessor.finish(scenario.id,outcome,runner.elapsed)
          :movingOff?movingOff.finish(scenario.id,outcome,runner.elapsed):{
          scenarioId:scenario.id,rubricVersion:'none (practice)',outcome,findings:[],
          notes:route?route.notes():practice!.notes(),durationSeconds:runner.elapsed,finishedAt:new Date().toISOString()
        };
        const steering=steeringNow();
        if(steering==='assist'&&assist)base.notes.push(INFO+'Steering assistance was on: it kept the car on the lane path while you controlled speed and observations.');
        if(guided)base.notes.push(INFO+'Route guidance was shown on the road (the pull-out path).');
        if(steering==='tilt')base.notes.push(INFO+'You steered by tilting the phone.');
        if(steering==='stick')base.notes.push(INFO+'You steered with the controller’s stick.');
        if(behindSeconds>=1)base.notes.push(`${INFO}You used the behind-the-car view for ${Math.round(behindSeconds)} s. It is not a driver's view: only the mirrors, shoulder checks and forward view count as observations.`);
        if(variant)base.notes.push(`${INFO}Timing this attempt: ${variant.label.toLowerCase()}.`);
        const mode=controlMode();
        if(mode==='phone-viewer-controller'||mode==='webxr')base.notes.push(`${INFO}Observations were recorded from your head direction (motion sensors), not eye tracking.`);
        if(familiarisation)base.notes.push(`${INFO}Parked familiarisation in the phone viewer: not scored and not saved.`);
        base.conditions={controlMode:mode,steering,guidance:guided,headDirectionEvidence:mode==='phone-viewer-controller'||mode==='webxr'||!!viewerMode,
          ...(mode==='phone-viewer-controller'&&checkedDevice?{controller:checkedDevice}:{})};
        return base;
      },
      current:()=>mockAssessor?mockAssessor.current:assessor?assessor.current:movingOff?movingOff.current:[],
      renderVisuals(){
        for(const v of visuals)v.update();signalLights?.update();roadworks?.update(clock.time);patrols?.draw(clock.time,scene.activeCamera?.globalPosition??vehicle.pose.position);
        if(traffic)boarding?.update(clock.time,[...traffic.atStops(),...ownBuses()],p=>traffic.canSee(p));
      },
      dispose(){
        boarding=null;
        for(const v of visuals)v.dispose();patrols?.dispose();
        signalLights?.dispose();roadworks?.dispose();
        for(const f of figures)people.remove(f.id);
        guide?.dispose();
        signals.dispose();
        for(const m of modules)if(m!==observation)m.dispose();
        dynamicFootprints.length=0;
      }
    };
  }

  const step=(dt:number,time:number)=>{
    if(!runtime)return;
    // (Watch's driver each step, as the car's own controls are read: the same at any frame rate or speed.)
    driveWatch();
    if(Math.abs(vehicle.state.speed)>.5)carParked=false;
    const before=events.events.length;
    vehicle.fixedUpdate(dt);
    runtime.afterVehicleStep(before);
    for(const m of runtime.modules)m.fixedUpdate?.(dt,time);
    if(decision&&runtime.scenario.id===decision.scenarioId)decision.runner.update();
  };

  // ---- Lifecycle ----
  let stoppedEarlyFor=0;
  let lastResult:AttemptResult|null=null;
  /** Where the result card's Next goes when the scenario names no next one: the next thing to learn. */
  let resultsNext:ChapterItem|null=null;
  /** After a whole Scenarios route: the centre's next route, if it has one. */
  let resultsRoute:SetEntry|null=null;
  /** Diagnostics: a timing variation to use instead of a random one (tests). */
  let forcedVariant:string|null=null;
  const clearHeldButtons=()=>{for(const b of document.querySelectorAll('[data-hold].held'))b.classList.remove('held')};
  const resetAttempt=()=>{
    // (A look round begun before a restart is over: its time was the old clock's.)
    endSweep(false);
    input.clear();
    clearHeldButtons();
    buttonSteer.reset();
    if(behind)setBehind(false);
    behindSeconds=0;
    bayHighlight.show(null);
    if(runtime){
      const s=runtime.scenario;
      vehicle.setSpawn(s.start?{position:{x:s.start.position.x,y:0,z:s.start.position.z},heading:degToRad(s.start.headingDeg)}:spawnOf(place));
      runtime.chooseVariant(forcedVariant);
    }
    vehicle.reset();
    // (A lesson on a motorway can begin on the way, at the traffic's speed.)
    const under=runtime?motorwayOf(place):null;
    if(under){const at=startOf(under,LESSONS.find(l=>l.id===chosenLessonId)?.motorway??'join');vehicle.setSpawn(at.pose);vehicle.reset();vehicle.state={...vehicle.state,speed:at.speed};if(runtime?.assist instanceof MotorwayAssist)runtime.assist.begin(at.pose)}
    carParked=true;
    setGear(false);
    for(const m of runtime?.modules??[])m.reset();
    // After dark and in fog the drive starts with dipped headlights on, in rain with the wipers (switched off and on with Controls).
    for(const c of startsWith(conditions))carControls.switchOn(c);
    head.recentre();
    heldBy=null;
    heldView=null;
    showView('forward');
    camera.fov=HORIZONTAL_FOV;
    clock.reset();clock.hold('question',false);
    events.clear();
    driveTrack.length=0;
    stoppedEarlyFor=0;
    if(runtime){
      // The Task button shows the briefing again; nothing reveals where road users are.
      hud.setTask(runtime.scenario.briefing.replace(/\n\n/g,' '),false);
      document.body.classList.toggle('stationary',runtime.scenario.stationary);
    }
    // Calibrated on the exercise screen, or else where the phone is held as the drive begins.
    if(steeringMode==='tilt'&&tilt.receiving&&!tilt.calibrated)tilt.calibrate();
    if(decision&&runtime?.scenario.id===decision.scenarioId)beginDecision();
    buildNear(vehicle.state.position);
    // A bay park: from above and behind the car, the bays round it in view (as an instructor shows it).
    if(bayDrill())raisedView();
    // Watch: asked for on the briefing, this attempt is the sim's own model bay park.
    watching=watchNext&&bayDrill()?new BayDemo():null;watchNext=false;watchOver=false;watchOut={throttle:0,brake:1};glanceUntil=-1;
    document.body.classList.toggle('watching',!!watching);
    byId('watch-bar').hidden=!watching;
  };
  /** The mock test report's route line and map: the way driven, and the kinds of junction directed through. */
  const sheetExtras=(result:AttemptResult):SheetExtras=>{
    const metres=driveTrack.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-driveTrack[i]!.x,p.z-driveTrack[i]!.z),0);
    const said=events.events.filter(e=>e.type==='examiner.direction').map(e=>String(e.payload['text']??''));
    const kinds=[...new Set(said.map(t=>/traffic lights/i.test(t)?'traffic lights':/roundabout/i.test(t)?'roundabout':/pull up/i.test(t)?null:'junction').filter((k):k is NonNullable<typeof k>=>!!k))];
    return {route:{metres,seconds:result.durationSeconds,kinds},map:{roads:place.roads.map(r=>r.centreline),track:[...driveTrack]}};
  };
  const attachRunner=()=>{
    const ended=async(outcome:Outcome)=>{
      input.clear();
      clearHeldButtons();
      head.hold(null);
      clock.pause();
      clearDecisionPanel();
      const result=runtime!.finish(outcome);
      const decided=decision?.result?decisionReport(decision.result):null;
      if(decided){
        result.decision=decided;result.findings=[];result.notes=[];
        result.mockTest={passed:decided.passed,driving:decided.minor,serious:decided.serious,dangerous:decided.dangerous,finished:true};
      }
      // A lesson driven to its end counts as done (the home screen then offers the next one).
      // A drill driven to its end counts as done (the Learn tab ticks it).
      // Its clean runs in a row, and its faults kept with where they happened (Home offers the weakest spot again).
      const drillKey=Object.entries(EXERCISES).find(([k,e])=>k!=='goodmayes'&&k!=='car-park'&&e.scenario===result.scenarioId)?.[0];
      let streak:number|null=null;
      if(outcome==='completed'&&drillKey&&!decided){
        markDrillDone(drillKey);
        const at=(t:number)=>driveTrack.reduce((b,p)=>Math.abs(p.t-t)<Math.abs(b.t-t)?p:b,driveTrack[0]??{t,x:vehicle.state.position.x,z:vehicle.state.position.z});
        streak=recordRun(drillKey,result.findings.filter(f=>f.severity!=='advice').map(f=>{const p=at(f.time);return {ruleId:f.ruleId,explanation:f.explanation,x:p.x,z:p.z}}));
      }
      if(result.lesson&&outcome==='completed'){
        const l=LESSONS.find(x=>x.number===result.lesson!.number);
        if(l?.id==='manoeuvres'&&chosenManoeuvre)markDrillDone(manoeuvreDrill(chosenManoeuvre));
        else if(l){markLessonDone(l.id);void paidAccess.syncProgress()}
      }
      lastResult=result;
      session.to('finished');
      // Counted as completed only when it was (an exit part-way, a crash or running out of time is not).
      // (With how it went, for the learner's profile: the verdict and faults, the lesson's marks, the mark sheet's areas.)
      // (What kind of drive it was, for Practical's readiness score: public names only, a test centre's only when it is one.)
      const placeName=locations.get(scenarios.get(result.scenarioId)?.locationId??'')?.name??'';
      const centre=TEST_CENTRES.find(t=>t.name===placeName||t.name.replace(/ \(.*\)$/,'')===placeName)?.name;
      const lessonDone=result.lesson?LESSONS.find(x=>x.number===result.lesson!.number):undefined;
      const focus=drillKey?focusOf(`drill:${drillKey}`):lessonDone?focusOf(lessonDone.id==='manoeuvres'&&chosenManoeuvre?`manoeuvre:${chosenManoeuvre}`:`lesson:${lessonDone.id}`):undefined;
      const about:DriveSummary['about']=decided&&decisionAsked?{mode:'scenario',route:decisionAsked.title,...(setCentre(decisionAsked.id)?{centre:setCentre(decisionAsked.id)!}:{})}
        :result.mockTest?{mode:'test',level:difficulty,...(centre?{centre}:{})}
        :drillKey||lessonDone?{mode:'drill',...(focus?{focus}:{})}:{mode:'free'};
      paidAccess.report(paidDrive,outcome==='completed'?'completed':'ended',outcome,{seconds:Math.round(result.durationSeconds),about,
        ...(result.mockTest?{test:result.mockTest}:{}),
        ...(result.lesson?{lesson:{title:result.lesson.title,good:result.lesson.good,improve:result.lesson.improve}}:{}),
        ...(result.findings.length?{areas:markSheet(result.findings)}:{})});
      paidDrive=null;
      visits.drive('end',result.scenarioId,{kind:visitDrive,outcome,seconds:Math.round(result.durationSeconds)});
      let saved=0,saveFailed=false;
      // Parked practice is kept apart from results: not saved.
      if(parkedOnly())saved=-1;
      else try{
        await store.save(result);
        saved=(await store.list(result.scenarioId)).length;
      }catch(error){
        saveFailed=true;
        console.warn('[Driving Practice] could not save attempt',error);
      }
      renderResults(result,id=>events.events.find(e=>e.id===id)?.time,saved,store.kind,saveFailed,result.mockTest&&!decided?sheetExtras(result):null);
      if(decided){
        byId('results-title').textContent=decided.practice?`Practice: ${decided.challenges[0]?.title??''}`:`Scenarios: ${decided.passed?'PASS':'FAIL'}`;
        byId('results-summary').textContent=`${decided.minor} minor · ${decided.serious} serious · ${decided.dangerous} dangerous`;
        renderDecisionResults(byId('results-sheet'),decided,decision!.route,practiseDecision);
      }
      // One way on: Next when it went cleanly (the scenario's next, or else the next thing to learn), otherwise Try again.
      const faultCount=result.findings.filter(f=>f.severity!=='advice').length;
      const clean=outcome==='completed'&&faultCount===0&&!(result.mockTest&&!result.mockTest.passed);
      const chips=[faultCount?`${faultCount} fault${faultCount===1?'':'s'}`:'No faults',...(streak!==null?[streakLabel(streak)]:[])];
      byId('results-chips').replaceChildren(...chips.map(t=>{const c=document.createElement('span');c.className='chip';c.textContent=t;return c}));
      byId('results-chips').hidden=!!decided||!!result.lesson||parkedOnly();
      const next=runtime!.scenario.next;
      const learn=!next&&outcome==='completed'&&(drillKey||result.lesson)?nextToLearn(isDone):null;
      resultsNext=learn?.item??null;
      const after=!next&&decided&&!decided.practice&&decision?nextRoute(SET_IDS,decision.route.id):null;
      resultsRoute=after?findSet(after)??null:null;
      const nextButton=byId<HTMLButtonElement>('next-button');
      nextButton.hidden=!next&&!learn&&!resultsRoute;
      nextButton.textContent=next?.label??(learn?`Next: ${itemTitle(learn.item).title}`:resultsRoute?`Next: ${resultsRoute.title}`:'');
      const advance=!nextButton.hidden&&clean;
      nextButton.classList.toggle('primary',advance);nextButton.classList.toggle('wide',!advance);
      const retry=byId('retry-button');retry.classList.toggle('primary',!advance);retry.classList.toggle('wide',advance);
      // The one primary button comes first.
      (advance?nextButton:retry).after(advance?retry:nextButton);
      // A review after a first pass or finished route, "What can we improve?" after the fifth drive (reviewPrompt.ts).
      const ask=parkedOnly()?null:reviewAsk({kind:decided?(decided.practice?'other':'scenario'):result.mockTest?'mock':result.lesson||drillKey||driveMode==='lesson'?'guided':'other',
        completed:outcome==='completed',passed:result.mockTest?.passed,centre:decided&&decisionAsked?setCentre(decisionAsked.id)??undefined:centre},reviewMemory);
      const reviewPrompt=byId<HTMLButtonElement>('review-prompt');
      reviewPrompt.hidden=!ask;reviewPrompt.textContent=ask?.label??'';reviewHref=ask?.href??'';reviewIsReview=ask?.kind==='review';
      if(ask)byId('vr-prompt').hidden=true;
      showNextUp();
    };
    runtime!.runner.onEnded=outcome=>void ended(outcome).catch(failed);
  };

  // Swipe/mouse look: drag to move the head relative to the seat. A swipe
  // takes over from a selected view (free look).
  let dragging:number|null=null,lastX=0,lastY=0;
  /** In the phone viewer a tap on the screen pauses (and leaves the viewer) instead of looking around. */
  let viewerTap:()=>boolean=()=>false;
  canvas.addEventListener('pointerdown',event=>{
    if(viewerTap())return;
    dragging=event.pointerId;lastX=event.clientX;lastY=event.clientY;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(event.pointerId!==dragging||session.state!=='running')return;
    const dx=event.clientX-lastX,dy=event.clientY-lastY;
    if(Math.abs(dx)+Math.abs(dy)<1)return;
    // Behind the car: a drag swings the camera round the car (all the way round), and up or down.
    if(behind){
      if(decision?.frozen)decisionPanel.dragged();
      orbit.yaw-=dx*ORBIT_SENSITIVITY;
      orbit.pitch=Math.max(.08,Math.min(1.25,orbit.pitch+dy*ORBIT_SENSITIVITY));
      lastX=event.clientX;lastY=event.clientY;
      return;
    }
    if(head.target||heldView){
      if(heldBy==='key')return;
      head.release();heldBy=null;heldView=null;
    }
    head.look(dx*LOOK_SENSITIVITY,-dy*LOOK_SENSITIVITY);
    lastX=event.clientX;lastY=event.clientY;
    if(Math.abs(head.yaw)>.05||Math.abs(head.pitch)>.05)showView('free');
  });
  const endDrag=(event:PointerEvent)=>{if(event.pointerId===dragging)dragging=null};
  canvas.addEventListener('pointerup',endDrag);
  canvas.addEventListener('pointercancel',endDrag);

  const xr=new SeatedXr(scene,seatNode);

  // ---- Phone viewer: side-by-side stereo in a cardboard-style headset (no WebXR on iPhone) ----
  // Three modes. Familiarisation: parked, not scored, menus by gaze, no controller needed.
  // Driving: scored, needs a physical controller that passed the input check; nothing that
  // moves the car or signals is ever done by gaze. Calibration: parked, adjusts the viewer.
  const headTracker=new HeadTracker();
  const viewer=new PhoneViewer(scene,camera);
  // The headset's menus and status sit in front of the eye: moved with it to behind the car in that view.
  const viewerHudAnchor=new TransformNode('viewer-hud-anchor',scene);
  viewerHudAnchor.parent=vehicleNode;
  const viewerHud=new ViewerHud(scene,viewerHudAnchor,head.seat.eye);
  const localStore=(()=>{try{return window.localStorage}catch{return null}})();
  // Paid access (where hosted with the accounts service): each drive started uses one session.
  setUpTheme(byId<HTMLButtonElement>('theme-toggle'));
  const paidAccess=new Access();
  const refreshStreetPhoto=initStreetPhoto({on:()=>paidAccess.streetPhotosOn,where:()=>{const o=placeOrigin.get(place.id);if(!o||!vehicle)return null;const p=vehicle.pose,g=placeToGeo(o,p.position.x,p.position.z);return {...g,heading:p.heading}}});
  paidAccess.onSignIn=()=>visits.signedIn();
  /** The drive whose session is in use (its result is reported when it ends). */
  let paidDrive:PaidDrive|null=null;
  // (Recently practised: where the accounts service runs, once the gate is known.)
  void paidAccess.init().then(()=>{
    if(!paidAccess.gate)return;
    // (On the home screen itself: not during a drive, not over sign-in or another screen, not over the tutorial.)
    const home=byId('home-main');
    showRecentToast(byId('recent-toast'),byId('recent-what'),byId('recent-when'),byId('recent-close'),
      ()=>!byId('screen-start').hidden&&byId('screen-account').hidden&&home.offsetParent!==null&&!tutorial.active);
  });
  /** The game controllers: in a WebXR headset, its own two as one. */
  const pads=():Array<PadLike|null>=>{const hands=xr.pad();return hands?[hands]:typeof navigator.getGamepads==='function'?[...navigator.getGamepads()]:[]};
  const controller=new ControllerInput({
    getGamepads:()=>pads(),
    addEventListener:(type,listener)=>window.addEventListener(type,listener as EventListener)
  });
  let updateControllerCheck=()=>{};
  /** The device (controller id or 'keyboard') that passed the input check (remembered between visits), or null. */
  let checkedDevice:string|null=loadCheckedDevice(localStore);
  /** The device whose saved controls are in use: a controller's are set up again whenever it is connected. */
  let boundDevice:string|null=null;
  const useSavedControls=(device:string)=>{
    const saved=loadBindings(localStore,device);
    if(saved){controller.bindings={...saved};boundDevice=device}
  };
  if(checkedDevice)useSavedControls(checkedDevice);
  /** On the screen, a connected game controller with its controls set up drives too (a keyboard already does, through its keys). */
  const padOnScreen=()=>!viewer.active&&byId('screen-controller').hidden&&!!controllerState?.connected&&!!controllerState.device
    &&controllerState.device!=='keyboard'&&controllerState.device===boundDevice&&!controller.usesKeyboard;
  /** Steering when driving in the headset (remembered on this phone): chosen on the controller screen, or with the controller in the headset. */
  type ViewerSteering='assist'|'stick'|'buttons';
  const VIEWER_STEERING:readonly ViewerSteering[]=['assist','stick','buttons'];
  const VIEWER_STEERING_LABEL:Record<ViewerSteering,string>={assist:'Assisted',stick:'Left stick',buttons:'Steer buttons'};
  let viewerSteering:ViewerSteering=(()=>{
    try{const v=localStore?.getItem('dp.viewer.steering.v1');return VIEWER_STEERING.includes(v as ViewerSteering)?v as ViewerSteering:'assist'}catch{return 'assist'}
  })();
  const setViewerSteering=(mode:ViewerSteering)=>{
    viewerSteering=mode;
    try{localStore?.setItem('dp.viewer.steering.v1',mode)}catch{/* kept for this visit only */}
    byId<HTMLSelectElement>('controller-steering').value=mode;
    events.emit('assist.changed',{enabled:steeringNow()==='assist'&&!!runtime?.assist,steering:steeringNow()});
  };
  byId<HTMLSelectElement>('controller-steering').value=viewerSteering;
  /** Signal left/right in the headset (before the start, and paused) step through the steering choices. */
  const stepViewerSteering=(by:1|-1)=>setViewerSteering(VIEWER_STEERING[(VIEWER_STEERING.indexOf(viewerSteering)+by+VIEWER_STEERING.length)%VIEWER_STEERING.length]!);
  /** The steering in use: the headset's own choice while driving in it (a WebXR one: assisted, its stick taking over). */
  const steeringNow=():SteeringMode=>viewer.active&&viewerMode==='driving'?viewerSteering:xr.wanted?'assist':steeringMode;
  /** An optional control's binding (the standard one when unset and the controller reports that layout). */
  const extraBinding=(a:ExtraAction)=>controller.bindings[a]??(controllerState?.raw.mapping==='standard'?STANDARD_EXTRA[a]:undefined);
  const controlName=(a:ExtraAction)=>{
    const b=extraBinding(a);
    return b?.kind==='axis'&&b.index===0?'the left stick':b?.kind==='button'&&b.index===14?'D-pad left':b?.kind==='button'&&b.index===15?'D-pad right'
      :b?.kind==='button'&&b.index===1&&controllerState?.raw.mapping==='standard'?'Circle / B':describeBinding(b);
  };
  /** How the headset steering is used, for its menus. */
  const viewerSteeringHelp=()=>viewerSteering==='assist'?'the car follows the lane'
    :viewerSteering==='stick'?(extraBinding('steer')?`move ${controlName('steer')} left and right`:'set the stick on the controller screen first')
    :extraBinding('steer-left')&&extraBinding('steer-right')?`${controlName('steer-left')} steers left, ${controlName('steer-right')} right`:'set the steer buttons on the controller screen first';
  let controllerState:ControllerState|null=null;
  let viewerMode:'familiarisation'|'driving'|'calibration'|null=null;
  /** Waiting for Start: simulated time stopped, the car held. */
  let viewerStarting=false,viewerEnteredAt=0;
  /** Why the exercise paused inside the headset (shown on the in-headset menu). */
  let viewerPauseReason='';
  /** Accelerate must be released and pressed again after a pause before it counts. */
  let accelArmed=false;
  /** How long Brake has been held on the pause menu (hold 2 s to exit). */
  let exitHeld=0;
  /** Diagnostics: simulated time a brake press was received, and when a simulation step first applied it. */
  let brakeInputAt=-1,brakeAppliedAt=-1,brakeWasDown=false;
  let wakeLock:{release():Promise<void>}|null=null;
  /** Time to put the phone in the headset before Start can be chosen, seconds. */
  const VIEWER_SETTLE=3;
  /** No head-tracking readings for this long pauses the exercise (the sensor has stopped), milliseconds. */
  const TRACKING_STALE_MS=500;
  let viewers=loadViewers(localStore);
  let viewerSettings=activeSettings(viewers);
  const viewerStatus=byId('viewer-status');
  // In the browser (not opened from the Home Screen) the address bar takes part of the screen the lenses look at.
  byId('viewer-install').hidden=installed();
  const slotSelect=byId<HTMLSelectElement>('viewer-slot');
  for(const name of VIEWER_SLOTS){const o=document.createElement('option');o.value=name;o.textContent=name;slotSelect.append(o)}
  slotSelect.value=viewers.active;
  slotSelect.addEventListener('change',()=>{
    viewers={...viewers,active:slotSelect.value};
    viewerSettings=activeSettings(viewers);
    saveViewers(localStore,viewers);
    showViewerSummary();
  });
  const showViewerSummary=()=>{
    const p=VIEWER_PROFILES.find(v=>v.id===viewerSettings.profileId)!;
    byId('viewer-summary').textContent=`${p.label}; eye spacing ${viewerSettings.ipdMm} mm, image alignment ${viewerSettings.lensSeparationMm} mm${viewerSettings.verticalOffsetMm?`, vertical ${viewerSettings.verticalOffsetMm} mm`:''}. Lens presets are provisional: check them through your own holder.`;
  };
  showViewerSummary();
  // ---- The phone's screen size: estimated for this phone (a page cannot read it), and correctable ----
  const SCREEN_KEY='dp.viewer.screen.v1';
  const screenInfo=():ScreenInfo=>({ios:/iP(hone|od|ad)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
    dpr:devicePixelRatio||1,longSide:Math.max(screen.width,screen.height)});
  /** The saved width counts only on the phone it was set on (the same screen size in CSS pixels). */
  const savedScreenWidth=()=>{try{const v=JSON.parse(localStore?.getItem(SCREEN_KEY)??'null') as {longSide:number;widthMm:number}|null;
    return v&&v.longSide===screenInfo().longSide&&v.widthMm>=90&&v.widthMm<=200?v.widthMm:null}catch{return null}};
  let screenWidthMm=savedScreenWidth()??estimatedScreenWidthMm(screenInfo());
  const applyScreenWidth=()=>{
    viewer.setMetresPerPoint(screenWidthMm/1000/Math.max(1,screenInfo().longSide));
    const input=byId<HTMLInputElement>('viewer-screen-width');
    if(document.activeElement!==input)input.value=screenWidthMm.toFixed(1);
  };
  const setScreenWidth=(mm:number,save=true)=>{
    screenWidthMm=Math.min(200,Math.max(90,Math.round(mm*2)/2));
    if(save)try{localStore?.setItem(SCREEN_KEY,JSON.stringify({longSide:screenInfo().longSide,widthMm:screenWidthMm}))}catch{/* kept for this visit */}
    applyScreenWidth();
  };
  byId<HTMLInputElement>('viewer-screen-width').addEventListener('change',e=>{const v=Number((e.target as HTMLInputElement).value);if(v>0)setScreenWidth(v)});
  byId('viewer-screen-estimate').addEventListener('click',()=>{try{localStore?.removeItem(SCREEN_KEY)}catch{/* nothing saved */}setScreenWidth(estimatedScreenWidthMm(screenInfo()),false)});
  applyScreenWidth();
  const storeSettings=(s:ViewerSettings)=>{
    viewerSettings=clampSettings(s);
    viewers={...viewers,viewers:{...viewers.viewers,[viewers.active]:viewerSettings}};
    saveViewers(localStore,viewers);
    viewer.setProfile(applySettings(viewerSettings));
    showViewerSummary();
  };
  const driveButton=byId<HTMLButtonElement>('viewer-drive');
  let driveStatus='';
  const refreshDriveButton=()=>{
    // (A keyboard, or a headset remote that acts as one, cannot be seen until a key is pressed: once checked, it is
    // ready; its first key press starts the drive.)
    const checked=!!checkedDevice&&(checkedDevice==='keyboard'||!!controllerState?.connected&&controllerState.device===checkedDevice);
    // Lessons: the lesson is chosen first (as for Start lesson).
    const lessonChosen=byId('lesson-list').hidden;
    // (A set's questions are on the page, which cannot be seen in the holder: the drive would stand at the first for ever.)
    const onSet=!!chosen&&onDecisionPlace(scenarios.get(chosen.scenario)!);
    const ready=checked&&lessonChosen&&!onSet;
    byId<HTMLButtonElement>('viewer-familiarise').disabled=onSet;
    const text=onSet?'Scenarios are answered on the screen, not in the headset.':checked&&!lessonChosen?'Choose a lesson first, then drive it with the controller.'
      :ready?`Controller checked: ${checkedDevice} (saved on this phone).`
      :checkedDevice?`Checked before: ${checkedDevice}. Connect it (or press one of its controls) to drive, or check another.`
      :'Not available yet: run the controller check first.';
    const c=controllerState;
    const onScreen=c?.connected&&c.device&&c.device!=='keyboard'
      ?c.device===boundDevice?`🎮 ${c.device} connected: it drives on the screen too (Accelerate ${describeBinding(controller.bindings.accelerate)}, Brake ${describeBinding(controller.bindings.brake)}, steer with ${controlName('steer')}${extraBinding('steer-left')?` or ${controlName('steer-left')}/${controlName('steer-right')}`:''}). For the headset, open Phone headset below.`
        :`🎮 ${c.device} connected: set it up in Phone headset › Controller settings to drive with it.`
      :'';
    const sessionNote=byId('session-note'),noteText=paidAccess.note(chosen?.scenario??null);
    if(sessionNote.textContent!==noteText){sessionNote.textContent=noteText;sessionNote.hidden=!noteText}
    const padStatus=byId('pad-screen-status');
    if(padStatus.textContent!==onScreen){padStatus.textContent=onScreen;padStatus.hidden=!onScreen}
    if(text===driveStatus&&driveButton.disabled===!ready)return;
    driveStatus=text;
    driveButton.disabled=!ready;
    byId('viewer-drive-status').textContent=text;
  };

  /** Picture sharpness in the headset (its own: the screen-mode level is restored on leaving). */
  let viewerSharpness:AdaptiveScale|null=null;
  const leaveViewer=()=>{
    if(!viewer.active)return;
    // Calibration: say what was kept.
    if(viewerMode==='calibration'){
      const s=viewerSettings,p=VIEWER_PROFILES.find(v=>v.id===s.profileId)!;
      viewerStatus.textContent=`Viewer settings saved for ${viewers.active}: ${p.label.split(' (')[0]}, eye spacing ${s.ipdMm} mm, image alignment ${s.lensSeparationMm} mm, field of view ${s.fovDeg}°.`;
    }
    viewer.exit();
    setBehind(false);
    viewerHud.setVisible(false);
    viewerHud.setItems([]);
    viewerHud.setMenu(null);
    viewerHud.showTargets(false);
    document.body.classList.remove('viewer');
    viewerMode=null;
    viewerStarting=false;clock.hold('headset',false);
    void wakeLock?.release().catch(()=>{});
    wakeLock=null;
    head.recentre();
    viewerSharpness=null;
    setSharpness(sharpness?.level??quality.hardwareScaling);
    engine.resize();
  };
  // A tap on the screen means the phone is out of the headset: pause and leave the viewer.
  // The tap itself must not also press whatever appears under the finger (Resume).
  let swallowClicksUntil=0;
  document.addEventListener('click',event=>{if(performance.now()<swallowClicksUntil){event.stopPropagation();event.preventDefault()}},true);
  viewerTap=()=>{
    if(!viewer.active)return false;
    swallowClicksUntil=performance.now()+500;
    if(session.state==='running')pause();
    leaveViewer();
    return true;
  };
  /** Pauses inside the headset (the in-headset menu shows why) and drops any held acceleration. */
  const viewerPause=(reason:string)=>{
    viewerPauseReason=reason;
    accelArmed=false;
    exitHeld=0;
    controller.clearHeld();
    if(session.state==='running')pause();
  };
  /** Resume from the in-headset menu: only by a deliberate action, and only when it is safe to. */
  const viewerResume=()=>{
    if(session.state!=='paused')return;
    if(viewerMode==='driving'&&!(controllerState?.connected&&controllerState.device===checkedDevice))return;
    if(headTracker.silence>TRACKING_STALE_MS)return;
    viewerPauseReason='';
    resume();
  };

  const controlMode=():AttemptConditions['controlMode']=>viewer.active&&viewerMode==='driving'?'phone-viewer-controller'
    :viewer.active&&viewerMode==='familiarisation'?'phone-viewer-familiarisation':xr.active?'webxr':quality.id==='phone'?'touch':'keyboard';

  // ---- Controller check: the driver shows each control working before scored viewer driving ----
  const checkTested=new Set<DriveAction|ExtraAction>();
  let capturing:DriveAction|null=null;
  let checkDevice:string|null=null;
  const checkRows=new Map<DriveAction|ExtraAction,{binding:HTMLElement;state:HTMLElement;tested:HTMLElement}>();
  let capturingExtra:ExtraAction|null=null;
  {
    const table=byId('controller-actions');
    for(const action of [...DRIVE_ACTIONS,...EXTRA_ACTIONS]){
      const steerRow=(EXTRA_ACTIONS as readonly string[]).includes(action);
      if(action===EXTRA_ACTIONS[0]){
        const head=document.createElement('tr');
        head.innerHTML='<th colspan="5">Optional: steering (if Steering below is Left stick or Steer buttons) and Change view in the headset</th>';
        table.append(head);
      }
      const row=document.createElement('tr');
      const cell=(text='')=>{const td=document.createElement('td');td.textContent=text;row.append(td);return td};
      cell(steerRow?EXTRA_ACTION_LABEL[action as ExtraAction]:DRIVE_ACTION_LABEL[action as DriveAction]);
      const binding=cell();
      const state=cell('–');state.className='live';
      const tested=cell('');tested.className='tested';
      const remap=document.createElement('button');remap.type='button';remap.textContent='Set';remap.dataset.remap=action;
      remap.addEventListener('click',()=>{
        if(steerRow){capturingExtra=action as ExtraAction;capturing=null;controller.beginCapture(action==='steer')}
        else{capturing=action as DriveAction;capturingExtra=null;controller.beginCapture()}
        checkTested.delete(action);
      });
      const td=document.createElement('td');td.append(remap);row.append(td);
      table.append(row);
      checkRows.set(action,{binding,state,tested});
    }
  }
  /** What is saved on this phone for the controller (the one connected, else the one checked before), and whether this browser keeps it at all. */
  const showSavedControls=(note='')=>{
    const device=checkDevice??checkedDevice;
    const saved=device?loadBindings(localStore,device):null;
    const keeps=storageWorks(localStore);
    const el=byId('controller-saved');
    el.textContent=!keeps
      ?'⚠ Not saved: this browser is not keeping settings (Private Browsing, or website data blocked in Settings › Safari), so controls must be set again on each visit.'
      :saved?`✓ Saved on this phone${note?` (${note})`:''} for ${device}: ${DRIVE_ACTIONS.map(a=>`${DRIVE_ACTION_LABEL[a].replace(' (hold)','')} ${describeBinding(saved[a])}`).join(', ')}. Steering in the headset: ${VIEWER_STEERING_LABEL[viewerSteering]}.${checkedDevice===device?' Checked: ready to drive.':' Press each control once, then Done.'}`
      :'Nothing saved yet on this phone: press Set for a control, or Use the standard layout. Each change is saved at once.';
    el.classList.toggle('warn',!keeps);
    el.classList.toggle('ok',keeps&&!!saved);
  };
  const openControllerCheck=()=>{
    byId('screen-controller').hidden=false;
    checkTested.clear();
    capturing=null;capturingExtra=null;
    checkDevice=null;
    showSavedControls();
  };
  /** Live state of the check screen; called every frame while it is open. */
  updateControllerCheck=()=>{
    const st=controllerState!;
    const pad=pads().find(p=>p&&p.connected)??null;
    // A newly seen device: load its saved bindings, or offer the standard layout if it reports one (nothing else is assumed).
    const device=pad?.id??(st.raw.keys.length?'keyboard':null);
    if(device&&checkDevice===null){
      checkDevice=device;
      const saved=loadBindings(localStore,device);
      controller.bindings={...(saved??controller.defaultsFor(pad))};
      checkTested.clear();
      // Checked before with these saved controls: they have been shown to work (Done is ready; Set one to check it again).
      if(saved&&device===checkedDevice)for(const a of DRIVE_ACTIONS)if(saved[a])checkTested.add(a);
      showSavedControls();
    }
    if(capturing){
      const b=controller.capture();
      // (Saved at once: leaving the check part-way keeps what was set.)
      if(b){
        controller.bindings={...controller.bindings,[capturing]:b};capturing=null;
        if(checkDevice){saveBindings(localStore,checkDevice,controller.bindings);boundDevice=checkDevice;showSavedControls(`just now: ${describeBinding(b)}`)}
      }
    }
    if(capturingExtra){
      const b=controller.capture();
      if(b){
        controller.bindings={...controller.bindings,[capturingExtra]:b};
        if(checkDevice){saveBindings(localStore,checkDevice,controller.bindings);boundDevice=checkDevice;showSavedControls(`just now: ${EXTRA_ACTION_LABEL[capturingExtra]} ${describeBinding(b)}`)}
        capturingExtra=null;
      }
    }
    // (Written only where it has changed: the whole table written anew each frame kept the page repainting, and a slow phone or
    // machine never got round to a press.)
    for(const action of EXTRA_ACTIONS){
      const row=checkRows.get(action)!;
      setText(row.binding,capturingExtra===action?(action==='steer'?'move the stick left or right now…':'press the button now…')
        :controller.bindings[action]?describeBinding(controller.bindings[action]):extraBinding(action)?`${describeBinding(extraBinding(action))} (standard)`:'not set');
      const v=action==='steer'?st.stick:action==='view'?(st.view?1:0):action==='steer-left'?-st.steerButtons:st.steerButtons;
      const on=!capturingExtra&&(action==='steer'?v!==0:v>0);
      if(on)checkTested.add(action);
      setText(row.state,on?(action==='steer'?`● ${v<0?'left':'right'} ${Math.round(Math.abs(v)*100)}%`:'● received'):'–');
      row.state.classList.toggle('on',on);
      setText(row.tested,checkTested.has(action)?'✓ works':'');
    }
    for(const action of DRIVE_ACTIONS){
      const row=checkRows.get(action)!;
      const bound=controller.bindings[action];
      setText(row.binding,capturing===action?'press the control now…':describeBinding(bound));
      const on=!capturing&&!!bound&&st.values[action]>0;
      if(on)checkTested.add(action);
      setText(row.state,on?'● received':'–');
      row.state.classList.toggle('on',on);
      setText(row.tested,checkTested.has(action)?'✓ works':'');
    }
    const kinds=new Set(Object.values(controller.bindings).map(b=>b?.kind==='key'?'keyboard':'controller'));
    const mixed=kinds.size>1;
    const all=DRIVE_ACTIONS.every(a=>checkTested.has(a));
    setText(byId('controller-raw'),`Controller: ${st.raw.id??'none detected'}${st.raw.mapping?` (layout reported: ${st.raw.mapping})`:''}. Buttons held: ${st.raw.buttons.join(', ')||'none'}. Axes: ${st.raw.axes.join(', ')||'–'}. Last keys: ${st.raw.keys.join(', ')||'none'}.`);
    const untested=DRIVE_ACTIONS.filter(a=>!checkTested.has(a)).map(a=>DRIVE_ACTION_LABEL[a].replace(' (hold)',''));
    setText(byId('controller-check-status'),mixed?'Use one device for all six controls (all controller buttons, or all keys).'
      :!st.connected?'Connect the controller (or press one of its buttons) to finish.'
      :all?`All six controls work on ${st.device}. Press Done.`:`To finish, press each of these once on the controller: ${untested.join(', ')}. (Set changes which button or key one uses.)`);
    const done=byId<HTMLButtonElement>('controller-done'),wait=!all||mixed||!st.connected;if(done.disabled!==wait)done.disabled=wait;
    setText(byId('controller-done'),all&&!mixed&&st.connected?'Done':`Done (press ${untested.length||'the controller'}${untested.length?` more`:''})`);
  };
  byId('controller-check-open').addEventListener('click',openControllerCheck);
  byId('controller-standard').addEventListener('click',()=>{
    controller.bindings={...controller.defaultsFor({id:'',connected:true,mapping:'standard',buttons:[],axes:[]})};checkTested.clear();
    if(checkDevice){saveBindings(localStore,checkDevice,controller.bindings);boundDevice=checkDevice;showSavedControls('just now: the standard layout')}
  });
  byId('controller-cancel').addEventListener('click',()=>{
    capturing=null;capturingExtra=null;controller.cancelCapture();byId('screen-controller').hidden=true;
    if(checkDevice){saveBindings(localStore,checkDevice,controller.bindings);boundDevice=checkDevice}
    refreshDriveButton();
  });
  byId('controller-steering').addEventListener('change',e=>{setViewerSteering((e.target as HTMLSelectElement).value as ViewerSteering);showSavedControls('just now: steering')});
  byId('controller-done').addEventListener('click',()=>{
    const st=controllerState;
    if(!st?.device)return;
    checkedDevice=st.device;
    const kept=saveBindings(localStore,st.device,controller.bindings)&&saveCheckedDevice(localStore,st.device);
    viewerStatus.textContent=kept?`✓ Controller settings saved on this phone for ${st.device} (steering in the headset: ${VIEWER_STEERING_LABEL[viewerSteering]}). They are used automatically next time.`
      :'Controller checked for this visit only: this browser is not keeping settings (Private Browsing, or website data blocked).';
    boundDevice=st.device;
    byId('screen-controller').hidden=true;
    refreshDriveButton();
  });

  /** Enters the viewer: asks for motion access from the tap, keeps the screen awake. */
  const enterViewer=(mode:'familiarisation'|'driving'|'calibration')=>{
    if(!chosen||session.state!=='ready')return;
    if(mode==='driving'&&driveButton.disabled)return;
    const scenarioId=chosen.scenario,introId=chosen.intro??null;
    // Both asked straight from the tap (nothing awaited first): iOS only allows them inside the user's gesture.
    const access=headTracker.requestAccess();
    const lock=(navigator as unknown as {wakeLock?:{request(type:'screen'):Promise<{release():Promise<void>}>}}).wakeLock?.request('screen').catch(()=>null);
    void (async()=>{
      const permission=await access;
      if(permission==='denied'||permission==='unsupported'){
        viewerStatus.textContent=permission==='denied'
          ?'Motion access was refused, so the view cannot follow your head. Allow motion access for this site (Safari: aA › Website Settings) and try again.'
          :'This browser has no motion sensor support.';
        viewerStatus.scrollIntoView({block:'nearest'});
        return;
      }
      viewerStatus.textContent='';
      // Scored driving uses a session (sitting in the car and calibrating do not).
      const drive=mode==='driving'?await paidAccess.begin(`headset-${driveMode}`,scenarioId):null;
      if(drive===false){void (await lock)?.release().catch(()=>{});return}
      wakeLock=(await lock)??null;
      viewerMode=mode;
      if(mode!=='calibration'){
        // Tilt steering needs the phone in the hands: use the assistance (or the controller's stick) instead.
        if(steeringMode==='tilt')setSteeringMode('assist');
        await drivingModels;
        start(mode==='familiarisation'?(introId??scenarioId):scenarioId,{familiarisation:mode==='familiarisation'});
        if(drive){paidDrive=drive;paidAccess.report(drive,session.state==='running'?'loaded':'failed')}
        if(session.state!=='running'){viewerMode=null;return}
        // Nothing moves until the driver has the headset on, looks straight ahead and starts.
        viewerStarting=true;
        clock.hold('headset');
      }
      viewerEnteredAt=performance.now();
      accelArmed=false;
      viewerPauseReason='';
      document.body.classList.add('viewer');
      // In the headset the lenses magnify the screen: as many pixels as the phone has, stepping back only if the
      // frame rate drops (a low frame rate in a headset is worse than a softer picture).
      viewerSharpness=new AdaptiveScale(1,1.25,{slowFps:28});
      setSharpness(viewerSharpness.level);
      engine.resize();
      viewer.enter(applySettings(viewerSettings));
      viewerHud.setVisible(true);
      viewerHud.showTargets(mode==='calibration');
      calibrationCentred=false;
    })().catch(failed);
  };
  byId('viewer-familiarise').addEventListener('click',()=>enterViewer('familiarisation'));
  driveButton.addEventListener('click',()=>enterViewer('driving'));
  byId('viewer-calibrate').addEventListener('click',()=>enterViewer('calibration'));

  // In-headset layout (vehicle-local metres). The familiarisation Menu sits low on the centre of the
  // dashboard, about 24° below and 29° left of straight ahead: no mirror, shoulder or road view is there.
  const EYE=head.seat.eye;
  /** Behind the car in the headset: where the eye is (car-local, as the screen's behind view), tipped down this much (radians). */
  const BEHIND_EYE={x:0,y:3.2,z:7.5},BEHIND_TILT=degToRad(12);
  /** A car-local direction tipped down by `a` radians (about the car's across axis). */
  const pitchDown=(v:{x:number;y:number;z:number},a:number)=>({x:v.x,y:v.y*Math.cos(a)+v.z*Math.sin(a),z:-v.y*Math.sin(a)+v.z*Math.cos(a)});
  const MENU_PANEL={x:EYE.x,y:EYE.y+.02,z:EYE.z-MENU.distance,w:MENU.w,h:MENU.h};
  /** World height of the middle of text line i on the menu panel (viewerHud MENU: baselines `step` apart from `first`). */
  const menuLineY=(i:number)=>MENU_PANEL.y+MENU_PANEL.h/2-(MENU.first+i*MENU.step-MENU.linePx*.35)/MENU.texH*MENU_PANEL.h;
  const belowMenu=(ids:Array<[string,string]>,dwell:number):GazeItem[]=>ids.map(([id,label],i)=>({id,label,x:MENU_PANEL.x+(i-(ids.length-1)/2)*.27,y:MENU_PANEL.y-MENU_PANEL.h/2-.07,z:MENU_PANEL.z+.02,w:.24,h:.09,dwell}));
  const FAMILIARISATION_MENU:GazeItem={id:'menu',label:'Menu',x:-.05,y:.82,z:-.66,w:.14,h:.06,dwell:1.5};
  const START_ITEM:GazeItem={id:'start',label:'Start',x:EYE.x,y:EYE.y-.3,z:EYE.z-1.2,w:.24,h:.09,dwell:1.5};
  const CAL_ROWS=[
    {key:'ipdMm',label:'Eye spacing',unit:'mm'},
    {key:'lensSeparationMm',label:'Image alignment (lens centres)',unit:'mm'},
    {key:'verticalOffsetMm',label:'Vertical alignment',unit:'mm'},
    {key:'profileId',label:'Lens profile',unit:''},
    {key:'distortionScale',label:'Lens correction strength',unit:'%'},
    {key:'fovDeg',label:'Field of view',unit:'°'},
    {key:'screenWidthMm',label:'Phone screen width',unit:'mm'}
  ] as const;
  let calRow=0,calibrationCentred=false,calibrationTracking='';
  const adjustSetting=(row:number,dir:-1|1)=>{
    const r=CAL_ROWS[row]!;
    const s={...viewerSettings};
    if(r.key==='screenWidthMm'){setScreenWidth(screenWidthMm+dir*.5);return}
    if(r.key==='profileId'){
      const i=VIEWER_PROFILES.findIndex(p=>p.id===s.profileId);
      s.profileId=VIEWER_PROFILES[(i+dir+VIEWER_PROFILES.length)%VIEWER_PROFILES.length]!.id;
    }else s[r.key]+=dir*SETTINGS_LIMITS[r.key].step;
    storeSettings(s);
  };
  const calibrationItems=():GazeItem[]=>[
    ...CAL_ROWS.flatMap((r,i)=>[
      {id:`cal-${i}-minus`,label:'−',x:MENU_PANEL.x+.29,y:menuLineY(i+2),z:MENU_PANEL.z+.02,w:.07,h:.05,dwell:.7},
      {id:`cal-${i}-plus`,label:'+',x:MENU_PANEL.x+.38,y:menuLineY(i+2),z:MENU_PANEL.z+.02,w:.07,h:.05,dwell:.7}
    ]),
    // Done finishes (2 s look); Reset back to the preset needs a deliberate 3 s look, well apart from Done.
    ...belowMenu([['cal-reset','Reset to preset'],['cal-recentre','Recentre'],['cal-done','Done']],1.2).map(item=>
      item.id==='cal-reset'?{...item,x:item.x-.08,dwell:3}:item.id==='cal-done'?{...item,x:item.x+.08,dwell:2}:item)
  ];
  const viewerItem=(id:string)=>{
    if(viewerTellMe&&/^tell-\d$/.test(id)&&viewerTellMe.chosen===null){viewerTellMe.chosen=viewerTellMe.choices[Number(id.slice(5))]!;return}
    if(id==='tell-go'&&viewerTellMe?.chosen){viewerTellMe.answer(viewerTellMe.chosen);return}
    if(id.startsWith('control-')){pressControl(id.slice(8) as CarControlId);viewerShowMe=null;return}
    if(id==='start'){
      if(performance.now()-viewerEnteredAt<VIEWER_SETTLE*1000)return;
      viewerStarting=false;headTracker.recentre();clock.hold('headset',false);return;
    }
    if(id==='menu'){viewerPause('Menu');return}
    if(id==='resume'){viewerResume();return}
    if(id==='recentre'||id==='cal-recentre'){headTracker.recentre();headTracker.startDriftTest();return}
    if(id==='exit'){endAttempt();return}
    if(id==='cal-reset'){storeSettings(defaultSettings(viewerSettings.profileId));return}
    if(id==='cal-done'){leaveViewer();return}
    const m=/^cal-(\d)-(minus|plus)$/.exec(id);
    if(m)adjustSetting(Number(m[1]),m[2]==='plus'?1:-1);
  };

  /** Controller input, once per rendered frame before simulation steps (so braking acts this frame). */
  const pollController=()=>{
    // A controller with saved controls, connected now (outside the check): its controls are set up again.
    if(byId('screen-controller').hidden){
      const pad=pads().find(p=>p&&p.connected);
      if(pad&&pad.id!==boundDevice&&loadBindings(localStore,pad.id))useSavedControls(pad.id);
      else if(pad&&pad.id!==boundDevice&&pad.mapping==='standard'){controller.bindings=controller.defaultsFor(pad);boundDevice=pad.id}
    }
    controllerState=controller.poll();
    const brakeDown=controllerState.values.brake>0;
    if(brakeDown&&!brakeWasDown)brakeInputAt=clock.time;
    brakeWasDown=brakeDown;
    if(!byId('screen-controller').hidden)updateControllerCheck();
    const c=controllerState;
    const pressed=new Set(c.pressed);
    // On the screen (not in the headset): the controller's buttons do what the screen's do.
    if(padOnScreen()){
      if(pressed.has('pause'))onAction('pause');
      if(session.state!=='running')return;
      if(pressed.has('signal-left'))onAction('indicator-left');
      if(pressed.has('signal-right'))onAction('indicator-right');
      if(pressed.has('recentre'))onAction('recentre');
      if(c.viewPressed)toggleView();
      return;
    }
    if(!viewer.active||!viewerMode)return;
    if(viewerMode==='calibration'){
      if(pressed.has('signal-left'))adjustSetting(calRow,-1);
      if(pressed.has('signal-right'))adjustSetting(calRow,1);
      if(pressed.has('accelerate'))calRow=(calRow+CAL_ROWS.length-1)%CAL_ROWS.length;
      if(pressed.has('brake'))calRow=(calRow+1)%CAL_ROWS.length;
      if(pressed.has('recentre')){headTracker.recentre();headTracker.startDriftTest()}
      if(pressed.has('pause'))leaveViewer();
      return;
    }
    const ours=viewerMode==='familiarisation'||(c.connected&&c.device===checkedDevice);
    if(session.state==='paused'){
      if(!ours)return;
      if(viewerMode==='driving'&&pressed.has('signal-left'))stepViewerSteering(-1);
      if(viewerMode==='driving'&&pressed.has('signal-right'))stepViewerSteering(1);
      if(pressed.has('pause'))viewerResume();
      if(pressed.has('recentre'))headTracker.recentre();
      exitHeld=c.values.brake>0?exitHeld+frameMs/1000:0;
      if(exitHeld>=2){exitHeld=0;endAttempt()}
      return;
    }
    if(session.state!=='running')return;
    if(viewerStarting){
      // Signal left/right choose the steering; any other of the checked controller's controls starts (Accelerate
      // counts only once released and pressed again).
      const ready=viewerMode==='driving'&&headTracker.receiving&&performance.now()-viewerEnteredAt>=VIEWER_SETTLE*1000;
      if(ready&&pressed.has('signal-left'))stepViewerSteering(-1);
      if(ready&&pressed.has('signal-right'))stepViewerSteering(1);
      if(ready&&c.pressed.some(a=>a!=='signal-left'&&a!=='signal-right')){
        viewerStarting=false;headTracker.recentre();clock.hold('headset',false);
      }
      return;
    }
    // Safety: a lost controller or lost head tracking stops the exercise; nothing resumes by itself.
    if(viewerMode==='driving'&&!(c.connected&&c.device===checkedDevice)){viewerPause('Controller disconnected');return}
    if(headTracker.silence>TRACKING_STALE_MS){viewerPause('Head tracking stopped');return}
    if(!ours)return;
    if(pressed.has('pause')){viewerPause('Paused');return}
    // Change view: the driver's seat or behind the car (practice only: no mirrors or shoulder checks from there).
    if(c.viewPressed)toggleView();
    if(pressed.has('recentre'))headTracker.recentre();
    if(viewerMode==='driving'){
      if(pressed.has('signal-left'))onAction('indicator-left');
      if(pressed.has('signal-right'))onAction('indicator-right');
      if(c.values.accelerate===0)accelArmed=true;
    }
  };
  /** Viewer driving controls for one simulation step: held Accelerate within the exercise's limits; Brake at once. */
  const viewerControls=(steer:number):Controls|null=>{
    if(!viewer.active||!viewerMode||viewerMode==='calibration')return null;
    if(viewerMode!=='driving'||viewerStarting||!runtime)return {throttle:0,brake:1,steer:0};
    const c=controllerState;
    const brake=c?c.values.brake:0;
    const accelerate=accelArmed&&c?c.values.accelerate:0;
    const aid=runtime.scenario.controllerDriving;
    // (On a motorway it is as on the screen: as fast as the learner goes.)
    const limit=place.motorway?Infinity:aid.assistedSpeedMph/2.237,most=place.motorway?vehicle.params.acceleration:aid.accelerationLimit,speed=vehicle.state.speed,p=vehicle.params;
    // Full throttle would give p.acceleration·(1 − v/vmax): scale it to the exercise's acceleration limit.
    let throttle=brake>0||accelerate===0?0:Math.min(1,accelerate*most/Math.max(.1,p.acceleration*(1-speed/p.maxSpeed)));
    if(speed>=limit)throttle=0;
    else if(speed>limit-.5)throttle*=(limit-speed)/.5;
    if(brake>0&&brakeAppliedAt<brakeInputAt)brakeAppliedAt=clock.time;
    return {throttle,brake:brake>0?Math.max(.6,brake):0,steer};
  };

  /** Head, eyes and in-headset display, once per rendered frame. */
  const updateViewer=(dt:number,pose:Pose)=>{
    if(viewerMode!=='calibration'&&(session.state==='finished'||session.state==='ready')){leaveViewer();return}
    // Until Start, straight ahead is wherever the head faces (the phone is being put in the headset).
    if(viewerStarting)headTracker.recentre();
    // Calibration: straight ahead is where the head faces when the first readings arrive (Recentre changes it).
    if(viewerMode==='calibration'&&!calibrationCentred&&headTracker.receiving){calibrationCentred=true;headTracker.recentre();headTracker.startDriftTest()}
    const local=headTracker.basis()??{forward:{x:0,y:0,z:-1},up:{x:0,y:1,z:0}};
    // The driver's head follows the real head: observation evidence is head direction (not eye tracking).
    const {yaw,pitch}=yawPitch(local);
    head.release();
    // Behind the car the driver's head stays facing ahead: nothing seen from there counts as an observation.
    head.yaw=behind?0:Math.max(-head.seat.yawLimit,Math.min(head.seat.yawLimit,yaw));
    head.pitch=behind?0:Math.max(-head.seat.pitchDown,Math.min(head.seat.pitchUp,pitch));
    // Behind the car: the same camera place as on the screen, looking where the head looks, tipped down to the car.
    const view=behind?{forward:pitchDown(local.forward,BEHIND_TILT),up:pitchDown(local.up,BEHIND_TILT)}:local;
    const eye=behind?localToWorld(pose,BEHIND_EYE):head.eyeWorld(pose);
    viewerHudAnchor.position.set(behind?BEHIND_EYE.x-EYE.x:0,behind?BEHIND_EYE.y-EYE.y:0,behind?BEHIND_EYE.z-EYE.z:0);
    const forward=localDirectionToWorld(pose.heading,view.forward);
    viewer.update(eye,{forward,up:localDirectionToWorld(pose.heading,view.up)});
    // The main camera follows too: mirrors render only while their glass is in its view.
    camera.position.set(eye.x,eye.y,eye.z);
    camera.setTarget(new Vector3(eye.x+forward.x,eye.y+forward.y,eye.z+forward.z));

    const settled=performance.now()-viewerEnteredAt>=VIEWER_SETTLE*1000;
    const c=controllerState;
    const signal=vehicle.indicators.state,lit=signalLit();
    const signalText=signal==='off'?'':`${signal==='left'?(lit?'◀':'◁'):(lit?'▶':'▷')} signal ${signal}`;
    let items:GazeItem[]=[];
    let wrapMenu=false;
    let menu:string[]|null=null;
    if(viewerMode==='calibration'){
      const s=viewerSettings,p=VIEWER_PROFILES.find(v=>v.id===s.profileId)!;
      const value=(k:typeof CAL_ROWS[number]['key'])=>k==='screenWidthMm'?`${screenWidthMm.toFixed(1)} mm`:k==='profileId'?p.label.split(' (')[0]:k==='distortionScale'?`${Math.round(s[k]*100)}%`:k==='verticalOffsetMm'?`${s[k].toFixed(1)} mm`:k==='fovDeg'?`${s[k]}°`:`${s[k]} mm`;
      const drift=headTracker.driftDegPerMinute;
      menu=[`Adjust the picture: ${viewers.active} (saves as you go)`,
        'Look at − or + to change a setting until the crosses look like one.',
        ...CAL_ROWS.map((r,i)=>`${checkedDevice&&i===calRow?'▶ ':''}${r.label}: ${value(r.key)}`)];
      calibrationTracking=`Tracking ${headTracker.rate}/s · drift ${drift===null?'measuring (hold still)':`${drift.toFixed(1)}°/min`}`;
      items=calibrationItems();
      // No motion readings: nothing follows the head, so nothing can be chosen by looking. Said plainly.
      if(!headTracker.receiving&&performance.now()-viewerEnteredAt>2000){
        menu=['No head tracking','The picture cannot follow your head, so nothing can be chosen by looking.',
          'Tap the screen to leave. Then allow Motion & Orientation access, and open Driving Practice from the Home Screen.'];
        wrapMenu=true;
        items=[];
      }
    }else if(session.state==='paused'){
      if(viewerMode==='driving'){
        const ok=!!(c?.connected&&c.device===checkedDevice);
        menu=[`Paused${viewerPauseReason&&viewerPauseReason!=='Paused'?`: ${viewerPauseReason.toLowerCase()}`:''}`,
          ok?`Resume: press Pause (${describeBinding(controller.bindings.pause)})`:'Reconnect the checked controller to resume',
          `Recentre: press Recentre (${describeBinding(controller.bindings.recentre)})`,`Exit: hold Brake (${describeBinding(controller.bindings.brake)}) for 2 seconds`,
          `Steering: ${VIEWER_STEERING_LABEL[viewerSteering]} (Signal left/right to change)`,
          headTracker.silence>TRACKING_STALE_MS?'Head tracking has stopped: it must return before resuming':'',
          'Traffic and timing are frozen while paused.'].filter(Boolean);
      }else{
        menu=['Paused (parked, not scored)','Look at a button below for a moment, or tap the screen to leave.'];
        items=belowMenu([['resume','Resume'],['recentre','Recentre'],['exit','Exit']],1.5);
      }
    }else if(viewerStarting){
      if(!headTracker.receiving)menu=['Waiting for head tracking…','Check that motion access is allowed.'];
      else if(!settled)menu=['Put the phone in the headset…'];
      else if(viewerMode==='driving'){
        // (No gaze buttons while driving with a controller: everything is on the controller.)
        menu=['Look straight ahead','To start: press Accelerate or Brake.',
          `Steering ◀ ${VIEWER_STEERING_LABEL[viewerSteering]} ▶ (Signal left/right): ${viewerSteeringHelp()}.`,
          `Accelerate (${describeBinding(controller.bindings.accelerate)}): hold to move. Brake (${describeBinding(controller.bindings.brake)}): at once.${place.motorway?'':` Up to ${runtime?.scenario.controllerDriving.assistedSpeedMph??15} mph.`}`,
          extraBinding('view')?`Change view (${controlName('view')}): seat or behind the car.`:'Change view: set its button on the controller screen.',
          ...(tipText?[`Tip: ${tipText}`]:[])];
        wrapMenu=true;
      }
      else{menu=['Look straight ahead at Start','Parked practice: look around, check the mirrors,','and practise shoulder checks. Not scored.'];items=[START_ITEM]}
    }else if(viewerTellMe){
      // Tell me (before the drive, the car held): the question ahead, three answers below to look at.
      const t=viewerTellMe;
      menu=['Tell me',t.q.question,t.chosen===null?'Look at an answer for a moment to choose it.'
        :t.chosen===t.q.short?'Correct: that is DVSA’s answer. Look at Start the drive.'
        :'Not quite: DVSA’s answer is in green. On the test that is one driving fault. Look at Start the drive.'];
      wrapMenu=true;
      items=t.choices.map((text,i)=>({id:`tell-${i}`,label:`Answer ${'ABC'[i]}`,text,x:EYE.x+(i-1)*.5,y:EYE.y-.34,z:EYE.z-1.25,w:.46,h:.42,
        dwell:t.chosen===null?2:Infinity,...(t.chosen!==null&&text===t.q.short?{tone:'right' as const}:t.chosen===text?{tone:'wrong' as const}:{})}));
      if(t.chosen!==null)items.push({id:'tell-go',label:'Start the drive',x:EYE.x,y:EYE.y-.63,z:EYE.z-1.25,w:.3,h:.09,dwell:1.5});
    }else{
      if(viewerMode==='familiarisation')items=[FAMILIARISATION_MENU];
      // Show me (while driving): the car's controls low on the dashboard, as a glance down to the switches;
      // looking at one operates it. They never move the car or signal.
      if(viewerShowMe&&clock.time>viewerShowMe.until)viewerShowMe=null;
      if(viewerShowMe)items=[...items,
        {id:'show-me-q',label:'Show me',text:viewerShowMe.q.question.replace(/^When it’s safe to do so, can you /,'Can you '),x:-.34,y:.96,z:-.66,w:.34,h:.2,dwell:Infinity},
        ...CAR_CONTROLS.map((c,i)=>({id:`control-${c.id}`,label:c.label,x:-.02+(i%3)*.17,y:1.0-Math.floor(i/3)*.07,z:-.64,w:.16,h:.06,dwell:1.2}))];
    }
    viewerHud.setItems(items);
    viewerHud.setMenu(menu,wrapMenu);
    const fired=viewerHud.update(dt,local);
    if(fired)viewerItem(fired);
    const accel=viewerMode==='driving'&&c?c.values.accelerate>0&&accelArmed:false;
    const braking=viewerMode==='driving'&&c?c.values.brake>0:false;
    // The page not filling the screen (Safari's bars showing): the two pictures cannot sit under the lenses. Full
    // screen, or opened from the Home Screen, is taken as the browser says it is (a camera cut-out or the home bar
    // can leave the page a little smaller than the screen); otherwise only a clear shortfall (a browser bar) counts.
    const short=Math.min(screen.width,screen.height),long=Math.max(screen.width,screen.height);
    const partScreen=!fullScreenNow()&&(Math.min(innerWidth,innerHeight)<short-30||Math.max(innerWidth,innerHeight)<long-30);
    viewerHud.setStatus([
      partScreen?'Not full screen: open Driving Practice from the Home Screen':`${Math.round(vehicle.state.speed*2.237)} mph   ${signalText}`,
      viewerMode==='calibration'?`Calibration (parked) · ${calibrationTracking}`
        :viewerMode==='familiarisation'?'Parked practice (not scored)'
        :braking?'BRAKE':accel?'ACCELERATE (held)':vehicle.state.speed>.2?'Coasting (Accelerate released)':'Stopped',
      behind?`Behind the car: no mirrors from here (${controlName('view')}: back to the seat)`
        :viewerMode==='driving'?(byId('hud-task').textContent||runtime?.scenario.title||''):'Menu: look at it for a moment · tap screen to leave'
    ]);
  };

  // ---- Steering mode: assisted, tilt the phone, or steer buttons/keys ----
  const tiltStatus=byId('tilt-status');
  const embedded=window.top!==window.self;
  const steeringRadios=[...document.querySelectorAll<HTMLInputElement>('input[name="steering"]')];
  const tiltRadio=steeringRadios.find(r=>r.value==='tilt')!;
  const setSteeringMode=(mode:SteeringMode)=>{
    steeringMode=mode;
    for(const radio of steeringRadios)radio.checked=radio.value===mode;
    byId('tilt-options').hidden=mode!=='tilt';
    document.body.classList.toggle('tilt',mode==='tilt');
    // Steer buttons only where they are the steering, or the fallback for tilt.
    document.body.classList.toggle('steer-buttons',mode==='buttons'||mode==='tilt');
  };
  /** Tilt cannot work here: disable the option and say why. */
  const disableTilt=(reason:string)=>{
    tiltRadio.disabled=true;
    const note=byId('tilt-unavailable');
    note.hidden=false;
    note.textContent=reason;
    if(steeringMode==='tilt')setSteeringMode(quality.id==='phone'?'assist':'buttons');
  };
  if(quality.id!=='phone')disableTilt('Tilt needs a phone or tablet with a motion sensor.');
  else if(typeof DeviceOrientationEvent==='undefined')disableTilt('This browser has no motion sensor support.');
  else if(embedded)disableTilt('Not available here: this copy runs inside another page (such as the claude.ai viewer), which blocks motion sensors. Open the standalone preview link instead.');
  // ---- Conditions: day or night, dry or rain (remembered on this device) ----
  const conditionRadios=[...document.querySelectorAll<HTMLInputElement>('input[name="conditions"]')];
  for(const r of conditionRadios)r.addEventListener('change',()=>{
    if(r.value==='live'){
      try{localStorage.removeItem(CONDITIONS_KEY)}catch{/* nothing kept */}
      void followWeather(weatherAt);return;
    }
    chosenConditions=conditionsFromName(r.value);
    try{localStorage.setItem(CONDITIONS_KEY,r.value)}catch{/* this visit only */}
    settleConditions();showCredit();
  });
  showConditions();
  // Choosing tilt only shows the panel; access is asked by the Enable tilt button.
  for(const radio of steeringRadios)radio.addEventListener('change',()=>setSteeringMode(radio.value as SteeringMode));
  const PERMISSION_TEXT:Record<TiltPermission,string>={
    'not-asked':'not asked yet',granted:'granted',denied:'refused',
    'not-required':'not needed in this browser',unsupported:'no motion sensor support in this browser'
  };
  byId('tilt-enable').addEventListener('click',()=>{
    tiltStatus.classList.remove('warn');
    tiltStatus.textContent='Asking for motion access…';
    // No await before this call: iOS shows its prompt only inside the tap.
    void tilt.requestAccess().then(permission=>{
      if(permission==='denied')disableTilt('Motion access was refused. To allow it, reload the page, choose Tilt again and tap Allow.');
      else if(permission==='unsupported')disableTilt('This browser has no motion sensor support.');
      if(permission==='denied'||permission==='unsupported')tiltStatus.textContent='';
      else tiltStatus.textContent='Waiting for sensor readings… then hold the phone in landscape and tap Calibrate.';
    });
  });
  byId('tilt-calibrate').addEventListener('click',()=>{
    tilt.calibrate();
    tiltStatus.classList.remove('warn');
    tiltStatus.textContent='Straight ahead set. Turn the phone like a wheel: the wheel below should follow.';
  });
  /** Live tilt status on the exercise screen (called every frame while it is shown). */
  const showTiltState=()=>{
    const set=(id:string,text:string,ok:boolean|null)=>{
      const el=byId(id);
      if(el.textContent!==text)el.textContent=text;
      el.className=ok===null?'':ok?'ok':'bad';
    };
    const p=tilt.permission;
    set('tilt-permission',PERMISSION_TEXT[p],p==='not-asked'?null:p==='granted'||p==='not-required');
    set('tilt-readings',tilt.receiving?`readings arriving (${tilt.rate}/s), lean ${tilt.leanDegrees>=0?'+':''}${tilt.leanDegrees.toFixed(0)}°`:p==='not-asked'?'no readings yet':'no readings',p==='not-asked'?null:tilt.receiving);
    const landscape=isLandscape();
    set('tilt-landscape',landscape?'landscape':'turn the phone to landscape',landscape);
    set('tilt-calibrated',tilt.calibrated?'calibrated':'not calibrated',tilt.calibrated);
    (byId('tilt-calibrate') as HTMLButtonElement).disabled=!(tilt.receiving&&landscape);
  };
  const sensitivity=byId<HTMLSelectElement>('tilt-sensitivity');
  sensitivity.addEventListener('change',()=>{tilt.tuning=TILT_SENSITIVITY[sensitivity.value as keyof typeof TILT_SENSITIVITY]});
  // Assisted steering by default on phones: the exercises are about judgement.
  setSteeringMode(steeringMode);

  // ---- One control tip at the start of every drive (not on resuming from pause) ----
  let tipText='',tipTimer=0,lastState=session.state;
  const tipInput=():TipInput=>viewer.active&&viewerMode==='driving'?'headset':padOnScreen()?'gamepad'
    :quality.id==='phone'||matchMedia('(pointer: coarse)').matches?'touch':'keyboard';
  const controllerNames=():ControllerNames=>({accelerate:describeBinding(controller.bindings.accelerate),brake:describeBinding(controller.bindings.brake),
    signalLeft:describeBinding(controller.bindings['signal-left']),signalRight:describeBinding(controller.bindings['signal-right']),
    pause:describeBinding(controller.bindings.pause),recentre:describeBinding(controller.bindings.recentre),view:extraBinding('view')?controlName('view'):null});
  const hideTip=()=>{clearTimeout(tipTimer);byId('hud-tip').hidden=true};
  /** A question opens where the tip is: the same tip comes back once it is answered. */
  const tipAside=()=>{if(!byId('hud-tip').hidden){hideTip();tipTimer=window.setTimeout(()=>showTip(),1500)}};
  const showTip=(tries=0)=>{
    // (Not in a decision test nor while watching: the car drives itself and no control is used. Nor in a guided introduction, which shows the controls one by one.)
    if(session.state!=='running'||decision||watching||parkedOnly())return;
    // (Nor behind the loading screen: its seconds would be up on a slow phone before it could be read.)
    if(!busyBox.hidden){tipTimer=window.setTimeout(()=>showTip(tries),200);return}
    // Not over the tour (it shows every control) or a Tell me question: after it, or not at all.
    if(tutorial.active||!byId('hud-question').hidden){if(tries<20)tipTimer=window.setTimeout(()=>showTip(tries+1),1500);return}
    const input=tipInput();
    tipText||=place.motorway&&steeringNow()==='assist'?'The car keeps to its lane. Press Steer once to go over one.':nextTip(input,steeringNow(),input==='gamepad'||input==='headset'?controllerNames():undefined);
    byId('hud-tip-text').textContent=tipText;
    // (In the headset it is on the start panel instead.)
    byId('hud-tip').hidden=viewer.active;
    clearTimeout(tipTimer);
    tipTimer=window.setTimeout(hideTip,12_000);
  };
  byId('hud-tip-close').addEventListener('click',hideTip);
  session.onChange(state=>{
    if(state==='running'&&lastState!=='paused'){tipText='';clearTimeout(tipTimer);tipTimer=window.setTimeout(()=>showTip(),1500)}
    else if(state!=='running')hideTip();
    lastState=state;
  });
  const wheelPreview=byId('tilt-preview');

  // ---- Exercises: menu, settings and briefing, then Start practice ----
  /** `test`: the mock test at the same place (chosen on the home screen with Mock test / Free drive). */
  const EXERCISES:Record<string,{scenario:string;intro?:string;test?:string;lesson?:string;/** A scenario set's: all its start card says but its name (the Tutorial has the rest). */notice?:string}>={
    brentwood:{scenario:'brentwood-guided-traversal'},
    'kings-road':{scenario:'brentwood-kings-road-zebra'},
    goodmayes:{scenario:'goodmayes-free-drive',test:'goodmayes-mock-test',lesson:'goodmayes-lesson'},
    zebra:{scenario:'crossing-restricted-view'},
    'moving-off':{scenario:'moving-off-safely',intro:'moving-off-intro'},
    // (The bay parks: a manoeuvre on its own, in a car park.)
    'car-park':{scenario:'car-park-lesson',lesson:'car-park-lesson'}
  };
  let chosen:{scenario:string;intro?:string}|null=null;
  // Home screen: Scenarios (the app's, on their own screen), then Mock Tests, Guided Practice (lessons and drills) and Free Drive; each of those three opens the places
  // to drive it (any test centre or postcode), with the level.
  let driveMode:'test'|'free'|'lesson'='free';
  const PLACE_TITLE={free:'Free Drive',lesson:'Guided Practice',test:'Mock Tests'} as const;
  /** Scenarios' buttons under their test centres, made the first time it is shown (there are hundreds of sets). */
  const listDecisions=()=>{
    const list=byId('decision-list');
    if(list.childElementCount)return;
    list.append(...listedCentres().map(({name,sets},i)=>{
      const centre=document.createElement('section'),heading=document.createElement('h2');
      heading.id=`decision-centre-${i}`;heading.textContent=name;centre.setAttribute('aria-labelledby',heading.id);
      centre.append(heading,...sets.map(set=>{
        const b=document.createElement('button');b.className='choice';b.type='button';b.dataset['decisionRoute']=set.id;b.style.setProperty('--c',set.colour);
        b.innerHTML=`<span class="ico">${DECISION_ICON}</span><span class="txt"><b></b></span>`;
        b.querySelector('b')!.textContent=`Route ${set.number}`;b.setAttribute('aria-label',set.name);
        return b;
      }));
      return centre;
    }));
    illustrations.watch();
  };
  /** Why a place did not open, on whichever screen it was opened from (#area-status, by the search box, where that shows). */
  const openStatus=byId('open-status');
  /** `scenarios`: the Scenarios card's own screen (the decision routes, driven as a mock test is paid for). */
  const showHome=(mode:typeof driveMode|null,scenarios=false)=>{
    openStatus.textContent='';
    if(mode)driveMode=mode;
    if(scenarios)listDecisions();
    byId('home-main').hidden=mode!==null;byId('place-list').hidden=mode===null;
    byId('place-title').textContent=scenarios?'Test Route Scenarios':mode?PLACE_TITLE[mode]:'';
    byId('place-list').classList.toggle('scenarios',scenarios);byId('place-drive').hidden=scenarios;
    byId('drills').hidden=mode!=='lesson';
    byId('decision-tests').hidden=!scenarios;
    byId('exercise-list').scrollIntoView({block:'start'});
    if(mode===null)homeTour();
    else setTimeout(()=>{if(byId('place-list').hidden)return;if(byId('place-drive').hidden)tutorial.startOnce('scenarios',SCENARIOS_TOUR);else tutorial.startOnce('place',PLACE_TOUR)},300);
  };
  // ?scene=<id>: a scene built in advance (public/scenes/) opens once a mode is chosen, in that mode (the wide
  // Brentwood area, before it replaces the centre's own).
  const sceneAsked=new URLSearchParams(location.search).get('scene');
  for(const b of document.querySelectorAll<HTMLButtonElement>('[data-drive-mode]'))b.addEventListener('click',()=>{
    const mode=b.dataset.driveMode as typeof driveMode;
    // Mock tests and Free drive open Drive at the learner's test centre once there is one (the places the first time).
    if((mode==='test'||mode==='free')&&!sceneAsked&&savedCentre()){elsewhereMode=mode;showTab('drive');if(mode==='test')void driveAtCentre(mode);return}
    // Guided Practice is the chapters (Learn); lessons at another place are a row there.
    if(mode==='lesson'&&!sceneAsked){showTab('learn');return}
    showHome(mode);
    if(sceneAsked&&/^[a-z0-9-]+$/.test(sceneAsked))void openArea({label:'',lat:0,lon:0,scene:sceneAsked,testCentre:true});
  });
  byId('place-back').addEventListener('click',()=>showHome(null));
  document.querySelector<HTMLButtonElement>('[data-scenarios]')!.addEventListener('click',()=>{
    const route=homeRoutes()[0];
    if(route){showTab('drive');void openRoute(route)}
    else showHome('test',true);
  });
  // The tab bar: Home (the owner's home screen with Next up), Learn (the lessons and drills), Drive (Scenarios, mock
  // tests and free drives) and Me (the account, passes and settings). The cards on Home open the same places.
  type Tab='home'|'learn'|'drive'|'me';
  // Top-down road pictures, one per chapter: UK roads (driving on the left, clockwise roundabouts), the learner's car in its own blue (LEARNER_PAINT).
  const CHAPTER_ICON:Record<string,string>={
    "moving-off":"<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect width=\"64\" height=\"64\" fill=\"#86efac\" opacity=\".35\"/><rect x=\"14\" y=\"0\" width=\"36\" height=\"64\" fill=\"#4a525d\"/><rect x=\"10\" y=\"0\" width=\"4\" height=\"64\" fill=\"#cbd5e1\"/><path d=\"M32 2v8M32 18v8M32 34v8M32 50v8\" stroke=\"#f8fafc\" stroke-width=\"2\"/><g transform=\"translate(22 44) rotate(0)\"><rect x=\"-5\" y=\"-8.5\" width=\"10\" height=\"17\" rx=\"3.2\" fill=\"#2878d8\"/><rect x=\"-3.6\" y=\"-5.2\" width=\"7.2\" height=\"4\" rx=\"1.2\" fill=\"#0f172a\" opacity=\".55\"/><rect x=\"-3.6\" y=\"3.4\" width=\"7.2\" height=\"2.4\" rx=\"1\" fill=\"#0f172a\" opacity=\".4\"/></g><path d=\"M22 34 C22 26 26 22 27 14\" fill=\"none\" stroke=\"#f8fafc\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-dasharray=\"0.1 4.2\"/><path d=\"m24 15 3-5 3 5\" fill=\"none\" stroke=\"#f8fafc\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    "junctions":"<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect width=\"64\" height=\"64\" fill=\"#86efac\" opacity=\".35\"/><rect x=\"0\" y=\"12\" width=\"64\" height=\"24\" fill=\"#4a525d\"/><rect x=\"20\" y=\"36\" width=\"24\" height=\"28\" fill=\"#4a525d\"/><path d=\"M4 24h7M17 24h7M40 24h7M53 24h7\" stroke=\"#f8fafc\" stroke-width=\"2\"/><path d=\"M21 38h10\" stroke=\"#f8fafc\" stroke-width=\"2\" stroke-dasharray=\"2.4 1.6\"/><path d=\"M21 41h10\" stroke=\"#f8fafc\" stroke-width=\"2\" stroke-dasharray=\"2.4 1.6\"/><g transform=\"translate(26 53) rotate(0)\"><rect x=\"-5\" y=\"-8.5\" width=\"10\" height=\"17\" rx=\"3.2\" fill=\"#2878d8\"/><rect x=\"-3.6\" y=\"-5.2\" width=\"7.2\" height=\"4\" rx=\"1.2\" fill=\"#0f172a\" opacity=\".55\"/><rect x=\"-3.6\" y=\"3.4\" width=\"7.2\" height=\"2.4\" rx=\"1\" fill=\"#0f172a\" opacity=\".4\"/></g><path d=\"M26 42 C26 34 20 30 10 30\" fill=\"none\" stroke=\"#f8fafc\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-dasharray=\"0.1 4.2\"/></svg>",
    "roundabouts":"<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect width=\"64\" height=\"64\" fill=\"#86efac\" opacity=\".35\"/><rect x=\"22\" y=\"0\" width=\"20\" height=\"64\" fill=\"#4a525d\"/><rect x=\"0\" y=\"22\" width=\"64\" height=\"20\" fill=\"#4a525d\"/><circle cx=\"32\" cy=\"32\" r=\"18\" fill=\"#4a525d\"/><circle cx=\"32\" cy=\"32\" r=\"7\" fill=\"#86efac\" stroke=\"#f8fafc\" stroke-width=\"1.6\"/><path d=\"M27 48 C20 40 22 22 36 21 C44 22 46 28 46 32\" fill=\"none\" stroke=\"#f8fafc\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-dasharray=\"0.1 4.2\"/><g transform=\"translate(27 55) rotate(0)\"><rect x=\"-5\" y=\"-8.5\" width=\"10\" height=\"17\" rx=\"3.2\" fill=\"#2878d8\"/><rect x=\"-3.6\" y=\"-5.2\" width=\"7.2\" height=\"4\" rx=\"1.2\" fill=\"#0f172a\" opacity=\".55\"/><rect x=\"-3.6\" y=\"3.4\" width=\"7.2\" height=\"2.4\" rx=\"1\" fill=\"#0f172a\" opacity=\".4\"/></g></svg>",
    "lights-crossings":"<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect width=\"64\" height=\"64\" fill=\"#86efac\" opacity=\".35\"/><rect x=\"0\" y=\"16\" width=\"64\" height=\"32\" fill=\"#4a525d\"/><path d=\"M14 19v26M20 19v26M26 19v26M32 19v26M38 19v26\" stroke=\"#f8fafc\" stroke-width=\"3.4\"/><g transform=\"translate(54 40) rotate(-90)\"><rect x=\"-5\" y=\"-8.5\" width=\"10\" height=\"17\" rx=\"3.2\" fill=\"#2878d8\"/><rect x=\"-3.6\" y=\"-5.2\" width=\"7.2\" height=\"4\" rx=\"1.2\" fill=\"#0f172a\" opacity=\".55\"/><rect x=\"-3.6\" y=\"3.4\" width=\"7.2\" height=\"2.4\" rx=\"1\" fill=\"#0f172a\" opacity=\".4\"/></g><rect x=\"48\" y=\"2\" width=\"9\" height=\"13\" rx=\"2\" fill=\"#0f172a\"/><circle cx=\"52.5\" cy=\"5.5\" r=\"1.8\" fill=\"#ef4444\"/><circle cx=\"52.5\" cy=\"11\" r=\"1.8\" fill=\"#22c55e\" opacity=\".5\"/><circle cx=\"26\" cy=\"55\" r=\"3.2\" fill=\"#fbbf24\"/><path d=\"M26 58v4\" stroke=\"#fbbf24\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></svg>",
    "manoeuvres":"<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect width=\"64\" height=\"64\" fill=\"#4a525d\"/><path d=\"M4 4v28M20 4v28M36 4v28M52 4v28\" stroke=\"#f8fafc\" stroke-width=\"2\"/><g transform=\"translate(28 18) rotate(0)\"><rect x=\"-5\" y=\"-8.5\" width=\"10\" height=\"17\" rx=\"3.2\" fill=\"#94a3b8\"/><rect x=\"-3.6\" y=\"-5.2\" width=\"7.2\" height=\"4\" rx=\"1.2\" fill=\"#0f172a\" opacity=\".55\"/><rect x=\"-3.6\" y=\"3.4\" width=\"7.2\" height=\"2.4\" rx=\"1\" fill=\"#0f172a\" opacity=\".4\"/></g><g transform=\"translate(44 52) rotate(90)\"><rect x=\"-5\" y=\"-8.5\" width=\"10\" height=\"17\" rx=\"3.2\" fill=\"#2878d8\"/><rect x=\"-3.6\" y=\"-5.2\" width=\"7.2\" height=\"4\" rx=\"1.2\" fill=\"#0f172a\" opacity=\".55\"/><rect x=\"-3.6\" y=\"3.4\" width=\"7.2\" height=\"2.4\" rx=\"1\" fill=\"#0f172a\" opacity=\".4\"/></g><path d=\"M36 50 C18 48 12 42 12 24\" fill=\"none\" stroke=\"#f8fafc\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-dasharray=\"0.1 4.2\"/><path d=\"m9 27 3 -5 3 5\" fill=\"none\" stroke=\"#f8fafc\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
    "country-roads":"<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect width=\"64\" height=\"64\" fill=\"#86efac\" opacity=\".35\"/><path d=\"M22 64C18 46 42 40 38 24 36 14 28 10 30 0h9c-1 8 10 14 11 25 2 18-22 22-15 39z\" fill=\"#4a525d\"/><path d=\"M18 64C14 44 36 38 33 25 31 15 24 11 26 0M39 64c-6-16 18-21 16-39C54 13 42 8 43 0\" fill=\"none\" stroke=\"#3f6212\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-dasharray=\"1 6.5\"/><path d=\"M18 64C14 44 36 38 33 25 31 15 24 11 26 0M39 64c-6-16 18-21 16-39C54 13 42 8 43 0\" fill=\"none\" stroke=\"#65a30d\" stroke-width=\"3\"/></svg>",
    "motorways":"<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect width=\"64\" height=\"64\" fill=\"#86efac\" opacity=\".35\"/><path d=\"M12 64L26 0H30V64zM52 64L38 0H34V64z\" fill=\"#4a525d\"/><path d=\"M21 62L27.5 4M43 62L36.5 4\" stroke=\"#f8fafc\" stroke-width=\"1.6\" stroke-dasharray=\"5 5\"/><rect x=\"0\" y=\"16\" width=\"64\" height=\"7\" fill=\"#3b82f6\"/></svg>",
    "test-ready":"<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><rect width=\"64\" height=\"64\" fill=\"#86efac\" opacity=\".35\"/><path d=\"M0 46 C18 40 30 58 64 44V64H0z\" fill=\"#4a525d\"/><rect x=\"16\" y=\"6\" width=\"32\" height=\"40\" rx=\"4\" fill=\"#f8fafc\" stroke=\"#0f172a\" stroke-width=\"1.6\"/><rect x=\"25\" y=\"3\" width=\"14\" height=\"6\" rx=\"2\" fill=\"#0f172a\"/><path d=\"M22 18h20M22 25h20M22 32h12\" stroke=\"#94a3b8\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"m36 35 4 4 8-9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>"
  };
  const menu=byId('home-menu');
  const markTab=(t:Tab)=>{for(const b of document.querySelectorAll<HTMLButtonElement>('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset['tab']===t))};
  const showTab=(t:Tab)=>{
    byId('drive-pane').hidden=t!=='drive';byId('me-pane').hidden=t!=='me';byId('learn-pane').hidden=t!=='learn';byId('chapter-pane').hidden=true;
    showHome(null);byId('home-main').hidden=t!=='home';
    if(t==='learn')renderLearn();
    if(t==='drive')renderDrive();
    if(t==='me'){
      const signedIn=paidAccess.signedIn;
      byId('me-account-title').textContent=signedIn?'Your account':'Sign in';
      byId('me-account-sub').textContent=signedIn?paidAccess.email:'Keep your progress on any device';
      renderMe();
    }
    if(t==='home')showNextUp();
    markTab(t);
    byId('exercise-list').scrollIntoView({block:'start'});
  };
  for(const b of document.querySelectorAll<HTMLButtonElement>('[data-tab]'))b.addEventListener('click',()=>showTab(b.dataset['tab'] as Tab));
  byId('me-account').addEventListener('click',()=>byId('account-chip').click());
  // ---- Me: drives, progress, history, leaderboard (when on), invite, share and feedback, then the settings ----
  const ME_ICON:Record<string,string>={
    drives:'<path d="M4 7h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M14 8v10" stroke="currentColor" stroke-width="2" stroke-dasharray="2 2"/>',
    progress:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    history:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    board:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 21h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    invite:'<circle cx="9" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 19.5c.6-3.3 2.8-5.2 5.5-5.2s4.9 1.9 5.5 5.2M18 8v6M15 11h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    share:'<path d="M12 3v12M8 7l4-4 4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    review:'<path d="m12 3 2.7 5.5 6 .9-4.4 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.3 9.4l6-.9z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    feedback:'<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m12 8 .9 1.9 2.1.3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 10.2l2.1-.3z" fill="currentColor"/>'
  };
  const meTile=(icon:string,colour:string)=>{
    const t=document.createElement('span');t.className='tile icon';t.style.setProperty('--c',colour);
    t.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ME_ICON[icon]}</svg>`;
    return t;
  };
  let shareNote='';
  const shareApp=async()=>{
    const url=`${location.origin}${location.pathname}`;
    try{
      if(navigator.share){await navigator.share({title:'Driving Practice',url});return}
      await navigator.clipboard.writeText(url);shareNote='Link copied';renderMe();
    }catch{/* (Cancelled, or no clipboard: nothing to say.) */}
  };
  function renderMe(){
    const gate=paidAccess.gate,signedIn=paidAccess.signedIn,drives=paidAccess.drivesLine();
    const lessons=lessonsDone().length,drills=drillsDone().length;
    const weak=weakSpot();
    const rows:HTMLElement[]=[];
    const add=(icon:string,colour:string,title:string,sub:string,go:()=>void,id:string)=>{const r=row(title,sub,meTile(icon,colour),false,go);r.id=id;rows.push(r)};
    if(drives!==null)add('drives','#22d3ee','Your drives',drives,()=>paidAccess.viewPasses(),'me-drives');
    add('progress','#60a5fa','Your progress',`${lessons} of ${LESSONS.length} lessons · ${drills} drill${drills===1?'':'s'}${weak?' · 1 to work on':''}`,
      ()=>{if(gate&&signedIn)paidAccess.openAt('profile');else showTab('learn')},'me-progress');
    if(gate&&signedIn)add('history','#a78bfa','History','',()=>paidAccess.openAt('history'),'me-history');
    if(gate&&paidAccess.boardOn)add('board','#f59e0b','Leaderboard','',()=>paidAccess.openBoard(),'me-board');
    if(gate)add('invite','#34d399','Invite a friend','You both get 2 free drives',()=>paidAccess.invite(),'me-invite');
    add('share','#f472b6','Share Driving Practice',shareNote,()=>void shareApp(),'me-share');
    // Leave a review: thumbs up goes on to the store, thumbs down asks what is lacking (rate.html).
    add('review','#facc15','Leave a review','',()=>window.open('rate.html?from=me','_blank','noopener'),'me-review');
    add('feedback','#fbbf24','Send feedback','',()=>window.open('support.html?category=suggestion','_blank','noopener'),'me-feedback');
    byId('me-rows').replaceChildren(...rows);
  }
  // A card opened from Home or Drive marks the tab it belongs to.
  for(const b of document.querySelectorAll<HTMLButtonElement>('#home-main [data-drive-mode],#home-main [data-scenarios]'))
    b.addEventListener('click',()=>{if(!byId('drive-pane').hidden||!byId('learn-pane').hidden)return;// (opened Drive at the kept centre, or Learn)
    for(const id of ['drive-pane','learn-pane','chapter-pane'])byId(id).hidden=true;markTab(b.dataset['driveMode']==='lesson'?'learn':'drive')});
  byId('place-back').addEventListener('click',()=>markTab('home'));
  for(const item of menu.querySelectorAll<HTMLElement>(':scope>button'))if(item.id==='tutorial-home')item.addEventListener('click',()=>showTab('home'),{capture:true});
  /** Briefing text: paragraphs split on blank lines; a first line that is no sentence is its heading (the longest title of a set has 91 letters). */
  const renderBriefing=(target:HTMLElement,text:string)=>{
    const parts=text.split(/\n\n+/);
    target.replaceChildren(...parts.map((part,i)=>{
      const heading=i===0&&parts.length>1&&part.length<120&&!/[.:]$/.test(part);
      const el=document.createElement(heading?'h2':'p');
      el.textContent=part;
      return el;
    }));
    // (More: only where there is more than the first paragraph, or it is longer than the three lines shown.)
    if(target.id==='exercise-briefing'){target.classList.remove('open');byId('briefing-more').hidden=target.children.length<=2&&(target.children[1]?.textContent?.length??0)<=130}
  };
  /** Whether to paint the exercise's route guidance on the road (exercise screen option; off by default). */
  let showGuide=false;
  const guideToggle=byId<HTMLInputElement>('guide-toggle');
  guideToggle.addEventListener('change',()=>{showGuide=guideToggle.checked});
  /** A place being built behind the loading screen (Start waits for it). */
  let placeLoading:Promise<void>|null=null;
  const previewMock=(scenario:Scenario)=>{
    // (To those who look after the site, on staging: a learner is not shown the way of a mock test before it.)
    if(scenario.rubricId!=='mock-test'||scenario.locationId!==place.id||!document.body.classList.contains('staging-admin'))return;
    const net=new RoadNetwork(place);
    const {position,heading}=vehicle.state;
    const pos=net.locate(position.x,position.z,heading);
    const seed=routeSeed??Math.floor(Math.random()*1e9);
    mockPreview={scenario,seed};
    const plan=pos&&planMock(net,pos,DIFFICULTIES[difficulty].mockMetres,seed);
    illustrations.show('Planned mock test route at '+place.name,{path:plan?lanesOf(plan.legs):null,roads:place.roads});
  };
  /** Shows the scene of an exercise behind its settings, with the car at its start. */
  const preview=async(scenario:Scenario)=>{
    // A different place: its streets, buildings and traffic are built now (a few seconds).
    // Real streets take seconds: built in stages behind the loading screen. Small practice streets: at once.
    // (And a place whose map is fetched first: ownPlaces.ts.)
    const id=scenario.locationId,known=locations.get(id);
    if(id!==place.id&&(!known||known.streetParking>0)){
      placeLoading=withLoading(`Loading ${known?.name??ownPlaceName(id)??'the streets'}…`,async rep=>{
        if(!known)await rep(2,'Getting the streets…');
        await fetchPlace(id);
        await loadLocation(id,rep,known?0:5);
      });
      try{await placeLoading}
      catch(e){
        if(!(e instanceof NotArrived))throw e;
        if(chosen?.scenario===scenario.id){leaveSheet();openStatus.textContent='Could not open this place (no connection). Try again or pick another place.'}
        return;
      }finally{placeLoading=null}
    }
    // (Started meanwhile: the drive has placed the car.)
    if(session.state!=='ready')return;
    useLocation(scenario.locationId);
    vehicle.setSpawn(scenario.start?{position:{x:scenario.start.position.x,y:0,z:scenario.start.position.z},heading:degToRad(scenario.start.headingDeg)}:spawnOf(place));
    vehicle.reset();
    head.recentre();
    if(chosen?.scenario===scenario.id)previewMock(scenario);
  };
  // Difficulty: three levels on the home screen.
  const showDifficulty=()=>{
    for(const b of document.querySelectorAll<HTMLButtonElement>('[data-difficulty]'))b.setAttribute('aria-pressed',String(b.dataset['difficulty']===difficulty));
  };
  for(const b of document.querySelectorAll<HTMLButtonElement>('[data-difficulty]'))b.addEventListener('click',()=>{
    difficulty=b.dataset['difficulty'] as Difficulty;saveDifficulty(difficulty);showDifficulty();
    if(chosen&&!byId('exercise-detail').hidden)previewMock(scenarios.get(chosen.scenario)!);
  });
  showDifficulty();
  /** Lessons: the place's lessons are listed first; choosing one shows its briefing, and Start begins it. */
  const lessonList=byId('lesson-list'),lessonBack=byId('lesson-back'),startButton=byId<HTMLButtonElement>('start-practice');
  const lessonTitle=(l:Lesson)=>{byId('exercise-title').textContent=l.title};
  const showLesson=(lesson:Lesson|null)=>{
    chosenLessonId=lesson?.id??null;chosenManoeuvre=null;
    lessonList.hidden=!!lesson;lessonBack.hidden=!lesson;
    byId('exercise-briefing').hidden=!lesson;
    startButton.disabled=!lesson;
    startButton.textContent=lesson?'Start lesson':'Choose a lesson';
    if(!lesson){if(shownKey)byId('exercise-title').textContent=scenarios.get(EXERCISES[shownKey]!.lesson!)?.title??'';return}
    lessonTitle(lesson);
    // The very first lesson: the easiest level and assisted steering (both can be changed here).
    if(lesson.number===1&&lessonsDone().length===0){difficulty='easy';saveDifficulty(difficulty);showDifficulty();setSteeringMode('assist')}
    // What to do, step by step; the full explanation and the Highway Code rules under More.
    const box=byId('exercise-briefing'),steps=document.createElement('ol');
    renderBriefing(box,[...lesson.briefing,lesson.rules].join('\n\n'));
    steps.append(...lesson.steps.map(s=>{const li=document.createElement('li');li.textContent=s;return li}));
    box.prepend(steps);byId('briefing-more').hidden=false;
  };
  lessonBack.addEventListener('click',()=>showLesson(null));
  // (The motorway and country lane lessons are on their own roads only: opened from their chapter.)
  const streetLessons=LESSONS.filter(l=>!l.motorway&&!l.lane);
  lessonList.replaceChildren(...streetLessons.map(l=>{
    const b=document.createElement('button');b.type='button';b.dataset['lesson']=l.id;b.setAttribute('role','listitem');
    const n=document.createElement('span');n.className='n';n.textContent=String(l.number);
    const t=document.createElement('b');t.textContent=l.title;
    b.append(n,t);b.addEventListener('click',()=>showLesson(l));
    return b;
  }));
  let shownKey:string|null=null;
  byId('briefing-more').addEventListener('click',()=>{byId('exercise-briefing').classList.add('open');byId('briefing-more').hidden=true});
  /** Where each built place is on the Earth, for See the place. */
  const placeGeo=new Map<string,Geo>();
  /** Each built place's origin on the Earth: scene metres are measured from it. */
  const placeOrigin=new Map<string,Geo>();
  const showExercise=(key:string|null)=>{
    illustrations.reset();mockPreview=null;
    shownKey=key;
    openStatus.textContent='';
    const entry=key?EXERCISES[key]!:null;
    // (The weather there, not where the last drive was: a place of its own on the Earth, else the driver's centre, else London.)
    if(key){
      const c=savedCentre(),at=placeGeo.get(key)??(c?{lat:c.lat,lon:c.lon}:LONDON);
      if(Math.abs(at.lat-weatherAt.lat)+Math.abs(at.lon-weatherAt.lon)>.1)void followWeather({lat:at.lat,lon:at.lon});
    }
    chosen=entry&&driveMode==='test'&&entry.test?{scenario:entry.test}:entry&&driveMode==='lesson'&&entry.lesson?{scenario:entry.lesson}:entry;
    byId('exercise-list').hidden=!!chosen;
    byId('exercise-detail').hidden=!chosen;
    const lessons=!!chosen&&!!entry?.lesson&&chosen.scenario===entry.lesson;
    lessonList.hidden=!lessons;lessonBack.hidden=true;byId('exercise-briefing').hidden=false;
    startButton.disabled=false;startButton.textContent='Start practice';byId('start-watch').hidden=true;byId('exercise-back').textContent='← All exercises';
    // Ready to start: a sheet over the scene. What to drive here, where a place has more than one (lesson, free, test).
    byId('screen-start').classList.toggle('sheet',!!chosen);
    byId('exercise-briefing').classList.remove('open');
    const runs=entry?(['lesson','free','test'] as const).filter(m=>m==='free'||!!entry[m]):[];
    byId('run-modes').hidden=runs.length<2;
  for(const b of document.querySelectorAll<HTMLButtonElement>('[data-run]')){
      b.hidden=!runs.includes(b.dataset['run'] as typeof runs[number]);
      b.setAttribute('aria-pressed',String(b.dataset['run']===driveMode));
    }
    // (Emptied, not only hidden: the start button is described by it.)
    const notice=byId('set-notice');notice.textContent=entry?.notice??'';notice.hidden=!entry?.notice;
    document.querySelector<HTMLElement>('.brief-links')!.hidden=!!entry?.notice;
    if(!chosen)return;
    const scenario=scenarios.get(chosen.scenario)!;
    byId('exercise-title').textContent=scenario.title;
    renderBriefing(byId('exercise-briefing'),scenario.briefing);
    if(entry?.notice)byId('exercise-briefing').hidden=true;
    if(lessons){
      // Lessons done are ticked; the next one stands out.
      const done=lessonsDone(),next=streetLessons.find(l=>!done.includes(l.id));
      for(const b of lessonList.querySelectorAll<HTMLButtonElement>('[data-lesson]')){
        b.classList.toggle('done',done.includes(b.dataset['lesson']!));b.classList.toggle('next',b.dataset['lesson']===next?.id);
      }
      showLesson(null);
    }
    byId('guide-option').hidden=!scenario.guide;
    showGuide=guideToggle.checked=false;
    byId('intro-option').hidden=!chosen.intro;
    byId('see-place').hidden=!paidAccess.mapsKey||!placeGeo.has(scenario.locationId);
    void preview(scenario);
  };
  // "See the place": the real place from above in Google's 3D tiles (src/preview/), where the place's position on the
  // Earth is known and the server has a map key. Loaded only when opened.
  let placeView:import('../preview/placePreview').PlacePreview|null=null;
  byId('see-place').addEventListener('click',async()=>{
    const at=chosen&&placeGeo.get(scenarios.get(chosen.scenario)!.locationId),key=paidAccess.mapsKey;
    if(!at||!key)return;
    const view=byId('place-view');
    view.hidden=false;
    for(const img of view.querySelectorAll<HTMLImageElement>('img[data-src]'))if(!img.getAttribute('src'))img.src=img.dataset['src']!;
    const status=byId('place-view-status');
    status.textContent='Loading the 3D view…';
    try{
      const {PlacePreview}=await import('../preview/placePreview');
      if(view.hidden)return;
      placeView??=new PlacePreview(key,{canvas:byId<HTMLCanvasElement>('place-view-canvas'),status,credit:byId('place-view-credit')});
      // Marked on it: where the drive starts and, for Scenarios, the way driven.
      const sc=scenarios.get(chosen!.scenario)!,origin=placeOrigin.get(sc.locationId);
      let marks:import('../preview/placePreview').PlaceMarks|undefined;
      if(origin&&place.id===sc.locationId){
        const {sceneScale}=await import('../preview/geo');
        const k=sceneScale(origin.lat),centre={x:(at.lon-origin.lon)*111320*Math.cos(origin.lat*Math.PI/180),z:(origin.lat-at.lat)*111320};
        const rel=(p:{x:number;z:number})=>({x:(p.x-centre.x)/k.x,z:(p.z-centre.z)/k.z});
        const begin=sc.start?.position??spawnOf(place).position;
        const route=decisionAsked&&onDecisionPlace(sc)?wayOf(decisionAsked):null;
        marks={start:rel(begin),...(route?{path:route.map(rel)}:{})};
      }
      placeView.show(at,marks);
    }catch(error){
      status.textContent='The 3D view could not open.';
      console.warn('[Driving Practice] place view',error instanceof Error?error.message:error);
    }
  });
  byId('place-view-close').addEventListener('click',()=>{placeView?.close();byId('place-view').hidden=true});
  for(const button of document.querySelectorAll<HTMLButtonElement>('[data-exercise]'))
    button.addEventListener('click',()=>showExercise(button.dataset.exercise!));
  for(const b of document.querySelectorAll<HTMLButtonElement>('[data-run]'))b.addEventListener('click',()=>{
    if(!shownKey)return;
    const back=byId('exercise-back').textContent,centre=mappedCentres.get(shownKey);
    driveMode=b.dataset['run'] as typeof driveMode;
    // (A lesson there is on other streets than the mock test and the free drive, or starts elsewhere.)
    if(centre&&centre.moved===(driveMode==='lesson'))void openArea(centre.request).then(id=>{if(id)byId('exercise-back').textContent=back});
    else{showExercise(shownKey);byId('exercise-back').textContent=back}
  });
  // ---- Drive: the learner's test centre (kept on this device), then its mock test, free drive and Scenarios ----
  const centreName=(r:import('../generator/area').AreaRequest)=>r.centre??r.label.replace(/ test centre$/,'');
  {const c=savedCentre();void followWeather(c?{lat:c.lat,lon:c.lon}:weatherAt)}
  const driveTile=(colour:string,svg:string)=>{const t=document.createElement('span');t.className='tile icon';t.style.setProperty('--c',colour);t.innerHTML=svg;return t};
  const DRIVE_ICON={
    test:'<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 8h7M8.5 12h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="m8.5 16 1.4 1.4 2.6-2.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    free:'<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M3.8 11h5.9M14.3 11h5.9M12 14.2V20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    route:'<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="m9.4 12.4 1.9 1.9 3.5-3.9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    park:'<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 17V7h3a3 3 0 0 1 0 6h-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    place:'<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="9.5" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
  };
  const driveRow=(title:string,sub:string,colour:string,icon:string,go:()=>void)=>{
    const r=row(title,sub,driveTile(colour,icon),false,go);
    return r;
  };
  /** Opens the centre's streets for a mock test or a free drive (built on the phone), ready to start. */
  const driveAtCentre=async(mode:'test'|'free')=>{
    const c=savedCentre();
    if(!c){afterPick=mode;showPicker();return}
    await driveAtCentreOf(c,mode);
  };
  const driveAtCentreOf=async(c:import('../generator/area').AreaRequest,mode:'test'|'free')=>{
    driveMode=mode;
    const id=await openArea(c);
    if(id)byId('exercise-back').textContent='← Drive';
  };
  const openRoute=async(set:SetEntry)=>{
    driveMode='test';
    const route=await openDecision(set);
    if(!byId('exercise-detail').hidden)byId('exercise-back').textContent='← Drive';
    return route;
  };
  /** The places Somewhere else opens: a mock test's or a free drive's (as the card that led to Drive). */
  let elsewhereMode:'test'|'free'='free';
  /** A mock test or free drive asked for before a test centre was chosen: started once one is. */
  let afterPick:'test'|'free'|null=null;
  /** Where the chapter page was opened from (its Back returns there). */
  let chapterFrom:'learn'|'drive'='learn';
  function renderDrive(){
    const c=savedCentre();
    byId('drive-home').hidden=false;byId('drive-picker').hidden=true;
    byId('drive-choose').hidden=!!c;byId('drive-centre').hidden=!c;
    const name=c?centreName(c):null;
    if(c){
      const known=TEST_CENTRES.find(t=>t.name===name);
      byId('drive-centre-name').textContent=name;
      byId('drive-centre-detail').textContent=known?.passRate!=null?`Pass rate ${known.passRate.toFixed(0)}%`:'';
    }
    // Every way to drive, whether or not a test centre is chosen yet (a mock test or free drive asks for one first).
    const manoeuvres=CHAPTERS.find(x=>x.id==='manoeuvres')!;
    const routes=c?SETS.filter(r=>r.centre===name):[];
    byId('drive-actions').replaceChildren(
      driveRow('Mock test','Marked as on the test','#f59e0b',DRIVE_ICON.test,()=>void driveAtCentre('test')),
      driveRow('Free drive','Nothing marked','#60a5fa',DRIVE_ICON.free,()=>void driveAtCentre('free')),
      driveRow('Manoeuvres','Bay parking, parallel parking, pulling up on the right, emergency stop','#f472b6',DRIVE_ICON.park,()=>{
        byId('drive-pane').hidden=true;showChapter(manoeuvres,'drive')}),
      ...routes.map(r=>{
        const button=driveRow(r.title,'Practice route: stop and choose what to do','#10b981',DRIVE_ICON.route,()=>void openRoute(r));
        button.dataset.mapRoute=r.id;
        return button;
      }),
      driveRow('Test Route Scenarios',`Practice routes: stop and choose what to do. ${SETS.length} routes, ${new Set(SETS.map(r=>r.key)).size} test centres`,'#10b981',DRIVE_ICON.route,()=>{
        byId('drive-pane').hidden=true;byId('place-back').hidden=false;showHome('test',true)}));
    illustrations.watch();
    byId('drive-more').replaceChildren(
      driveRow('Goodmayes','Ready now','#a3e635',DRIVE_ICON.place,()=>{driveMode='free';showExercise('goodmayes');byId('exercise-back').textContent='← Drive'}),
      driveRow('Somewhere else','Any town, postcode or test centre','#94a3b8',DRIVE_ICON.place,()=>{byId('drive-pane').hidden=true;showHome(elsewhereMode)}));
  }
  const showPicker=()=>{
    byId('drive-home').hidden=true;byId('drive-picker').hidden=false;byId('exercise-list').scrollIntoView({block:'start'});
    // (Their centre was taken off the list: its town typed for them.)
    const town=goneTown(),query=byId<HTMLInputElement>('drive-query');
    if(town){query.value=town;query.dispatchEvent(new Event('input'))}
  };
  const keepCentre=(r:import('../generator/area').AreaRequest)=>{
    saveCentre(r);
    renderDrive();renderDashboard();
    const then=afterPick;afterPick=null;
    if(then)void driveAtCentreOf(r,then);
  };
  byId('drive-choose').addEventListener('click',showPicker);
  byId('drive-change').addEventListener('click',showPicker);
  byId('drive-picker-back').addEventListener('click',()=>{afterPick=null;renderDrive()});
  setUpAreaSearch(byId<HTMLInputElement>('drive-query'),byId('drive-results'),byId('drive-status'),keepCentre);
  setUpCentreBrowser(byId('drive-browser'),keepCentre);
  // ---- Learn: chapters (src/lessons/chapters.ts), a chapter's lessons and drills, and the next one to do ----
  const isDone=(i:ChapterItem)=>i.kind==='lesson'?lessonsDone().includes(i.id):drillsDone().includes(i.kind==='drill'?i.exercise:manoeuvreDrill(i.manoeuvre));
  const itemTitle=(i:ChapterItem)=>{
    if(i.kind!=='lesson')return {title:i.title,sub:i.kind==='drill'?'Drill':''};
    return {title:LESSONS.find(x=>x.id===i.id)!.title,sub:''};
  };
  /** The built scene each lesson with one was opened on (the exercise it became). */
  const lessonScenes=new Map<string,typeof place>();
  /** Opens a lesson (its own streets, or Goodmayes) or a drill, ready to start; Back returns to where it was opened. */
  const openItem=async(i:ChapterItem,from:string,on='goodmayes')=>{
    driveMode='lesson';
    byId('home-main').hidden=true;byId('place-list').hidden=true;
    if(i.kind==='drill')showExercise(i.exercise);
    else if(i.kind==='manoeuvre'){
      // (The road manoeuvres at Goodmayes; the bay parks in the car park.)
      showExercise(isBayPark(i.manoeuvre)?'car-park':on);
      showLesson(LESSONS.find(x=>x.id==='manoeuvres')!);
      chosenManoeuvre=i.manoeuvre;
      lessonBack.hidden=true;
      byId('exercise-title').textContent=i.title;
      const b=MANOEUVRE_BRIEFING[i.manoeuvre],l=LESSONS.find(x=>x.id==='manoeuvres')!;
      renderBriefing(byId('exercise-briefing'),[b.say,...b.notes.map(n=>l.briefing[n]!),l.rules].join('\n\n'));
      byId('start-watch').hidden=!isBayPark(i.manoeuvre);
    }else{
      const l=LESSONS.find(x=>x.id===i.id)!;
      // (Built again if something else with its id has been opened since.)
      const built=l.scene?lessonScenes.get(l.scene):null;
      let at=l.scene?(built&&locations.get(built.id)===built?built.id:undefined):'goodmayes';
      if(at)showExercise(at);
      else{
        // (Streets with plenty of what the lesson is about. Not reached, offline say: Goodmayes.)
        at=await openArea({label:'',lat:0,lon:0,scene:l.scene!,testCentre:true});
        if(at)lessonScenes.set(l.scene!,locations.get(at)!);
        // (There is no motorway at Goodmayes: back to the chapter, with why it did not open.)
        else if(l.motorway){leaveSheet();return}
        else showExercise('goodmayes');
      }
      showLesson(l);
      // (One lesson, opened from Learn: no list of the others.)
      lessonBack.hidden=true;
    }
    // (What was chosen is what is driven: no free drive or mock test beside it.)
    byId('run-modes').hidden=true;
    byId('exercise-back').textContent=`← ${from}`;
  };
  const row=(title:string,sub:string,lead:HTMLElement,done:boolean,go:()=>void)=>{
    const b=document.createElement('button');b.type='button';b.className='learn-row';b.setAttribute('role','listitem');b.classList.toggle('done',done);
    const t=document.createElement('span');t.className='t';
    const tb=document.createElement('b');tb.textContent=title;t.append(tb);if(sub){const ts=document.createElement('span');ts.textContent=sub;t.append(ts)}
    const arrow=document.createElement('span');arrow.className='go';arrow.textContent=done?'✓':'›';
    b.append(lead,t,arrow);b.addEventListener('click',go);
    return b;
  };
  const showChapter=(c:Chapter,from:'learn'|'drive'='learn')=>{
    chapterFrom=from;
    byId('learn-pane').hidden=true;byId('chapter-pane').hidden=false;
    byId('chapter-back').textContent=from==='drive'?'← Drive':'← Learn';
    const p=chapterProgress(c,isDone);
    byId('chapter-pane').style.setProperty('--c',c.colour);
    byId('chapter-hero').innerHTML=CHAPTER_ICON[c.id]??'';
    byId('chapter-title').textContent=c.title;
    byId('chapter-progress').textContent=progressLabel(p);byId('chapter-progress').hidden=!p.done;
    byId('chapter-next').hidden=!p.next;
    const n=p.next;
    if(n)byId('chapter-next-title').textContent=itemTitle(n).title;
    byId('chapter-next').onclick=()=>{if(n)void openItem(n,c.title)};
    byId('chapter-items').replaceChildren(...c.items.map((item,k)=>{
      const n=document.createElement('span');n.className='n';n.textContent=String(k+1);
      const {title,sub}=itemTitle(item);
      return row(title,sub,n,isDone(item),()=>void openItem(item,c.title));
    }));
    byId('exercise-list').scrollIntoView({block:'start'});
  };
  byId('chapter-back').addEventListener('click',()=>showTab(chapterFrom));
  function renderLearn(){
    const next=nextToLearn(isDone);
    byId('learn-next').hidden=!next;
    if(next)byId('learn-next-title').textContent=itemTitle(next.item).title;
    byId('chapter-list').replaceChildren(...CHAPTERS.map(c=>{
      const tile=document.createElement('span');tile.className='tile';tile.innerHTML=CHAPTER_ICON[c.id]??'';
      const p=chapterProgress(c,isDone);
      const r=row(c.title,progressLabel(p),tile,p.done===p.total,()=>showChapter(c));
      r.style.setProperty('--c',c.colour);
      return r;
    }));
  }
  byId('learn-next').addEventListener('click',()=>{const n=nextToLearn(isDone);if(n)void openItem(n.item,'Learn')});
  byId('learn-places').addEventListener('click',()=>{byId('learn-pane').hidden=true;showHome('lesson')});
  // Next up (Home): the next lesson or drill not done, then a mock test; one Start.
  // The weakest spot first: the drill where the most kept fault happened, until it is driven clean CLEAN_GOAL times in a row.
  const weakDrill=()=>{
    const w=weakSpot();
    const item=w&&CHAPTERS.flatMap(c=>c.items).find(i=>i.kind==='drill'&&i.exercise===w.exercise);
    return item?{item,runs:cleanRuns(w.exercise)}:null;
  };
  const lastPreview=new Map<string,string>();
  function homeRoutes(){
    const c=savedCentre();
    if(!c)return [];
    const name=centreName(c),last=lastPreview.get(name);
    const matches=SETS.filter(r=>r.centre===name);
    return matches.sort((a,b)=>Number(b.id===last)-Number(a.id===last));
  }
  function renderDashboard(){
    const c=savedCentre(),routes=homeRoutes(),first=routes[0];
    const centre=byId('home-centre');
    centre.querySelector('b')!.textContent=c?centreName(c):'Choose your test centre';
    centre.querySelector('small')!.textContent=c?'Change':'Choose';
    const card=document.querySelector<HTMLButtonElement>('#home-main [data-scenarios]')!;
    card.querySelector('small')!.textContent=first?.title??(c?'Browse routes at other centres':'Browse all practice routes');
    if(card.dataset.mapRoute!==first?.id){
      card.querySelector('canvas')?.remove();
      if(first)card.dataset.mapRoute=first.id;
      else delete card.dataset.mapRoute;
    }
    const all=byId('home-routes');
    all.hidden=routes.length<2;
    all.textContent='All '+routes.length+' routes →';
    illustrations.watch();
  }
  byId('home-centre').addEventListener('click',()=>{showTab('drive');afterPick=null;showPicker()});
  byId('home-routes').addEventListener('click',()=>showTab('drive'));
  function showNextUp(){
    renderDashboard();
    const weak=weakDrill(),next=weak??nextToLearn(isDone);
    byId('next-up').hidden=false;
    byId('next-up').classList.toggle('weak',!!weak);
    byId('next-up-label').textContent=weak?`Work on · ${streakLabel(weak.runs)}`:'Next up';
    byId('next-up-title').textContent=next?itemTitle(next.item).title:'A mock test at Goodmayes';
  }
  byId('next-up').addEventListener('click',()=>{
    const next=weakDrill()??nextToLearn(isDone);
    for(const id of ['drive-pane','me-pane','learn-pane','chapter-pane'])byId(id).hidden=true;
    markTab(next?'learn':'drive');
    if(next){void openItem(next.item,'Home');return}
    showHome('test');showExercise('goodmayes');
  });
  showNextUp();

  // ---- Home: the free try (where drives are paid) and the passes ----
  const showOffer=()=>{
    const left=paidAccess.freeLeft();
    byId('free-badge').hidden=!left;
    byId('free-badge-text').textContent=left===paidAccess.freeTotal?`Your first ${left} drives are free`:`${left} free drive${left===1?'':'s'} left`;
    byId('view-passes').hidden=!paidAccess.gate;
    byId('invite-home').hidden=!paidAccess.gate;
    // Black Friday: the banner while the week pass is on sale (gone after 30 November by itself).
    const offer=paidAccess.offer();
    byId('offer-banner').hidden=!offer;
    for(const tag of document.querySelectorAll<HTMLElement>('[data-try]')){
      const state=paidAccess.tryState(tag.dataset['try'] as 'free'|'lesson'|'test');
      tag.hidden=!state;
      tag.textContent=state==='used'?'Free try used':`${paidAccess.freeOf(tag.dataset['try'] as 'free'|'lesson'|'test')} free`;
      tag.classList.toggle('used',state==='used');
    }
  };
  showOffer();
  // Practical Premium (Release 2, only where it is on): cards whose drives open first to Premium say so.
  const markPremiumFirst=()=>{
    for(const b of document.querySelectorAll<HTMLButtonElement>('[data-exercise]')){
      const e=EXERCISES[b.dataset['exercise']!];
      b.toggleAttribute('data-premium-first',!!e&&[e.scenario,e.test,e.lesson].some(id=>!!id&&paidAccess.premiumFirst(id)));
    }
  };
  paidAccess.onChange=()=>{showOffer();markPremiumFirst()};
  byId('view-passes').addEventListener('click',()=>paidAccess.viewPasses());
  byId('invite-home').addEventListener('click',()=>paidAccess.invite());
  byId('offer-banner').addEventListener('click',()=>paidAccess.viewPasses());
  // The reviews (home and the paywall): one after another every 5 s, round again after the last; a touch, a hover or a scroll of their own
  // pauses it for a while (not while the page is hidden). With reduced motion they still move on, without sliding.
  {
    for(const list of document.querySelectorAll<HTMLElement>('.review-list')){
      const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
      let pausedUntil=0,at=0;
      const pause=()=>{pausedUntil=Date.now()+12_000};
      for(const ev of ['pointerdown','wheel','touchstart','focusin'])list.addEventListener(ev,pause,{passive:true});
      list.addEventListener('mouseenter',pause);
      setInterval(()=>{
        if(document.hidden||Date.now()<pausedUntil||!list.getClientRects().length)return;
        const cards=[...list.children] as HTMLElement[];
        if(cards.length<2)return;
        // (Where it is now, from its own scroll: the learner may have swiped.)
        const lefts=cards.map(c=>c.offsetLeft-cards[0]!.offsetLeft);
        at=lefts.reduce((best,x,k)=>Math.abs(x-list.scrollLeft)<Math.abs(lefts[best]!-list.scrollLeft)?k:best,0);
        const atEnd=list.scrollLeft+list.clientWidth>=list.scrollWidth-4;
        at=atEnd?0:(at+1)%cards.length;
        list.scrollTo({left:lefts[at]!,behavior:calm?'auto':'smooth'});
      },5000);
    }
  }
  // ---- Upright phone during a drive: ask for landscape, and hold the drive still until then ----
  const checkRotate=()=>{
    const ask=portraitTouch()&&!viewer.active&&(session.state==='running'||session.state==='paused');
    byId('rotate-hint').hidden=!ask;
    clock.hold('upright',ask);
  };
  matchMedia('(orientation: portrait)').addEventListener('change',checkRotate);
  addEventListener('resize',checkRotate);
  session.onChange(()=>setTimeout(checkRotate,0));
  // Words explained, and text size.
  for(const id of ['words-home','words-briefing','words-results'])byId(id).addEventListener('click',()=>openGlossary());
  // What each device gives you (also on the paywall, and in the home tour at first launch).
  byId('ways-home').addEventListener('click',()=>byId<HTMLDialogElement>('ways-dialog').showModal());
  const headsetGuide=()=>{byId<HTMLDialogElement>('ways-dialog').close();byId<HTMLDialogElement>('headset-dialog').showModal()};
  byId('ways-guide').addEventListener('click',headsetGuide);
  // On a phone, every third set of results offers the headset (never in the headset itself): a gentle prompt, not a nag.
  byId('vr-prompt').addEventListener('click',headsetGuide);
  byId('review-prompt').addEventListener('click',()=>{
    if(reviewIsReview)markReviewed(reviewMemory);
    byId('review-prompt').hidden=true;
    window.open(reviewHref,'_blank','noopener');
  });
  session.onChange(state=>{
    if(state!=='finished')return;
    let n=0;
    try{n=Number(localStorage.getItem('dp.results.count')??0)+1;localStorage.setItem('dp.results.count',String(n))}catch{/* no prompt without storage */}
    byId('vr-prompt').hidden=!(n>0&&n%3===0&&matchMedia('(pointer: coarse)').matches&&!document.body.classList.contains('viewer'));
  });
  let textSize=loadTextSize();
  const showTextSize=()=>{applyTextSize(textSize);byId('text-size').setAttribute('aria-label',`Text size: ${textSize}. Tap to change`)};
  byId('text-size').addEventListener('click',()=>{textSize=textSize==='normal'?'large':textSize==='large'?'larger':'normal';showTextSize()});
  showTextSize();
  /** The start sheet put away: back to the screen it was opened from. */
  const leaveSheet=()=>{
    showExercise(null);
    // (Opened from Home's Next up: back to Home.)
    if(['home-main','place-list','learn-pane','chapter-pane','drive-pane','me-pane'].every(id=>byId(id).hidden))showTab('home');
    homeTour();
  };
  byId('exercise-back').addEventListener('click',leaveSheet);

  // ---- Full screen (or, on iPhone, how to add the app to the Home Screen) ----
  let pausedForHowTo=false;
  setUpFullscreen([byId<HTMLButtonElement>('home-fullscreen'),byId<HTMLButtonElement>('hud-fullscreen')],()=>{
    pausedForHowTo=session.state==='running';
    if(pausedForHowTo)pause();
    byId('screen-fullscreen').hidden=false;
  });
  byId('fullscreen-close').addEventListener('click',()=>{byId('screen-fullscreen').hidden=true;if(pausedForHowTo)resume()});

  // ---- Drive anywhere: an area built on the phone round a test centre, postcode or place ----
  const areaStatus=byId('area-status');
  let building=false;
  /** `last`: what else is made ready on the place before the loading screen goes. */
  const openArea=async(request:import('../generator/area').AreaRequest,last?:()=>Promise<void>)=>{
    if(building||session.state!=='ready')return;
    building=true;
    // (The Google backdrop belongs to one Scenarios route: gone when any place is opened, put back by openDecision.)
    backdrop?.dispose();backdrop=null;hideTilesCredit();
    try{
      // (Lessons are on the centre's own streets; a mock test or a free drive on a bigger map where those are too few.)
      const map=request.scene||driveMode==='lesson'?undefined:centreMap(request.centre);
      // One loading screen: the map data and the streets (the first half), then the place itself.
      const onScene=request.scene?sets.onScene(request.scene):null;
      onScene?.catch(()=>{/* said below, with the map's own */});
      return await withLoading(request.label?`Building the streets round ${request.label}…`:'Building the streets…',async rep=>{
        const b=await buildArea({...request,...(map?{map}:{})},(step,percent)=>{areaStatus.textContent=step;void rep(percent*.5,step)});
        const {location:l,scenario:sc,mockTest,lesson:lessonScenario}=b,moved=b.onMap||!!map&&!map.scene;
        const routes=onScene?await onScene:[];
        await paced(finishSteps(l,{scene:request.scene,routes,sea:b.sea,passing:!!request.scene||b.onMap}));
        if(b.sea)seas.set(l.id,b.sea);else seas.delete(l.id);
        if(!request.scene)await paced(clearSteps(l));
        locations.set(l.id,l);
        // (Staged for no set, as the picture tools do: always built.)
        openedFor.set(l.id,request.set??(request.stage?{}:JSON.stringify([request.scene??(moved?map!.scene??'start':undefined),request.lat,request.lon])));
        if(centreMap(request.centre))mappedCentres.set(l.id,{request,moved});else mappedCentres.delete(l.id);
        scenarios.set(sc.id,sc);
        scenarios.set(mockTest.id,mockTest);
        scenarios.set(lessonScenario.id,lessonScenario);
        // (A staged scene, a decision test's: its own exercise whichever card it was opened from.)
        EXERCISES[l.id]=request.stage?{scenario:sc.id,...(request.set?{notice:noticeOf(sc.briefing)}:{})}:{scenario:sc.id,test:mockTest.id,lesson:lessonScenario.id};
        await loadLocation(l.id,rep,50,last?96:100,!!request.set);
        if(last){await rep(96,'Your route');await last()}
        // The view in "See the place" looks at the start of a staged drive, otherwise at the place's centre.
        const begin=(await request.stage)?.start?.position;
        // (A prebuilt scene gives its origin in its description.)
        const written=/\((-?\d+\.\d+), (-?\d+\.\d+)\)/.exec(l.description??'');
        const origin=b.origin??(written?{lat:Number(written[1]),lon:Number(written[2])}:null);
        if(origin){placeOrigin.set(l.id,origin);placeGeo.set(l.id,begin?placeToGeo(origin,begin.x,begin.z):b.onMap?{lat:request.lat,lon:request.lon}:origin);refreshStreetPhoto()}
        events.emit('area.built',{locationId:l.id,label:request.label||l.name,lat:request.lat,lon:request.lon,summary:b.summary});
        areaStatus.textContent='';
        // (The car put at its start before the card goes: the place is never seen from where the last one's car stood.)
        showExercise(l.id);
        return l.id;
      });
    }catch(error){
      areaStatus.textContent=error instanceof Error&&/OpenStreetMap|dense|road/.test(error.message)?error.message:'Could not build this area (no connection, or no roads there). Try again or pick another place.';
      // (The sheet of the place before, as after a drive's results: put away, or its Start would drive that place instead.)
      if(!byId('exercise-detail').hidden)leaveSheet();
      if(!areaStatus.offsetParent)openStatus.textContent=areaStatus.textContent;
      console.warn('[Driving Practice] area not built',error);
    }finally{building=false}
  };
  // A test centre chosen here becomes the learner's (when none is kept yet): next time the cards open Drive at it.
  const firstCentre=(request:import('../generator/area').AreaRequest)=>{if((request.testCentre||request.centre)&&!savedCentre())saveCentre(request)};
  setUpAreaSearch(byId<HTMLInputElement>('area-query'),byId('area-results'),areaStatus,request=>{firstCentre(request);void openArea(request)});
  setUpCentreBrowser(byId('centre-browser'),request=>{firstCentre(request);byId('area-status').scrollIntoView({block:'nearest'});void openArea(request)});

  const start=(scenarioId:string,options:{familiarisation?:boolean}={})=>{
    if(session.state!=='ready')return;
    illustrations.reset();
    runtime?.dispose();
    // (Nothing left over from a decision test left mid-decision: its panel and its picture.)
    clearDecisionPanel();
    const scenario=scenarios.get(scenarioId)!;
    useLocation(scenario.locationId);
    // A decision test on this place: the way it drives is planned first (the steering assistance and the off-route
    // check follow it).
    const written=decisionAsked&&onDecisionPlace(scenario)?decisionAsked:null,asked=written&&withStepsOff(place,written);
    const path=written?wayOf(written):null;
    if(asked)decisionJunctions=junctionDiscs(place);
    // (People who step off the kerb set off from it: their ways are the asked route's, not the scene's.)
    const ways=new Map(asked?.actors.map(a=>[a.id,a.path]));
    runtime=buildExercise(path?{...scenario,assistPath:path,actors:scenario.actors.map(a=>a.kind==='passing-vehicle'&&ways.has(a.id)?{...a,path:ways.get(a.id)!.map(p=>({x:p.x,z:p.z}))}:a)}:scenario,!!options.familiarisation);
    // (?passed=0 or 1: the traffic waited for always still to come, or always gone by; tests pin it.)
    const passed=new URLSearchParams(location.search).get('passed');
    const driven=asked&&withPassedTraffic(withStops(place,asked,path),passed==='0'?()=>1:passed==='1'?()=>0:Math.random,path);
    const rings=driven&&path?ringWays(place,path):[];
    decision=driven&&path?{route:driven,scenarioId:scenario.id,runner:new DecisionRunner(driven,path,vehicle.params,decisionScene,rings,rightWays(place,path),turnsOn(place,path,rings)),practice:null,frozen:false,result:null}:null;
    // (Following the learner's car, a road user keeps a gap behind it rather than only braking for it. The runner
    // shows a car waiting at a junction while its challenge is in hand.)
    // (Background traffic ahead is followed too; and a road user at the end of its way turns off, out of the way.)
    if(decision)for(const p of runtime.passers){
      p.followsLearner=p.def.yieldsToLearner;p.goneAtEnd=!decision.route.actors.find(a=>a.id===p.id)?.parks;
      p.offRoad=!onCarriageway(p.path[0]!.x,p.path[0]!.z);
      if(p.def.body==='pedestrian'&&p.goneAtEnd)p.onward=onwardFrom(place,p.path,q=>!staticObstacles.firstCollision({position:{x:q.x,y:0,z:q.z},heading:0},PEDESTRIAN_RADIUS,PEDESTRIAN_RADIUS));
      const traffic=runtime.traffic;
      if(p.def.body==='pedestrian')lookFirst(p,place,{learner:()=>({pose:vehicle.pose,halfLength:vehicle.halfLength,speed:vehicle.state.speed}),learnerWay:()=>decision?.runner.way()??null,traffic:()=>traffic,lights:()=>runtime?.trafficSignals?.stops??[]});
      p.traffic=traffic&&(()=>traffic.cars.filter(c=>c.visible).map(c=>({pose:c.pose,halfWidth:c.halfWidth,halfLength:c.halfLength,speed:c.speed})));
    }
    // (On a motorway the steering buttons are there with assisted steering too: a press goes over a lane.)
    document.body.classList.toggle('lanes',!!place.motorway);
    document.body.classList.toggle('decision',!!decision);if(!decision)document.body.classList.remove('deciding');
    runtime.runner.drivenForLearner=!!decision;
    attachRunner();
    visitDrive=driveKind(scenarioId);
    if(!session.to('running'))return;
    visits.drive('start',scenarioId,{kind:visitDrive});
    resetAttempt();
    driveKindNow={mock:scenario.rubricId==='mock-test',asks:!!decision,seed:routeSeed??Math.floor(Math.random()*1e9)};
    settleConditions();showCredit();
    byId('paused-title').textContent=scenario.title;
    clock.resume();
    events.emit('session.started',{locationId:place.id,scenarioId,quality:quality.id,conditions:conditionsName(conditions),variant:runtime.variant?.id??null,guidance:!!scenario.guide&&showGuide,
      controlMode:options.familiarisation?'phone-viewer-familiarisation':controlMode(),scored:!options.familiarisation});
    events.emit('assist.changed',{enabled:steeringNow()==='assist'&&!!runtime.assist,steering:steeringNow()});
    canvas.focus();
  };
  // Real streets (traffic, people, lights to set up) take a moment: the loading screen first. The small practice
  // streets start at once.
  // (Its clock held until the picture has settled.)
  const startSettled=async(id:string)=>{
    start(id);
    if(!sharpness||session.state!=='running')return;
    clock.hold('settling');
    try{await settleSharpness()}finally{clock.hold('settling',false)}
  };
  /** (A place whose map did not come has been said where it was opened, `preview`; a session taken for it is given back.) */
  const notDriven=(e:unknown)=>{if(!(e instanceof NotArrived))failed(e)};
  const startShowing=async(id:string):Promise<void>=>{
    // (The moving cars, buses and the learner's car: usually loaded long before, while the home screen was up.)
    if(!drivingModelsReady)await withLoading('Starting…',async()=>{await drivingModels});
    const sc=scenarios.get(id);
    if(placeLoading){const waiting=placeLoading;await waiting;return startShowing(id)}
    if(sc&&(locations.get(sc.locationId)?.streetParking??0)>0)await withLoading('Starting…',async rep=>{
      await loadLocation(sc.locationId,rep,0,40,onDecisionPlace(sc));
      await rep(45,'Traffic, people, lights and your route');
      await startSettled(id);
    });
    else if(sharpness)await withLoading('Starting…',()=>startSettled(id));
    else start(id);
  };
  /** A drive that uses a session: started only once the session is taken; given back if it fails to load. */
  const startPaid=async(id:string)=>{
    const drive=await paidAccess.begin(driveMode,id,()=>byId('start-practice').click());
    if(drive===false)return;
    try{await startShowing(id)}catch(e){paidAccess.report(drive,'failed');throw e}
    paidAccess.report(drive,session.state==='running'?'loaded':'failed');
    if(session.state==='running')paidDrive=drive;
  };
  let startingPaid=false;
  // Drives are in landscape: turned there where the phone allows it (from the tap that starts them).
  for(const id of ['start-practice','start-intro'])byId(id).addEventListener('click',()=>void preferLandscape(),true);
  byId('start-practice').addEventListener('click',()=>{
    if(!chosen||startingPaid)return;
    startingPaid=true;
    // (Answered at once: the session is taken on the server before anything else shows.)
    startButton.classList.add('working');startButton.setAttribute('aria-busy','true');
    void startPaid(chosen.scenario).catch(notDriven).finally(()=>{startingPaid=false;startButton.classList.remove('working');startButton.removeAttribute('aria-busy')});
  });
  byId('start-intro').addEventListener('click',()=>{if(chosen?.intro)void startShowing(chosen.intro).catch(notDriven)});
  // Watch (a bay park's briefing): the drill starts as usual, the sim parking first, then the learner.
  let viaWatch=false;
  byId('start-practice').addEventListener('click',()=>{if(!viaWatch)watchNext=false},true);
  byId('start-watch').addEventListener('click',()=>{watchNext=true;viaWatch=true;try{startButton.click()}finally{viaWatch=false}});

  const soundButton=byId<HTMLButtonElement>('hud-sound');
  const musicButton=byId<HTMLButtonElement>('music-toggle');
  const showMusic=()=>{
    const on=music.on&&!sound.muted;
    musicButton.setAttribute('aria-pressed',String(on));
    musicButton.setAttribute('aria-label',on?'Music on. Tap to turn off':'Music off. Tap to turn on');
    musicButton.querySelector('span')!.textContent=on?'Music on':'Music off';
  };
  const showSound=()=>{
    soundButton.setAttribute('aria-pressed',String(!sound.muted));soundButton.setAttribute('aria-label',sound.muted?'Sound off. Tap to turn on':'Sound on. Tap to mute');
    music.set({muted:sound.muted});showMusic();
  };
  // The examiner's voice follows the sound button (directions are still shown on screen).
  const muteVoice=()=>{examinerVoice.muted=sound.muted;if(sound.muted)examinerVoice.stop()};
  muteVoice();
  soundButton.addEventListener('click',()=>{sound.setMuted(!sound.muted);showSound();muteVoice()});
  // (Music asked for while all sound is off: the sound comes back on with it.)
  musicButton.addEventListener('click',()=>{
    if(sound.muted){sound.setMuted(false);muteVoice();music.setOn(true)}
    else music.setOn(!music.on);
    showSound();
  });
  showSound();
  const pause=()=>{
    if(!session.to('paused'))return;
    // (Staging admins: Start at, on a Scenarios run only.)
    byId('pause-from').hidden=!(decision&&runtime?.scenario.id===decision.scenarioId&&document.body.classList.contains('staging-admin')&&byId('pause-from').childElementCount);
    examinerVoice.stop();
    controlsPanel.open(false);
    clock.pause();
    input.clear();
    clearHeldButtons();
    forwardView();
    events.emit('session.paused');
  };
  const resume=()=>{
    if(!session.to('running'))return;
    input.clear();
    clock.resume();
    // (Paused during a look at a question: back to the question's picture.)
    if(decision?.frozen&&decisionFrame){clearTimeout(lookTimer);showFrame(decisionPanel.asked?COMMIT_FRAME:decisionFrame)}
    events.emit('session.resumed');
    canvas.focus();
  };
  const restart=()=>{
    if(session.state!=='running'&&session.state!=='paused'&&session.state!=='finished')return;
    const wasPaused=session.state==='paused',wasFinished=session.state==='finished';
    // Practising a decision challenge again (from its results) is part of the test it came from.
    if(wasFinished&&decision&&decision.practice!==null)return practiseDecision(decision.practice);
    if(decision)decision.practice=null;
    // Trying again once a drive has ended is a new drive (starting over part-way is not).
    if(wasFinished&&paidAccess.gate&&runtime&&!parkedOnly()){
      const scenario=runtime.scenario.id;
      void paidAccess.begin(driveMode,scenario).then(drive=>{
        if(drive===false||session.state!=='finished')return;
        paidDrive=drive;
        resetAttempt();
        events.emit('session.reset',{variant:runtime?.variant?.id??null});
        session.to('running');clock.resume();canvas.focus();
        paidAccess.report(drive,'loaded');
      }).catch(failed);
      return;
    }
    resetAttempt();
    events.emit('session.reset',{variant:runtime?.variant?.id??null});
    if(wasPaused){resume();tipText='';tipTimer=window.setTimeout(()=>showTip(),1500)}
    else if(wasFinished){session.to('running');clock.resume();canvas.focus()}
  };
  /** Voluntary exit: results show what happened so far, marked as exited. */
  const endAttempt=()=>{
    if(session.state!=='paused'||!runtime)return;
    session.to('running');
    // Done only when driven for its whole length (a free drive's minute and a half): ended sooner, it was left part-way.
    const enough=runtime.scenario.end.completeAfterSeconds;
    runtime.runner.finish(enough!==undefined&&runtime.runner.elapsed>=enough?'completed':'abandoned');
  };
  const backToMenu=()=>{
    if(session.state!=='finished'&&session.state!=='paused')return;
    clock.pause();
    session.to('ready');
    showExercise(null);
  };
  const onAction=(action:InputAction)=>{
    if(action==='pause')return session.state==='running'?pause():session.state==='paused'?resume():undefined;
    if(action==='reset')return restart();
    if(session.state!=='running')return;
    if(action==='recentre'){forwardView();xr.recentre();if(viewer.active)headTracker.recentre()}
    else if(action==='gear'){if(!runtime?.scenario.stationary)setGear(!input.reverse)}
    else if(action==='horn')pressControl('horn');
    else if(action==='lights')pressControl('dipped');
    else vehicle.toggleIndicator(action==='indicator-left'?'left':'right',clock.time);
  };
  /** Drive or Reverse: the switch beside the pedals (or X). Go then moves the car that way. */
  const gearButton=byId<HTMLButtonElement>('gear-toggle');
  const setGear=(reverse:boolean)=>{
    input.reverse=reverse;
    gearButton.setAttribute('aria-pressed',String(reverse));
    gearButton.setAttribute('aria-label',reverse?'Gear: reverse. Tap for drive':'Gear: drive. Tap for reverse');
    document.body.classList.toggle('reverse',reverse);
    events.emit('vehicle.gear.changed',{gear:reverse?'reverse':'drive'});
  };
  gearButton.addEventListener('pointerdown',event=>{event.preventDefault();onAction('gear')});
  // In the phone viewer, keys act only through the controller check's bindings (so nothing acts twice).
  input.onAction=action=>{if(!viewer.active)onAction(action)};

  byId('resume-button').addEventListener('click',resume);
  byId('restart-button').addEventListener('click',restart);
  byId('end-button').addEventListener('click',endAttempt);
  byId('retry-button').addEventListener('click',restart);
  byId('menu-button').addEventListener('click',backToMenu);
  byId('next-button').addEventListener('click',()=>{
    const next=runtime?.scenario.next;
    if(session.state!=='finished')return;
    if(!next){
      if(resultsRoute){const r=resultsRoute;session.to('ready');void openRoute(r)}
      else if(resultsNext){session.to('ready');void openItem(resultsNext,'Learn')}
      return;
    }
    session.to('ready');
    const key=Object.keys(EXERCISES).find(k=>EXERCISES[k]!.scenario===next.scenarioId);
    showExercise(key??null);
  });
  byId('hud-pause').addEventListener('click',pause);
  byId('hud-ind-left').addEventListener('click',()=>onAction('indicator-left'));
  byId('hud-ind-right').addEventListener('click',()=>onAction('indicator-right'));
  // On a mock test the Task button says the examiner's last direction again (and shows it).
  byId('hud-task-toggle').addEventListener('click',()=>{if(runtime?.examiner?.lastSaid){runtime.examiner.repeat();hud.setTask(runtime.examiner.lastSaid)}else hud.toggleTask()});
  byId('hud-tilt-centre').addEventListener('click',()=>tilt.calibrate());
  for(const button of document.querySelectorAll<HTMLButtonElement>('[data-hold]')){
    const control=button.dataset.hold as 'throttle'|'brake'|'left'|'right';
    const set=(down:boolean)=>(event:Event)=>{
      event.preventDefault();
      // Go does nothing in exercises where the car stays parked.
      if(control==='throttle'&&runtime?.scenario.stationary)down=false;
      input.setVirtual(control,down);
      button.classList.toggle('held',down);
    };
    button.addEventListener('pointerdown',set(true));
    for(const type of ['pointerup','pointerleave','pointercancel','lostpointercapture'])button.addEventListener(type,set(false));
  }
  for(const button of document.querySelectorAll<HTMLButtonElement>('[data-view]')){
    const view=button.dataset.view as ViewTarget|'forward';
    button.addEventListener('pointerdown',event=>{event.preventDefault();selectView(view)});
  }
  // Losing focus releases every held control (KeyboardInput also clears its state).
  window.addEventListener('blur',clearHeldButtons);
  // iOS: a long press on a control must not start a text selection or the Copy/Look Up menu.
  for(const type of ['contextmenu','selectstart'])byId('hud').addEventListener(type,event=>event.preventDefault());
  byId('touch-controls').hidden=false;
  document.body.classList.toggle('phone',quality.id==='phone');

  // A hidden tab pauses; losing focus clears held controls (KeyboardInput).
  /** The phone took over (the page hidden, an alarm or a call): the drive pauses and waits to be resumed deliberately. */
  const interrupted=(reason:string)=>{
    // In the headset this also drops any held acceleration.
    if(viewer.active)viewerPause(reason);
    else if(session.state==='running')pause();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupted('The page was hidden')});
  // An alarm or a call on iPhone can leave the page showing but take its sound (and the screen's touches).
  sound.onInterrupted=()=>interrupted('The phone interrupted (an alarm or a call)');
  // On a phone, losing focus to the system (a call screen, an alarm, Control Centre) pauses too.
  if(quality.id==='phone')window.addEventListener('blur',()=>interrupted('The phone interrupted'));

  // Seated VR for a WebXR headset (desktop). Phone-viewer VR is a separate feasibility task.
  const xrSupport=await detectXr();
  const xrButton=byId<HTMLButtonElement>('xr-button');
  xrButton.hidden=!xrSupport.available;
  /** Taken out of the headset for the Pause menu or the results: going on from there goes back into it. */
  let backToHeadset=false;
  /** (From the tap itself: a browser enters a headset only from one. The drive waits for the picture.) */
  const enterHeadset=async()=>{
    backToHeadset=false;
    clock.hold('entering');
    try{await xr.enter()}
    catch(error){hud.setStatus(`VR could not start: ${(error as Error).message}`)}
    finally{clock.hold('entering',false)}
  };
  xrButton.addEventListener('click',()=>{
    if(startingPaid)return;
    startingPaid=true;
    showExercise('zebra');
    // (A drive like any other: the same check as Start, and counted once it is completed.)
    void startPaid('crossing-restricted-view').then(()=>{if(session.state==='running')return enterHeadset()}).catch(notDriven).finally(()=>{startingPaid=false});
  });
  for(const id of ['resume-button','restart-button','retry-button'])byId(id).addEventListener('click',()=>{if(backToHeadset)void enterHeadset()});
  // (The Pause menu and the results are on the page, which cannot be seen in the headset: out to them.)
  session.onChange(state=>{
    if(state==='ready')backToHeadset=false;
    else if(state!=='running'&&xr.wanted){backToHeadset=state!=='error';void xr.exit()}
  });
  xr.onExit=()=>{if(session.state==='running'){pause();backToHeadset=false}};
  // (Held, not paused: the Pause menu cannot be seen in a headset. The drive goes on when the learner is back.)
  xr.onAway=away=>{clock.hold('away',away);if(away)sound.hush()};

  // ---- About this build ----
  const openAbout=()=>{
    byId('about-branch').textContent=__BUILD_BRANCH__;
    byId('about-commit').textContent=__BUILD_COMMIT__;
    byId('about-built').textContent=__BUILD_TIME__;
    byId('about-quality').textContent=`${quality.id} (render scale 1/${engine.getHardwareScalingLevel()}, ${engine.getRenderWidth()}×${engine.getRenderHeight()} px)`;
    const p=perf.stats();
    byId('about-perf').textContent=p.frames?`${p.averageFps.toFixed(0)} fps average, ${p.p95Ms.toFixed(0)} ms at the 95th percentile, over the last ${p.frames} frames`:'start an exercise to measure';
    byId('about-models').textContent=[
      roadUserCars.length?`${roadUserCars.map(m=>m.spec.id).join(' and ')} (asset Batch B) for other cars`:'simple car shapes (model not loaded)',
      busModels.single||busModels.double?`buses (asset Batch A): ${[singleDecker&&'single-decker',doubleDecker&&'double-decker'].filter(Boolean).join(' and ')}`:'drawn buses (models not loaded)',
      streetModels?.available.length?`street furniture (asset Batch A): ${streetModels.available.join(', ')}`:'drawn street furniture',
      animatedPeople?`animated people (owner's Tripo characters): ${animatedPeople.capacity} copies, used near the car and for exercise pedestrians`:'drawn people (animated models not loaded yet)',
      props.available.size?`scenery: ${[...props.available].map(id=>PROP_ASSETS[id]?.storage==='private'?`${id} (licensed, private)`:id).join(', ')}`:'no scenery models in this build'
    ].join('; ');
    byId('about-mirrors').textContent=`${mirrors.filter(m=>m.isActive).length} of 3 rendering now; ${quality.mirrorResolution} px, every ${quality.mirrorUpdateInterval} frame${quality.mirrorUpdateInterval===1?'':'s'} (every frame for the mirror you are looking at)`;
    byId('screen-about').hidden=false;
  };
  byId('about-open').addEventListener('click',openAbout);
  byId('about-open-paused').addEventListener('click',openAbout);
  byId('about-close').addEventListener('click',()=>{byId('screen-about').hidden=true});

  const hudWheel=byId('hud-wheel');
  const hudTiltState=byId('hud-tilt-state');
  let mirrorsOn=true;
  /** Diagnostics: render every mirror every frame, seen or not (to measure what each mirror shows). */
  let allMirrorsLive=false;
  let glance=FORWARD_GLANCE;
  // The car's body on its springs (cockpit/bodyMotion.ts): the cabin and the driver's view tip and lean together, so
  // the world outside moves, not the dashboard. Not in a headset (the view must follow the head alone).
  const BODY_KEY='dp-body-motion';
  const body=new BodyMotion();
  const bodyToggle=byId<HTMLInputElement>('body-toggle');
  bodyToggle.checked=(()=>{try{return localStorage.getItem(BODY_KEY)!=='off'}catch{return true}})();
  bodyToggle.addEventListener('change',()=>{try{localStorage.setItem(BODY_KEY,bodyToggle.checked?'on':'off')}catch{/* this visit only */}body.reset()});
  const tiltM=new Matrix(),tiltQ=new Quaternion();
  // Behind-the-car view: a camera following the car, for getting a feel for its position on the road. Not a driver's
  // view: the head (and so observations) stays in the driver's seat, and the results say how long it was used.
  let stillView:{eye:{x:number;y:number;z:number};look:{x:number;y:number;z:number};fov:number}|null=null;
  /** Vehicles of a still picture's own (tools/stills): each the model and colour it names, whatever traffic the drive has. */
  interface StillCar{id:string;kind:CarModelId|WorkId|'bus-single'|'bus-double'|'cyclist'|'motorbike';colour:string;/** A van's or a lorry's colours. */look?:number;x:number;z:number;heading:number;signal:'left'|'right'|'off'}
  let stillVisuals:Array<{update():void;dispose():void}>=[],stillTick:(()=>void)|null=null;
  const stillModels=new Map<CarModelId,Promise<CarModel|null>>();
  const showStillCars=async(list:readonly StillCar[]):Promise<void>=>{
    stillTick?.();stillTick=null;for(const v of stillVisuals)v.dispose();stillVisuals=[];
    const models=await Promise.all(list.map(c=>c.kind in CAR_MODELS?stillModels.get(c.kind as CarModelId)??stillModels.set(c.kind as CarModelId,CarModel.load(scene,CAR_MODELS[c.kind as CarModelId])).get(c.kind as CarModelId)!:null));
    const lamps={time:()=>0,speed:()=>8,simTime:()=>clock.time,lightsOn:roadLightsOn},on=()=>true;
    stillVisuals=list.map((c,i)=>{
      const pose={position:{x:c.x,y:0,z:c.z},heading:c.heading},at=()=>pose;
      if(c.kind==='bus-single'||c.kind==='bus-double')return busVisual(scene,{id:c.id,pose,visible:true,indicating:c.signal,def:{colour:c.colour}},BUS_SIZE,lamps,busModels[c.kind==='bus-double'?'double':'single']);
      if(c.kind==='cyclist')return cyclistVisual(scene,c.id,c.colour,at,on,()=>cyclistModels,()=>vehicleVisual(scene,c.id,c.colour,at,'cyclist',on));
      if(c.kind==='motorbike')return motorbikeVisual(scene,c.id,at,on,packModels.motorbike);
      if(c.kind in WORK)return workVisual(scene,work,c.id,c.kind as WorkId,()=>c.look??0,at,on,{side:()=>c.signal,...lamps},roadUserCars);
      return vehicleVisual(scene,c.id,c.colour,at,'car',on,models[i]!,parkedSize(CAR_MODELS[c.kind as CarModelId]).length,{side:()=>c.signal,...lamps});
    });
    const seen=scene.onBeforeRenderObservable.add(()=>{for(const v of stillVisuals)v.update()});
    stillTick=()=>{scene.onBeforeRenderObservable.remove(seen)};
  };
  let behind=false,behindSeconds=0;
  /** Where the behind-the-car camera is on its circle round the car (radians: 0 straight behind; height angle). */
  const orbit={yaw:0,pitch:Math.atan2(BEHIND_EYE.y,BEHIND_EYE.z)};
  const ORBIT_SENSITIVITY=.008;
  const behindButton=byId('hud-behind');
  /** A bay parking drill: the behind view starts raised (the bays round the car in view). */
  const bayDrill=()=>!!runtime?.examiner&&runtime.scenario.rubricId==='lesson'&&!!chosenManoeuvre&&isBayPark(chosenManoeuvre)&&!runtime.familiarisation;
  const BAY_PITCH=degToRad(48);
  /** The raised view of a bay park, framed on the car and the bay. */
  const bayFraming=new BayFraming();
  /** `keep`: back from a look round, as the learner left it (their own swing round kept). */
  const setBehind=(on:boolean,keep=false)=>{
    behind=on;
    camera.minZ=nearPlane(on);
    if(on){bayFraming.reset();roomBehind.reset();if(!keep){orbit.yaw=0;orbit.pitch=bayDrill()?BAY_PITCH:Math.atan2(BEHIND_EYE.y,BEHIND_EYE.z)}}
    behindButton.setAttribute('aria-pressed',String(on));
    document.body.classList.toggle('behind',on);
    behindButton.setAttribute('aria-label',on?'Camera: back to the driver\'s seat':'Camera: switch to behind the car');
    if(on)behindLabel();
    else{byId('hud-view-label').classList.remove('behind');showView(heldView??'forward')}
  };
  function behindLabel(){const label=byId('hud-view-label');label.textContent='View: Behind the car (drag to look all round; not a driver\'s view)';label.classList.add('behind');label.classList.remove('forward')}
  // Scenarios are driven seen from behind the car (the owner's choice) unless the learner chose the driver's seat
  // (remembered). The marking is the same either way. Its paused decisions keep their own pictures; after one, the
  // drive goes back to the view chosen.
  const DECISION_VIEW_KEY='dp-decision-view';
  let decisionBehind=(()=>{try{return localStorage.getItem(DECISION_VIEW_KEY)!=='seat'}catch{return true}})();
  const toggleView=()=>{
    if(decision?.frozen)return;
    setBehind(!behind);
    if(decision){decisionBehind=behind;try{localStorage.setItem(DECISION_VIEW_KEY,behind?'behind':'seat')}catch{/* this visit only */}}
  };
  behindButton.addEventListener('click',()=>{if(session.state==='running'&&!viewer.active)toggleView()});
  const raisedView=()=>{if(!viewer.active&&!xr.active)setBehind(true)};
  // The live reading while parking in a bay: the gaps to its side lines and the angle, green within tolerance.
  const bayChip=byId('hud-bay');
  const showBayReading=()=>{
    const m=session.state==='running'?runtime?.examiner?.manoeuvre:null;
    bayHighlight.update(vehicle.state.position,m?.phase??'');
    const fit=m?.bay&&bayHighlight.enabled?m.fit():null;
    // (Once the car's end is near the bay's open end: further off, the gaps say nothing yet.)
    const on=!!fit&&fit.inside>-3;
    if(bayChip.hidden===on)bayChip.hidden=!on;
    if(!on)return;
    const r=bayReading(fit!);
    if(bayChip.textContent!==r.text)bayChip.textContent=r.text;
    bayChip.classList.toggle('good',r.good);
  };
  // The instructor's reference point for the moment (bay parks): marked in the world, its cue on screen.
  const refChip=byId('hud-ref');
  let bayRefNow:BayRef|null=null;
  const showBayReference=()=>{
    const m=session.state==='running'&&bayDrill()?runtime?.examiner?.manoeuvre:null,fit=m?.bay&&bayHighlight.enabled?m.fit():null;
    const v=vehicle.state;
    bayRefNow=m&&fit&&(m.kind==='forward-bay'||m.kind==='reverse-bay')?bayReference(m.kind,m.phase,m.bay!,m.along,{x:v.position.x,z:v.position.z,heading:v.heading},fit):null;
    const now=performance.now()/1000;
    bayRefs.show(bayRefNow,now);bayRefs.update(now,camera.position);
    if(refChip.hidden===!!bayRefNow)refChip.hidden=!bayRefNow;
    if(bayRefNow&&refChip.textContent!==bayRefNow.cue)refChip.textContent=bayRefNow.cue;
  };
  // ---- Watch: the sim drives a model bay park, then hands over ----
  /** A glance (one view, from Watch) held until this simulation time. */
  let glanceUntil=-1;
  const endGlance=()=>{glanceUntil=-1;forwardView();if(behind)behindLabel()};
  const handOver=()=>{
    watchOver=false;
    if(!watching||session.state!=='running')return;
    watching=null;
    examinerVoice.stop();endSweep(false);
    resetAttempt();
    events.emit('session.reset',{variant:runtime?.variant?.id??null});
    // ("Your turn": shown, not spoken: no recording of it.)
    const turn=byId('hud-turn');turn.hidden=false;
    clearTimeout(turnTimer);turnTimer=window.setTimeout(()=>{turn.hidden=true},2200);
    canvas.focus();
  };
  let turnTimer=0;
  byId('watch-skip').addEventListener('click',handOver);
  /** Each simulation step while watching: the model driver's pedals, gear and looks. Finished (or cut short), it
   * hands over after the frame's steps (watchOver). */
  const driveWatch=()=>{
    if(!watching||watchOver||session.state!=='running'||!runtime)return;
    const m=runtime.examiner?.manoeuvre??null,kind=chosenManoeuvre;
    if(runtime.examiner?.phase==='stopping'||kind!=='forward-bay'&&kind!=='reverse-bay'){watchOut={throttle:0,brake:1};watchOver=true;return}
    const v=vehicle.state,at={x:v.position.x,z:v.position.z,heading:v.heading},t=clock.time;
    if(glanceUntil>=0&&t>=glanceUntil)endGlance();
    const mirrorPast=m?.bay?mirrorToLine(kind,m.phase,m.bay,m.along,at):null;
    watchOut=watching.update({kind,phase:m?.phase??'',fit:m?.bay?m.fit():null,mirrorPast,speed:v.speed,gear:input.reverse?'reverse':'drive',t,looking:sweeping||glanceUntil>=0,side:m?.bay?baySide(m.along):'left'});
    if(watchOut.gear)setGear(watchOut.gear==='reverse');
    if(watchOut.look==='all-round'){if(!sweeping)lookAround()}
    else if(watchOut.look){holdView(watchOut.look,'touch');glanceUntil=t+.8}
    if(watchOut.done)watchOver=true;
  };
  // Watch at double speed (the learner's choice, remembered on this device): the whole model park, looks included.
  const WATCH_SPEED_KEY='dp-watch-speed';
  watchFast=(()=>{try{return localStorage.getItem(WATCH_SPEED_KEY)==='2'}catch{return false}})();
  const speedButton=byId('watch-speed');
  const showWatchSpeed=()=>{speedButton.setAttribute('aria-pressed',String(watchFast));speedButton.setAttribute('aria-label',watchFast?'Watch at normal speed':'Watch at double speed')};
  showWatchSpeed();
  speedButton.addEventListener('click',()=>{
    watchFast=!watchFast;showWatchSpeed();
    try{localStorage.setItem(WATCH_SPEED_KEY,watchFast?'2':'1')}catch{/* this visit only */}
    canvas.focus();
  });
  // ---- Decision mock test: camera, the paused decision, practice ----
  /** The behind-the-car camera turning to a framing (radians), over a moment. */
  let cameraAim:{yaw:number;pitch:number;until:number}|null=null;
  const DEFAULT_PITCH=Math.atan2(BEHIND_EYE.y,BEHIND_EYE.z);
  const aimCamera=(yawDeg:number,pitchDeg:number|null,shift=0,at:Shot|null=null)=>{shot=at;if(at)lastShot=at;cameraAim={yaw:degToRad(yawDeg),pitch:pitchDeg===null?DEFAULT_PITCH:degToRad(pitchDeg),until:performance.now()+900};cameraShift=shift};
  /** Where the behind camera looks, beside the car (metres right; negative: left), to bring a junction's far side
   * into view clear of the decision panel. */
  let cameraShift=0,shiftNow=0;
  /** The picture at a question with a road user in it (decision/framing.ts); how far the camera has come to it (0 to 1). */
  let shot:Shot|null=null,lastShot:Shot|null=null,shotNow=0;
  /** What the picture is taken without (framing.ts leaveOut), and what is not drawn now: only while it stands still for a question. */
  let shotOut:LeftOut=NONE;
  const showLeftOut=()=>{
    const out=shot&&behind&&decision?.frozen&&session.state==='running'?shotOut:NONE;
    if(out===leftOut)return;
    leftOut=out;streets?.leaveOut(out);woods?.leaveOut(out);lights?.leaveOut(out);signage?.leaveOut(out);
  };
  /** The framing of the decision paused at (the camera goes back to it after a look). */
  let decisionFrame:Frame|null=null;
  /** The camera for the question in hand, with the car and the road user it is about clear of the panel and the buttons
   * along the top. Null: nobody is in it, or no camera shows both; the place's own framing does. */
  const questionShot=(frame:Frame):Shot|null=>{
    const s=decision?.runner.subject();
    if(!s)return null;
    const w=canvas.clientWidth,h=canvas.clientHeight,panel=byId('decision-panel').getBoundingClientRect(),free:Free={left:-1,right:1,bottom:-1,top:1-2*QUESTION_TOP/h};
    // (Under the picture on an upright phone, and taller once it explains; beside it otherwise.)
    if(panel.width>w*.6)free.bottom=1-2*Math.min(panel.top/h,.45);
    else if(panel.left<w/2)free.left=2*panel.right/w-1;
    else free.right=2*panel.left/w-1;
    // (And who and what stands about: people, the cars parked and passing, the route's own.)
    const standing=[...crowd.map(p=>({...personPose(p,clock.time),out:personId(p.id),...(isWith(p)?{halfWidth:GOES[p.with].half,halfLength:GOES[p.with].ahead}:{halfWidth:.25,halfLength:.25}),height:1.75})),...kerbCars.map(c=>({...c,height:c.height??1.5})),
      ...(runtime?.traffic?.cars??[]).filter(c=>c.visible).map(c=>({x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,halfWidth:c.halfWidth,halfLength:c.halfLength,height:heightOf(c)})),
      ...(runtime?.buses??[]).filter(b=>b.visible).map(b=>({x:b.pose.position.x,z:b.pose.position.z,heading:b.pose.heading,halfWidth:BUS_SIZE.halfWidth,halfLength:BUS_SIZE.halfLength,height:BUS_TALL})),
      ...(runtime?.passers??[]).filter(p=>p.present).map(p=>({x:p.pose.position.x,z:p.pose.position.z,heading:p.pose.heading,halfWidth:p.size.halfWidth,halfLength:p.size.halfLength,height:p.def.body==='bus'?BUS_TALL:1.65}))];
    const seen=fromCar(vehicle.state,s,[...tall,...lightsInTheWay(lightPoles),...inTheWay(standing)]);
    const lens={halfAcross:HORIZONTAL_FOV/2,halfUp:Math.atan(Math.tan(HORIZONTAL_FOV/2)*h/w)},at=frameQuestion(frame,seen.subject,free,lens,seen.tall,bareRound(place,vehicle.state));
    shotOut=at?leaveOut(at,seen.subject,free,lens,seen.tall):NONE;
    return at;
  };
  /** The framing of a decision: from behind the car, turned and raised. */
  const showFrame=(frame:Frame)=>{
    forwardView();
    if(!behind)setBehind(true);
    const at=frame===decisionFrame||frame===COMMIT_FRAME?questionShot(frame):null;
    aimCamera(at?.yaw??frame.yaw,at?.pitch??frame.pitch,frame.shift,at);
  };
  /** The view while the mock test drives on: the driver's seat, or behind the car if chosen. */
  const driveView=()=>{forwardView();setBehind(decisionBehind);if(decisionBehind)aimCamera(0,null)};
  /** The picture while the lane and signal are chosen: from above and behind, the approach's lanes in view. */
  const COMMIT_FRAME:Frame={yaw:0,pitch:58,high:35};
  /** The camera behind the car as the driver looks right and left before going on by itself (degrees). */
  const LOOK_ROUND=38;
  let lookTimer=0;
  /** The decision panel put away, with its picture and the look it was holding. */
  const clearDecisionPanel=()=>{clearTimeout(lookTimer);decisionFrame=null;decisionPanel.hide()};
  /** An observation pressed while paused: the camera turns to what it sees (or the mirror view), then back. */
  const decisionLook=(action:string)=>{
    const look=ACTION_LOOK[action];
    if(!look||!decision)return;
    clearTimeout(lookTimer);
    // Looking either way: from the driver's seat, the head turned that way (as at a junction); mirrors and
    // shoulders as their view buttons show them.
    setBehind(false);
    if(look==='right'||look==='left')head.hold(head.aimAt({x:look==='right'?6:-6,y:1.1,z:-2.5}));
    else holdView(look,'touch');
    lookTimer=window.setTimeout(()=>{
      if(!decision||session.state!=='running')return;
      if(decisionFrame)showFrame(decisionFrame);else driveView();
    },1700);
  };
  // The gap at a decision, on the road user it is about: the seconds until it reaches the car's way.
  const gapLabelEl=document.getElementById('gap-label')!;
  /** Kept this far in from the sides and the bottom, and below the buttons along the top (CSS pixels). */
  const GAP_EDGE=48,GAP_TOP=96;
  /** Half how wide the label is, and how high, about. */
  const GAP_HALF=36,GAP_HIGH=32;
  let gapShown:JudgedGap|null=null;
  const showGap=()=>{
    const g=decision&&runtime?.scenario.id===decision.scenarioId&&session.state==='running'&&!decisionPanel.asked?decision.runner.judged():null;
    const p=g?runtime?.passers.find(x=>x.id===g.id):undefined;
    gapShown=null;
    if(!g||!p){if(!gapLabelEl.hidden)gapLabelEl.hidden=true;return}
    const at=p.pose.position,viewport=camera.viewport.toGlobal(engine.getRenderWidth(),engine.getRenderHeight()),ratio=canvas.clientWidth/engine.getRenderWidth();
    const v=Vector3.Project(new Vector3(at.x,groundAt(at.x,at.z)+(p.def.body==='car'?1.75:2.05),at.z),Matrix.IdentityReadOnly,scene.getTransformMatrix(),viewport);
    const w=canvas.clientWidth,h=canvas.clientHeight,behindCamera=v.z<0||v.z>1;
    let x=v.x*ratio,y=v.y*ratio-16;
    // (On the screen but near its top: the label is kept clear of the buttons there, over the road user.)
    if(!behindCamera&&y>-GAP_EDGE&&y<GAP_TOP)y=GAP_TOP;
    const off=behindCamera||x<GAP_EDGE||x>w-GAP_EDGE||y<GAP_TOP||y>h-GAP_EDGE;
    // (Out of view: pinned to the edge of the screen on that side, pointing the way to look.)
    if(off){
      // (Behind the camera the projection is mirrored through the middle of the screen.)
      let dx=x-w/2,dy=y-h/2;
      if(behindCamera){dx=-dx;dy=-dy}
      const k=Math.min((w/2-GAP_EDGE)/Math.max(1,Math.abs(dx)),(h/2-GAP_TOP)/Math.max(1,Math.abs(dy)),behindCamera?Infinity:1);
      x=w/2+dx*k;y=Math.max(GAP_TOP,Math.min(h-GAP_EDGE,h/2+dy*k));
    }
    // (Nor over the spoken line, at the top as well: under the road user then, or under the line where it is off the screen. Brentwood 1's lights.)
    const line=byId('hud-task').hidden?null:byId('hud-task').getBoundingClientRect(),over=!!line&&line.height>0&&x+GAP_HALF>line.left&&x-GAP_HALF<line.right&&y-GAP_HIGH<line.bottom+4;
    if(over){
      const foot=off?null:Vector3.Project(new Vector3(at.x,groundAt(at.x,at.z),at.z),Matrix.IdentityReadOnly,scene.getTransformMatrix(),viewport);
      y=Math.max(line.bottom+4,foot?foot.y*ratio+16:0)+GAP_HIGH;
    }
    gapLabelEl.classList.toggle('under',over&&!off);
    gapShown=g;
    gapLabelEl.textContent=off?`${x<w/2?'◂ ':''}${gapLabel(g.seconds)}${x<w/2?'':' ▸'}`:gapLabel(g.seconds);
    gapLabelEl.classList.toggle('off',off);
    gapLabelEl.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`;
    gapLabelEl.hidden=false;
  };
  // The places to stop, marked A, B, C on the road while a pull-up is paused (the stage's spots).
  const spotPinsEl=document.getElementById('spot-pins')!;
  const spotPins:HTMLDivElement[]=[];
  const showSpots=()=>{
    const at=decision&&runtime?.scenario.id===decision.scenarioId&&session.state==='running'&&decision.runner.state==='paused'?decision.runner.current:null;
    const spots=at?at.challenge.place[at.stage.id]?.spots??[]:[];
    while(spotPins.length<spots.length){const el=document.createElement('div');el.className='spot-pin';el.textContent=String.fromCharCode(65+spotPins.length);spotPinsEl.appendChild(el);spotPins.push(el)}
    // (The instruction is on the panel too: its line along the top would cover the far places.)
    // (And lights far off that have just changed: upright, it was over the very lamp.)
    const clearTop=spots.length>0||isAmber(at?.challenge.place[at.stage.id]?.lights);
    if(document.body.classList.contains('spots')!==clearTop)document.body.classList.toggle('spots',clearTop);
    const viewport=spots.length?camera.viewport.toGlobal(engine.getRenderWidth(),engine.getRenderHeight()):null,ratio=canvas.clientWidth/engine.getRenderWidth();
    spotPins.forEach((el,i)=>{
      const s=spots[i];
      if(!s||!viewport){if(!el.hidden)el.hidden=true;return}
      const v=Vector3.Project(new Vector3(s.x,groundAt(s.x,s.z)+.2,s.z),Matrix.IdentityReadOnly,scene.getTransformMatrix(),viewport);
      const out=v.z<0||v.z>1;
      el.hidden=out;
      if(!out)el.style.transform=`translate(${Math.round(v.x*ratio)}px,${Math.round(v.y*ratio)}px) translate(-50%,calc(-100% - 18px))`;
    });
  };
  const decisionPanel=new DecisionPanel({
    look:decisionLook,
    replay:instruction=>examinerVoice.say(instruction,true),
    submit:sequence=>decision?decision.runner.submit(sequence):null,
    gap:()=>decision?.runner.lastGap??null,
    continue:()=>decision?.runner.continue(),
    commitFor:at=>{
      // (Lights changed too late to stop: the car is signalling already, and there is no plan left to make.)
      if(!decision||at.challenge.stages[0]?.id!==at.stage.id||at.place.lights==='late-amber')return null;
      const first=at.challenge.place[at.challenge.stages[0]!.id]!.pause.at;
      const taken=laneTaken(place,decision.route,at.challenge),lanes=at.challenge.lanes??approachLanes(place,decision.runner.path,first);
      // (In a lane between two, by the map's arrows: neither the left nor the right is the answer, so it is not asked.)
      const commit=commitFor(at.challenge.title,at.challenge.turn,taken==='middle'?1:lanes,FIRST_EXITS.has(`${decision.route.id}/${at.challenge.id}`));
      return commit&&(taken==='left'||taken==='right')?{...commit,lane:taken}:commit;
    },
    commit:(c,answer)=>{
      // (The plan only: the signal goes on when it is chosen among the stage's actions, after the mirrors.)
      if(decisionFrame)showFrame(decisionFrame);
      return decision?decision.runner.commit(c,answer):null;
    }
  });
  const decisionScene:RunnerScene={
    car:()=>({x:vehicle.state.position.x,z:vehicle.state.position.z,heading:vehicle.state.heading,speed:vehicle.state.speed,steerAngle:vehicle.state.steerAngle}),
    actor:id=>runtime?.passers.find(p=>p.id===id),
    traffic:()=>{
      const t=runtime?.traffic;if(!t)return [];
      const why=new Map(t.reasons().map(r=>[r.id,r.why])),by=t.goingBy();
      return t.cars.filter(c=>c.visible).map(c=>({id:c.id,goingBy:by.has(c.id),x:c.pose.position.x,z:c.pose.position.z,heading:c.pose.heading,speed:c.speed,halfWidth:c.halfWidth,halfLength:c.halfLength,why:why.get(c.id)??''}));
    },
    junctions:()=>decisionJunctions,
    narrowStop:()=>runtime?.traffic?.learnerStop()??null,
    trafficWay:id=>runtime?.traffic?.way(id)??[],
    waveOn:id=>runtime?.traffic?.waveOn(id),
    retire:(id,inView,by)=>runtime?.traffic?.retire(id,inView,by),
    signals:()=>runtime?.trafficSignals?.stops??[],
    lightHead:at=>{
      const near=<T extends {x:number;z:number}>(list:readonly T[],p:{x:number;z:number},far:number)=>list.reduce<{t:T;d:number}|null>((b,t)=>{const d=Math.hypot(t.x-p.x,t.z-p.z);return d<far&&(!b||d<b.d)?{t,d}:b},null)?.t??null;
      const stop=near((runtime?.trafficSignals?.stops??[]).map(q=>q.lane),at,12);
      return near(lightPoles,stop??at,14);
    },
    holdLights:(at,aspect,others,red)=>runtime?.trafficSignals?.hold(at,aspect,others,false,red),
    canStand:at=>!staticObstacles.firstCollision({position:{x:at.x,y:0,z:at.z},heading:at.heading},1.05,2.3),
    setSignal:side=>{
      const now=vehicle.indicators.state;
      if(side==='off'){if(now!=='off')vehicle.toggleIndicator(now,clock.time)}
      else if(now!==side)vehicle.toggleIndicator(side,clock.time);
    },
    // (From behind the car the camera swings that way; from the seat the head turns, as at a question.)
    look:side=>{
      if(!decision)return;
      if(!side)driveView();
      else if(behind)aimCamera(side==='right'?LOOK_ROUND:-LOOK_ROUND,null);
      else head.hold(head.aimAt({x:side==='right'?6:-6,y:1.1,z:-2.5}));
    },
    say:text=>{examinerVoice.say(text,true);hud.setTask(text)},
    freeze:on=>{
      if(!decision)return;
      decision.frozen=on;document.body.classList.toggle('deciding',on);
      clock.hold('question',on);
    },
    paused:at=>{
      clearTimeout(lookTimer);
      if(at){
        decisionFrame=at.place.frame;
        decisionPanel.show(at,decision?.practice!==null);
        // (The lane and signal are chosen looking down on the approach; the stage's own picture comes after.)
        showFrame(decisionPanel.asked?COMMIT_FRAME:decisionFrame);
        // (The first decision: a short tour of the panel and the picture.)
        setTimeout(()=>{if(decision?.frozen&&!tutorial.active)tutorial.startOnce('decision',DECISION_TOUR)},700);
      }else{
        decisionFrame=null;
        decisionPanel.hide();
        driveView();
      }
    },
    finished:result=>{
      if(!decision)return;
      decision.result=result;
      runtime?.runner.finish('completed');
    }
  };
  /** Staging, for the admins: the scenario the next Scenarios run starts at (0: the first). */
  let startFrom=0;
  const startFromRow=byId('start-from');
  // (On the start sheet, and on the Pause menu during the drive: the run started again from that scenario.)
  const pauseFromRow=byId('pause-from');
  const showStartFrom=(route:DecisionRoute|null)=>{
    const allowed=!!route&&document.body.classList.contains('staging-admin');
    startFromRow.hidden=!allowed;pauseFromRow.hidden=!allowed;
    if(!allowed||!route)return;
    const buttons=(go:(i:number)=>void)=>route.challenges.map((c,i)=>{
      const b=document.createElement('button');b.type='button';b.textContent=String(i+1);b.title=c.title;
      b.addEventListener('click',()=>go(i));
      return b;
    });
    startFromRow.replaceChildren(...buttons(i=>{startFrom=i;byId<HTMLButtonElement>('start-practice').click()}));
    pauseFromRow.replaceChildren(...buttons(i=>{if(!decision)return;startFrom=i;decision.practice=null;byId<HTMLButtonElement>('restart-button').click()}));
  };
  /** The car where the test (or the challenge practised) starts, and the runner going. */
  const beginDecision=()=>{
    if(!decision)return;
    // (Staging, for the admins: the whole test from a later scenario, chosen on the start sheet. Once.)
    const from=decision.practice===null?Math.min(startFrom,decision.route.challenges.length-1):0;startFrom=0;
    const p=decision.runner.startPose(decision.practice??(from||null));
    vehicle.setSpawn({position:{x:p.x,y:0,z:p.z},heading:p.heading});
    vehicle.reset();
    decision.result=null;decision.frozen=false;
    decisionPanel.reset();
    decision.runner.begin(decision.practice,from);
    // (The first Scenarios drive: the camera button, and that the driver's seat is there for the choosing.)
    // (Still behind the loading screen by then: as that goes, before the driving tour, which waits for it too.)
    viewTourToCome=tutorial.due('scenario-view');
    const viewTour=()=>{
      if(!busyBox.hidden){whenShown.push(viewTour);return}
      viewTourToCome=false;
      if(decision&&!decision.frozen&&session.state==='running'&&!tutorial.active)tutorial.startOnce('scenario-view',SCENARIO_VIEW_TOUR);
    };
    setTimeout(viewTour,1500);
    // (Background traffic brought in again round where the car now starts, clear of the junctions in hand.)
    runtime?.traffic?.reset();
    driveView();
  };
  /** Skip ahead: behind a short fade the car is put before the next scenario (or the end), and traffic brought in round it. */
  const skipButton=byId<HTMLButtonElement>('skip-ahead'),skipFade=byId('skip-fade');
  let skipping=false,skipWanted=false;
  const skipAhead=()=>{
    if(skipping||!decision||session.state!=='running'||decision.runner.skipTo===null)return;
    // (One of the scenario's road users just there: as soon as they are by, from the frame loop.)
    skipWanted=!decision.runner.skipPose();
    if(skipWanted)return;
    skipping=true;skipButton.hidden=true;skipFade.hidden=false;
    requestAnimationFrame(()=>skipFade.classList.add('on'));
    setTimeout(()=>{
      const p=decision&&session.state==='running'?decision.runner.skipPose():null;
      if(p&&decision){
        vehicle.setSpawn({position:{x:p.x,y:0,z:p.z},heading:p.heading});
        vehicle.reset();
        buildNear(p);
        decision.runner.skipped();
        runtime?.traffic?.reset();
        driveView();
      }else skipWanted=true;
      skipFade.classList.remove('on');
      setTimeout(()=>{skipFade.hidden=true;skipping=false},350);
    },350);
  };
  skipButton.addEventListener('click',skipAhead);
  /** From the results: one challenge again, on its own, with the marking shown after each decision. */
  const practiseDecision=(index:number)=>{
    if(!decision||session.state!=='finished')return;
    decision.practice=index;
    resetAttempt();
    session.to('running');clock.resume();canvas.focus();
  };
  // Scenarios: the real place beyond the built strip, from Google's 3D tiles (src/experiments/). Off with ?tiles=0,
  // and where the service gives no Maps key or the place's position on the Earth is not known.
  const startBackdrop=async(route:DecisionRoute)=>{
    backdrop?.dispose();backdrop=null;
    hideTilesCredit();
    const key=paidAccess.mapsKey,at=placeOrigin.get(place.id);
    // (Once a slow phone has given the 3D map up, it stays off for the visit: loading it again on the next route ran
    // the phone out of memory, and the page reloaded to the home screen.)
    if(!key||!at||tilesDropped)return;
    const path=wayOf(route);
    if(!path)return;
    slowSeconds=0;driveSeconds=0;shed=0;
    let credit=document.getElementById('tiles-backdrop-credit');
    if(!credit){
      const box=document.createElement('div');
      box.style.cssText='position:fixed;left:calc(env(safe-area-inset-left,0px) + 8px);bottom:calc(env(safe-area-inset-bottom,0px) + 4px);z-index:5;display:flex;align-items:center;gap:6px;font-size:10px;color:#f1f5f9;text-shadow:0 0 3px #000;pointer-events:none;white-space:nowrap';
      const logo=document.createElement('img');logo.src='https://maps.gstatic.com/mapfiles/api-3/images/google_white5_hdpi.png';logo.alt='Google';logo.height=12;
      credit=document.createElement('span');credit.id='tiles-backdrop-credit';
      box.append(logo,credit);document.body.append(box);
    }
    credit.parentElement!.style.display='flex';
    const here=place;
    const {TilesBackdrop}=await import('../experiments/tilesBackdrop');
    if(place!==here)return;
    const half=Number(new URLSearchParams(location.search).get('tilesStrip'))||45;
    const error=Number(new URLSearchParams(location.search).get('tilesError'))||(quality.id==='phone'?64:20);
    // (Phones keep few tiles: a phone's browser reloads a page that takes too much memory (it then opens at the home
    // screen). A decoded tile with its texture is about a megabyte.)
    backdrop=new TilesBackdrop(scene,camera,{key,origin:at,path,halfWidth:half,builtRoot:world.root,errorTarget:error,maxCachedTiles:quality.id==='phone'?80:1500,maxCachedMegabytes:quality.id==='phone'?64:400,every:quality.id==='phone'?3:1,credit});
    (window as unknown as {__tilesBackdrop?:()=>unknown}).__tilesBackdrop=()=>backdrop?.stats()??null;
  };
  /** A decision route chosen: its scene is built and shown, ready to start. */
  const openDecision=async(set:SetEntry):Promise<DecisionRoute|null>=>{
    decisionAsked=null;startFrom=0;
    // (The set comes beside its scene, not before it; if either does not, the map's own message says so.)
    const fetched=sets.route(set);
    const stage=fetched.then(route=>({actors:actorDefs(route),lived:true,blocks:routeBlocks(route),...(route.works?{works:route.works.map(w=>({...w}))}:{}),title:route.title,briefing:route.briefing,start:{position:{x:route.start.x,z:route.start.z},headingDeg:route.start.headingDeg}}));
    stage.catch(()=>{/* said by openArea */});
    const centre=TEST_CENTRES.find(t=>t.name===set.centre);
    if(centre)void followWeather({lat:centre.lat,lon:centre.lon});
    // (No label: the scene's own name, which the pack is checked against.)
    const id=await openArea({label:'',lat:0,lon:0,scene:set.scene,testCentre:true,stage,set:set.id},async()=>planWay(await fetched));
    const route=id?await fetched:null;
    // (The start button as the Driving Practice app words it.)
    if(id&&id===place.id){lastPreview.set(set.centre,set.id);renderDashboard()}
    if(route&&id){decisionAsked=route;decisionPlace=locations.get(id)??null;byId('start-practice').textContent="I'm ready - Start";byId('exercise-back').textContent='← All scenarios'}
    if(route&&id===place.id)illustrations.show(route.title,{path:wayOf(route),roads:place.roads});
    showStartFrom(route);
    if(route&&tilesWanted)startBackdrop(route).catch(e=>console.warn('[Driving Practice] no 3D map behind the streets:',e));
    return route;
  };
  // Scenarios: the routes whose centre holds what is typed (any order of words), all of them when nothing is.
  {const query=byId<HTMLInputElement>('decision-query'),none=byId('decision-none');
    query.addEventListener('input',()=>{
      const words=query.value.toLowerCase().split(/\s+/).filter(Boolean);let shown=0;
      for(const centre of byId('decision-list').children as HTMLCollectionOf<HTMLElement>){
        let here=0;
        for(const b of centre.querySelectorAll<HTMLButtonElement>('[data-decision-route]')){
          const label=(b.ariaLabel??'').toLowerCase(),hit=words.every(w=>label.includes(w));
          b.hidden=!hit;if(hit)here++;
        }
        centre.hidden=!here;shown+=here;
      }
      none.hidden=shown>0;
    });}
  byId('decision-list').addEventListener('click',e=>{
    const set=findSet((e.target as Element).closest<HTMLElement>('[data-decision-route]')?.dataset['decisionRoute']);
    if(set)void openDecision(set);
  });
  // Links straight into training (src/app/deepLink.ts): /practice/moving-off, /scenario/brentwood-1, /test/brentwood
  // arrive as ?go=<path>; what the path names is opened ready to start, anything else stays on the home screen.
  const openDeepLink=async(link:DeepLink,focus:string)=>{
    if(link.kind==='item'||link.kind==='chapter'){
      const c=CHAPTERS.find(x=>x.id===link.chapter)!;
      if(link.kind==='chapter'&&chapterPage(focus)){showTab('learn');showChapter(c);return}
      const item=link.kind==='item'?c.items[link.index]!:chapterProgress(c,isDone).next??c.items[0]!;
      showTab('learn');await openItem(item,c.title);return;
    }
    if(link.kind==='scenario'){
      const route=await openRoute(findSet(link.route)!);
      if(route)startFrom=Math.min(link.from,route.challenges.length-1);
      return;
    }
    if(link.kind==='scenarios'){
      const c=savedCentre(),mine=c?SETS.find(r=>r.centre===centreName(c)):undefined;
      if(mine){await openRoute(mine);return}
      showTab('drive');byId('drive-pane').hidden=true;byId('place-back').hidden=false;showHome('test',true);
      return;
    }
    const centre=link.centre?TEST_CENTRES.find(t=>t.name===link.centre):undefined;
    showTab('drive');
    if(centre)await driveAtCentreOf(centreRequest(centre),link.mode);
    else await driveAtCentre(link.mode);
  };
  {
    const path=deepLinkPath(location.search);
    if(path!==null){
      const q=new URLSearchParams(location.search);q.delete('go');
      history.replaceState(null,'',`${location.pathname}${q.size?`?${q}`:''}${location.hash}`);
      const link=resolveDeepLink(path,SET_IDS,TEST_CENTRES.map(c=>c.name));
      // (Once the rest of the page is set up.)
      const over=()=>{linked=false;homeTour()};
      if(link)setTimeout(()=>void openDeepLink(link,path.toLowerCase().split('/').filter(Boolean)[1]??'').finally(over),0);else over();
    }
  }
  /** Diagnostics: a top-down camera (or one looking at `target`) for layout review screenshots. */
  let overhead:{x:number;z:number;height:number;target?:{x:number;y:number;z:number};lens?:number}|null=null;
  /** Diagnostics (vehicle review screenshots): every vehicle model in use, side by side on the ground ahead. */
  let showcase:{root:TransformNode;stop:()=>void}|null=null;
  const vehicleShowcase=(on:boolean,spacing=7)=>{
    showcase?.stop();showcase=null;
    if(!on)return [];
    const root=new TransformNode('vehicle-showcase',scene),p=vehicle.state.position,h=vehicle.state.heading;
    const fx=Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=Math.sin(h);
    const out:Array<{id:string;kind:string;x:number;y:number;z:number;heading:number;length:number;height:number}>=[];
    const at=(k:number,side:number)=>({x:p.x+fx*(12+k*spacing)+rx*side,z:p.z+fz*(12+k*spacing)+rz*side});
    const visuals:Array<{update():void}>=[];
    const still={time:()=>0,speed:()=>8,simTime:()=>clock.time,lightsOn:roadLightsOn,side:()=>'off' as const};
    const moving:Array<[string,CarModel|null,number,string]>=[['learner',carModel,4.3,LEARNER_PAINT],...roadUserCars.map((m,i)=>[m.spec.id,m,4.3,['#1f2f4f','#8e1f1f','#3f444b'][i%3]!] as [string,CarModel,number,string])];
    moving.forEach(([id,model,length,colour],k)=>{
      const q=at(k,.3),pose={position:{x:q.x,y:groundAt(q.x,q.z),z:q.z},heading:h};
      visuals.push(vehicleVisual(scene,`showcase-${k}`,colour,()=>pose,'car',()=>true,model,length,still));
      out.push({id,kind:'moving',...pose.position,heading:h,length,height:model?model.spec.height*length/model.spec.length:1.5});
    });
    (['single','double'] as const).forEach((deck,k)=>{
      const q=at(moving.length+k*2,.3),pose={position:{x:q.x,y:groundAt(q.x,q.z),z:q.z},heading:h};
      const bus={id:`showcase-bus-${deck}`,pose,visible:true,indicating:false as boolean,def:{colour:'#c8150f'}};
      visuals.push(busVisual(scene,bus,BUS_SIZE,still,busModels[deck]));
      out.push({id:`bus-${deck}`,kind:'bus',...pose.position,heading:h,length:BUS_SIZE.halfLength*2,height:BUS_SIZE.height});
    });
    WORK_IDS.forEach((as,k)=>{
      const q=at(moving.length+4+k*1.4,.3),pose={position:{x:q.x,y:groundAt(q.x,q.z),z:q.z},heading:h};
      visuals.push(workVisual(scene,work,`showcase-${as}`,as,()=>k%looksOf(as),()=>pose,()=>true,still,roadUserCars));
      out.push({id:as,kind:'work',...pose.position,heading:h,length:WORK[as].halfLength*2,height:WORK[as].height});
    });
    const parked=[...carModels].filter(([,m])=>m).map(([id],k)=>{const q=at(k,3.9);return {model:id,colour:PARKED_CAR_COLOURS[k%PARKED_CAR_COLOURS.length]!,x:q.x,y:groundAt(q.x,q.z),z:q.z,heading:h}});
    bakeParkedCars(scene,root,parked,carModels);
    for(const c of parked){const s=parkedSize(CAR_MODELS[c.model]);out.push({id:c.model,kind:'parked',x:c.x,y:c.y,z:c.z,heading:h,length:s.length,height:s.height})}
    const tick=scene.onBeforeRenderObservable.add(()=>{for(const v of visuals)v.update()});
    showcase={root,stop:()=>{scene.onBeforeRenderObservable.remove(tick);for(const v of visuals)(v as unknown as {dispose():void}).dispose();root.dispose(false,true)}};
    return out;
  };
  // Upright with the start sheet up, the sheet covers the lower part of the screen: the preview is drawn in the part
  // above it, so it shows the road ahead and not the car's ceiling.
  const startScreen=byId('screen-start'),startCard=startScreen.querySelector<HTMLElement>('.card');
  let previewTop=1;
  const framePreview=()=>{
    let top=1;
    // (Never during a drive, and by the picture's own size: some phone browsers report the window's old size after a turn.)
    const height=canvas.clientHeight||window.innerHeight;
    if(startCard&&session.state!=='running'&&!startScreen.hidden&&startScreen.classList.contains('sheet')&&height>(canvas.clientWidth||window.innerWidth)){
      const f=startCard.getBoundingClientRect().top/height;
      if(f>.2&&f<.9)top=f;
    }
    // (Checked against the camera itself, not a remembered value: the full picture always comes back.)
    if(Math.abs(top-previewTop)<.005&&Math.abs(camera.viewport.height-top)<.005)return;
    previewTop=top;
    camera.viewport=new Viewport(0,1-top,1,top);
  };
  const perf=new PerfProbe();
  // ?perf=1: a frame-rate readout in the corner (to read numbers off a phone).
  const perfOverlay=perfOverlayWanted(location.search)?new PerfOverlay(engine,scene,()=>engine.getHardwareScalingLevel()*devicePixels):null;
  const hudPlace=byId('hud-place');
  /** A Scenarios test's progress while driving: the scenario coming up, of how many. */
  const hudProgress=byId('hud-progress');
  let placeTimer=0,lastPlace:PlaceLabel|null=null,frameNo=0,shownWheelTurn='';
  let drawnWheel={turn:0,movingBy:0};
  // Phones draw at most FRAME_CAP frames a second (not in a headset): steadier than swinging between 60 and
  // a stall, and cooler, so slower to throttle (a reviewer's Galaxy S21 Ultra went from 50 to 8 fps). ?fps=60 lifts it.
  const frameCap=quality.id==='phone'&&new URLSearchParams(location.search).get('fps')!=='60'?FRAME_CAP:0;
  /** Milliseconds since the last frame drawn, and the frames drawn a second (smoothed). */
  let frameMs=16.7,drawnFps=60,lastDrawn=0;
  const fps=()=>frameCap&&!viewer.active&&!xr.active?drawnFps:engine.getFps();
  /** The graphics chip's word that a still picture is finished: it draws after `render` has returned. */
  const picture=engine._gl as WebGL2RenderingContext;
  let fence:WebGLSync|null=null;
  /** Where the picture is seen from, and its size. */
  const viewKey=()=>{
    const p=camera.position,r=camera.rotation,q=camera.rotationQuaternion,v=camera.viewport;
    return [p.x,p.y,p.z,r.x,r.y,r.z,q?.x??0,q?.y??0,q?.z??0,q?.w??0,camera.fov].map(n=>n.toFixed(4)).join()+`,${v.x},${v.y},${v.width},${v.height},${engine.getRenderWidth()},${engine.getRenderHeight()}`;
  };
  engine.runRenderLoop(()=>{
    if(laying)return;
    const now=performance.now();
    // (A few milliseconds' grace: the display's own ticks are not exact.)
    if(frameCap&&!frameCost&&!viewer.active&&!xr.active&&now-lastDrawn<1000/frameCap-4)return;
    frameMs=lastDrawn?Math.min(1000,now-lastDrawn):engine.getDeltaTime();lastDrawn=now;
    drawnFps+=(1000/Math.max(1,frameMs)-drawnFps)*Math.min(1,frameMs/500);
    perfOverlay?.begin();
    const dt=frameMs/1000;
    headTracker.frame(frameMs);
    pollController();
    if(conditions.rain)weather.update(camera.position,performance.now()/1000);
    weather.follow({x:vehicle.state.position.x,z:vehicle.state.position.z,heading:vehicle.state.heading},carControls.isOn('main-beam')?'main':carControls.isOn('dipped')?'dipped':'off');
    if(!byId('exercise-detail').hidden)refreshDriveButton();
    framePreview();
    showLeftOut();
    if(session.state==='running'&&runtime){
      if(!decision?.frozen)perf.record(frameMs);
      // (Watch at double speed: the simulation and the head's turns run at twice real time.)
      const rate=simRate();
      head.animate(dt*rate);
      if(behind)behindSeconds+=dt;
      const wantFov=behind&&decision&&shot?2*(shot.halfAcross??HORIZONTAL_FOV/2):behind||heldView?.endsWith('shoulder')||!heldView?HORIZONTAL_FOV:heldView==='interior'?MIRROR_FOCUS_FOV.interior:MIRROR_FOCUS_FOV.door;
      if(overhead?.lens)camera.fov=degToRad(overhead.lens);else camera.fov+=Math.max(-3*dt,Math.min(3*dt,wantFov-camera.fov));
      observation.source=observationSource();
      clock.advance(dt*rate,step);
      for(let more=pace-1;more>0&&!clock.isPaused&&session.state==='running';more--)clock.advance(dt*rate,step);
      if(watchOver)handOver();
      showGap();
      showSpots();
      // Skip ahead: offered on a long way between a decision test's challenges.
      const hideSkip=skipping||!(decision&&runtime.scenario.id===decision.scenarioId&&session.state==='running'&&decision.runner.skipTo!==null);
      if(skipButton.hidden!==hideSkip)skipButton.hidden=hideSkip;
      if(hideSkip)skipWanted=false;else if(skipWanted)skipAhead();
      if(skipButton.disabled!==skipWanted)skipButton.disabled=skipWanted;
      // Stopping unusually early: the pedestrian waits; prompt the learner on.
      const trigger=runtime.zones.stats.get('pedestrian-trigger');
      stoppedEarlyFor=trigger&&!trigger.entered&&vehicle.state.speed<.15?stoppedEarlyFor+dt:0;
      if(stoppedEarlyFor>EARLY_STOP_HINT_SECONDS&&stoppedEarlyFor-dt<=EARLY_STOP_HINT_SECONDS)hud.setTask('Continue along the road towards the crossing.');
    }
    const alpha=session.state==='running'?clock.alpha:1;
    const flat=vehicle.interpolatedPose(alpha);
    applyPose(vehicleNode,flat);
    // (By the drive's time, not the frame's: drawn slower than it catches up, braking looked half as hard, and dipped half as far.)
    if(session.state==='running')body.update(clock.caughtUp(dt*simRate()),vehicle.state.speed,flat.heading);else if(session.state!=='paused')body.reset();
    const tilted=bodyToggle.checked&&!viewer.active&&!xr.active&&!overhead;
    vehicleNode.rotation.x=tilted?-body.pitch:0;vehicleNode.rotation.z=tilted?-body.roll:0;
    // The cameras and mirrors go where the car is drawn: on the ground.
    const pose=onGround(flat);
    if(viewer.active)updateViewer(dt,pose);
    const eye=head.eyeWorld(pose),look=head.lookWorld(pose);
    if(viewer.active&&!overhead){/* cameras placed by updateViewer */}
    else if(overhead){
      camera.position.set(overhead.x,overhead.height,overhead.z+.01);
      const t=overhead.target;
      camera.setTarget(t?new Vector3(t.x,t.y,t.z):new Vector3(overhead.x,0,overhead.z));
    }else if(behind){
      // Turning to a decision's framing (or a look while paused), over a moment.
      if(cameraAim){
        const k=Math.min(1,dt*6);
        orbit.yaw+=headingDelta(cameraAim.yaw,orbit.yaw)*k;orbit.pitch+=(cameraAim.pitch-orbit.pitch)*k;
        if(performance.now()>cameraAim.until)cameraAim=null;
      }
      const r=Math.hypot(BEHIND_EYE.y,BEHIND_EYE.z);
      if(stillView){
        // (A still picture: the eye and what it looks at, in the car's own frame, and how wide the view is.)
        const e=localToWorld(pose,stillView.eye),l=localToWorld(pose,stillView.look);
        camera.fov=degToRad(stillView.fov);camera.position.set(e.x,e.y,e.z);camera.setTarget(new Vector3(l.x,l.y,l.z));
      }else if(bayDrill()){
        // Parking in a bay: further out, framed on the car and the bay to park in (bayFraming.ts), swung round by a drag.
        const m=runtime?.examiner?.manoeuvre,aspect=engine.getAspectRatio(camera),across=camera.fov/2;
        const f=bayFraming.update(dt,pose,m?.bay&&bayHighlight.enabled?m.bay:null,{halfAcross:across,halfUp:Math.atan(Math.tan(across)/aspect),pitch:orbit.pitch},orbit.yaw,r*1.3,bayRefNow?.marks.flat());
        const e=roomBehind.clear({...f.target,y:1.2},f.eye);
        camera.position.set(e.x,e.y,e.z);
        camera.setTarget(new Vector3(f.look.x,f.look.y,f.look.z));
      }else{
        // On a circle round the car (straight behind at first): looking at the car, and on past it when behind it.
        // (At a question with a road user in it: where that picture is taken from and looks.)
        shotNow+=((decision&&shot?1:0)-shotNow)*Math.min(1,dt*4);
        const k=lastShot?shotNow:0,toward=(a:number,b:number|undefined)=>a+((b??a)-a)*k;
        // (Driving: nearer where a wall or a bus is behind.)
        const room=roomBehind.update(dt,flat,vehicle.state.speed,orbit.yaw,orbit.pitch,r,busesNear(flat.position));
        const pitch=toward(room.pitch,orbit.pitch),back=roomBehind.way(dt,flat,orbit.yaw,pitch,toward(room.back,lastShot?.back),k,busesNear(flat.position)),off=back*Math.cos(pitch),ahead=Math.max(0,Math.cos(orbit.yaw));
        const from=localToWorld(pose,{x:off*Math.sin(orbit.yaw),y:back*Math.sin(pitch),z:off*Math.cos(orbit.yaw)});
        shiftNow+=((decision?cameraShift:0)-shiftNow)*Math.min(1,dt*4);
        const to=localToWorld(pose,{x:toward(shiftNow,lastShot?.look.x),y:toward(.6*(1-ahead),lastShot?.look.y),z:toward(-7*ahead*ahead,lastShot?.look.z)});
        camera.position.set(from.x,from.y,from.z);
        camera.setTarget(new Vector3(to.x,to.y,to.z));
      }
    }else{
      // (Level, not glancing down at the road just ahead: a held view, a headset, or a decision framed from the seat.)
      glance+=Math.max(-dt*.5,Math.min(dt*.5,(heldView||viewer.active?0:FORWARD_GLANCE)-glance));
      if(tilted){
        // From the seat as the cabin is tipped: the eye, the look (and its glance down) and the up all in the car's frame.
        const w=vehicleNode.computeWorldMatrix(true),p=head.pitch-glance,cp=Math.cos(p);
        const e=Vector3.TransformCoordinates(new Vector3(head.seat.eye.x,head.seat.eye.y,head.seat.eye.z),w);
        const d=Vector3.TransformNormal(new Vector3(Math.sin(head.yaw)*cp,Math.sin(p),-Math.cos(head.yaw)*cp),w);
        const up=Vector3.TransformNormal(Vector3.Up(),w);
        camera.position.copyFrom(e);camera.setTarget(e.add(d));
        // (setTarget keeps the camera level: its roll comes from the cabin's up.)
        Matrix.LookAtRHToRef(e,e.add(d),up,tiltM);tiltM.invert();Quaternion.FromRotationMatrixToRef(tiltM,tiltQ);tiltQ.toEulerAnglesToRef(camera.rotation);
      }else{
        const across=Math.hypot(look.x,look.z);
        camera.position.set(eye.x,eye.y,eye.z);
        camera.setTarget(new Vector3(eye.x+look.x,eye.y+look.y-Math.tan(glance)*across,eye.z+look.z));
      }
    }
    // From behind, the learner's car is drawn with a car model (wheels turning) in place of the plain body box.
    if(learnerBody){
      const show=behind;
      if(learnerBody.isEnabled()!==show){learnerBody.setEnabled(show);lPlates?.setEnabled(show);learnerLamps?.setEnabled(show);if(learnerBox)learnerBox.isVisible=!show;cockpit.root.setEnabled(!show);for(const m of mirrors)m.setShown(!show)}
      if(show&&carModel){learnerTravelled+=vehicle.state.speed*dt;carModel.roll(learnerBody,learnerTravelled)}
      if(show){
        const lit=carControls.isOn('dipped')||carControls.isOn('main-beam');
        learnerLights?.set({tail:lit,head:lit,dark:roadLightsOn(),brake:lastControls.brake>.05,indicator:vehicle.indicators.state,flash:signalLit(),reverse:input.reverse});
      }
    }
    // Reversing in or out of a bay: the reversing camera (on the screen only, not in a headset).
    const bayM=session.state==='running'&&bayDrill()?runtime?.examiner?.manoeuvre:null;
    rearCamera.show(!!bayM&&input.reverse&&(bayM.phase==='reverse'||bayM.phase==='out')&&!viewer.active&&!xr.active&&!overhead);
    // No drive running, nothing moving in the picture: drawn only now and then, or as the view of it changes (stillPicture.ts). All
    // else in this loop goes on. (The frames DRAWN are counted: by them the mirrors and the shadows take turns.)
    if(fence&&picture.getSyncParameter(fence,picture.SYNC_STATUS)===picture.SIGNALED){picture.deleteSync(fence);fence=null;still.done(performance.now())}
    // (The menus are dark glass over the street, still behind them; rain is only drawn falling where the street itself is looked at.)
    const covered=!busyBox.hidden,open=!covered&&(startScreen.hidden||startScreen.classList.contains('sheet'));
    // (Held still for a question, a drive is a still picture too, but for the lamps that flash.)
    const held=session.state==='running'&&!!decision?.frozen&&!falls(conditions);
    const moving=session.state==='running'&&!held||viewer.active||xr.active||!!frameCost||!!showcase||falls(conditions)&&open;
    const seenFrom=moving?'':viewKey(),draw=moving||still.due(performance.now(),seenFrom,covered,held);
    if(draw)frameNo++;
    rearCamera.update(pose,frameNo);
    // (In a headset its own two eyes see the glass: the screen's camera does not turn with the head, and the left mirror stayed blank.)
    const eyes=xr.active?scene.activeCamera??camera:camera;
    mirrors.forEach((mirror,slot)=>{
      mirror.update(pose);
      mirror.setActive(mirrorsOn&&!behind&&(allMirrorsLive||eyes.isInFrustum(mirror.glass,true)));
      // The mirror being looked at updates every frame so approaching traffic stays readable.
      mirror.setRefresh(allMirrorsLive||heldView===mirror.spec.id?1:quality.mirrorUpdateInterval*(shed?2:1));
      // (The others take turns, one a frame.)
      mirror.tick(frameNo,slot);
    });
    runtime?.renderVisuals();
    showBayReading();
    showBayReference();
    // (Seen from where the picture was last taken: the question's own camera, behind the car or the seat.)
    const from=scene.activeCamera??camera,ahead=from.getForwardRay(1).direction,level=Math.hypot(ahead.x,ahead.z)||1;
    people.update(clock.time,vehicle.state.position,undefined,{x:from.globalPosition.x,z:from.globalPosition.z,fx:ahead.x/level,fz:ahead.z/level});
    // Where the car goes, once a second (the report's map).
    if(session.state==='running'&&clock.time-(driveTrack.at(-1)?.t??-9)>=1)driveTrack.push({t:clock.time,x:vehicle.state.position.x,z:vehicle.state.position.z});
    tiltSteer=tilt.read(dt);
    const wheelTurn=`rotate(${Math.round((steeringMode==='tilt'?tiltSteer:vehicle.state.steerAngle/.6)*120)}deg)`;
    if(wheelTurn!==shownWheelTurn){shownWheelTurn=wheelTurn;hudWheel.style.transform=wheelTurn}
    // Turning right turns the wheel clockwise as the driver sees it.
    drawnWheel=easeWheel(drawnWheel.turn,vehicle.state.steerAngle*STEERING_RATIO,dt,drawnWheel.movingBy);
    cockpit.setWheel(drawnWheel.turn);
    if(driverBody&&!behind)driverBody.update(cockpit.grips());
    cockpit.setInstruments(Math.round(Math.abs(vehicle.state.speed)*2.237),vehicle.indicators.state,signalLit(),place.motorway?100:70);
    // The wipers, and what the weather brings besides the light (extraWeather.ts).
    cockpit.setWipers(extraWeather!.update({dt,time:performance.now()/1000,camera:camera.position,eye:head.eyeWorld(flat),car:{...vehicle.state.position,speed:vehicle.state.speed},
      wipers:{on:carControls.isOn('wipers'),washing:carControls.isOn('front-wash')},vehicles:onTheRoad,lamps:lampsAbout,tall}));
    controlsPanel.update();
    if(session.state==='ready'){
      if(wheelPreview.style.transform!==wheelTurn)wheelPreview.style.transform=wheelTurn;
      if(steeringMode==='tilt')showTiltState();
    }
    if(steeringMode==='tilt'){
      const state=tilt.receiving?'tilt on':'no tilt: use Steer';
      if(hudTiltState.textContent!==state)hudTiltState.textContent=state;
    }
    // Sound plays while driving; paused, menus and results are quiet.
    const driving=session.state==='running'&&!!runtime;
    if(driving!==soundActive){soundActive=driving;if(!driving)sound.hush()}
    if(driving){
      const users:RoadUserSound[]=[];
      const r=runtime!;
      if(r.follower)users.push({id:r.follower.id,kind:'car',x:r.follower.pose.position.x,z:r.follower.pose.position.z,speed:r.follower.speed});
      for(const p of r.passers)if(p.started)users.push({id:p.id,kind:'car',x:p.pose.position.x,z:p.pose.position.z,speed:p.speed});
      for(const b of r.buses)if(b.visible)users.push({id:b.id,kind:'bus',x:b.pose.position.x,z:b.pose.position.z,speed:b.speed});
      for(const c of r.traffic?.cars??[])if(c.visible&&c.kind!=='cycle')users.push({id:c.id,kind:c.kind==='bus'||isBig(c.kind)?'bus':'car',x:c.pose.position.x,z:c.pose.position.z,speed:c.speed});
      sound.update({speed:vehicle.state.speed,throttle:lastControls.throttle,brake:lastControls.brake},users,
        {x:pose.position.x,z:pose.position.z,heading:pose.heading},vehicle.indicators.isLit(clock.time));
    }
    hud.update(vehicle.state.speed,input.reverse,vehicle.indicators.state,signalLit(),fps());
    // Phones: as sharp a picture as the phone can draw at a steady frame rate (renderScale.ts).
    if(sharpness&&session.state==='running'&&!viewer.active&&!xr.active){const level=sharpness.update(dt,fps());if(level!==null)setSharpness(level)}
    if(viewerSharpness&&viewer.active){const level=viewerSharpness.update(dt,fps());if(level!==null){setSharpness(level);viewer.layout()}}
    // Approaching the edge of a generated area: say so, once per approach.
    if((edgeTimer-=dt)<=0){
      edgeTimer=.5;
      const {x,z}=vehicle.state.position;
      const barrier=session.state==='running'?place.blocks.find(b=>b.id.startsWith('edge-barrier')&&!b.id.startsWith('edge-barrier-hedge')&&!b.id.startsWith(ROAD_END_ID)&&Math.hypot(b.position.x-x,b.position.z-z)<35):undefined;
      // (Or the assisted steering's way ahead only ends, with no route to follow: the car is being stopped before the end.)
      const ending=session.state==='running'&&steeringNow()==='assist'&&(endWatch()?.roomToEnd(vehicle.pose)??Infinity)<35;
      // (A road closed off inside the area, a cul-de-sac, is not the area's edge; a route knows its way past them.)
      const near=!!barrier||ending||session.state==='running'&&!decision&&roadEndAhead(place,vehicle.state.position,vehicle.pose.heading,35);
      if(near&&!edgeWarned)hud.setTask(barrier?'End of the mapped area ahead. Turn round, or tap R to reverse.':'Road ends ahead');
      edgeWarned=near;
    }
    // Location label: the street the car is on (a few times a second; the DOM only changes with the street).
    if((placeTimer-=dt)<=0){
      placeTimer=.25;
      const label=placeLabel(place,vehicle.state.position.x,vehicle.state.position.z,lastPlace?.road??null);
      if(label.text!==lastPlace?.text){hudPlace.textContent=label.text;hudPlace.title=label.title}
      {const c=decision&&!decision.runner.practice?decision.runner.current?.challenge:null,n=decision?.route.challenges.length??0;
        const text=c?`Scenario ${decision!.route.challenges.indexOf(c)+1} of ${n}`:'';
        if(hudProgress.textContent!==text)hudProgress.textContent=text;
        hudProgress.hidden=!text}
      hud.setRoutine(runtime?.instructor?.routine()??null);
      // The speed limit sign: the mapped limit, or 30 (the usual limit in towns) on a real street with none mapped.
      hud.setLimit(label.speedLimitMph??(label.road?30:null),vehicle.state.speed);
      lastPlace=label;
    }
    // A large area: the roads, houses and parked cars near the car built (a few milliseconds' work a frame), those
    // far off freed.
    // (Round the car during a drive; before it, round where the drive will start: the car is still where the last
    // place's drive ended.)
    if(scenery.length){
      // (Building keeps a share of each frame's time: at a low frame rate a fixed few milliseconds a frame builds too
      // little a second, and the car outruns its road and houses.)
      const begun=session.state==='running'||session.state==='paused';
      const at=begun?vehicle.state.position:placedAt??spawnOf(place).position,until=performance.now()+Math.min(60,Math.max(draw?STREAM_MS:busyBox.hidden?STREAM_STILL_MS:STREAM_COVERED_MS,frameMs*.3));
      for(const s of scenery)s.update(at.x,at.z,until);
      showBuildingSigns();
    }
    shadows?.follow(pose.position.x,pose.position.z,dt,frameNo);
    backdrop?.update();
    // A phone that cannot keep up sheds work a step at a time (not in the first seconds of a drive, while the place
    // and its tiles load): mirrors drawn half as often and coarser 3D map tiles first; then, still slow, without the
    // tiles (the built world, whole, instead).
    if(quality.id==='phone'){
      if(session.state!=='running')driveSeconds=0;
      // (Not at a question, where most frames draw nothing: they say nothing of how the phone keeps up.)
      else if(!held&&(driveSeconds+=frameMs/1000)>SHED_SETTLE){
        slowSeconds=frameMs>100?slowSeconds+frameMs/1000:Math.max(0,slowSeconds-frameMs/500);
        if(slowSeconds>SHED_AFTER&&shed<2){
          slowSeconds=0;shed++;
          if(shed===1)backdrop?.coarser();
          else if(backdrop){backdrop.dispose();backdrop=null;hideTilesCredit();tilesDropped=true}
        }
      }
    }
    if(!draw){perfOverlay?.end();return}
    if(!moving)still.drew(performance.now(),seenFrom,covered);
    scene.render();pictures++;
    if(!moving&&!fence){
      if(engine.webGLVersion>1){fence=picture.fenceSync(picture.SYNC_GPU_COMMANDS_COMPLETE,0);picture.flush()}
      if(!fence)still.done(performance.now());
    }
    // (Reading a pixel back waits for the graphics chip to finish.)
    if(frameCost){void engine.readPixels(0,0,1,1);frameCost(performance.now()-now)}
    perfOverlay?.end();
  });
  window.addEventListener('resize',()=>{engine.resize();viewer.layout();if(decision?.frozen&&behind&&decisionFrame)showFrame(decisionPanel.asked?COMMIT_FRAME:decisionFrame)});
  // Turning the phone, or opening from the Home Screen, can report the new size only after the resize event: the
  // picture is resized whenever the canvas itself changes size, so it is never drawn small and stretched.
  if(typeof ResizeObserver==='function')new ResizeObserver(()=>{engine.resize();viewer.layout()}).observe(canvas);

  /** Diagnostics (long browser tests): how many times over the drive goes on, in the same steps, between two pictures. */
  let pace=1;
  let instrumentation:import('@babylonjs/core/Instrumentation/sceneInstrumentation').SceneInstrumentation|null=null;
  // Read-only handle for automated browser tests and manual diagnostics.
  Object.defineProperty(window,'__drivingPractice',{value:Object.freeze({
    /** (A drive has begun once its loading card has gone: until then a press lands on the card.) */
    session:()=>session.state==='running'&&!busyBox.hidden?'starting':session.state,
    /** Diagnostics (review screenshots): put the car at a point on the road, stationary. Not a driving feature. */
    placeCar:(x:number,z:number,headingDeg:number)=>{vehicle.setSpawn({position:{x,y:0,z},heading:degToRad(headingDeg)});vehicle.reset()},
    /** A decision test route (src/decision/routes), opened ready to start; and how it is going. */
    openDecision:(id:string)=>{const s=findSet(id);return s?openDecision(s).then(()=>{}):Promise.resolve()},
    /** Diagnostics: one challenge of the decision test being driven, by its place in the route or its id
     * ("wilsons-corner"), practised on its own from a little before it (choosing its camera, or checking it). */
    decisionPractise:(which:number|string)=>{if(!decision)return;const index=typeof which==='number'?which:decision.route.challenges.findIndex(c=>c.id===which);if(index<0)return;decision.practice=index;resetAttempt();if(session.state!=='running')session.to('running');clock.resume()},
    /** Diagnostics: the paused decision framed this way instead (choosing a challenge's camera). */
    decisionFrame:(frame:Frame)=>{if(decision?.frozen){decisionFrame=frame;showFrame(frame)}},
    decision:()=>decision?{state:decision.runner.state,heldBy:decision.runner.heldBy,at:decision.runner.current?{challenge:decision.runner.current.challenge.id,stage:decision.runner.current.stage.id}:null,
      frozen:decision.frozen,practice:decision.practice,
      /** The gap on its road user, what the picture is to show, and every road user of the route now under way. */
      gap:decision.runner.judged(),gapShown,subject:decision.runner.subject(),shot,leftOut:[...leftOut],
      users:(runtime?.passers??[]).filter(p=>p.present&&p.started).map(p=>({id:p.id,x:p.pose.position.x,z:p.pose.position.z,travelled:p.travelled,speed:p.speed})),
      /** The lane and signal being asked (with the right answer), or null. */
      commit:decisionPanel.asked?{...decisionPanel.asked,right:rightAnswer(decisionPanel.asked)}:null,
      /** The step being asked: its choices and the model answer's next action. */
      step:decisionPanel.step,
      records:decision.runner.records.map(r=>({challenge:r.challengeId,stage:r.stageId,sequence:r.sequence,faults:r.verdict.faults.map(f=>f.ruleId)}))}:null,
    /** How many times streets have been built in this visit. */
    builds:()=>builds,
    /** Diagnostics (scenario captures): open a scene built in advance (public/scenes/<id>.json.gz, named `label`). */
    openScene:(id:string,label:string,stage?:{actors:unknown[]})=>/^[a-z0-9-]+$/.test(id)?openArea({label,lat:0,lon:0,scene:id,...(stage?{stage}:{})}):Promise.resolve(),
    /** Diagnostics (films, tools/video): one of the road manoeuvres on its own, on the streets of a place already opened (its id). */
    openManoeuvre:(kind:ManoeuvreKind,on:string)=>{const i=CHAPTERS.flatMap(c=>c.items).find(x=>x.kind==='manoeuvre'&&x.manoeuvre===kind);return i&&EXERCISES[on]?openItem(i,'',on):Promise.resolve()},
    /** Diagnostics (scenario captures): an action as the driver's controls give it, e.g. 'indicator-left'. */
    act:(action:InputAction)=>onAction(action),
    /** Diagnostics (still pictures, tools/stills/still.cjs): the camera behind the car placed exactly; and what is in the
     * scene as it is held (the car, traffic, people, lights and the map), for the tool to pose. Not used in a drive. */
    stillView:(v:typeof stillView)=>{stillView=v;stillLamps.on=!!v;setBehind(true)},
    stillScene:()=>({scene,vehicle,place,crowd,people,parked:parkedList,cars:runtime?.traffic?.cars??[],stops:runtime?.trafficSignals?.stops??[]}),
    stillCars:(list:readonly StillCar[])=>showStillCars(list),
    /** Diagnostics (scenario captures): the camera behind the car, turned `yawDeg` round it (0: looking ahead). */
    behindView:(on:boolean,yawDeg=0)=>{setBehind(on);if(on)orbit.yaw=degToRad(yawDeg)},
    /** Diagnostics (memory): meshes by name (up to the first digit or dash-digit), with vertices and indices, biggest
     * first; and the instances and textures. */
    meshStats:()=>{
      const by=new Map<string,{meshes:number;vertices:number;indices:number;instances:number}>();
      for(const m of scene.meshes){
        const k=m.name.replace(/[-_ ]?\d.*$/,'')||m.name,e=by.get(k)??{meshes:0,vertices:0,indices:0,instances:0};
        const own='getTotalIndices' in m&&!('sourceMesh' in m&&(m as {sourceMesh?:unknown}).sourceMesh);
        e.meshes++;if(own){e.vertices+=m.getTotalVertices();e.indices+=(m as {getTotalIndices():number}).getTotalIndices()}else e.instances++;
        by.set(k,e);
      }
      // (A large area's cells built now, by what they hold: "i,j" keys.)
      const cells=(prefix:string)=>scene.meshes.filter(m=>m.name.startsWith(prefix)).map(m=>m.name.slice(prefix.length));
      return {groups:[...by].map(([name,e])=>({name,...e})).sort((a,b)=>b.vertices-a.vertices),textures:scene.textures.length,meshes:scene.meshes.length,
        cells:{roads:cells('road-tarmac-'),houses:cells('streetscape-brick-'),parkedCars:cells('parked-cars-')},
        builds:scenery.map(s=>({...s.timing}))};
    },
    /** Diagnostics: background people (where each is at the current simulated time) and the figures drawn. */
    people:()=>({drawn:people.ids(),animated:[...people.animatedIds],animatedModelsLoaded:!!animatedPeople,animatedAt:animatedPeople?.drawn()??[],withThings:peopleWith?.drawn()??[],modelHeights:animatedPeople?[...animatedPeople.modelHeights]:[],animatedHeights:animatedPeople?.drawnHeights()??[],crowd:crowd.map(p=>({id:p.id,kind:p.kind,...personPose(p,clock.time)}))}),
    /** The location label as shown. */
    place:()=>lastPlace,
    scenario:()=>runtime?.scenario.id??null,
    vehicle:()=>({...vehicle.state,indicator:vehicle.indicators.state,surface:vehicle.surfaceKind}),
    /** Diagnostics: where the learner car's lamps were found (its frame: forward −z), once its body is drawn. */
    learnerLamps:()=>learnerLayout,
    /** The examiner's and instructor's voice: what was said, how (recorded clips or the device's voice). */
    voiceLog:()=>examinerVoice.log,
    voice:()=>({...examinerVoice.stats,voice:examinerVoice.voiceName,muted:examinerVoice.muted,audio:sound.context?.state??null}),
    head:()=>({yaw:head.yaw,pitch:head.pitch}),
    look:(yaw:number,pitch:number)=>{head.recentre();head.look(yaw,pitch)},
    /** The bay park's pin (null while it is not shown). */
    bayPin:()=>bayHighlight.pinPlace,
    holdView:(view:ViewTarget|null)=>holdView(view,'touch'),
    /** Diagnostics: stop simulation time while views can still be turned, to compare views at one instant. */
    freezeTime:(frozen:boolean)=>{clock.hold('test',frozen)},
    camera:()=>({position:camera.position.asArray(),forward:camera.getForwardRay(1).direction.asArray(),up:camera.upVector.asArray()}),
    /** The car body on its springs now (radians: pitch positive nose down, roll positive leaning right). */
    body:()=>({pitch:body.pitch,roll:body.roll}),
    events:()=>events.events.map(e=>({...e})),
    simTime:()=>clock.time,
    /** Diagnostics (long browser tests): the drive goes on `times` as far between two pictures, in the same steps. */
    pace:(times:number)=>{pace=Math.max(1,Math.round(times))},
    sound:()=>sound.stats,
    /** The menus' music: whether it plays, how loud, and whether it has been downloaded. */
    music:()=>music.stats,
    surfaceAt:(x:number,z:number)=>surfaceAt(place,x,z)?.kind??null,
    /** The nearest road to a point: the nearest point on its centreline and its direction there. */
    roadAt:(x:number,z:number)=>{let best:{x:number;z:number;dx:number;dz:number;d:number}|null=null;for(const r of place.roads){const s=sampleRoad(r,x,z);if(!best||s.distance<best.d){const p=pointAtAlong(r,s.along);best={x:p.x,z:p.z,dx:s.direction.x,dz:s.direction.z,d:s.distance}}}return best},
    signs:()=>({panels:signPlan.panels.map(p=>({id:p.id,kind:p.face.kind,text:'text' in p.face?p.face.text:null,x:p.x,y:p.y,z:p.z,normal:p.normal})),canopies:signPlan.canopies.map(c=>({id:c.id,x:c.x,z:c.z,away:c.away,text:c.text}))}),
    /** Junction mouths (give way or STOP lines): a point 12 m back in the lane coming out, facing the line. */
    mouths:()=>junctionMouths(place).map(m=>{const p=mouthPoint(m,12,1.6);return {id:m.id,kind:m.kind,road:m.road.name??m.road.id,x:p.x,z:p.z,headingDeg:Math.atan2(p.dir.x,-p.dir.z)*180/Math.PI}}),
    /** Roadworks on this drive, with everything that stands there. */
    works:()=>works.map(({road,...w})=>({...w,road:road.name??road.id})),
    signals:()=>runtime?.trafficSignals?.stops.map(s=>({id:s.id,road:s.road.name??s.road.id,state:s.state}))??[],
    /** A motorway lesson: where the car is on it, and how the lesson stands. */
    motorway:()=>runtime?.instructor instanceof MotorwayCoach?{...runtime.instructor.state,join:motorwayOf(place)!.join,leave:motorwayOf(place)!.leave}:null,
    examiner:()=>runtime?.examiner?{phase:runtime.examiner.phase,index:runtime.examiner.index,manoeuvre:runtime.examiner.manoeuvre?{kind:runtime.examiner.manoeuvre.kind,phase:runtime.examiner.manoeuvre.phase,faults:runtime.examiner.manoeuvre.faults.map(f=>f.rule),notes:[...runtime.examiner.manoeuvre.notes],waiting:runtime.examiner.manoeuvre.waiting,
      bay:runtime.examiner.manoeuvre.bay?.id??null,fit:runtime.examiner.manoeuvre.fit(),corrections:runtime.examiner.manoeuvre.corrections,chip:document.getElementById('hud-bay')?.hidden?null:document.getElementById('hud-bay')?.textContent??null}:null,lastSaid:runtime.examiner.lastSaid,steps:runtime.examiner.steps.map(s=>({say:s.say,at:s.at,to:s.to.road.name??s.to.road.id}))}:null,
    meshMaterials:(pattern:string)=>scene.meshes.filter(m=>new RegExp(pattern).test(m.name)).slice(0,60).map(m=>({name:m.name,material:m.material?.name??null,alpha:m.material?.alpha??null,diffuse:(m.material as unknown as {diffuseColor?:{asArray():number[]}}|null)?.diffuseColor?.asArray()??null,enabled:m.isEnabled(),at:m.getAbsolutePosition().asArray().map(v=>Math.round(v*10)/10),visible:m.isVisible})),
    driver:()=>({loaded:!!driverBody,arms:driverBody?.debug()??null,grips:cockpit.grips().map(g=>g.point.asArray()),eye:camera.position.asArray()}),
    gear:()=>input.reverse?'reverse':'drive',
    /** Watch: whether the sim is driving a model bay park, and the reference point shown now (bay parks). */
    watch:()=>({on:!!watching,done:watching?.done??false,out:watchOut,rate:simRate()}),
    rearCamera:()=>rearCamera.shown,
    bayRef:()=>bayRefNow?{id:bayRefNow.id,cue:bayRefNow.cue,carPoint:bayRefNow.carPoint,marks:bayRefNow.marks.length}:null,
    pedestrian:()=>runtime?.pedestrian?{state:runtime.pedestrian.state,position:{...runtime.pedestrian.position}}:null,
    /** Diagnostics (tests only): show or hide a road user's drawing (its simulation is unaffected), e.g. to measure what it hides. */
    showActor:(id:string,on:boolean)=>{for(const m of scene.getTransformNodeByName(`actor-${id}`)?.getChildMeshes()??[])m.isVisible=on},
    follower:()=>runtime?.follower?{gap:runtime.follower.gap,speed:runtime.follower.speed,pose:runtime.follower.pose}:null,
    passers:()=>runtime?.passers.map(p=>({id:p.id,pose:p.pose}))??[],
    traffic:()=>{const why=new Map((runtime?.traffic?.reasons()??[]).map(r=>[r.id,r]));return runtime?.traffic?.cars.map(c=>({id:c.id,kind:c.kind,as:c.as??null,visible:c.visible,speed:c.speed,pose:c.pose,why:why.get(c.id)?.why??'',waited:why.get(c.id)?.waited??0}))??[]},
    findings:()=>(runtime?.current()??[]).map(f=>({...(f as object)})),
    result:()=>lastResult,
    assist:()=>steeringNow()==='assist',
    steering:()=>steeringNow(),
    location:()=>place.id,
    carModel:()=>carModel?.spec.id??null,
    /** The bus models loaded (red buses, asset Batch A). */
    busModels:()=>[singleDecker,doubleDecker].filter(m=>m).map(m=>m!.spec.id),
    /** Each ground and house material's textures (the photos in public/assets/textures, or the drawn fallback). */
    surfaceTextures:()=>Object.fromEntries(['tarmac','pavement','kerb','grass','scenery-brick','scenery-roof'].map(n=>{const m=scene.getMaterialByName(n) as {diffuseTexture?:{name:string}|null;bumpTexture?:{name:string}|null}|null;return [n,{colour:m?.diffuseTexture?.name??null,normal:m?.bumpTexture?.name??null}]})),
    /** The owner's UK pack road users that loaded, and what each traffic road user is drawn as. */
    roadUsers:()=>({models:Object.values(packModels).filter(m=>m).map(m=>m!.spec.id),kinds:runtime?.traffic?.cars.map(c=>({id:c.id,kind:c.kind,drawn:scene.getTransformNodeByName(`actor-${c.id}`)?.getChildMeshes(false).map(m=>m.name).filter(n=>/uk-|cyclist|motorbike/.test(n))??[]}))??[]}),
    sceneryModels:()=>[...props.available],
    /** Sun shadows: on or off (off with software rendering unless ?shadows=1), map size and casters. */
    shadows:()=>({on:!!shadows,...(shadows?.stats??{})}),
    /** Terrain: the location has real ground heights, and the height under the car. */
    terrain:()=>({on:!!terrain,heightUnderCar:terrain?+terrain.heightAt(vehicle.state.position.x,vehicle.state.position.z).toFixed(2):0}),
    /** Street furniture models in use (asset Batch A). */
    streetModels:()=>streetModels?.available??[],
    /** Houses drawn as models: how many, and where each stands (its front, and the way it faces). */
    houseModels:()=>(streets?.modelHouses??[]).map(p=>({model:p.model,x:p.x,z:p.z,out:p.out,width:p.sx*8})),
    /** The street kit's models: which, and where each stands. */
    streetKit:()=>(streets?.kit??[]).map(p=>({model:p.model,x:p.x,z:p.z,out:p.out})),
    /** Whether route guidance is painted on the road in this attempt. */
    guidanceShown:()=>!!scene.getTransformNodeByName('exercise-guide'),
    /** Phone viewer state, for tests and diagnostics. */
    viewer:()=>({active:viewer.active,screenWidthMm,mode:viewerMode,starting:viewerStarting,pauseReason:viewerPauseReason,settings:viewerSettings,slot:viewers.active,gaze:viewerHud.gaze,items:viewerHud.itemIds,
      receiving:headTracker.receiving,readingAge:headTracker.readingAge,rate:headTracker.rate,offsetDeg:headTracker.offsetDeg,driftDegPerMinute:headTracker.driftDegPerMinute,invalidReadings:headTracker.invalidReadings,
      permission:headTracker.permission,checkedDevice,controller:controllerState?{connected:controllerState.connected,device:controllerState.device,values:controllerState.values}:null,
      accelArmed,brakeLatency:brakeAppliedAt>=brakeInputAt&&brakeInputAt>=0?brakeAppliedAt-brakeInputAt:null,activeCameras:scene.activeCameras?.map(c=>c.name)??[]}),
    /** The controls applied in the last simulation step. */
    lastControls:()=>({...lastControls}),
    parkedAt:()=>parkedList,
    scenery:()=>({...sceneryStats,carModels:[...carModels].filter(([,m])=>m).map(([id])=>id)}),
    /** Diagnostics: start counting draw calls (average per frame over the last second, all render passes including mirrors). */
    countDrawCalls:async()=>{
      if(!instrumentation){const {SceneInstrumentation}=await import('@babylonjs/core/Instrumentation/sceneInstrumentation');instrumentation=new SceneInstrumentation(scene)}
    },
    /** Diagnostics: show or hide meshes whose names start with `prefix` (to measure what they cost). */
    showMeshes:(prefix:string,on:boolean)=>{for(const m of scene.meshes)if(m.name.startsWith(prefix))m.setEnabled(on)},
    /** Diagnostics: switch the distance haze. */
    fog:(on:boolean)=>{scene.fogEnabled=on},
    /** Diagnostics: signs placed in this location (kind, text, position, how placed). */
    signage:()=>({sheet:signage?.sheet??null,shelters:signPlan.shelters.map(s=>({id:s.id,x:s.x,z:s.z})),
      panels:signPlan.panels.map(p=>({id:p.id,kind:p.face.kind,text:'text' in p.face?p.face.text:'name' in p.face?p.face.name:null,x:+p.x.toFixed(2),z:+p.z.toFixed(2),y:+p.y.toFixed(2),normal:p.normal,width:+p.width.toFixed(2),placement:p.placement}))}),
    /** Diagnostics: megabytes held, by the start of each mesh's name: `gpu` in vertex and index buffers, `kept` the copies still held in page memory; and textures. */
    memory:()=>{
      const groups=new Map<string,{gpu:number;kept:number}>(),seen=new Set<unknown>();
      for(const m of scene.meshes){
        const g=(m as unknown as {geometry?:import("@babylonjs/core").Geometry|null}).geometry;
        if(!g||seen.has(g))continue;
        seen.add(g);
        const key=m.name.replace(/[-_ ]?[-\d][\d,.-]*.*$/,'').slice(0,24)||m.name.slice(0,12);
        const e=groups.get(key)??{gpu:0,kept:0};
        for(const kind of g.getVerticesDataKinds()){
          const vb=g.getVertexBuffer(kind)!;
          const bytes=g.getTotalVertices()*vb.getSize()*4;
          e.gpu+=bytes;
          if(vb.getData())e.kept+=bytes;
        }
        const idx=g.getIndices();
        e.gpu+=g.getTotalIndices()*4;if(idx&&idx.length)e.kept+=idx.length*4;
        groups.set(key,e);
      }
      let textures=0;
      for(const t of scene.textures){const z=t.getSize();textures+=z.width*z.height*4*(t.noMipmap?1:1.33)}
      const mb=(n:number)=>Math.round(n/1e5)/10;
      const rows=[...groups].map(([k,v])=>[k,mb(v.gpu),mb(v.kept)] as const).sort((a,b)=>b[1]-a[1]);
      return {streamed:!!world.roads,parkedSections:scene.meshes.filter(m=>m.name.startsWith('parked-cars-')).length,parkedCars:parkedList.length,gpu:mb(rows.reduce((n,r)=>n+r[1]*1e6,0)),kept:mb(rows.reduce((n,r)=>n+r[2]*1e6,0)),textures:mb(textures),top:rows.slice(0,14)};
    },
    /** Diagnostics: what the scene costs (meshes, triangles, draw calls). */
    sceneStats:()=>{
      const meshes=scene.meshes.filter(m=>m.isEnabled()&&m.isVisible&&m.getTotalVertices()>0);
      return {meshes:meshes.length,activeMeshes:scene.getActiveMeshes().length,vertices:scene.getTotalVertices(),triangles:meshes.reduce((n,m)=>n+(m.getTotalIndices()/3),0),drawCalls:instrumentation?.drawCallsCounter.current??null,materials:scene.materials.length,textures:scene.textures.length,
        heaviest:meshes.map(m=>[m.name,m.getTotalIndices()/3] as const).sort((a,b)=>b[1]-a[1]).slice(0,8),
        trianglesBy:Object.fromEntries(['streetscape','parked-cars'].map(p=>[p,meshes.filter(m=>m.name.startsWith(p)).reduce((n,m)=>n+m.getTotalIndices()/3,0)]))};
    },
    /** Diagnostics (vehicle review screenshots): the learner's car, the road users' cars, the buses and every parked
     * model in a row ahead of the car (moving models in its lane, parked ones beside them); returns where each stands. */
    vehicleShowcase,
    /** (`lens`: degrees across, instead of the driving view's.) */
    overhead:(view:{x:number;z:number;height:number;target?:{x:number;y:number;z:number};lens?:number}|null)=>{
      const label=byId('hud-view-label');
      // Screenshots from this camera must not be mistaken for a driver's view.
      if(view&&!overhead)label.dataset.driverView=label.textContent??'';
      label.textContent=view?'Diagnostic camera (not a driver view)':label.dataset.driverView??label.textContent;
      if(overhead?.lens&&!view?.lens)camera.fov=HORIZONTAL_FOV;
      overhead=view;
    },
    variant:()=>runtime?.variant?.id??null,
    allMirrorsLive:(on:boolean)=>{allMirrorsLive=on},
    /** Diagnostics: pixels of a colour ('yellow' cyclist, 'purple' car) in a mirror's own image, and their mean position across it (0 = driver's left). */
    mirrorPixels:async(id:string,colour:'yellow'|'purple'|'red'|'blue')=>{
      const m=mirrors.find(x=>x.spec.id===id);
      const data=await m?.texture.readPixels() as Uint8Array|undefined;
      if(!m||!data)return null;
      const w=m.texture.getSize().width;
      let n=0,sx=0;
      for(let i=0;i<data.length;i+=4){
        const r=data[i]!,g=data[i+1]!,b=data[i+2]!;
        // Red and blue are strict (car paint), so brick, clay roofs and sky do not count.
        const hit=colour==='purple'?r>90&&b>150&&g<90:colour==='red'?r>110&&g<45&&b<45:colour==='blue'?b>110&&r<50&&g<95&&b>g+40:r>140&&g>110&&b<80&&r>=g;
        if(hit){n++;sx+=(i/4)%w}
      }
      // The image is mirrored on the glass (uScale −1), so the glass position is 1 − x.
      return {n,x:n?1-sx/n/w:null};
    },
    /** Diagnostics: the static collider (scenery, parked vehicle) a box at this pose would touch, or null. */
    staticObstacleAt:(x:number,z:number,heading:number,halfWidth:number,halfLength:number)=>staticObstacles.firstCollision({position:{x,y:0,z},heading},halfWidth,halfLength),
    /** Diagnostics: switch mirror rendering off to measure what it costs. */
    mirrorsEnabled:(on:boolean)=>{mirrorsOn=on},
    /** Diagnostics: use this timing variation from the next attempt (null = random). */
    forceVariant:(id:string|null)=>{forcedVariant=id},
    /** Same as tapping a view button (or Forward). */
    selectView:(view:ViewTarget|'forward')=>selectView(view),
    hands:()=>cockpit.handsTurn,
    tip:()=>({text:tipText,shown:!byId('hud-tip').hidden}),
    rotateHint:()=>!byId('rotate-hint').hidden,
    behind:()=>({on:behind,back:camera.position.subtract(vehicleNode.position).length(),seconds:behindSeconds,orbitYaw:orbit.yaw,camera:{x:camera.position.x,z:camera.position.z},carModel:!!learnerBody?.isEnabled(),lPlates:!!lPlates?.isEnabled()}),
    viewLabel:()=>byId('hud-view-label').textContent,
    buses:()=>runtime?.buses.map(b=>({id:b.id,pose:b.pose,speed:b.speed,state:b.state,visible:b.visible,indicating:b.indicating}))??[],
    passersDetail:()=>runtime?.passers.map(p=>({id:p.id,pose:p.pose,speed:p.speed,started:p.started}))??[],
    storage:store.kind,
    quality:quality.id,
    fps:()=>fps(),
    /** Day or night, dry or rain: what is shown, and a change (day, night, rain, night-rain, dusk). */
    conditions:()=>conditionsName(weather.current),
    setConditions:(name:string)=>{chosenConditions=conditions=conditionsFromName(name);showConditions();applyConditions();return conditionsName(conditions)},
    /** Diagnostics: what the weather has besides the light, and the wipers (sweeps so far, and their angle). */
    extraWeather:()=>({parts:extraWeather!.parts,sweeps:extraWeather!.wipers.count,angle:extraWeather!.wipers.angle,on:carControls.onNow}),
    /** Diagnostics: the assisted steering's path near the car, and the collider boxes near it. */
    assistNear:(r=30)=>{const v=vehicle.state.position;return {path:runtime?.assist?.near(v.x,v.z,r)??[],colliders:staticObstacles.near(v.x,v.z,r).map(b=>({id:b.id,x:+b.cx.toFixed(2),z:+b.cz.toFixed(2)})),surfaces:(runtime?.assist?.near(v.x,v.z,r)??[]).map(p=>surfaceAt(place,p.x,p.z)?.kind??'none')}},
    /** Diagnostics: the light and haze now. */
    lightNow:()=>({clear:scene.clearColor.asArray().map(v=>+v.toFixed(2)),fog:[scene.fogStart,scene.fogEnd],sun:scene.getLightByName('sun')?.intensity,sky:scene.getLightByName('sky-light')?.intensity,exposure:scene.imageProcessingConfiguration.exposure,rain:!!scene.getMeshByName('weather-rain')}),
    perf:()=>perf.stats(),
    resetPerf:()=>perf.reset(),
    renderer:()=>{
      const gl=engine._gl as WebGLRenderingContext|null;
      const info=gl?.getExtension('WEBGL_debug_renderer_info');
      return {webgl:engine.webGLVersion,renderer:info&&gl?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):'unknown',size:[engine.getRenderWidth(),engine.getRenderHeight()]};
    },
    /** On-screen rectangle of each mirror's glass, in CSS pixels, and whether it is rendering. */
    mirrors:()=>mirrors.map(m=>{
      m.glass.computeWorldMatrix(true);
      const box=m.glass.getBoundingInfo().boundingBox.vectorsWorld;
      const viewport=camera.viewport.toGlobal(engine.getRenderWidth(),engine.getRenderHeight());
      const ratio=canvas.clientWidth/engine.getRenderWidth();
      const points=box.map(v=>Vector3.Project(v,Matrix.IdentityReadOnly,scene.getTransformMatrix(),viewport));
      const xs=points.map(p=>p.x*ratio),ys=points.map(p=>p.y*ratio);
      return {id:m.spec.id,active:m.isActive,shown:m.glass.isEnabled(),left:Math.min(...xs),top:Math.min(...ys),right:Math.max(...xs),bottom:Math.max(...ys)};
    })
  })});

  window.addEventListener('pagehide',event=>{
    // (Kept by the browser for Back, as an iPhone keeps it: it comes back as it was, so nothing is taken down.)
    if(event.persisted)return;
    input.dispose();xr.dispose();for(const mirror of mirrors)mirror.dispose();
    runtime?.dispose();observation.dispose();
    cockpit.dispose();world.dispose();scene.dispose();engine.dispose();
  });

  session.to('ready');
  // Animated people: after the home screen is up (on a slow connection they would hold everything else up).
  void AnimatedPeople.load(scene,Math.random,new URLSearchParams(location.search).get('people')?.split(',')).then(async a=>{
    animatedPeople=a;if(people)people.animated=a;
    if(a){peopleWith=await PeopleWith.load(scene,a);if(people)people.things=peopleWith}
  });
  void CyclistModels.load(scene).then(m=>{cyclistModels=m;if(m)showCredit()});
}
