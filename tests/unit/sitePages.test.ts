import {describe,expect,it} from 'vitest';
import {resolveDeepLink} from '../../src/app/deepLink';
import {DESCRIPTION_MAX,ORIGIN,sitePages,TITLE_MAX,type Offer,type Site} from '../../tools/site/pages';

// (Node's own modules, and the reader that uses them, loaded at run time: the app's typecheck has no Node types.)
const load=(m:string)=>import(/* @vite-ignore */ m);
const {existsSync,readFileSync}=await load('node:fs') as {existsSync:(p:string)=>boolean;readFileSync:(p:string,e:'utf8')=>string};
const {readSite}=await load('../../tools/site/plugin.ts') as {readSite:(root:string)=>Site};

const site=readSite('.'),made=sitePages(site);
const pages=[...made].filter(([file])=>file.endsWith('.html'));
const offered=(o:Offer)=>o.routes.filter(r=>!r.retired);
const onOffer=(JSON.parse(readFileSync('public/integrations/centre-routes.json','utf8')).centres as Offer[]).filter(o=>offered(o).length);
const home=readFileSync('sim/index.html','utf8').replaceAll('%TEST_CENTRES%',String(site.centres.length));

const unescaped=(s:string)=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');
const one=(html:string,re:RegExp)=>{const all=[...html.matchAll(re)];expect(all.length,String(re)).toBe(1);return unescaped(all[0]![1]!)};
const title=(html:string)=>one(html,/<title>([^<]*)<\/title>/g);
const description=(html:string)=>one(html,/<meta name="description" content="([^"]*)">/g);
/** What a reader sees. */
const text=(html:string)=>unescaped(html.slice(html.indexOf('<body>')).replace(/<br>/g,' ').replace(/<[^>]+>/g,''));
const markup=(html:string)=>JSON.parse(one(html,/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))['@graph'] as Array<Record<string,any>>;

