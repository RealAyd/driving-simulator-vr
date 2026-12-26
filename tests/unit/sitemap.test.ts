import {describe,expect,it} from 'vitest';
import {ORIGIN,sitePages,type Site} from '../../tools/site/pages';
// (Node's fs, and the reader that uses it, loaded at run time: the app's typecheck has no Node types.)
const load=(m:string)=>import(/* @vite-ignore */ m);
const {readdirSync,readFileSync}=await load('node:fs') as {readdirSync:(p:string)=>string[];readFileSync:(p:string,e:'utf8')=>string};
const {readSite}=await load('../../tools/site/plugin.ts') as {readSite:(root:string)=>Site};

const made=sitePages(readSite('.')),sitemap=made.get('sitemap.xml')!;
const robots=readFileSync('public/robots.txt','utf8');
const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]!);
/** The page a listed address serves: the home page, one made at build time (tools/site), or a file under public/. */
const pageAt=(loc:string)=>{const p=new URL(loc).pathname.slice(1);return p===''?readFileSync('sim/index.html','utf8'):made.get(p)??readFileSync(`public/${p}`,'utf8')};

describe('sitemap and robots',()=>{
  it('lists the home page, every page made and the legal pages, each once',()=>{
    expect(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(sitemap).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    const expected=['',...[...made.keys()].filter(f=>f.endsWith('.html')),...readdirSync('public/legal').map(f=>`legal/${f}`)];
    expect([...locs].sort()).toEqual(expected.map(f=>`${ORIGIN}/${f}`).sort());
    for(const loc of locs){
      expect(loc.startsWith(`${ORIGIN}/`),loc).toBe(true);
      expect(loc,loc).not.toMatch(/[?#]/);
      const html=pageAt(loc);
      expect(html,loc).not.toMatch(/noindex/);
      expect(html,loc).toContain(`<link rel="canonical" href="${loc}">`);
    }
  });
  it('keeps private pages, the API and sign-in or checkout returns out',()=>{
    for(const loc of locs)expect(loc).not.toMatch(/admin|support|\/api\/|signin|checkout/);
    for(const rule of ['Disallow: /admin.html','Disallow: /support.html','Disallow: /api/','Disallow: /*?*signin=','Disallow: /*?*checkout='])
      expect(robots).toContain(rule);
    expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
  });
  it('serves the key that IndexNow checks (tools/site/indexnow.mjs)',()=>{
    const keys=readdirSync('public').filter(f=>/^[0-9a-f]{32}\.txt$/.test(f));
    expect(keys.map(f=>`${readFileSync(`public/${f}`,'utf8')}.txt`)).toEqual(keys);
    expect(keys.length).toBe(1);
  });
});
