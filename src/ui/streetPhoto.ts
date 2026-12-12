/**
 * Street photo: a real photo of where the car is, facing its way (Mapillary, through our server). The button shows
 * only when the server has photos on and the drive is at a real place; the photo sits in a corner so the drive
 * carries on under it.
 */
export interface StreetPhoto{id:string;url:string;capturedAt:string|null;creator:string|null;link:string}
export interface Where{lat:number;lon:number;heading:number}

/** A car heading (radians, 0 north, clockwise) as a compass bearing in whole degrees. */
export function compassDegrees(heading:number):number{
  return Math.round(((heading*180/Math.PI)%360+360)%360);
}

/** The credit line under a photo: who took it and when, with Mapillary's licence. */
export function photoCredit(p:Pick<StreetPhoto,'creator'|'capturedAt'>):string{
  return ['Mapillary',p.creator,p.capturedAt?.slice(0,7),'CC BY-SA'].filter(Boolean).join(' · ');
}

/** Returns a refresh, for when the place's position on the Earth becomes known. */
export function initStreetPhoto(o:{on:()=>boolean;where:()=>Where|null;fetchFn?:typeof fetch}):()=>void{
  const none=()=>{};
  const button=document.getElementById('hud-photo') as HTMLButtonElement|null,panel=document.getElementById('street-photo');
  const hud=document.getElementById('hud');
  if(!button||!panel||!hud)return none;
  const img=panel.querySelector('img')!,credit=panel.querySelector<HTMLAnchorElement>('#street-photo-credit')!,status=panel.querySelector<HTMLElement>('#street-photo-status')!;
  const fetchFn=o.fetchFn??((u,i)=>fetch(u,i));
  let asked=0;
  const close=()=>{panel.hidden=true;button.setAttribute('aria-pressed','false');img.removeAttribute('src')};
  const refresh=()=>{let at:Where|null=null;try{at=hud.hidden||!o.on()?null:o.where()}catch{}button.hidden=!at;if(button.hidden)close()};
  new MutationObserver(refresh).observe(hud,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class']});
  refresh();
  button.addEventListener('click',async()=>{
    if(!panel.hidden){close();return}
    const at=o.where();
    if(!at)return;
    const ask=++asked;
    panel.hidden=false;button.setAttribute('aria-pressed','true');
    img.hidden=true;credit.hidden=true;status.hidden=false;status.textContent='Finding a photo…';
    const photo=await fetchFn(`/api/street-photo?lat=${at.lat.toFixed(5)}&lon=${at.lon.toFixed(5)}&heading=${compassDegrees(at.heading)}`,{credentials:'omit'})
      .then(r=>r.ok?r.json() as Promise<StreetPhoto>:null).catch(()=>null);
    if(ask!==asked||panel.hidden)return;
    if(!photo){status.textContent='No photo here yet';return}
    img.onload=()=>{if(ask===asked){status.hidden=true;img.hidden=false;credit.hidden=false}};
    img.onerror=()=>{if(ask===asked)status.textContent='No photo here yet'};
    img.alt='Street photo of this spot';
    img.src=photo.url;
    credit.href=photo.link;credit.textContent=photoCredit(photo);
  });
  panel.querySelector('#street-photo-close')?.addEventListener('click',close);
  img.addEventListener('click',close);
  return refresh;
}
