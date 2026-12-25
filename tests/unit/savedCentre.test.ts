import {afterEach,expect,it,vi} from 'vitest';

const salisbury={label:'Salisbury test centre',lat:51.07,lon:-1.79,centre:'Salisbury'},redditch={...salisbury,label:'Redditch test centre',centre:'Redditch'};
const fresh=async()=>{vi.resetModules();return import('../../src/app/savedCentre')};
afterEach(()=>vi.unstubAllGlobals());

it('a test centre chosen where nothing can be kept is the learner\'s for the visit',async()=>{
  for(const storage of [{getItem(){throw new Error('denied')},setItem(){throw new Error('denied')}},{getItem:()=>JSON.stringify(redditch),setItem(){throw new Error('full')}}]){
    vi.stubGlobal('localStorage',storage);
    const {savedCentre,saveCentre}=await fresh();
    saveCentre(salisbury);
    expect(savedCentre()).toEqual(salisbury);
  }
});

it('kept on the device where it can be; nonsense there is no centre',async()=>{
  const kept=new Map<string,string>();
  vi.stubGlobal('localStorage',{getItem:(k:string)=>kept.get(k)??null,setItem:(k:string,v:string)=>void kept.set(k,v)});
  (await fresh()).saveCentre(salisbury);
  expect((await fresh()).savedCentre()).toEqual(salisbury);
  for(const bad of ['{','null','{"label":1}']){kept.set('dp-centre',bad);expect((await fresh()).savedCentre()).toBeNull()}
});

it('a saved test centre no longer on the list is forgotten, its town offered once; a town or a postcode stays',async()=>{
  const kept=new Map<string,string>();
  vi.stubGlobal('localStorage',{getItem:(k:string)=>kept.get(k)??null,setItem:(k:string,v:string)=>void kept.set(k,v),removeItem:(k:string)=>void kept.delete(k)});
  for(const was of [{label:'Enfield (Brancroft Way) test centre',centre:'Enfield (Brancroft Way)'},{label:'Enfield (Brancroft Way) test centre'}]){
    kept.set('dp-centre',JSON.stringify({...was,lat:52.3,lon:-1.93}));
    const m=await fresh();
    expect(m.savedCentre()).toBeNull();
    expect(kept.size).toBe(0);
    expect([m.goneTown(),m.goneTown()]).toEqual(['Enfield','']);
  }
  kept.set('dp-centre',JSON.stringify({label:'Redditch',lat:52.3,lon:-1.93}));
  expect((await fresh()).savedCentre()).toMatchObject({label:'Redditch'});
});
