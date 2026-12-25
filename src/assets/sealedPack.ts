import {fetchArriving} from './arriving';
import {versioned} from './versioned';

/**
 * A sealed pack (tools/assets/seal-pack.mjs): licensed models and pictures in one scrambled file, opened here in
 * memory, so the originals are never served as plain files a visitor could save and reuse (a condition of their
 * licence: docs/assets/LICENSED-PACKS.md). Scrambling, not encryption: the app has to be able to open it.
 */
export interface SealedFile{name:string;type:string;bytes:Uint8Array}

/** The same keyed byte stream the tool applies (applying it twice gives the bytes back). */
function scramble(bytes:Uint8Array,from:number):void{
  let s=(0x9e3779b9^bytes.length)>>>0||1;
  for(let i=from;i<bytes.length;i++){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;bytes[i]=bytes[i]!^(s&255)}
}

/** The files in a pack's bytes, or null if it is not one (the bytes given are changed). */
export function unseal(pack:Uint8Array):SealedFile[]|null{
  if(pack.length<8||String.fromCharCode(pack[0]!,pack[1]!,pack[2]!,pack[3]!)!=='DPSP')return null;
  scramble(pack,4);
  const headerLength=new DataView(pack.buffer,pack.byteOffset+4,4).getUint32(0,true),start=8+headerLength;
  if(start>pack.length)return null;
  try{
    const entries=JSON.parse(new TextDecoder().decode(pack.subarray(8,start))) as Array<{name:string;type:string;offset:number;length:number}>;
    return entries.map(e=>({name:e.name,type:e.type,bytes:pack.subarray(start+e.offset,start+e.offset+e.length)}));
  }catch{return null}
}

/** A pack's files as in-memory addresses by name, and `close` to free them once loaded; null if it cannot be had. */
export async function openSealedPack(url:string):Promise<{url(name:string):string|null;close():void}|null>{
  try{
    const res=await fetchArriving(versioned(url));
    if(!res.ok)return null;
    const files=unseal(new Uint8Array(await res.arrayBuffer()));
    if(!files)return null;
    const urls=new Map(files.map(f=>[f.name,URL.createObjectURL(new Blob([f.bytes as BlobPart],{type:f.type}))]));
    return {url:name=>urls.get(name)??null,close:()=>{for(const u of urls.values())URL.revokeObjectURL(u);urls.clear()}};
  }catch{return null}
}
