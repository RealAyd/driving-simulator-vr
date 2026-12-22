import {describe,expect,it} from 'vitest';
import {COUNTRY_CONFIGS,assumedLimit,assumedLimitAt} from '../../src/contracts';
import {isPartialPostcode,isPostcode} from '../../src/generator/area';
import {pickDeviceVoice} from '../../src/test/voice';

const {gb,ie}=COUNTRY_CONFIGS;

describe('default speed limits where the map gives none',()=>{
  it('Great Britain: 30 mph, whatever the road or the place (as before countries)',()=>{
    expect(gb.defaultLimits).toBeNull();
    expect(gb.roadClasses).toBeNull();
    expect(assumedLimit(gb)).toBe(30);
    expect(assumedLimit(gb,'national',false)).toBe(30);
    expect(assumedLimitAt({})).toBe(30);
    expect(assumedLimitAt({country:'gb',builtUp:false},{roadClass:'regional'})).toBe(30);
  });

  it('Ireland: 50 km/h in towns; outside them by road class',()=>{
    expect(ie.defaultLimits).toEqual({motorway:120,national:100,regional:80,local:60});
    expect(assumedLimit(ie)).toBe(50);
    for(const c of ['national','regional','local'] as const)expect(assumedLimit(ie,c)).toBe(50);
    expect(assumedLimit(ie,'local',false)).toBe(60);
    expect(assumedLimit(ie,'regional',false)).toBe(80);
    expect(assumedLimit(ie,'national',false)).toBe(100);
    // A motorway is never built up; a road with no class takes the town limit.
    expect(assumedLimit(ie,'motorway')).toBe(120);
    expect(assumedLimit(ie,null,false)).toBe(50);
    expect(assumedLimitAt({country:'ie'},{roadClass:'regional'})).toBe(50);
    expect(assumedLimitAt({country:'ie',builtUp:false},{roadClass:'regional'})).toBe(80);
  });

  it('Ireland classes map roads: national (trunk, primary), regional (secondary), local (the rest)',()=>{
    expect(ie.roadClasses).toMatchObject({motorway:'motorway',trunk:'national',primary:'national',secondary:'regional',
      tertiary:'local',unclassified:'local',residential:'local'});
    expect(ie.edgeLine).toBe('yellow-broken');
    expect(ie.edgeLineOn).toEqual(['national','regional']);
    expect(gb.edgeLine).toBe('white-solid');
    expect(gb.edgeLineOn).toEqual([]);
  });
});

describe('address search by country',()=>{
  it('UK postcodes are read as before',()=>{
    for(const s of ['IG3 9QJ','ig39qj','SW1A 1AA','M1 1AE'])expect(isPostcode(s),s).toBe(true);
    for(const s of ['IG3','Goodmayes','D24 KX53'])expect(isPostcode(s),s).toBe(false);
    for(const s of ['IG3','IG3 9','SW1A'])expect(isPartialPostcode(s),s).toBe(true);
    expect(isPostcode('IG3 9QJ','gb')).toBe(true);
  });

  it('Eircodes: a routing key and four characters',()=>{
    expect(ie.postcode.name).toBe('Eircode');
    for(const s of ['D24 KX53','d24kx53','D6W PV38','A65 F4E2','T12 X70A','V94 T9PX'])expect(isPostcode(s,'ie'),s).toBe(true);
    // Letters Eircodes do not use (B, G, I, J, L, M, O, Q, S, U, Z), a UK postcode, a short one.
    for(const s of ['B24 KX53','D24 KO53','IG3 9QJ','D24 KX5','D24','Tallaght'])expect(isPostcode(s,'ie'),s).toBe(false);
    for(const s of ['D24','D6W','D24 K','T12 X70'])expect(isPartialPostcode(s,'ie'),s).toBe(true);
    for(const s of ['D2','Dublin','IG3 9'])expect(isPartialPostcode(s,'ie'),s).toBe(false);
  });

  it('Ireland has a geocoder named but none wired in',()=>{
    expect(ie.geocoder).toBeNull();
    expect(ie.geocoderChoice).toBeTruthy();
    expect(gb.geocoder).toBe('postcodes-io');
  });
});

describe('the device voice by locale',()=>{
  const v=(name:string,lang:string,localService=false)=>({name,lang,localService});
  const device=[v('Samantha','en-US'),v('Daniel','en-GB'),v('Microsoft Sonia Online (Natural)','en-GB'),v('Moira','en-IE'),
    v('Microsoft Emily Online (Natural)','en-IE'),v('Amélie','fr-FR')];

  it('British by default: the most natural en-GB voice',()=>{
    expect(pickDeviceVoice(device)?.name).toBe('Microsoft Sonia Online (Natural)');
    expect(pickDeviceVoice(device,gb.voiceLocale)?.name).toBe('Microsoft Sonia Online (Natural)');
    expect(pickDeviceVoice([v('Samantha','en-US')])?.name).toBe('Samantha');
    expect(pickDeviceVoice([v('Amélie','fr-FR')])).toBeNull();
  });

  it('Irish for Ireland; British, then any English, where the device has no Irish voice',()=>{
    expect(pickDeviceVoice(device,ie.voiceLocale)?.name).toBe('Microsoft Emily Online (Natural)');
    expect(pickDeviceVoice([v('Samantha','en-US'),v('Moira','en_IE')],'en-IE')?.name).toBe('Moira');
    expect(pickDeviceVoice([v('Samantha','en-US'),v('Daniel','en-GB')],'en-IE')?.name).toBe('Daniel');
    expect(pickDeviceVoice([v('Samantha','en-US')],'en-IE')?.name).toBe('Samantha');
  });

  it('the recorded voices are the country\'s own',()=>{
    expect(gb.voices).toEqual({instructor:'en-GB-SoniaNeural',examiner:'en-GB-RyanNeural'});
    expect(ie.voices.instructor.startsWith('en-IE-')).toBe(true);
    expect(ie.voices.examiner.startsWith('en-IE-')).toBe(true);
  });
});
