/**
 * The tutorial: a short tour that points at each part of the screen and says what it is for, one step at a time
 * (Back, Next, Done). It runs by itself the first time the home screen and the driving screen are seen, and the
 * Tutorial buttons show it again. A step whose target is not on screen (another steering mode, a hidden button)
 * is skipped. The highlighted part still works: tapping it ends the tour and does what it does. A tap anywhere else
 * just ends the tour, so it can never leave the screen stuck.
 */

export interface TourStep{
  /** CSS selectors: the first one visible is pointed at. */
  target:string;
  title:string;
  text:string;
}

export const HOME_TOUR:readonly TourStep[]=[
  {target:'[data-drive-mode=free]',title:'Free Drive',text:'Drive anywhere at your own pace: any test centre or postcode. Nothing is marked.'},
  {target:'[data-drive-mode=lesson]',title:'Guided Practice',text:'Lessons with an instructor, one topic at a time, and short scored drills.'},
  {target:'[data-drive-mode=test]',title:'Mock Tests',text:'An examiner gives directions and marks you as on the real test.'},
  {target:'.devices',title:'Phone, computer or VR headset',text:'On a phone: quick drills anywhere, on screen. On a computer: a bigger view. In a VR headset: the full experience, turning your head to check mirrors and look over your shoulder.'},
  {target:'#view-passes',title:'Passes',text:'After the free try, a pass keeps you driving.'},
  {target:'#account-chip',title:'Your account',text:'Sign in to keep your progress and your drives on any device.'},
  {target:'[data-tab=me]',title:'Me',text:'Your account and passes, and the settings: tutorial, words explained, ways to use it, help, light or dark, text size, full screen and keyboard controls.'}
];

/** The places screen (after a card on the home screen): level, where to drive, and the drills. */
export const PLACE_TOUR:readonly TourStep[]=[
  {target:'.difficulty-row',title:'Level',text:'Easy, Standard or Test day: how busy the roads are, how long a mock test lasts (5, 10 or 15 minutes), and whether the instructor reminds you before each junction on a lesson.'},
  {target:'#area-query',title:'Drive anywhere',text:'Type a test centre or a postcode. The streets round it are built from map data on your phone in a few seconds.'},
  {target:'#centre-browser',title:'Every test centre',text:'Or browse all the UK’s car test centres by letter.'},
  {target:'[data-exercise=goodmayes]',title:'Ready to go',text:'Goodmayes is ready now: the streets round the test centre, with traffic, parked cars, crossings and traffic lights.'},
  {target:'#drills',title:'Drills',text:'Short scored drills: mini-roundabouts, zebra crossings, moving off safely. More are on the way.'}
];

export const DRIVE_TOUR:readonly TourStep[]=[
  {target:'#touch-controls [data-hold=throttle]',title:'Go',text:'Hold to accelerate. Let go and the car slows gently. Your speed is up to you: keep to the limit shown at the top left.'},
  {target:'#touch-controls [data-hold=brake]',title:'Brake',text:'Hold to brake: gently to slow down, longer to stop.'},
  {target:'#gear-toggle',title:'Drive or Reverse',text:'D drives forward, R reverses (Go then moves the car backwards). Useful after a wrong turn or to back away from something.'},
  {target:'#steer-buttons,#hud-left',title:'Steering',text:'With assisted steering the car follows the lane and the route for you, so you can concentrate on speed and observation. Change steering on the screen before you start (assisted, tilt or Steer buttons).'},
  {target:'#view-buttons',title:'Mirrors and shoulder checks',text:'Hold a button to look: left and right shoulder (blind spots), the door mirrors and the interior mirror. Look before you signal, change speed or turn: the examiner and instructor see every check.'},
  {target:'#look-around',title:'360° observation',text:'One press makes the checks for the moment. Stopped, all round: the interior mirror, the left blind spot and mirror, then the right blind spot and mirror (the other way round when you are going left). On the move: the interior mirror, then the door mirror on the side you are turning to. The view holds on anyone there and says where they are. It never locks the car; each view counts as that check.'},
  {target:'#signal-buttons',title:'Signals',text:'Tap to signal left or right; tap again to cancel. Signal after checking the mirrors, in good time, and only when it helps someone. No signal is needed to go straight ahead.'},
  {target:'#hud-speedbox',title:'Speed and warning lights',text:'Your speed in mph and the gear (D or R). The red ring is the speed limit of the road you are on: it pulses if you go over. Warning lights show here when headlights, demisters or wipers are on.'},
  {target:'#hud-controls-toggle',title:'Car controls',text:'Headlights, main beam, fog light, wipers and washers, demisters, horn and window. The examiner’s “show me” question asks you to use one of these.'},
  {target:'#hud-task-toggle',title:'Task',text:'Repeats the last instruction from the examiner or instructor, spoken and on screen.'},
  {target:'#hud-sound',title:'Sound',text:'Engine, traffic and the spoken directions. Turn it off and directions are still shown on screen.'},
  {target:'#hud-behind',title:'Camera',text:'Switch between the driver’s seat and a view from behind the car (practice only; the driver’s view is what you see on test). Bay parking starts in it, from above, keeping the car and the bay to park in (green) in the picture, and a green pin where to stop or turn. Drag to swing round the car; 360° observation looks from the driver’s seat and comes back.'},
  {target:'#hud-bay',title:'In the bay',text:'How far the car is from each side line of the bay, and how far off straight. Green: inside both lines and within 12°, as the examiner wants it. Amber: on or over a line, or crooked.'},
  {target:'#hud-ref',title:'Reference points',text:'What an instructor has you line up, marked in amber on the ground and on the car as each comes up. Reverse bay park: drive past the bay and stop as the door mirror on the bay’s side meets the second line past it; look all round; reverse slowly on full lock towards the bay; when the bay’s lines look parallel in both door mirrors, straighten the wheel; stop once the front is just inside the ends of the lines. Forward bay park: steer in on full lock as the door mirror meets the line before the bay; straighten as the lines come parallel; stop short of the back line. Every car differs a little: find your own points with your instructor.'},
  {target:'#watch-skip',title:'Watch first',text:'Chosen on a bay park’s briefing: the instructor parks first, slowly, looking all round before each change of direction and over the shoulders while reversing, with the reference points shown as they come up. Then it is your turn from the same place. 2× plays it at double speed; Your turn hands over at once.'},
  {target:'#hud-fullscreen',title:'Full screen',text:'Use the whole phone screen.'},
  {target:'#hud-pause',title:'Pause',text:'Pause, restart, or end the drive and see your report.'},
  {target:'#hud-tutorial',title:'See this again',text:'Tap ? at any time to replay this tour.'}
];

