// Tells the search engines that share IndexNow (Bing, Yandex, Naver, Seznam) which pages the site has: every address in the
// built sitemap. Run after a deploy, from the build that went live.
//   node tools/site/indexnow.mjs          shows what would be sent
//   node tools/site/indexnow.mjs --send   sends it
// The key is no secret: it is the name and the content of a file the site serves (public/<key>.txt), which proves the
// addresses are ours.
import {readdirSync,readFileSync} from 'node:fs';

const root=new URL('../../',import.meta.url);
const key=readdirSync(new URL('public/',root)).find(f=>/^[0-9a-f]{32}\.txt$/.test(f)).slice(0,32);
const urlList=[...readFileSync(new URL('dist-sim/sitemap.xml',root),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const {origin,host}=new URL(urlList[0]),keyLocation=`${origin}/${key}.txt`;

if(!process.argv.includes('--send')){
  console.log(`${urlList.join('\n')}\n${urlList.length} addresses for ${host}, key at ${keyLocation}. Nothing sent: add --send.`);
}else{
  const live=await fetch(keyLocation);
  if(!live.ok||(await live.text()).trim()!==key)throw new Error(`${keyLocation} is not live: deploy first.`);
  const answer=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host,key,keyLocation,urlList})});
  console.log(`${urlList.length} addresses sent: ${answer.status} ${answer.statusText}`);
  if(!answer.ok)process.exitCode=1;
}