describe('pages for search engines and AI assistants',()=>{
  it('has a page for each centre with practice routes on offer, and for no other',()=>{
    expect(pages.map(([f])=>f).sort()).toEqual(['test-centres.html',...onOffer.map(o=>`test-centres/${o.key}.html`)].sort());
  });

  it('gives a centre whose routes are all retired no page, only its mock test in the list (or a free drive, where a mock test is too short)',()=>{
    const route=(retired:boolean)=>({route_id:'x-1',main_roads:['High Street','Station Road'],length_km:5,retired});
    const centre=(name:string)=>({name,lat:52,lon:0,postcode:'AB1 2CD',passRate:50,tests:100});
    const few=sitePages({centres:[centre('Upton'),centre('Barry'),centre('Lairg')],legal:[],shortTests:['Lairg'],offers:[{centre:'Upton',key:'upton',routes:[route(false)]},{centre:'Barry',key:'barry',routes:[route(true)]}]});
    expect([...few.keys()].filter(f=>f.includes('/'))).toEqual(['test-centres/upton.html']);
    expect(few.get('test-centres.html')).toContain('href="test/barry"');
    expect(few.get('test-centres.html')).toContain('href="drive/lairg"');
    expect([...few.values()].join('')).not.toContain('test/lairg');
    expect(few.get('sitemap.xml')).not.toContain('barry');
    expect(few.get('llms.txt')).not.toContain('Barry');
  });

  it('gives each page its own title and description, no longer than a search result shows, and a picture that is there',()=>{
    const heads=[home,...pages.map(([,html])=>html)].map(html=>({image:one(html,/<meta property="og:image" content="([^"]*)">/g),title:title(html),description:description(html),og:one(html,/<meta property="og:title" content="([^"]*)">/g),ogDescription:one(html,/<meta property="og:description" content="([^"]*)">/g)}));
    for(const h of heads){
      expect(h.title.length,h.title).toBeLessThanOrEqual(TITLE_MAX);
      expect(h.description.length,h.description).toBeLessThanOrEqual(DESCRIPTION_MAX);
      expect([h.og,h.ogDescription]).toEqual([h.title,h.description]);
      expect(h.image.startsWith(`${ORIGIN}/`)&&existsSync(`public${h.image.slice(ORIGIN.length)}`),h.image).toBe(true);
    }
    expect(new Set(heads.map(h=>h.title)).size).toBe(heads.length);
    expect(new Set(heads.map(h=>h.description)).size).toBe(heads.length);
  });

  it('links only to pages that are there, and to training that opens at the centre named',()=>{
    const routes=onOffer.flatMap(o=>offered(o).map(r=>r.route_id)),centres=site.centres.map(c=>c.name);
    for(const [file,html] of pages){
      const own=onOffer.find(o=>file===`test-centres/${o.key}.html`);
      for(const [,href,label] of html.matchAll(/<a href="([^"]+)"[^>]*>(.*?)<\/a>/g)){
        const to=new URL(href!,`${ORIGIN}/${file}`),path=to.pathname.slice(1),at=`${file}: ${href}`;
        if(to.protocol==='mailto:')continue;
        if(to.origin!==ORIGIN){expect(to.hostname,at).toMatch(/^www\.(gov|nidirect\.gov|nationalarchives\.gov|openstreetmap)\.(uk|org)$/);continue}
        if(to.hash){expect(html.includes(`id="${to.hash.slice(1)}"`),at).toBe(true);continue}
        if(path===''||made.has(path)||existsSync(`public/${path}`))continue;
        const link=resolveDeepLink(path,routes,centres);
        expect(link,at).not.toBeNull();
        // The centre the link is about: the one in its row of the list or of the nearest, or else the page's own.
        const named=site.centres.find(c=>unescaped(label!).includes(`<b>${c.name}</b>`))?.name??own?.centre;
        if(link?.kind==='scenario')expect(offered(own!).map(r=>r.route_id),at).toContain(link.route);
        else if(link?.kind==='centre'&&named)expect(link.centre,at).toBe(named);
        else if(link?.kind==='centre')expect(html.includes(`<th scope="row">${link.centre}</th>`),at).toBe(true);
        else throw new Error(at);
      }
      if(own)expect(html.includes(`<a href="../scenario/${own.key}"`),file).toBe(true);
    }
  });

  it('marks up for machines what the page shows, and nothing more',()=>{
    for(const [file,html] of pages){
      const [page,trail]=markup(html) as [Record<string,any>,Record<string,any>],seen=text(html),shows=(words:string)=>expect(seen.includes(words),`${file}: ${words}`).toBe(true);
      expect(page).toMatchObject({'@type':'WebPage',url:`${ORIGIN}/${file}`,name:title(html),description:description(html)});
      if(page.about){
        shows(page.about.name);
        if(page.about.address.postalCode)shows(page.about.address.postalCode);
      }
      expect(trail['@type']).toBe('BreadcrumbList');
      for(const {name,item} of trail.itemListElement){
        shows(file==='test-centres.html'&&name==='UK test centres'?'UK driving test centres':name);
        expect(item===`${ORIGIN}/`||made.has(item.slice(ORIGIN.length+1)),item).toBe(true);
      }
    }
    // (The home page: the drives it says it has are the ones on its cards.)
    const app=markup(home).find(m=>m['@type']==='WebApplication')!;
    for(const f of app.featureList)expect(text(home).includes(f),f).toBe(true);
  });

  it('works without scripts or other sites, and keeps to our words',()=>{
    for(const [file,html] of made){
      expect(/—|\b(?:[Cc]onfirmed|[Ll]ikely|undefined|NaN|null)\b/.exec(html)?.[0],file).toBeUndefined();
      if(!file.endsWith('.html'))continue;
      expect(/<script(?! type="application\/ld\+json">)|<link rel="stylesheet"|<iframe| src="(?!\.\.?\/)/.exec(html)?.[0],file).toBeUndefined();
      const seen=text(html);
      for(const words of ['They are not official DVSA routes.','OpenStreetMap contributors','Open Government Licence v3.0'])expect(seen.includes(words),`${file}: ${words}`).toBe(true);
    }
  });
});