/** A decision mock test, the first time it pauses for a decision. */
/** The Scenarios screen, once: what a learner coming from the Driving Practice app is looking at. */
export const SCENARIOS_TOUR:readonly TourStep[]=[
  {target:'#place-title',title:'Just like the Driving Practice app',text:'The same scenarios, now on real test routes in 3D. The examiner gives an instruction, the scene stops, and you choose what to do, one step at a time. Your review comes at the end.'}
];
export const DECISION_TOUR:readonly TourStep[]=[
  {target:'#decision-instruction',title:'The examiner',text:'As in the Driving Practice app: the examiner gives the instruction. Replay says it again.'},
  {target:'#decision-buttons',title:'One step at a time',text:'Choose what you would do first, then next, then your decision. Tapping a mirror or a look shows you that view. Undo takes the last one back. The scene stays still while you decide: time spent thinking never counts against you.'},
  {target:'#decision-minimise',title:'See the whole road',text:'Hide the buttons to study the scene. The tab at the side brings them back.'},
  {target:'#decision-drag-hint',title:'Look around',text:'Drag anywhere on the picture to swing the camera round the car, and up or down, to spot every hazard.'},
  {target:'#decision-evidence',title:'Known test junction',text:'This junction is used on real driving tests at this centre. Before you start, the route shows how much of it is on known test roads.'}
];

/** The first Scenarios drive: it is seen from behind the car; the driver's seat is the learner's choice; what is coming up. */
export const SCENARIO_VIEW_TOUR:readonly TourStep[]=[
  {target:'#hud-behind',title:'Your view',text:'Scenarios start behind the car. Tap the camera to drive from the driver\'s seat instead, and again to come back. Your choice is kept, and the marking is the same.'},
  {target:'#hud-left',title:'Coming up',text:'The next roundabout, traffic lights, crossing or junction on the route and how far off it is, counting down to now. Lights show their colour as it is. Below: your speed beside the limit, and how much of the route is done. Pause has the view, day, dusk or night, and End drive.'}
];

/** A Scenarios route in App drives, the first time: the learner's part is the signals and the mirrors. */
export const APP_DRIVES_TOUR:readonly TourStep[]=[
  {target:'#live-controls [data-live=mirrors]',title:'App drives',text:'The car drives the route and takes each decision; you do the signals and the mirrors. Check your mirrors before you signal, before every turn and roundabout. (I decide, on the start sheet, stops at each scenario for you to choose every step.)'},
  {target:'#live-controls [data-live=left],#live-controls [data-live=right]',title:'Signals',text:'Signal in good time for each turn, and tap again to cancel. At a roundabout: left for the first exit, right for one past 12 o\'clock, none for straight ahead, then left after the exit before yours. Each junction is judged as you reach it, and the faults go in your review.'}
];

const visible=(el:Element|null):el is HTMLElement=>{
  if(!(el instanceof HTMLElement))return false;
  const r=el.getBoundingClientRect();
  return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden';
};

