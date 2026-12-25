// Runs in the page after pageClock.js. In a Scenarios route the car drives itself and stops the scene for each question.
// For a film of the drive alone, every question is given the app's own model answer at the instant it is asked, before a
// frame is drawn: the car checks, signals, gives way and goes as the model does, with no pause and no question seen.
(()=>{
  const clock=window.__clock,click=s=>document.querySelector(s)?.click();
  let answering=false;
  const pilot={
    on:false,
    /** What was answered, and when (film clock, seconds). */
    log:[],
    answer(){
      if(answering)return;
      answering=true;
      try{
        for(let n=0;n<60;n++){
          const d=window.__drivingPractice.decision();
          if(d?.state==='submitted'){click('#decision-continue');return}
          if(d?.state!=='paused')return;
          if(d.commit){
            const r=d.commit.right;
            if(r.lane)click(`#decision-lanes [data-lane="${r.lane}"]`);
            click(`#decision-commit [data-signal="${r.signal}"]`);click('#decision-commit-go');
            pilot.log.push([clock.now/1000,d.at,`lane ${r.lane??'-'}, signal ${r.signal}`]);
          }else if(d.step){
            pilot.log.push([clock.now/1000,d.at,d.step.target]);
            click(`#decision-buttons [data-action="${d.step.target}"]`);
            clock.early(450); // (Practising, each choice is ticked for a moment before the next.)
          }else return;
        }
      }finally{answering=false}
    }
  };
  // The last thing the app does as it stops for a question is set a 700 ms timer: answered there and then.
  clock.onTimer=ms=>{if(pilot.on&&!answering&&ms===700&&window.__drivingPractice?.decision()?.state==='paused')pilot.answer()};
  Object.defineProperty(window,'__pilot',{value:pilot});
  // (The app asks for a phone held upright to be turned, and holds the drive until it is. Not here: pictures and films are taken
  // either way up.)
  const media=window.matchMedia.bind(window);
  window.matchMedia=q=>media(/portrait.*coarse/.test(q)?'not all':q);
})();
