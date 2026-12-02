/**
 * "Inside the app" mode: the simulator opened full-screen inside the Driving Practice (Practical) app. There it sells
 * nothing and names no price or web purchase (the app stores' rule), asks for no separate sign-in or link, and does not
 * offer VR (that stays in a headset's browser).
 *
 * The marker, until one is agreed with the Practical app: its web view's user-agent carries "DrivingPracticeApp", or
 * the address carries ?app=practical (remembered for the visit, so it survives moving between pages).
 */
const KEY='dp.inapp';
export function detectInApp(userAgent:string,search:string,store:Pick<Storage,'getItem'|'setItem'>|null):boolean{
  if(/\bDrivingPracticeApp\b/.test(userAgent))return true;
  const flagged=new URLSearchParams(search).get('app')==='practical';
  try{
    if(flagged)store?.setItem(KEY,'1');
    return flagged||store?.getItem(KEY)==='1';
  }catch{return flagged}
}
let known:boolean|null=null;
/** Whether this visit is inside the Practical app (decided once; the page is marked `in-app` for its styles). */
export function inApp():boolean{
  if(known===null){
    let store:Storage|null=null;
    try{store=sessionStorage}catch{/* no storage: the address alone decides */}
    known=detectInApp(navigator.userAgent,location.search,store);
    document.documentElement.classList.toggle('in-app',known);
  }
  return known;
}
