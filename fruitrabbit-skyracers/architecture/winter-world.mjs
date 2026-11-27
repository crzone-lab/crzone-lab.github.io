import * as T from '../vendor/three.module.min.js';
import {createWinterFrontage} from './buildings.mjs';
import {createCorridorGround} from './corridor-ground.mjs';

export function createWinterWorld(path,ice,length){
 const root=new T.Group(),background=new T.Group(),blocks=[];
 root.name=ice?'Glacier_Avenue':'Swiss_Snow_Village';
 const mat=new Map(),geo={peak:new T.ConeGeometry(1,1,6),block:new T.BoxGeometry(1,1,1),arch:new T.TorusGeometry(1,.10,7,22,Math.PI)};
 const piece=(shape,color,x,y,z,w,h,d)=>{
  if(!mat.has(color))mat.set(color,new T.MeshStandardMaterial({color,roughness:ice?.46:.84}));
  const mesh=new T.Mesh(geo[shape],mat.get(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);background.add(mesh);return mesh;
 };
 const edges=new Map();
 for(const side of [-1,1]){let edge=-Infinity;for(let z=0;z<=length+1;z++)edge=Math.max(edge,side*path(z)*11);edges.set(side,edge);}
 for(let j=0;j<3;j++){
  const start=length*j/3,end=length*(j+1)/3,lots=[];
  const width=(end-start)*.08/5;
  // One continuous, straight block per side; safe for the entire bend.
  for(const side of [-1,1]){
   const edge=edges.get(side);
   for(let i=0;i<5;i++){
    const depth=4.7+(i%3)*.35;
    lots.push({x:side*(edge+11+depth/2),z:-start*.08-(i+.5)*width,side,width,index:j*5+i+(side===1?5:0),depth});
   }
  }
  const block=createWinterFrontage(lots,ice);block.userData.trackRange=[start,end];block.userData.lots=lots;blocks.push(block);root.add(block);
 }
 for(let i=0;i<9;i++){
  const z=20+i*(length*.08+32)/8-16,x=path(z/.08)*11,side=i%2?1:-1;
  const h=19+(i*7)%23,w=9+i%4*3;
  piece('peak',ice?0x6aa9ca:0x9eaec5,x+side*(28+i%4*4),h*.47,-z,w,h,12);
  piece('peak',ice?0xc1eeff:0xf5fbff,x+side*(28+i%4*4),h*.79,-z,w*.43,h*.36,5);
 }
 for(const side of [-1,1]){
  if(ice){
   const z=length*.63,x=path(z)*11+side*23;
   piece('arch',0xb6e9ff,x,3,-z*.08,5.25,7,2.9);
  }else{
   for(let i=0;i<8;i++){
    const z=(i+.7)*length/8,x=path(z)*11+side*(21+i%3*2);
    piece('peak',0x517f79,x,2.5,-z*.08,1.45,4.6,1.4);
    piece('peak',0xe1f2f7,x,3.13,-z*.08,1.08,3.8,1.1);
   }
  }
 }
 const corridor=createCorridorGround(path,ice?3:4,length);
 root.add(background,corridor);
 root.userData.update=(z,t=0)=>{blocks.forEach(b=>{const [a,e]=b.userData.trackRange;b.visible=(a-z)*.08<130&&(e-z)*.08>-28;});corridor.userData.update(z,t);};
 root.userData.dispose=()=>{blocks.forEach(b=>b.userData.dispose());corridor.userData.dispose();Object.values(geo).forEach(g=>g.dispose());mat.forEach(m=>m.dispose());};
 return root;
}
