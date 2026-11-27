import * as T from './vendor/three.module.min.js';
// Static scenery is batched by geometry and material to limit mobile draw calls.
export function createParisWorld(path, altitude){
 const root=new T.Group(), batches=new Map(), dummy=new T.Object3D();
 const geo={box:new T.BoxGeometry(1,1,1),ball:new T.SphereGeometry(1,10,8),cone:new T.ConeGeometry(1,1,8),ring:new T.TorusGeometry(1,.055,5,20)};
 function add(kind,color,p,s,rot=[0,0,0]){const key=kind+':'+color;if(!batches.has(key))batches.set(key,{kind,color,items:[]});batches.get(key).items.push({p,s,rot});}
 const center=z=>path(z)*11;
 function tree(x,z,i){add('box',0x99745b,[x,1,-z*.08],[.25,2,.25]);add('ball',i%3?0x81aa86:0xe8abc0,[x,2.7,-z*.08],[1.1,1.4,1.1]);}
 function house(x,z,i){const h=5.5+i%3*1.1,w=4.4,depth=4.5,front=x>center(z)?-1:1;
 add('box',[0xf2dcca,0xf1cfbd,0xe7ddcc,0xd4e2d5][i%4],[x,h/2,-z*.08],[w,h,depth]);
 add('box',0x657985,[x,h+.4,-z*.08],[w+.3,.8,depth+.3]);
 for(let level=0;level<3;level++){
 add('box',0xfff0d9,[x,1.7+level*1.8,-z*.08],[w+.15,.14,depth+.15]);
 for(const dz of [-1.25,1.25]){const face=x+front*(w/2+.02),y=1+level*1.8;
 add('box',0x53798a,[face,y,-z*.08+dz],[.08,1.1,.75]);
 add('box',0xffe6b6,[face+front*.06,y,-z*.08+dz],[.10,.08,.8]);
 if(level>0){add('box',0x737c76,[face+front*.25,y-.5,-z*.08+dz],[.55,.12,1.1]);add('box',0x737c76,[face+front*.48,y-.2,-z*.08+dz],[.07,.5,1.1]);}
 }}
 for(let k=0;k<6;k++)add('box',k%2?0xfff0d9:[0xe99e9b,0x8fb5a0,0xe4c56c][i%3],[x+front*2.65,1.9,-z*.08-1.8+k*.72],[1.1,.13,.7],[0,0,front*.15]);
 add('box',0xa6b995,[x,h+.95,-z*.08],[w*.6,.3,depth*.6]);
 for(const dz of [-1.5,1.5])add('ball',0xe79ab0,[x+front*2.2,h+.9,-z*.08+dz],[.4,.35,.4]);
 }
 for(let z=-300,i=0;z<5900;z+=85,i++){
 const river=z>1700&&z<3300,park=z>=3300&&z<4100,rooftop=z>=4100&&z<4900,plaza=z<350||z>=4900;
 const x=center(z);
 add('box',river?0x73bdc4:park?0xb5cf9c:0xe8d9c1,[x,-.08,-z*.08],[plaza?29:19,.16,7]);
 for(const side of [-1,1]){
 add('box',0xf1e6d5,[x+side*10,.12,-z*.08],[2,.4,7]);
 if((!river&&!park&&!plaza)||river&&i%3===0)house(x+side*(rooftop?12:15+(i%2)*1.5),z,i+(side>0?1:0));
 if(park){tree(x+side*14,z,i);tree(x+side*19,z+30,i+1);for(let k=0;k<5;k++)add('ball',k%2?0xe5acc4:0xf2d47d,[x+side*(12+k),.45,-z*.08+2],[.32,.3,.32]);}
 if(plaza&&i%2===0){add('cone',side>0?0xe9a4a9:0x9ebda8,[x+side*15,3,-z*.08],[2.5,1.5,2.5]);add('box',0xf5dfbe,[x+side*15,1.2,-z*.08],[3,2.4,3]);}
 if(rooftop){add('box',0xd4c5b3,[x+side*10,1.1,-z*.08],[2,2.2,6]);add('box',0x95b68a,[x+side*10,2.3,-z*.08],[2.1,.2,6]);}
 if(i%2===0)tree(x+side*11.8,z+30,i);
 if(i%3===0){add('box',0x6c807b,[x+side*10.6,1.8,-z*.08],[.1,3.6,.1]);add('ball',0xffe4a4,[x+side*10.6,3.7,-z*.08],[.28,.38,.28]);}
 }
 if(river){for(let k=0;k<3;k++)add('box',0xb3e0d9,[x-5+k*4,.025,-z*.08],[2,.015,.06]);}
 }
 // A generous clear opening follows the flight altitude; no hidden collision wall.
 for(const z of [2250,2950]){const x=center(z),y=5+altitude(z)*8;
 for(let i=0;i<20;i++){const a=i*Math.PI/20,b=(i+1)*Math.PI/20,m=(a+b)/2;
 add('box',0xe7cda8,[x+Math.cos(m)*10,y-2+Math.sin(m)*6,-z*.08],[1.7,.8,4],[0,0,Math.atan2(6*Math.cos(m),-10*Math.sin(m))]);}
 for(const side of [-1,1])add('box',0xe7cda8,[x+side*10,(y-2)/2,-z*.08],[1.3,Math.max(1,y-2),4]);
 add('box',0xf1ddbd,[x,y+5.1,-z*.08],[25,.6,4.5]);
 }
 // An original lattice lookout tower, offset from the racing corridor.
 const tx=-43,tz=-320;
 for(let level=0;level<5;level++){const y=level*5,w=12-level*2;
 add('box',0xaf997d,[tx,y+1,tz],[w,.35,w]);
 for(const sx of [-1,1])for(const sz of [-1,1])add('box',0xaf997d,[tx+sx*(w/2-.5),y+3,tz+sz*(w/2-.5)],[.35,5.5,.35],[sz*.16,0,-sx*.16]);}
 add('cone',0xaf997d,[tx,28,tz],[2,8,2]);
 for(let i=0;i<9;i++){const x=Math.sin(i*2.3)*48,z=-35-i*48,y=19+(i%3)*5;
 add('ball',[0xf1b5b2,0xe8d17e,0x9dc6af][i%3],[x,y,z],[2.2,2.8,2.2]);add('box',0xb48e67,[x,y-3.6,z],[1,.7,1]);}
 for(const b of batches.values()){const material=new T.MeshStandardMaterial({color:b.color,roughness:.88});const m=new T.InstancedMesh(geo[b.kind],material,b.items.length);b.items.forEach((v,i)=>{dummy.position.set(...v.p);dummy.scale.set(...v.s);dummy.rotation.set(...v.rot);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);});m.computeBoundingSphere();root.add(m);}
 root.userData.dispose=()=>{for(const g of Object.values(geo))g.dispose();root.children.forEach(m=>m.material.dispose());};return root;
}
