/**
 * Earth coordinates for the 3D place preview (placePreview.ts): WGS84 latitude, longitude and ellipsoid height to
 * Earth-centred (ECEF) metres, and the matrix that puts ECEF content into a local frame at a point. Local axes as the
 * simulator's: x east, y up, z south. Adapted from the tiles experiment (any place, not only Brentwood).
 */
const A=6378137;
const E2=6.6943799901413165e-3;
const R=Math.PI/180;
export type Triple=readonly [number,number,number];
export interface Geo{lat:number;lon:number}

export function geodeticToEcef(lat:number,lon:number,heightEllipsoid:number):Triple{
  const phi=lat*R,lambda=lon*R,s=Math.sin(phi),c=Math.cos(phi);
  const n=A/Math.sqrt(1-E2*s*s);
  return [(n+heightEllipsoid)*c*Math.cos(lambda),(n+heightEllipsoid)*c*Math.sin(lambda),(n*(1-E2)+heightEllipsoid)*s];
}

/** ECEF to the local frame at `at` (height 0 on the ellipsoid): [east, up, south]. */
export function ecefToLocal(ecef:Triple,at:Geo):Triple{
  const phi=at.lat*R,lambda=at.lon*R;
  const cp=Math.cos(phi),sp=Math.sin(phi),cl=Math.cos(lambda),sl=Math.sin(lambda);
  const o=geodeticToEcef(at.lat,at.lon,0);
  const dx=ecef[0]-o[0],dy=ecef[1]-o[1],dz=ecef[2]-o[2];
  return [-sl*dx+cl*dy,cp*cl*dx+cp*sl*dy+sp*dz,-(-sp*cl*dx-sp*sl*dy+cp*dz)];
}

/**
 * ECEF to the local frame at `at`, as a Babylon (row-vector) 4x4 in row-major order: local = [ecef,1] * M.
 * The translation is about 6.4e6 m, so the engine needs 64-bit matrices (useHighPrecisionMatrix).
 */
export function ecefToLocalMatrix(at:Geo):number[]{
  const phi=at.lat*R,lambda=at.lon*R;
  const cp=Math.cos(phi),sp=Math.sin(phi),cl=Math.cos(lambda),sl=Math.sin(lambda);
  const rows:Triple[]=[[-sl,cl,0],[cp*cl,cp*sl,sp],[sp*cl,sp*sl,-cp]];
  const o=geodeticToEcef(at.lat,at.lon,0);
  const t=rows.map(r=>-(r[0]*o[0]+r[1]*o[1]+r[2]*o[2]));
  return [
    rows[0]![0],rows[1]![0],rows[2]![0],0,
    rows[0]![1],rows[1]![1],rows[2]![1],0,
    rows[0]![2],rows[1]![2],rows[2]![2],0,
    t[0]!,t[1]!,t[2]!,1
  ];
}

/**
 * A point of a built place (scene metres from its origin) as latitude and longitude, with the same constant
 * 111 320 m per degree the place builder used (good to a metre or so across a test centre's area).
 */
export function placeToGeo(origin:Geo,x:number,z:number):Geo{
  return {lat:origin.lat-z/111320,lon:origin.lon+x/(111320*Math.cos(origin.lat*R))};
}

/** Scene metres per true metre, east and south, at a latitude: places are laid out at a constant 111 320 m per degree. */
export function sceneScale(lat:number):{x:number;z:number}{
  const s=Math.sin(lat*R),w=1-E2*s*s;
  return {x:111320/(A/Math.sqrt(w)*R),z:111320/(A*(1-E2)/(w*Math.sqrt(w))*R)};
}
