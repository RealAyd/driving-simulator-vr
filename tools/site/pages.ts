/**
 * What search engines and AI assistants read: a page for each test centre with practice routes, the list of every centre,
 * sitemap.xml and llms.txt. Made at build time (plugin.ts) from what is public already: DVSA's centres (content/centres),
 * the places that can be driven (public/centres) and the routes on offer (public/integrations/centre-routes.json). A centre
 * added or taken off there needs no work here.
 *
 * Plain pages: no script, nothing fetched from another site, and only facts. What is marked up for machines is on the page.
 */
export const ORIGIN='https://vr.drivingpractice.live';
/** What a search result has room for. */
export const TITLE_MAX=60,DESCRIPTION_MAX=155;
/** Who publishes the pages, as drivingpractice.live marks itself up. */
const PUBLISHER={'@type':'Organization','@id':'https://drivingpractice.live/#organisation',name:'Driving Practice',url:'https://drivingpractice.live/'};
/** The year of DVSA's pass rates (content/centres/README.md). */
const YEAR='April 2024 to March 2025';

export interface Centre{name:string;lat:number;lon:number;postcode?:string|null;passRate:number|null;tests:number}
export interface Offer{centre:string;key:string;routes:ReadonlyArray<{route_id:string;main_roads:readonly string[];length_km:number;retired:boolean}>}
export interface Site{
  /** The centres that can be driven. */
  centres:readonly Centre[];
  offers:readonly Offer[];
  /** The centres whose map is too small for a mock test worth the name, under three directions: a free drive is offered instead
   * (short-mock-tests.json, kept true by tests/unit/shortMockTests.test.ts). */
  shortTests:readonly string[];
  /** The legal pages' file names (public/legal). */
  legal:readonly string[];
}
/** A centre with a page: its facts, and the routes offered there now. */
interface Listed extends Centre{key:string;routes:Offer['routes']}

const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const byName=(a:Centre,b:Centre)=>a.name.localeCompare(b.name,'en-GB');
const count=(n:number,thing:string)=>`${n} ${thing}${n===1?'':'s'}`;
const and=(list:readonly string[])=>list.length<2?list.join(''):`${list.slice(0,-1).join(', ')} and ${list.at(-1)}`;
const percent=(rate:number|null)=>rate===null?'':`${rate.toFixed(1)}%`;
/** The first that fits, or else the last. */
const fitting=(max:number,...texts:string[])=>texts.find(t=>t.length<=max)??texts.at(-1)!;
/** The names and numbers a driver sees on signs: a council's own numbers for its small roads (C3s, U21) are on none. */
const signed=(roads:readonly string[])=>roads.filter(r=>!/^[CDU]\d+\w*$/.test(r));
/** A centre's name in the app's links (src/app/deepLink.ts). */
const slug=(s:string)=>s.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

/** Straight-line miles. */
function miles(a:Centre,b:Centre):number{
  const rad=Math.PI/180,h=Math.sin((b.lat-a.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lon-a.lon)*rad/2)**2;
  return 2*3958.8*Math.asin(Math.sqrt(h));
}

const listed=(site:Site):Listed[]=>site.offers.flatMap(o=>{
  const routes=o.routes.filter(r=>!r.retired),centre=site.centres.find(c=>c.name===o.centre);
  return routes.length&&centre?[{...centre,key:o.key,routes}]:[];
}).sort(byName);

