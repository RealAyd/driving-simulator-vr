import {describe,expect,test} from 'vitest';
import {WeatherLookup,rainNow} from '../src/weather.js';

const at=Date.parse('2026-12-09T10:20:00Z');
const answer=(symbol:string,mm=0)=>({properties:{timeseries:[
  {time:'2026-12-09T09:00:00Z',data:{next_1_hours:{summary:{symbol_code:'clearsky_day'},details:{precipitation_amount:0}}}},
  {time:'2026-12-09T10:00:00Z',data:{next_1_hours:{summary:{symbol_code:symbol},details:{precipitation_amount:mm}}}},
  {time:'2026-12-09T11:00:00Z',data:{next_1_hours:{summary:{symbol_code:'heavyrain'},details:{precipitation_amount:5}}}}
]}});

describe('weather now',()=>{
  test('reads the hour holding now',()=>{
    expect(rainNow(answer('lightrainshowers_day'),at)).toEqual({rain:true});
    expect(rainNow(answer('cloudy'),at)).toEqual({rain:false});
    expect(rainNow(answer('cloudy',1.2),at)).toEqual({rain:true});
    expect(rainNow({},at)).toBeNull();
  });
  test('names the app, rounds the place, and asks once a quarter of an hour',async()=>{
    const calls:{url:string;ua:string}[]=[];
    const lookup=new WeatherLookup('DrivingPractice/1.0 https://example.test',async(url,init)=>{
      calls.push({url,ua:(init.headers as Record<string,string>)['User-Agent']!});
      return new Response(JSON.stringify(answer('rain')),{status:200});
    });
    expect(await lookup.at(52.91234,-1.43456,at)).toEqual({rain:true});
    expect(await lookup.at(52.911,-1.4349,at+60_000)).toEqual({rain:true});
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toContain('lat=52.91&lon=-1.43');
    expect(calls[0]!.ua).toBe('DrivingPractice/1.0 https://example.test');
  });
  test('no answer when the forecast cannot be had',async()=>{
    const lookup=new WeatherLookup('x',async()=>{throw new Error('offline')});
    expect(await lookup.at(51.5,0,at)).toBeNull();
  });
});
