import {describe,expect,it} from 'vitest';
import {SHOP_DISPLAYS,shopDisplay,shopfrontVariant} from '../../src/assets/ukShopfronts';

describe('reusable UK shopfront catalogue',()=>{
  it('uses reproducible variants for each mapped building and unit',()=>{
    expect(shopfrontVariant('osm:building:123',0,5.5)).toEqual(shopfrontVariant('osm:building:123',0,5.5));
  });
  it('keeps doors and canopies within small shop units',()=>{
    for(let i=0;i<100;i++){
      const v=shopfrontVariant(`shop-${i}`,i,2.5);
      expect(v.recess).toBe(.08);
      expect(v.canopy).toBe(false);
      expect(v.stallHeight).toBeGreaterThan(0);
      expect(v.stallHeight).toBeLessThan(1);
      expect(v.mullionSpacing).toBeGreaterThan(1);
    }
  });
  it('does not assign brand identities to generic shopfronts',()=>{
    const v=shopfrontVariant('generic-shop',0,5.5);
    expect(Object.keys(v)).not.toContain('brand');
    expect(Object.keys(v)).not.toContain('name');
  });

  it('shows what each mapped Brentwood business is in its windows',()=>{
    const cases:Array<[string,string]>=[['Victoria Arms','pub'],['The Swan','pub'],['KFC','cafe'],['Greggs','cafe'],["Nando's",'cafe'],['Nest Crêperie','cafe'],
      ['Lloyds Bank','bank'],['HSBC UK','bank'],['Kwik Fit','garage'],['Station Garage','garage'],['Next','rail'],['B&Q','shelves'],['Howdens Joinery','furniture'],['The Works','gifts'],['Currys','screens'],['Betfred','office'],['Beresfords Letting Agents','office'],['mydentist','office'],['Sue Ryder','rail'],['Cancer Research UK','rail'],
      ['Boots','shelves'],['Iceland','shelves'],['Robert Dyas','shelves']];
    for(const [name,kind] of cases)expect(shopDisplay(name,'b',0),name).toBe(kind);
    // Unnamed units: any of them, the same every time.
    expect(SHOP_DISPLAYS).toContain(shopDisplay(undefined,'osm-1',2));
    expect(shopDisplay(undefined,'osm-1',2)).toBe(shopDisplay(undefined,'osm-1',2));
  });
});
