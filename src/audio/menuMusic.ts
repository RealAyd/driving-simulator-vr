/**
 * Quiet music in the menus: from the home screen up to the moment a drive starts. Never in a drive, in a pause or a
 * question in one or on its results, never over a voice, and never while the page is out of sight. One small file,
 * downloaded after the first tap (browsers play nothing before one), looped through the app's own audio context.
 * The learner's switch is in Me; it stays off once turned off.
 */
import {fetchArriving} from '../assets/arriving';
import {versioned} from '../assets/versioned';

/** What decides whether the music plays. */
export interface Moment{
  /** The menus are showing: the home screen and every screen from there to the start of a drive. */
  menus:boolean;
  /** The learner has tapped or pressed a key, so sound may play. */
  tapped:boolean;
  /** Someone is speaking. */
  speaking:boolean;
  /** The page is out of sight: another tab, or another app. */
  hidden:boolean;
  /** The learner's Music switch. */
  on:boolean;
  /** All sound is off. */
  muted:boolean;
}
export const musicPlays=(m:Moment):boolean=>m.menus&&m.tapped&&m.on&&!m.speaking&&!m.hidden&&!m.muted;

/**
 * The file, and the part of it repeated (seconds): tools/music/make_loop.py prints these. The music carries on past
 * both ends of that part, so whatever silence MP3 adds to the ends of a file is never played.
 */
export const MENU_MUSIC={url:'assets/music/menu.mp3',from:.5,to:77.3};

const MUSIC_KEY='driving-practice-music';
/** The file is evened to -20 LUFS: at this it is heard at -30, about 12 dB under the instructor and the examiner. */
const LEVEL=.32;
/** Seconds to fade in; to fade out as a drive starts; to stop for a voice, the switch or a page put away. */
const IN=2.5,OUT=1,CUT=.15;

/** The music playing: from where in the loop, since when and until when (seconds, the audio clock), and its volume. */
interface Tone{source:AudioBufferSourceNode;gain:GainNode;at:number;since:number;until:number;ramp:{from:number;to:number;start:number;end:number}}

export class MenuMusic{
  /** The app's audio context, once the sound has started. */
  audio:()=>AudioContext|null=()=>null;
  /** Called before the music starts: wakes the sound where a phone has left it silent. */
  wake:()=>Promise<void>=()=>Promise.resolve();

  private now:Moment={menus:false,tapped:false,speaking:false,hidden:false,on:true,muted:false};
  private tone:Tone|null=null;
  private starting=false;
  private bytes:Promise<ArrayBuffer>|null=null;
  /** Decoded, it takes about 25 MB: kept only while the menus show. */
  private buffer:AudioBuffer|null=null;
  private failures=0;
  /** Where in the loop it stopped (seconds): it goes on from there. */
  private place=0;

  constructor(){
    try{this.now.on=localStorage.getItem(MUSIC_KEY)!=='0'}catch{/* private browsing: on */}
  }

  /** The learner's switch, kept on this device. */
  get on():boolean{return this.now.on}
  setOn(on:boolean):void{
    try{localStorage.setItem(MUSIC_KEY,on?'1':'0')}catch{/* this visit only */}
    this.set({on});
  }

  /** Something has changed: the music starts or stops as it asks. */
  set(change:Partial<Moment>):void{
    this.now={...this.now,...change};
    if(musicPlays(this.now)){void this.start();return}
    // (Still fading out as the first words of a drive come: it makes way for them.)
    const {menus,speaking,hidden,muted}=this.now;
    this.fadeOut(menus||speaking||hidden||muted?CUT:OUT);
    if(!menus)this.buffer=null;
  }

  /** Some of it can still be heard (fading out included). */
  get sounding():boolean{return !!this.tone&&(this.audio()?.currentTime??0)<this.tone.until}

  /** Diagnostics: the switch, whether it plays (not fading out), its volume now, and whether it was downloaded. */
  get stats(){
    const tone=this.tone,t=this.audio()?.currentTime??0;
    return {on:this.now.on,playing:tone?.until===Infinity,level:tone?level(tone,t):0,downloaded:!!this.bytes};
  }

  private async start():Promise<void>{
    const ctx=this.audio();
    if(!ctx||this.starting||this.tone?.until===Infinity||this.failures>2)return;
    this.starting=true;
    try{
      this.bytes??=fetchArriving(versioned(MENU_MUSIC.url),{priority:'low'}).then(r=>{if(!r.ok)throw new Error(String(r.status));return r.arrayBuffer()});
      const bytes=await this.bytes;
      // (A copy: decoding empties what it is given, and coming back to the menus needs no second download.)
      if(musicPlays(this.now))this.buffer??=await ctx.decodeAudioData(bytes.slice(0));
      // (Not waited for longer than a second: a phone may keep the sound to itself until the next tap.)
      if(musicPlays(this.now))await Promise.race([this.wake(),new Promise(r=>setTimeout(r,1000))]);
      if(musicPlays(this.now)&&this.buffer&&ctx.state==='running')this.play(ctx,this.buffer);
    }catch{
      // No connection, or a browser that cannot play the file: tried again at a later tap, twice at most.
      this.bytes=null;this.failures++;
    }finally{
      this.starting=false;
      if(!this.now.menus)this.buffer=null;
    }
  }

  private play(ctx:AudioContext,buffer:AudioBuffer):void{
    const t=ctx.currentTime;
    // (One still fading out: this goes on from the same place, under it.)
    if(this.tone)this.place=placeAt(this.tone,t);
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffer;source.loop=true;source.loopStart=MENU_MUSIC.from;source.loopEnd=MENU_MUSIC.to;
    source.connect(gain).connect(ctx.destination);
    const tone:Tone={source,gain,at:this.place,since:t,until:Infinity,ramp:{from:0,to:0,start:t,end:t}};
    source.onended=()=>{
      gain.disconnect();
      if(this.tone===tone){this.place=placeAt(tone,tone.until);this.tone=null}
    };
    this.tone=tone;
    fade(tone,t,LEVEL,IN);
    source.start(t,MENU_MUSIC.from+this.place);
  }

  /** (Timed on the audio clock: a page being put away may be frozen before a timer would run.) */
  private fadeOut(seconds:number):void{
    const tone=this.tone,t=this.audio()?.currentTime??0;
    if(!tone||t+seconds>=tone.until)return;
    fade(tone,t,0,seconds);
    tone.until=t+seconds;
    try{tone.source.stop(tone.until)}catch{/* an old Safari allows one stop: silent all the same */}
  }
}

/** Where in the loop (seconds from its start) the music is at time `t`. */
function placeAt(tone:Tone,t:number):number{
  return (tone.at+Math.max(0,Math.min(t,tone.until)-tone.since))%(MENU_MUSIC.to-MENU_MUSIC.from);
}
/** Its volume at time `t`: worked out here, as not every browser reports a volume that is changing. */
function level({ramp}:Tone,t:number):number{
  const through=ramp.end>ramp.start?Math.max(0,Math.min(1,(t-ramp.start)/(ramp.end-ramp.start))):1;
  return ramp.from+(ramp.to-ramp.from)*through;
}
function fade(tone:Tone,t:number,to:number,seconds:number):void{
  const from=level(tone,t),volume=tone.gain.gain;
  volume.cancelScheduledValues(t);volume.setValueAtTime(from,t);volume.linearRampToValueAtTime(to,t+seconds);
  tone.ramp={from,to,start:t,end:t+seconds};
}
