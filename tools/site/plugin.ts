import fs from 'node:fs';
import path from 'node:path';
import type {Plugin} from 'vite';
import {sitePages,type Centre,type Offer,type Site} from './pages.ts';

/** What the pages are made from, read from the repository at `root`. */
export function readSite(root:string):Site{
  const json=(file:string)=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
  const drivable=new Set<string>(json('public/centres/index.json').centres);
  return {
    centres:(json('content/centres/test-centres.json') as Centre[]).filter(c=>drivable.has(c.name)),
    offers:json('public/integrations/centre-routes.json').centres as Offer[],
    shortTests:json('tools/site/short-mock-tests.json') as string[],
    legal:fs.readdirSync(path.join(root,'public/legal')).filter(f=>f.endsWith('.html')).sort()
  };
}

/** Writes the pages (pages.ts) into the built site, and the number of test centres into the home page's description. */
export function sitePlugin(root:string):Plugin{
  const site=readSite(root);
  return {
    name:'site-pages',
    transformIndexHtml:html=>html.replaceAll('%TEST_CENTRES%',String(site.centres.length)),
    writeBundle({dir}){
      for(const [file,text] of sitePages(site)){
        const to=path.join(dir!,file);
        fs.mkdirSync(path.dirname(to),{recursive:true});
        fs.writeFileSync(to,text);
      }
    }
  };
}
