import {Color3,CreateGround,DynamicTexture,StandardMaterial,type Mesh,type Scene,type TransformNode} from '../engine/babylon';
import {rotationYFromHeading} from '../engine/babylonAdapter';

/**
 * Paint lies a few millimetres above the road: further off than about 70 m the depth buffer cannot tell them apart and
 * the lines flicker in and out of the tarmac. Drawn nearer by a little more than the surface's own depth slope, they
 * always win (a road seen at a grazing angle, where it matters, has a steep slope; nothing else lies that close).
 */
export function paintOnRoad(m:StandardMaterial):void{
  m.zOffset=-1;
  m.zOffsetUnits=-4;
}

/** Paints words on the road (STOP, SCHOOL KEEP CLEAR), tall and narrow as UK road legends are, read by traffic going the way `heading`. */
export function roadLegends(scene:Scene,root:TransformNode){
  const legends=new Map<string,StandardMaterial>();
  return (text:string,colour:string,p:{x:number;z:number},heading:number,y:number,w:number,h:number):Mesh=>{
    let mat=legends.get(text);
    if(!mat){
      mat=new StandardMaterial(`legend-${text}`,scene);
      const tex=new DynamicTexture(`legend-${text}`,{width:256,height:512},scene,true);
      const ctx=tex.getContext() as unknown as CanvasRenderingContext2D;
      ctx.clearRect(0,0,256,512);
      ctx.fillStyle=colour;ctx.textAlign='center';ctx.textBaseline='middle';
      const lines=text.split(' ');
      lines.forEach((line,i)=>{ctx.save();ctx.translate(128,512*(i+.5)/lines.length);ctx.scale(1,2.2);ctx.font='700 64px Arial,sans-serif';
        let size=64;while(size>16&&ctx.measureText(line).width>240){size-=4;ctx.font=`700 ${size}px Arial,sans-serif`}
        ctx.fillText(line,0,0);ctx.restore()});
      // (The flat piece's own top is its south edge, behind a driver going north: turned over, or the letters are mirror images.)
      tex.update(true);tex.vScale=-1;tex.hasAlpha=true;
      mat.diffuseTexture=tex;mat.useAlphaFromDiffuseTexture=true;mat.specularColor=new Color3(0,0,0);mat.emissiveColor=new Color3(.25,.25,.25);
      paintOnRoad(mat);
      mat.freeze();
      legends.set(text,mat);
    }
    const g=CreateGround(`legend-${text}-${p.x.toFixed(1)}`,{width:w,height:h},scene);
    g.position.set(p.x,y,p.z);g.rotation.y=rotationYFromHeading(heading);g.parent=root;g.material=mat;
    return g;
  };
}