const STYLE=`:root{color-scheme:light dark;--ink:#0f172a;--soft:#475569;--bg:#f8fafc;--card:#fff;--line:#e2e8f0;--accent:#0f766e;--on:#fff}
@media (prefers-color-scheme:dark){:root{--ink:#f1f5f9;--soft:#94a3b8;--bg:#070b16;--card:#0d1321;--line:#1e293b;--accent:#2dd4bf;--on:#04201d}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,system-ui,sans-serif}
main{max-width:760px;margin:0 auto;padding:14px 16px 48px}a{color:var(--accent)}p{margin:0 0 14px}
nav{display:flex;align-items:center;flex-wrap:wrap;gap:2px 18px;font-size:15px}nav a{padding:6px 0}
.top{margin:0 0 14px}.top a:first-child{display:flex;align-items:center;gap:9px;color:inherit;font-weight:700;text-decoration:none}
.mark{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:linear-gradient(140deg,#2dd4bf,#0e7490);color:#04201d}
h1{font-size:30px;line-height:1.18;margin:0 0 10px;text-wrap:balance}h2{font-size:19px;margin:30px 0 10px}
.go{display:flex;flex-wrap:wrap;gap:10px}.go a{flex:1 1 260px;text-align:center;padding:13px 16px;border:1px solid var(--accent);border-radius:14px;font-weight:650;text-decoration:none}
.go a:first-child{background:var(--accent);color:var(--on)}
.facts{display:flex;gap:10px;margin:0 0 8px}.facts div{flex:1}.facts div,.rows{background:var(--card);border:1px solid var(--line);border-radius:14px}
.facts div{padding:10px 14px}dt{color:var(--soft);font-size:13px}dd{margin:0;font-size:20px;font-weight:650;white-space:nowrap}
.rows{list-style:none;margin:0 0 8px;padding:0}.rows li+li{border-top:1px solid var(--line)}.rows a{display:block;padding:11px 14px;color:inherit;text-decoration:none}
.rows b{color:var(--accent)}.rows i{float:right;margin-left:12px;font-style:normal;color:var(--soft)}
.small,footer{color:var(--soft);font-size:14px}footer{border-top:1px solid var(--line);margin-top:34px;padding-top:14px}
.letters a{padding:6px 5px;min-width:26px;text-align:center}.letters{gap:0 4px;margin:0 0 6px}
table{border-collapse:collapse;width:100%;font-size:15px}td,th{border-bottom:1px solid var(--line);padding:10px 8px 10px 0;text-align:left;vertical-align:top}
thead th{color:var(--soft);font-size:13px;font-weight:600}tbody th{font-weight:600}.letter th{font-size:19px;padding-top:24px}td{white-space:nowrap}
@media (max-width:480px){h1{font-size:25px}dd{font-size:17px}.facts{gap:8px}.facts div{padding:9px 11px}table{font-size:14px}}`;

/** The simulator's own mark (sim/index.html, .brand-mark). */
const MARK='<span class="mark"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M3.8 11h5.9M14.3 11h5.9M12 14.2V20"/></svg></span>';

const LIST='test-centres.html';
const fileOf=(c:Listed)=>`test-centres/${c.key}.html`;

interface Page{file:string;name:string;title:string;description:string;body:string;about?:object}

/** A page: its head for search results and shared links, and the top and foot every page has. */
function page({file,name,title,description,body,about}:Page,legal:readonly string[]):string{
  const url=`${ORIGIN}/${file}`,up=file.includes('/')?'../':'./';
  const trail=[['Driving Practice',`${ORIGIN}/`],['UK test centres',`${ORIGIN}/${LIST}`],...(file===LIST?[]:[[name,url]])];
  const markup={'@context':'https://schema.org','@graph':[
    {'@type':'WebPage','@id':url,url,name:title,description,inLanguage:'en-GB',publisher:PUBLISHER,...(about?{about}:{})},
    {'@type':'BreadcrumbList',itemListElement:trail.map(([label,item],i)=>({'@type':'ListItem',position:i+1,name:label,item}))}
  ]};
  return `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}"><link rel="icon" type="image/png" href="${up}icon-180.png">
<meta property="og:type" content="website"><meta property="og:site_name" content="Driving Practice"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${ORIGIN}/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(markup).replace(/</g,'\\u003c')}</script>
<style>
${STYLE}
</style></head>
<body><main>
<nav class="top"><a href="${up}">${MARK}Driving Practice</a>${file===LIST?'':`<a href="${up}${LIST}">UK test centres</a>`}</nav>
${body}
<footer>
<p>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>. Test centre names, addresses and pass rates: Driver and Vehicle Standards Agency, contains public sector information licensed under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</a>.</p>
<nav>${legal.map(f=>`<a href="${up}legal/${f}">${legalName(f)}</a>`).join('')}<a href="mailto:support.drivingpractice@gmail.com">support.drivingpractice@gmail.com</a></nav>
</footer>
</main></body></html>
`;
}
const legalName=(file:string)=>file[0]!.toUpperCase()+file.slice(1,-'.html'.length);
const OURS='<p class="small">Practice routes are ours, built from map data. They are not official DVSA routes.</p>';