export class Tutorial{
  private readonly root:HTMLElement;
  private readonly spot:HTMLElement;
  private readonly tip:HTMLElement;
  private steps:TourStep[]=[];
  private index=0;
  private onEnd:()=>void=()=>{};
  private target:HTMLElement|null=null;

  constructor(){
    this.root=document.createElement('div');
    this.root.id='tour';
    this.root.hidden=true;
    this.root.setAttribute('role','dialog');
    this.root.setAttribute('aria-live','polite');
    this.spot=document.createElement('div');this.spot.className='tour-spot';
    this.tip=document.createElement('div');this.tip.className='tour-tip';
    this.root.append(this.spot,this.tip);
    document.body.append(this.root);
    addEventListener('resize',()=>{if(!this.root.hidden)this.place()});
    // (Capture: before the page's own handlers.) Scrolling moves the highlight with the page.
    document.addEventListener('scroll',()=>{if(!this.root.hidden)this.place()},{capture:true,passive:true});
    const outside=(e:Event)=>!this.root.hidden&&!this.tip.contains(e.target as Node)&&!this.target?.contains(e.target as Node);
    document.addEventListener('pointerdown',e=>{if(outside(e)){e.preventDefault();e.stopPropagation()}},true);
    document.addEventListener('click',e=>{
      if(this.root.hidden||this.tip.contains(e.target as Node))return;
      if(outside(e)){e.preventDefault();e.stopPropagation()}
      this.close();
    },true);
  }

  get active(){return !this.root.hidden}

  /** Runs a tour; `onEnd` when it is finished or closed. */
  start(steps:readonly TourStep[],onEnd:()=>void=()=>{}):void{
    this.steps=steps.filter(s=>this.targetOf(s));
    if(this.steps.length===0){onEnd();return}
    this.index=0;this.onEnd=onEnd;
    this.root.hidden=false;
    this.show();
  }

  /** Runs a tour the first time only (remembered on this device). Never in automated browsers (tests). */
  startOnce(key:string,steps:readonly TourStep[],onEnd:()=>void=()=>{}):boolean{
    if(navigator.webdriver)return false;
    try{if(localStorage.getItem(`dp-tour-${key}`))return false;localStorage.setItem(`dp-tour-${key}`,'seen')}catch{return false}
    this.start(steps,onEnd);
    return true;
  }

  close():void{
    if(this.root.hidden)return;
    this.root.hidden=true;
    this.target=null;
    this.onEnd();
  }

  private targetOf(step:TourStep):HTMLElement|null{
    for(const sel of step.target.split(',')){
      for(const el of document.querySelectorAll(sel.trim()))if(visible(el))return el;
    }
    return null;
  }

  private show():void{
    const step=this.steps[this.index]!;
    const el=this.targetOf(step);
    if(!el){this.next();return}
    this.target=el;
    el.scrollIntoView({block:'nearest',inline:'nearest'});
    const last=this.index===this.steps.length-1;
    const h=document.createElement('b');h.textContent=step.title;
    const p=document.createElement('p');p.textContent=step.text;
    const count=document.createElement('span');count.className='tour-count';count.textContent=`${this.index+1} / ${this.steps.length}`;
    const back=document.createElement('button');back.type='button';back.textContent='Back';back.disabled=this.index===0;
    back.addEventListener('click',()=>{this.index=Math.max(0,this.index-1);this.show()});
    const skip=document.createElement('button');skip.type='button';skip.textContent='Skip';skip.className='tour-skip';
    skip.addEventListener('click',()=>this.close());
    const next=document.createElement('button');next.type='button';next.textContent=last?'Done':'Next';next.className='tour-next';
    next.addEventListener('click',()=>this.next());
    const row=document.createElement('div');row.className='tour-row';row.append(count,skip,back,next);
    this.tip.replaceChildren(h,p,row);
    this.place();
    next.focus({preventScroll:true});
  }

  /** Puts the highlight on the target and the box below it if there is room, otherwise above; always on screen. */
  private place():void{
    const el=this.target;
    if(!el)return;
    const r=el.getBoundingClientRect(),pad=6;
    Object.assign(this.spot.style,{left:`${r.left-pad}px`,top:`${r.top-pad}px`,width:`${r.width+2*pad}px`,height:`${r.height+2*pad}px`});
    const tw=Math.min(340,innerWidth-24);
    this.tip.style.width=`${tw}px`;
    const th=this.tip.getBoundingClientRect().height||140;
    const below=r.bottom+pad+10+th<innerHeight;
    const top=Math.max(8,Math.min(below?r.bottom+pad+10:r.top-pad-10-th,innerHeight-th-8));
    const left=Math.min(Math.max(12,r.left+r.width/2-tw/2),innerWidth-tw-12);
    Object.assign(this.tip.style,{top:`${top}px`,left:`${left}px`});
    this.tip.dataset['side']=below?'below':'above';
  }

  private next():void{
    if(this.index>=this.steps.length-1){this.close();return}
    this.index++;
    this.show();
  }
}
