// Runs in the page after pageClock.js. The app makes all its sound in the page (engine, tyres, the cars nearby, the
// indicator's tick, the examiner's recorded voice). For a film it is given an offline audio context that says it is
// playing, moved on one film frame at a time, so the sound is the app's own and stays in step with the picture.
(()=>{
  const Offline=window.OfflineAudioContext,RATE=48000;
  let ctx=null,carryOn=null,stopAt=null,whole=null,at=0,most=0;
  const step=128/RATE,on=s=>Math.max(step,Math.round(s/step)*step);
  window.AudioContext=window.webkitAudioContext=function(){
    if(ctx)return ctx;
    most=window.__filmSound.seconds;
    ctx=new Offline({numberOfChannels:2,length:Math.ceil(RATE*most),sampleRate:RATE});
    carryOn=ctx.resume.bind(ctx);stopAt=ctx.suspend.bind(ctx);
    Object.defineProperty(ctx,'state',{get:()=>'running'});
    ctx.resume=ctx.suspend=ctx.close=()=>Promise.resolve();
    at=step;
    const first=stopAt(at);whole=ctx.startRendering();whole.catch(()=>{});
    ready=first;
    return ctx;
  };
  let ready=null;
  const sound={
    /** The longest the sound can run (seconds from when the app starts it); set before the drive starts. */
    seconds:120,
    /** Where the sound has got to (seconds). */
    get at(){return at},
    get on(){return !!ctx},
    /** Moves the sound on `ms`, with what the app has just asked of it. */
    async step(ms){
      if(!ctx)return;
      await ready;
      const to=on(at+ms/1000);
      if(to<=at||to>=most-step)return;
      ready=stopAt(to);await carryOn();await ready;at=to;
    },
    /** The sound from one moment to another (seconds), as a WAV file in base64. Ends the sound. */
    async wav(from,to){
      if(!ctx)return null;
      await ready;await carryOn();
      const b=await whole,a=Math.round(from*RATE),n=Math.min(b.length-a,Math.round((to-from)*RATE)),l=b.getChannelData(0),r=b.getChannelData(1);
      const d=new DataView(new ArrayBuffer(44+n*4)),text=(o,s)=>{for(let i=0;i<s.length;i++)d.setUint8(o+i,s.charCodeAt(i))};
      text(0,'RIFF');d.setUint32(4,36+n*4,true);text(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,2,true);
      d.setUint32(24,RATE,true);d.setUint32(28,RATE*4,true);d.setUint16(32,4,true);d.setUint16(34,16,true);text(36,'data');d.setUint32(40,n*4,true);
      const v=x=>Math.max(-32768,Math.min(32767,Math.round(x*32767)));
      for(let i=0;i<n;i++){d.setInt16(44+i*4,v(l[a+i]),true);d.setInt16(46+i*4,v(r[a+i]),true)}
      const bytes=new Uint8Array(d.buffer);let s='';
      for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));
      return btoa(s);
    }
  };
  Object.defineProperty(window,'__filmSound',{value:sound});
})();