/** What a visitor can drive at a centre besides practice routes: its link in the app, and what it is. */
const drives=(site:Site,c:Centre)=>site.shortTests.includes(c.name)?{to:`drive/${slug(c.name)}`,what:'free drive'}:{to:`test/${slug(c.name)}`,what:'mock test'};

function centrePage(c:Listed,site:Site,pages:ReadonlyMap<string,Listed>,average:string):string{
  const name=esc(c.name),free=`../drive/${slug(c.name)}`,mock=drives(site,c).what==='mock test'?`../test/${slug(c.name)}`:null,routes=count(c.routes.length,'practice route');
  const intro=`Practise for your driving test at ${c.name}: ${routes}`,on=` on roads such as ${and(signed(c.routes[0]!.main_roads).slice(0,2))}`,also=mock?', mock tests and free drives.':', and free drives.';
  const rate=c.passRate===null?'':` Pass rate ${percent(c.passRate)}.`;
  const facts=[c.postcode?['Postcode',c.postcode]:[],c.passRate===null?[]:['Pass rate',percent(c.passRate)],c.passRate===null?[]:['Car tests',c.tests.toLocaleString('en-GB')]].filter(f=>f.length);
  const near=site.centres.filter(o=>o.name!==c.name).map(o=>({o,far:miles(c,o)})).sort((a,b)=>a.far-b.far).slice(0,5);
  return page({
    file:fileOf(c),name:c.name,
    title:fitting(TITLE_MAX,`${c.name} driving test practice routes | Driving Practice`,`${c.name} driving test practice routes`,`${c.name} driving test`),
    description:fitting(DESCRIPTION_MAX,intro+on+also+rate,intro+on+also,intro+also+rate,intro+also),
    about:{'@type':'Place',name:`${c.name} driving test centre`,address:{'@type':'PostalAddress',...(c.postcode?{postalCode:c.postcode}:{}),addressCountry:'GB'}},
    body:`<h1>${name} driving test centre: practice routes</h1>
<p>Drive the roads round the centre in a 3D simulator. Make the decisions along a practice route${mock?`, follow the examiner's directions in a mock test, or explore in a <a href="${free}" rel="nofollow">free drive</a>`:', or explore in a free drive'}.</p>
<p class="go"><a href="../scenario/${c.key}" rel="nofollow">Practise at ${name}</a>${mock?`<a href="${mock}" rel="nofollow">Take a mock test</a>`:`<a href="${free}" rel="nofollow">Free drive</a>`}</p>
<dl class="facts">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v!)}</dd></div>`).join('')}</dl>${c.passRate===null?'':`
<p class="small">${YEAR}. The pass rate for all test centres was ${average}.</p>`}
<h2>${routes}</h2>
<ul class="rows">${c.routes.map(r=>`<li><a href="../scenario/${r.route_id}" rel="nofollow"><i>${(r.length_km*.621371).toFixed(1)} miles</i><b>Route ${r.route_id.split('-').at(-1)}</b><br>${esc(and(signed(r.main_roads)))}</a></li>`).join('')}</ul>
${OURS}
<h2>Nearest test centres</h2>
<ul class="rows">${near.map(({o,far})=>{
      const own=pages.get(o.name),other=drives(site,o);
      return `<li><a href="${own?`${own.key}.html"`:`../${other.to}" rel="nofollow"`}><i>${far.toFixed(far<10?1:0)} miles</i><b>${esc(o.name)}</b>${own?'':` ${other.what}`}</a></li>`;
    }).join('')}</ul>
