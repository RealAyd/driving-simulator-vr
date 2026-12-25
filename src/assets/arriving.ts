/**
 * Downloads that stall. A connection lost part-way (a tunnel, a lift) can leave one open with nothing coming, and no error
 * for a minute or never: whatever waited for it waited too. Nothing for QUIET_MS counts as failed, and then goes the way of
 * any failed download. A slow one that keeps coming takes as long as it needs.
 */
export const QUIET_MS=20_000;
/** For map data another service works out before it sends the first of it. */
const PATIENT_MS=60_000;

/** `work`, given up on once it has gone `quiet` ms without calling `more` (`more(true)`: all of it is here). */
export function whileArriving<T>(work:(more:(all?:boolean)=>void)=>Promise<T>,quiet=QUIET_MS,stop:()=>void=()=>{}):Promise<T>{
  return new Promise<T>((done,failed)=>{
    let timer:ReturnType<typeof setTimeout>|undefined;
    const more=(all=false)=>{
      clearTimeout(timer);
      if(!all)timer=setTimeout(()=>{failed(new Error('Failed to fetch: nothing arriving'));stop()},quiet);
    };
    more();
    work(more).then(done,failed).finally(()=>more(true));
  });
}

const arriving=(quiet:number):typeof fetch=>(url,init)=>{
  const stop=new AbortController();
  return whileArriving(async more=>{
    const r=await fetch(url,{...init,signal:stop.signal});
    more();
    const reader=r.body?.getReader?.();
    if(!reader)return r;
    const parts:BlobPart[]=[];
    for(let p=await reader.read();!p.done;p=await reader.read()){more();parts.push(p.value as BlobPart)}
    return new Response(new Blob(parts),{status:r.status,statusText:r.statusText,headers:r.headers});
  },quiet,()=>stop.abort());
};
/** `fetch`, answered once all of it is here; a download that stalls fails. */
export const fetchArriving=arriving(QUIET_MS);
export const fetchPatiently=arriving(PATIENT_MS);
