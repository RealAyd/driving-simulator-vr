import {versioned} from './versioned';

/** A gzipped JSON file served beside the app, unpacked. Null: not there, or this browser cannot unpack it. */
export async function fetchPacked<T>(file:string,fetcher:typeof fetch,init?:RequestInit):Promise<T|null>{
  const Stream=(globalThis as {DecompressionStream?:typeof DecompressionStream}).DecompressionStream;
  if(!Stream)return null;
  try{
    const r=await (init?fetcher(versioned(file),init):fetcher(versioned(file)));
    if(!r.ok)return null;
    // Gzipped as stored; some servers unzip it on the way (Content-Encoding), then it is the JSON already.
    const bytes=new Uint8Array(await r.arrayBuffer());
    const zipped=bytes[0]===0x1f&&bytes[1]===0x8b;
    return JSON.parse(zipped?await new Response(new Blob([bytes]).stream().pipeThrough(new Stream('gzip'))).text():new TextDecoder().decode(bytes)) as T;
  }catch{return null}
}
