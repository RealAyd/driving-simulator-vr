// Seals files into one pack the app opens in memory (src/assets/sealedPack.ts), so that licensed models and pictures
// are not served as plain, ready-to-reuse files (a licence that forbids letting users extract the original assets).
//
//   node tools/assets/seal-pack.mjs <out.pack> <file> [<file> ...]
//
// Layout: "DPSP", then (scrambled) a 4-byte little-endian header length, the header (JSON: name, type, offset, length
// of each file) and the files' bytes. Scrambling is a keyed byte stream: it stops the files being used as they are; it
// is not encryption (the app must be able to open them).
import fs from 'node:fs';import path from 'node:path';
const [,,out,...files]=process.argv;
const TYPES={'.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
export function scramble(bytes,from){
  let s=(0x9e3779b9^bytes.length)>>>0||1;
  for(let i=from;i<bytes.length;i++){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;bytes[i]^=s&255}
  return bytes;
}
if(out){
  const parts=files.map(f=>fs.readFileSync(f));
  let offset=0;
  const header=Buffer.from(JSON.stringify(files.map((f,i)=>{const e={name:path.basename(f),type:TYPES[path.extname(f)]??'application/octet-stream',offset,length:parts[i].length};offset+=parts[i].length;return e})));
  const length=Buffer.alloc(4);length.writeUInt32LE(header.length);
  const pack=Buffer.concat([Buffer.from('DPSP'),length,header,...parts]);
  scramble(pack,4);
  fs.writeFileSync(out,pack);
  console.log(out,pack.length,'bytes,',files.length,'files');
}
