import {Geometry} from '@babylonjs/core/Meshes/geometry';
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer';
import {Mesh} from '../../engine/babylon';

/**
 * Lighter drawings of a model, made as it is loaded: the same corners, fewer triangles between them. Nothing more to fetch, and
 * next to nothing more to keep: the corners are the model's own.
 */
export async function lighter(meshes:readonly Mesh[],sizes:readonly number[]):Promise<Geometry[][]>{
  const {MeshoptSimplifier}=await import('meshoptimizer/meshopt_simplifier.module.js');
  await MeshoptSimplifier.ready;
  const own=meshes.map(m=>m.geometry!),all=own.reduce((n,g)=>n+g.getTotalIndices()/3,0);
  return own.map(g=>{
    const at=Float32Array.from(g.getVerticesData(VertexBuffer.PositionKind)!),index=Uint32Array.from(g.getIndices()!);
    return sizes.map((size,i)=>{
      if(size>=all)return kept(g);
      const [less]=MeshoptSimplifier.simplify(index,at,3,Math.max(3,Math.floor(index.length/3*size/all))*3,.08);
      const light=new Geometry(`${g.id}-light-${i}`,g.getScene());
      for(const kind of g.getVerticesDataKinds())light.setVerticesBuffer(g.getVertexBuffer(kind)!,g.getTotalVertices(),false);
      light.setIndices(less,g.getTotalVertices());
      return kept(light);
    });
  });
}

/** Draws a mesh with one of its forms. (Its one part keeps the count of the last form's triangles unless it is told: pieces were missing.) */
export function wear(mesh:Mesh,form:Geometry):void{
  if(mesh.geometry===form)return;
  form.applyToMesh(mesh);
  const part=mesh.subMeshes[0];
  if(part){part.indexStart=0;part.indexCount=form.getTotalIndices();part.verticesStart=0;part.verticesCount=form.getTotalVertices()}
}

/** A form that stays when the last figure drawn with it goes: Babylon throws a shape away with its last mesh, and the next figure would be drawn with nothing. */
export function kept(form:Geometry):Geometry{
  const holder=new Mesh(`${form.id}-kept`,form.getScene());
  form.applyToMesh(holder);form.getScene().removeMesh(holder);
  return form;
}
