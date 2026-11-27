import {createWinterWorld} from './architecture/winter-world.mjs';
import {createRaceDistrict} from './architecture/race-district.mjs';
import * as T from './vendor/three.module.min.js';
// All scenery remains outside the flight corridor. Shared instancing keeps mobile draw calls bounded.
export function createThemeWorld(theme,path,altitude){
 if(theme===3||theme===4)return createWinterWorld(path,theme===3,globalThis.FruitStreets[theme+3].end);
 const root=new T.Group(),batches=new Map(),geos={box:new T.BoxGeometry(1,1,1),ball:new T.SphereGeometry(1,16,12),cone:new T.ConeGeometry(1,1,8),ring:new T.TorusGeometry(1,.13,6,24)};
 function add(type,color,p,s,rz=0){const key=type+color;if(!batches.has(key))batches.set(key,{type,color,items:[]});batches.get(key).items.push({p,s,rz});}
 function building(i,side,z){const x=path(z)*11+side*(13+(i%3)*3),y=5+altitude(z)*8,Z=-z*.08,h=6+(i*7%9),w=3+(i%3),kind=i%5;
 const palette=theme===0?[0xf9d685,0xe99a92,0xaed39b,0xbedfe3,0xe9d2ae]:theme===1?[0x668fbd,0x71bcb7,0xb7b8ce,0x456a86,0xc1dbeb]:[0xc3af92,0xbf8d73,0x83a69a,0xe0cbb0,0xc1d4dc];
 if(theme===2&&kind===0){add('cone',0x829e99,[x+side*9,5,Z],[10,20,10]);add('cone',0xf5f3e8,[x+side*9,13,Z],[4,5,4]);return;}
 add(kind===2?'ball':'box',palette[kind],[x,h/2,Z],[w,h,3]);
 if(kind===0||theme===2)add('cone',theme===2?0xf0f2ed:0x79986a,[x,h+1,Z],[w*.8,2,2.5]);
 if(kind===1){for(let f=0;f<3;f++)add('box',0xfff1d3,[x,h*.3+f*2,Z+1.8],[w+1,.2,1]);}
 if(kind===3){add('box',palette[(kind+1)%5],[x+side*1.2,h+1.2,Z],[w*.65,2.4,2]);add('ball',0x83aa58,[x,h+2.8,Z],[1.3,.7,1.2]);}
 for(let f=0;f<Math.floor(h/1.7);f++)for(let c=-1;c<=1;c++)add('box',theme===1?0xb6f4e7:0xfff1b6,[x+c*w*.26,1+f*1.7,Z+1.52],[.45,.75,.05]);
 // Balconies and canopies at flight height, facing the corridor.
 add('box',palette[(kind+2)%5],[x-side*w*.6,y,Z],[1.5,.25,2.2]);
 if(i%4===0){add('ring',theme===0?0xffc849:theme===1?0x58e4de:0xe9b686,[x,y+2,Z+1.8],[1.1,1.1,1]);}
 }
 let district=null;
 if(theme===0){district=createRaceDistrict(path);root.add(district);root.userData.update=(z,t)=>district.userData.update(z,t);
 for(let i=0;i<44;i++){const z=i*140;for(const side of [-1,1]){const x=path(z)*11+side*(30+(i%4)*4);add('cone',0x78996e,[x,3,-z*.08],[2,6+(i%3),2]);}}
 }
 else {
 for(let i=0;i<60;i++){const z=i*100;building(i,-1,z);building(i+2,1,z+40);}
 // Distinct fruit architecture, canals and cliff villages.
 for(let i=0;i<6;i++){const z=500+i*900,Z=-z*.08,x=path(z)*11+(i%2?1:-1)*21,y=5+altitude(z)*8;
 if(theme===1){add('box',0x395a78,[x,9,Z],[5,18,5]);for(let k=0;k<8;k++)add('box',0x6cebd9,[x,k*2+1,Z+2.55],[4,.18,.08]);add('ball',0xf6a86d,[x,19,Z],[2,2,2]);}
 else {add('cone',0x839b94,[x,5,Z],[8,17,7]);add('box',0xc9a47d,[x,y+5,Z],[4,3,3]);add('cone',0xf8f1db,[x,y+7,Z],[3,2,2.6]);}
 }
 if(theme===1)add('box',0x5bbac9,[0,-.25,-240],[70,.15,500]);
 }
 const dummy=new T.Object3D();for(const {type,color,items}of batches.values()){const m=new T.MeshStandardMaterial({color,roughness:theme===1?.35:.8});const mesh=new T.InstancedMesh(geos[type],m,items.length);items.forEach((o,i)=>{dummy.position.set(...o.p);dummy.scale.set(...o.s);dummy.rotation.set(0,0,o.rz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});mesh.computeBoundingSphere();root.add(mesh);}
 root.userData.dispose=()=>{district?.userData.dispose();for(const g of Object.values(geos))g.dispose();root.children.forEach(o=>{if(o.isMesh)o.material.dispose()})};return root;
}
