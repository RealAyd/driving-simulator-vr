import type {VertexData} from '../engine/babylon';

/**
 * A mesh's lists as the graphics card takes them: four bytes a number (two for an index where that will do), not a script's
 * eight. The engine keeps them for as long as the mesh lives, and a town's came to over a hundred megabytes on a phone.
 */
export function packed(data:VertexData):VertexData{
  for(const k of ['positions','normals','colors','uvs'] as const){const list=data[k];if(Array.isArray(list))data[k]=new Float32Array(list)}
  if(Array.isArray(data.indices))data.indices=(data.positions?.length??0)/3<=0xffff?new Uint16Array(data.indices):new Uint32Array(data.indices);
  return data;
}
