import {describe,expect,test} from 'vitest';
import {StreetPhotoLookup,pickPhoto} from '../src/streetPhoto.js';

const lat=52.8,lon=-2.1,kx=111320*Math.cos(lat*Math.PI/180);
const img=(id:string,east:number,north:number,angle:number,extra:object={})=>({id,thumb_1024_url:`https://img.test/${id}.jpg`,
  captured_at:Date.parse('2025-06-01T12:00:00Z'),compass_angle:angle,computed_geometry:{coordinates:[lon+east/kx,lat+north/111320]},creator:{username:'someone'},...extra});

describe('street photo',()=>{
  test('takes the nearest photo facing the way the car faces',()=>{
    const data={data:[img('behind',5,0,180),img('ahead',20,0,10),img('far',80,0,0),img('pano',2,0,0,{is_pano:true})]};
    expect(pickPhoto(data,lat,lon,0)).toEqual({id:'ahead',url:'https://img.test/ahead.jpg',capturedAt:'2025-06-01',creator:'someone',
      link:'https://www.mapillary.com/app/?pKey=ahead'});
    expect(pickPhoto(data,lat,lon,180)?.id).toBe('behind');
    expect(pickPhoto(data,lat,lon,null)?.id).toBe('behind');
    expect(pickPhoto({data:[img('far',80,0,0)]},lat,lon,0)).toBeNull();
    expect(pickPhoto({},lat,lon,0)).toBeNull();
  });
  test('keeps the token in a header, and asks once for the same place and heading',async()=>{
    const calls:{url:string;auth:string}[]=[];
    const lookup=new StreetPhotoLookup('secret-token',async(url,init)=>{
      calls.push({url,auth:(init.headers as Record<string,string>)['Authorization']!});
      return new Response(JSON.stringify({data:[img('ahead',10,0,5)]}),{status:200});
    });
    expect((await lookup.at(lat,lon,2))?.id).toBe('ahead');
    expect((await lookup.at(lat,lon,8))?.id).toBe('ahead');
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).not.toContain('secret-token');
    expect(calls[0]!.auth).toBe('OAuth secret-token');
  });
  test('no photo when Mapillary cannot be reached',async()=>{
    const lookup=new StreetPhotoLookup('t',async()=>{throw new Error('offline')});
    expect(await lookup.at(lat,lon,0)).toBeNull();
  });
});