<p class="small">Distances are in a straight line.</p>
<h2>Book your driving test</h2>
${/^BT\d/.test(c.postcode??'')?'<p>In Northern Ireland: <a href="https://www.nidirect.gov.uk/articles/guide-booking-your-practical-driving-test">how to book on nidirect</a>.</p>'
    :'<p>On GOV.UK: <a href="https://www.gov.uk/book-driving-test">book</a>, <a href="https://www.gov.uk/change-driving-test">change</a> or <a href="https://www.gov.uk/check-driving-test">check</a> your test.</p>'}`
  },site.legal);
}

function listPage(site:Site,pages:ReadonlyMap<string,Listed>):string{
  const letters=new Map<string,Centre[]>();
  for(const c of [...site.centres].sort(byName))letters.set(c.name[0]!,[...letters.get(c.name[0]!)??[],c]);
  const row=(c:Centre)=>{
    const own=pages.get(c.name),name=esc(c.name),other=drives(site,c);
    return `<tr><th scope="row">${own?`<a href="${fileOf(own)}">${name}</a>`:name}</th><td>${c.postcode??''}</td><td>${percent(c.passRate)}</td><td>${own?count(own.routes.length,'route'):`<a href="${other.to}" rel="nofollow">${other.what[0]!.toUpperCase()}${other.what.slice(1)}</a>`}</td></tr>`;
  };
  return page({
    file:LIST,name:'UK test centres',
    title:'UK driving test centres and pass rates | Driving Practice',
    description:`${site.centres.length} UK driving test centres with postcodes and pass rates, ${pages.size} of them with practice routes to drive in the simulator.`,
    body:`<h1>UK driving test centres</h1>
<p>${site.centres.length} centres, ${pages.size} with practice routes.</p>
<nav class="letters" aria-label="Letters">${[...letters.keys()].map(l=>`<a href="#${l}">${l}</a>`).join('')}</nav>
<table><thead><tr><th scope="col">Test centre</th><th scope="col">Postcode</th><th scope="col">Pass rate</th><th scope="col">Practise</th></tr></thead>
${[...letters].map(([l,centres])=>`<tbody><tr class="letter" id="${l}"><th colspan="4" scope="rowgroup">${l}</th></tr>
${centres.map(row).join('\n')}</tbody>`).join('\n')}
</table>
<p class="small">Pass rates: car tests, ${YEAR}. DVSA gives none for centres left blank.</p>
${OURS}`
  },site.legal);
}

const llms=(site:Site,pages:ReadonlyMap<string,Listed>)=>`# Driving Practice Simulator

> A 3D driving simulator for UK learner drivers, in the web browser of a phone or computer. It is practice only: it does not replace lessons with an approved driving instructor, and its practice routes are not official DVSA routes.

## Practice

- [Driving Practice Simulator](${ORIGIN}/): Test Route Scenarios (the decisions along a practice route), mock tests with the examiner's directions, Guided Practice (lessons, drills and manoeuvres) and Free Drive.
- [UK test centres](${ORIGIN}/${LIST}): ${site.centres.length} driving test centres with postcodes and pass rates, ${pages.size} of them with practice routes.

## Test centres with practice routes

${[...pages.values()].map(c=>`- [${c.name}](${ORIGIN}/${fileOf(c)}): ${count(c.routes.length,'practice route')}.`).join('\n')}

## About

${site.legal.map(f=>`- [${legalName(f)}](${ORIGIN}/legal/${f})`).join('\n')}
- [Driving Practice](https://drivingpractice.live/): the app for iPhone and Android, and guides for learners.
- Contact: support.drivingpractice@gmail.com

## Sources

- Map data: © OpenStreetMap contributors.
- Test centre names, addresses and pass rates (${YEAR}): Driver and Vehicle Standards Agency, Open Government Licence v3.0.
`;

/** Every file made: its path in the built site, and its text. */
export function sitePages(site:Site):Map<string,string>{
  const own=listed(site),pages=new Map(own.map(c=>[c.name,c])),out=new Map<string,string>();
  const rated=site.centres.filter(c=>c.passRate!==null),average=percent(rated.reduce((n,c)=>n+c.passRate!*c.tests,0)/rated.reduce((n,c)=>n+c.tests,0));
  out.set(LIST,listPage(site,pages));
  for(const c of own)out.set(fileOf(c),centrePage(c,site,pages,average));
  const listedFiles=['',...out.keys(),...site.legal.map(f=>`legal/${f}`)];
  out.set('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listedFiles.map(f=>`  <url><loc>${ORIGIN}/${f}</loc></url>`).join('\n')}
</urlset>
`);
  out.set('llms.txt',llms(site,pages));
  return out;
}
