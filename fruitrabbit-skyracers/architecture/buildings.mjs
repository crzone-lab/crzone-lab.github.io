import * as T from '../vendor/three.module.min.js';
// Reusable authored architecture. No external assets, randomized buildings or network services.
// Scene units are metres. Facades face +Z; the lemon bridge leaves a 10m-wide central flight opening.
function surface(kind,base){
 const n=128,data=new Uint8Array(n*n*4),c=new T.Color(base);let seed=219;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){seed=(seed*1664525+1013904223)>>>0;let shade=.91+((seed>>>16)/65535)*.15;
 if(kind==='stone'){const yy=y%32,xx=(x+(Math.floor(y/32)%2)*32)%64;if(yy<2||xx<2)shade=.72;if(yy===3||xx===3)shade=1.06;}
 if(kind==='wood')shade*=.87+.11*Math.sin(x*.39+Math.sin(y*.06)*1.5)+.05*Math.sin(x*1.7);
 const i=(y*n+x)*4;data[i]=Math.min(255,c.r*shade*255);data[i+1]=Math.min(255,c.g*shade*255);data[i+2]=Math.min(255,c.b*shade*255);data[i+3]=255;}
 const tex=new T.DataTexture(data,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
function palette(){return {
 stone:new T.MeshStandardMaterial({map:surface('stone',0xf5dfb7),roughness:.86}),
 darkStone:new T.MeshStandardMaterial({map:surface('stone',0xb8a28b),roughness:.92}),
 plaster:new T.MeshStandardMaterial({color:0xf3e4ca,roughness:.92}),
 yellow:new T.MeshStandardMaterial({color:0xeeb927,roughness:.36}),
 cream:new T.MeshStandardMaterial({color:0xffecc0,roughness:.7}),
 brass:new T.MeshStandardMaterial({color:0xb58a45,metalness:.6,roughness:.38}),
 wood:new T.MeshStandardMaterial({map:surface('wood',0x805338),roughness:.81}),
 darkWood:new T.MeshStandardMaterial({color:0x49352e,roughness:.88}),
 roof:new T.MeshStandardMaterial({color:0x617c61,roughness:.85}),
 tile:new T.MeshStandardMaterial({color:0xb97847,roughness:.84}),
 amber:new T.MeshStandardMaterial({color:0xe5af31,emissive:0xa65c0c,emissiveIntensity:.12,roughness:.18,metalness:.23}),
 glass:new T.MeshStandardMaterial({color:0x517f80,roughness:.15,metalness:.35}),
 coral:new T.MeshStandardMaterial({color:0xc56c57,roughness:.9}),
 leaf:new T.MeshStandardMaterial({color:0x426b3c,roughness:.9}),
 leafLight:new T.MeshStandardMaterial({color:0x739649,roughness:.9}),
 lemon:new T.MeshStandardMaterial({color:0xffd335,roughness:.65}),
 fruitRed:new T.MeshStandardMaterial({color:0xd64d38,roughness:.65}),
 lamp:new T.MeshStandardMaterial({color:0xffdc94,emissive:0xffb63c,emissiveIntensity:.55,roughness:.35})};}
const unit={box:new T.BoxGeometry(1,1,1),ball:new T.SphereGeometry(1,10,7),cyl:new T.CylinderGeometry(1,1,1,10),disk:new T.CylinderGeometry(1,1,1,32)};
class Build{
 constructor(name,materials=palette()){this.root=new T.Group();this.root.name=name;this.m=materials;for(const [key,material] of Object.entries(materials))material.name=key;}
 add(g,mat,p=[0,0,0],s=[1,1,1],r=[0,0,0]){const o=new T.Mesh(g,this.m[mat]);o.position.set(...p);o.scale.set(...s);o.rotation.set(...r);this.root.add(o);return o;}
 box(mat,p,s,r){return this.add(unit.box,mat,p,s,r);}
 ball(mat,p,s){return this.add(unit.ball,mat,p,s);}
 rod(mat,a,b,r=.07){const av=new T.Vector3(...a),bv=new T.Vector3(...b),v=bv.clone().sub(av);const o=this.add(unit.cyl,mat,av.clone().add(bv).multiplyScalar(.5).toArray(),[r,v.length(),r]);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
 curve(mat,pts,r=.1){const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));return this.add(new T.TubeGeometry(path,Math.max(16,pts.length*4),r,6,false),mat);}
 arch(x,y,z,w,h,mat='cream',r=.14){let pts=[];pts.push([x-w/2,y,z],[x-w/2,y+h-w/2,z]);for(let k=0;k<=20;k++){let a=Math.PI-k*Math.PI/20;pts.push([x+Math.cos(a)*w/2,y+h-w/2+Math.sin(a)*w/2,z]);}pts.push([x+w/2,y,z]);this.curve(mat,pts,r);}
 rail(a,b,y){this.rod('brass',[a[0],y+.95,a[1]],[b[0],y+.95,b[1]],.06);this.rod('brass',[a[0],y+.25,a[1]],[b[0],y+.25,b[1]],.04);const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.55);for(let k=0;k<=count;k++){let t=k/count,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;this.rod('brass',[x,y,z],[x,y+.95,z],.033);}}
 pot(x,y,z,w=1){this.box('tile',[x,y+.22,z],[w,.44,.5]);for(let i=0;i<4;i++){this.ball(i%2?'leafLight':'leaf',[x+(i-1.5)*w*.21,y+.55,z],[w*.23,.35,.36]);if(i%2===0)this.ball('lemon',[x+(i-1.5)*w*.21,y+.58,z+.25],[.1,.13,.1]);}}
 window(x,y,z,w=1.2,h=2,mat='glass'){this.box('darkWood',[x,y+h/2,z],[w+.22,h+.2,.13]);this.box(mat,[x,y+h/2,z+.09],[w,h,.08]);this.box('cream',[x,y+h/2,z+.15],[.06,h,.06]);this.box('cream',[x,y+h*.48,z+.15],[w,.06,.06]);this.box('stone',[x,y-.13,z+.18],[w+.45,.2,.35]);}
 finish(){return mergeStatic(this.root);}
}
function mergeStatic(root){root.updateMatrixWorld(true);const groups=new Map();root.traverse(o=>{if(!o.isMesh)return;const key=o.material.uuid;if(!groups.has(key))groups.set(key,{material:o.material,parts:[]});const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);groups.get(key).parts.push(g);});const output=new T.Group();output.name=root.name;
 for(const {material,parts}of groups.values()){let size=parts.reduce((a,g)=>a+g.attributes.position.count,0),pos=new Float32Array(size*3),nor=new Float32Array(size*3),uv=new Float32Array(size*2),off=0;for(const g of parts){const n=g.attributes.position.count;pos.set(g.attributes.position.array,off*3);nor.set(g.attributes.normal.array,off*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,off*2);off+=n;g.dispose();}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.computeBoundingBox();g.computeBoundingSphere();const m=new T.Mesh(g,material);m.castShadow=true;m.receiveShadow=true;output.add(m);}
 output.userData.dispose=()=>{output.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}})};return output;
}
function towerOutline(scale=1){const s=new T.Shape();s.moveTo(-2.7,0);s.bezierCurveTo(-5.5,7,-4.5,17,0,25*scale);s.bezierCurveTo(4.5,18,5.5,8,2.7,0);s.lineTo(-2.7,0);const hole=new T.Path();hole.moveTo(-1.6,0);hole.lineTo(-1.6,3.4);hole.absarc(0,3.4,1.6,Math.PI,0,true);hole.lineTo(1.6,0);hole.closePath();s.holes.push(hole);return s;}
function balcony(b,x,y,z,rx,rz){b.add(unit.disk,'stone',[x,y,z],[rx,.22,rz]);for(let k=0;k<20;k++){let a=k/20*Math.PI,aa=(k+1)/20*Math.PI;const p=[x+Math.cos(a)*rx,z+Math.sin(a)*rz],q=[x+Math.cos(aa)*rx,z+Math.sin(aa)*rz];b.rail(p,q,y+.14);}for(const xx of [-1,1])b.curve('cream',[[x+xx*rx*.65,y-.15,z+rz*.7],[x+xx*rx*.5,y-1.3,z+.8],[x+xx*rx*.4,y-1.5,z]],.13);}
export function createLemonTowers(){const b=new Build('Lemon_Twin_Towers');
 for(const side of [-1,1]){const x=side*8.3,sc=side===-1?1: .91;
 b.add(new T.ExtrudeGeometry(towerOutline(sc),{depth:3.7,steps:1,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.16,bevelThickness:.16,curveSegments:24}),'yellow',[x,0,-1.8]);
 // Cream stone ribs run along the lemon shell, front and back.
 for(const z of [-1.99,2.09])for(const sign of [-1,1])b.curve('cream',[[x+sign*2.7,0,z],[x+sign*3.8,6,z],[x+sign*3.6,13,z],[x+sign*2.4,19*sc,z],[x,25*sc,z]],.23);
 for(const z of [-2,2.1]){b.arch(x,0,z,3.4,5,'stone',.31);
 for(const y of [7,11]){b.window(x,y,z,2.1,2.3);for(const dx of [-2.4,2.4])b.window(x+dx,y+.2,z,.75,1.7);}
 // Citrus stained-glass rose window, sculpted wedges with cream pith ribs.
 const cy=18*sc;for(let k=0;k<8;k++){const a=k*Math.PI/4;const shape=new T.Shape();shape.moveTo(0,0);for(let j=0;j<=10;j++){const t=a+.08+j/10*(Math.PI/4-.16);shape.lineTo(Math.cos(t)*2.7,Math.sin(t)*4.2);}shape.closePath();b.add(new T.ShapeGeometry(shape,10),'amber',[x,cy,z+.08]);b.rod('cream',[x,cy,z+.16],[x+Math.cos(a)*2.75,cy+Math.sin(a)*4.25,z+.16],.09);}
 const pts=[];for(let j=0;j<=48;j++){const a=j*Math.PI/24;pts.push([x+2.85*Math.cos(a),cy+4.38*Math.sin(a),z+.13]);}b.curve('cream',pts,.17);
 }
 balcony(b,x,6,2.1,4.1,2.2);balcony(b,x,10.2,2.1,3.75,1.9);
 for(const dx of [-2.8,2.8]){b.pot(x+dx,6.2,3.0,1.1);b.pot(x+dx*.9,10.4,2.8,.9);}
 for(let k=0;k<6;k++){b.pot(x+side*3.6,2+k*2.3,2.2,.65);b.curve('leaf',[[x+side*3.6,2+k*2.3,2.4],[x+side*3.9,1+k*2.3,2.5],[x+side*3.6,k*2.3,2.4]],.07);}
 b.box('stone',[x,.3,0],[6.2,.6,5]);
 }
 // A true open passage BELOW the bridge, rather than a painted opening.
 b.box('wood',[0,9.4,.6],[10.6,.32,2.1]);b.rail([-5.3,-.45],[5.3,-.45],9.56);b.rail([-5.3,1.65],[5.3,1.65],9.56);
 for(const z of [-.4,1.6])b.curve('brass',[[-5.3,9.2,z],[-3.4,8.35,z],[0,7.8,z],[3.4,8.35,z],[5.3,9.2,z]],.14);
 for(const x of [-4,-2,0,2,4])for(const z of [-.4,1.6])b.rod('brass',[x,8.05+.05*x*x,z],[x,9.3,z],.055);
 const model=b.finish();model.userData.flightOpening={min:[-4.8,1,-2.2],max:[4.8,7.3,2.2]};return model;
}
function roof(b,x,y,z,w,d,h,mat='tile'){
 const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);s.closePath();b.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),'plaster',[x,y,z-d/2]);
 const len=Math.hypot(w/2,h),a=Math.atan2(h,w/2);for(const side of [-1,1]){
 b.box(mat,[x+side*w/4,y+h/2,z],[len+.35,.18,d+.8],[0,0,-side*a]);
 for(let row=0;row<7;row++){let t=(row+.5)/7;for(let k=0;k<Math.ceil(d/.65);k++){const zz=z-d/2+(k+.5)*.65;const xx=x+side*w/2*t;const yy=y+h*(1-t)+.11;b.box(mat,[xx,yy,zz],[len/7+.1,.09,.61],[0,0,-side*a]);}}
 b.rod('darkWood',[x,y+h+.08,z+d/2+.25],[x+side*w/2,y,z+d/2+.25],.13);
 }b.rod('darkWood',[x,y+h+.2,z-d/2-.4],[x,y+h+.2,z+d/2+.4],.14);
}
function awning(b,x,y,z,w,depth,mat){for(let i=0;i<8;i++){const xx=x-w/2+w*(i+.5)/8;const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(depth*.35,-.25,depth,-.75);s.lineTo(depth,-.86);s.quadraticCurveTo(depth*.35,-.36,0,-.11);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:w/8,bevelEnabled:false,curveSegments:8});b.add(g,i%2?'cream':mat,[xx-w/16,y,z],[1,1,1],[0,-Math.PI/2,0]);}
 for(const side of [-1,1])b.rod('brass',[x+side*w/2,y-2,z+depth],[x+side*w/2,y-.65,z+depth],.045);
}
export function createFruitMarket(){const b=new Build('Terraced_Fruit_Market');
 // Three authored wings with different proportions, rooflines and function.
 const wings=[{x:-3.3,y:8.5,z:0,w:5.6,d:5.5,h:3.6,roof:'tile'},{x:3.0,y:5.8,z:1,w:5.7,d:5,h:2.2,roof:'roof'},{x:.3,y:12.8,z:-3.8,w:4.0,d:4.4,h:3.2,roof:'tile'}];
 for(const v of wings){b.box('stone',[v.x,1.55,v.z],[v.w,3.1,v.d]);b.box('plaster',[v.x,(v.y+3)/2,v.z],[v.w,v.y-3,v.d]);roof(b,v.x,v.y,v.z,v.w+.4,v.d+.4,v.h,v.roof);
 const front=v.z+v.d/2+.06;
 for(const yy of [3.1,5.7,8.3,10.9].filter(y=>y<v.y)){b.box('wood',[v.x,yy,front],[v.w,.22,.22]);for(const xx of [-v.w*.44,0,v.w*.44])b.box('wood',[v.x+xx,(yy+Math.min(v.y,yy+2.6))/2,front],[.18,Math.min(v.y-yy,2.6),.18]);
 for(const side of [-1,1]){const xx=v.x+side*v.w*.24;b.window(xx,yy+.45,front+.1,.85,1.55,'amber');b.rod('wood',[v.x+side*v.w*.43,yy+.25,front+.1],[v.x+side*v.w*.05,Math.min(v.y-.2,yy+2.3),front+.1],.09);}}
 b.arch(v.x,.1,front+.12,2.1,2.65,'cream',.16);b.box('darkWood',[v.x,1.3,front+.03],[1.8,2.5,.12]);
 // Side walls have timber framing and glazing, not blank boxes.
 for(const side of [-1,1]){const xx=v.x+side*(v.w/2+.04);for(const yy of [3.1,5.7,8.3,10.9].filter(y=>y<v.y))b.box('wood',[xx,yy,v.z],[.16,.2,v.d]);for(const zz of [-.38,.38])b.box('wood',[xx,(v.y+3)/2,v.z+zz*v.d],[.17,v.y-3,.17]);}
 b.box('darkStone',[v.x+v.w*.22,v.y+v.h*.8,v.z-1],[.72,2.2,.85]);b.box('cream',[v.x+v.w*.22,v.y+v.h*.8+1.12,v.z-1],[.94,.18,1.06]);
 }
 // Flight-height balcony shop, projecting bay window, awnings and visible fruit crates.
 b.box('wood',[.2,5.9,4.7],[11.7,.3,2.3]);b.rail([-5.6,5.85],[5.9,5.85],6.05);b.rail([-5.6,3.6],[-5.6,5.85],6.05);b.rail([5.9,3.6],[5.9,5.85],6.05);
 for(const x of [-4.7,-1.5,2.2,5])b.curve('darkWood',[[x,5.75,5.6],[x,4.8,4.9],[x,4.0,3.5]],.14);
 awning(b,-3.1,8.4,2.9,5.1,2.5,'coral');awning(b,3.1,5.4,3.6,4.8,2.0,'yellow');
 b.box('wood',[-3.3,7.2,3.4],[2.1,2.2,1.25]);b.window(-3.3,6.4,4.05,1.5,1.55,'amber');roof(b,-3.3,8.3,3.4,2.5,1.8,.85,'roof');
 for(let i=0;i<5;i++){const x=-4.7+i*2.2;b.box('wood',[x,6.3,4.8],[1.35,.55,.7]);for(let a=0;a<3;a++)for(let c=0;c<2;c++)b.ball(i%2?'lemon':'fruitRed',[x+(a-1)*.3,6.66,4.64+c*.28],[.17,.17,.17]);}
 for(const x of [-5.3,5.4])b.pot(x,6.1,5.5,1.0);
 for(const x of [-5.5,5.5]){b.rod('brass',[x,8.8,3.9],[x,8.8,5],.06);b.box('brass',[x,8.15,5],[.46,.7,.46]);b.box('lamp',[x,8.15,5.02],[.34,.5,.36]);}
 // Hoist, signs, rooftop planting, small entrance steps.
 b.rod('wood',[-1.7,13.8,-1.4],[-1.7,13.8,1.6],.14);b.rod('wood',[-1.7,12.5,-1.4],[-1.7,13.8,1.3],.09);b.rod('brass',[-1.7,13.8,1.5],[-1.7,10.2,1.5],.025);b.box('wood',[-1.7,10,1.5],[.9,.5,.8]);
 b.box('darkWood',[4.9,7.0,4.1],[1.7,1.1,.16]);b.ball('lemon',[4.9,7,4.25],[.43,.3,.08]);
 for(let i=0;i<4;i++)b.box('stone',[3.3,.12+i*.23,5.2-i*.35],[3.1,.24,.6]);
 const model=b.finish();model.userData.style='three asymmetric timber-and-stone wings; flight-height balcony';return model;
}
export function createStreetStage(){const root=new T.Group();root.name='Lemon_Market_Study';const towers=createLemonTowers();towers.position.set(-8,0,-10);root.add(towers);const market=createFruitMarket();market.position.set(15,0,5);market.rotation.y=-.38;root.add(market);root.userData.dispose=()=>{towers.userData.dispose();market.userData.dispose();};return root;}

// Shared construction pieces; each new building has a different authored silhouette.
export function createKiwiConservatory(){const b=new Build('Kiwi_Conservatory');
 b.box('stone',[0,1,0],[11,2,8]);b.box('stone',[0,3,0],[9,.35,7]);
 const shell=new T.SphereGeometry(1,32,16,0,Math.PI*2,0,Math.PI/2);b.add(shell,'glass',[0,3,0],[5.2,7,3.8]);
 for(let i=0;i<12;i++){const a=i*Math.PI/6,pts=[];for(let j=0;j<=16;j++){const t=j/16*Math.PI/2;pts.push([Math.cos(a)*5.28*Math.sin(t),3+7.08*Math.cos(t),Math.sin(a)*3.88*Math.sin(t)]);}b.curve('cream',pts,.09);}
 for(const t of [.32,.64,1.02,1.45]){const pts=[];for(let i=0;i<=48;i++){const a=i*Math.PI/24;pts.push([5.3*Math.sin(t)*Math.cos(a),3+7.1*Math.cos(t),3.9*Math.sin(t)*Math.sin(a)]);}b.curve('brass',pts,.07);}
 b.box('wood',[0,3.1,4.6],[9,.25,2]);b.rail([-4.5,5.6],[4.5,5.6],3.25);for(const x of [-3.5,0,3.5])b.pot(x,3.3,5,1.4);b.arch(0,.1,4.1,2.3,2.7);b.box('darkWood',[0,1.2,4.02],[2,2.4,.15]);return b.finish();}
export function createStrawberryCafe(){const b=new Build('Strawberry_Cafe');
 b.add(new T.CylinderGeometry(3.7,4.6,7,8),'plaster',[0,3.5,0]);b.add(new T.ConeGeometry(5.2,5.5,8),'coral',[0,9.75,0]);b.add(new T.CylinderGeometry(.7,1.6,.5,8),'leaf',[0,12.6,0]);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;for(const y of [8.2,9.7]){const r=5.2*(12.5-y)/5.5+.05;b.ball('cream',[Math.sin(a)*r,y,Math.cos(a)*r],[.12,.25,.12]);}}
 for(const x of [-2.2,0,2.2]){b.window(x,3.9,3.8,1.2,2);b.window(x,.7,4.25,1.3,2.1);}
 awning(b,0,3.6,4.25,8.4,1.8,'coral');b.box('wood',[0,3.8,4.4],[7.7,.2,1.5]);b.rail([-3.8,5.1],[3.8,5.1],3.95);for(const x of [-3.2,3.2])b.pot(x,4,4.8,1);return b.finish();}
export function createPeachHotel(){const b=new Build('Peach_Terrace_Hotel');
 for(let i=0;i<4;i++){const w=10-i*1.7,z=-i*.6,y=i*3.3;b.box(i%2?'cream':'plaster',[0,y+1.6,z],[w,3.2,7-i*.8]);b.box('coral',[0,y+3.3,z],[w+.5,.2,7.5-i*.8]);const front=z+(7-i*.8)/2;for(let x=-w/2+1.1;x<w/2-.5;x+=1.9)b.window(x,y+.5,front+.04,1.1,2);b.box('stone',[0,y+.2,front+.7],[w+.4,.25,1.6]);b.rail([-w/2,front+1.5],[w/2,front+1.5],y+.35);for(const x of [-w/2+.5,w/2-.5])b.pot(x,y+.4,front+1,1);}
 b.ball('coral',[-.65,14, -1.8],[1.2,1.6,1.2]);b.ball('coral',[.65,14,-1.8],[1.2,1.6,1.2]);b.ball('leaf',[.6,15.4,-1.8],[1,.15,.4]);return b.finish();}
export function createPineappleTower(){const b=new Build('Pineapple_Observatory');
 b.add(new T.CylinderGeometry(2.1,3.2,17,12),'stone',[0,8.5,0]);b.add(new T.CylinderGeometry(4.4,3.4,4,12),'yellow',[0,18,0]);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const x=Math.cos(a),z=Math.sin(a);b.rod('cream',[x*2.9,1,z*2.9],[x*2.2,16,z*2.2],.12);b.box('glass',[x*3.95,18,z*3.95],[1.6,2.5,.12],[0,Math.PI/2-a,0]);b.rod('brass',[x*4.2,16,z*4.2],[Math.cos(a+.55)*4.5,20,Math.sin(a+.55)*4.5],.09);}
 b.add(new T.CylinderGeometry(5,5,.3,24),'cream',[0,20.2,0]);for(let i=0;i<8;i++){const a=i*Math.PI/4;b.add(new T.ConeGeometry(.7,6,4),'leaf',[Math.cos(a)*1.4,23,Math.sin(a)*1.4],[1,1,1],[Math.sin(a)*.35,0,-Math.cos(a)*.35]);}return b.finish();}
export const streetPlacements=[
 {kind:'kiwi',name:'키위 유리온실',position:[-24,0,14],rotation:.5},
 {kind:'cafe',name:'딸기 지붕 카페',position:[7,0,30],rotation:-.4},
 {kind:'hotel',name:'복숭아 테라스 호텔',position:[24,0,-16],rotation:-.7},
 {kind:'pineapple',name:'파인애플 전망탑',position:[-26,0,-29],rotation:0}
];
export function createStreetExtension(){const root=new T.Group();root.name='Fruit_Street_Extension';const factories={kiwi:createKiwiConservatory,cafe:createStrawberryCafe,hotel:createPeachHotel,pineapple:createPineappleTower};for(const p of streetPlacements){const m=factories[p.kind]();m.position.set(...p.position);m.rotation.y=p.rotation;m.userData.label=p.name;root.add(m);}root.userData.dispose=()=>root.children.forEach(m=>m.userData.dispose());return root;}

export function createWatermelonHall(){const b=new Build('Watermelon_Performance_Hall');
 b.m.rind=new T.MeshStandardMaterial({color:0x28634b,roughness:.46});b.m.flesh=new T.MeshStandardMaterial({color:0xdc7370,roughness:.65});
 // Three offset sail shells: a thick, closed curved roof, not a sphere on a box.
 for(const [x,z,w,h,d]of [[-6,0,5.2,10,9],[0,-2,6.5,15,11],[6,0,5.2,11.5,9]]){
 const outline=new T.Shape();outline.moveTo(-w/2,2);outline.bezierCurveTo(-w*.45,h*.8,w*.2,h*1.15,w/2,h);outline.bezierCurveTo(w*.55,h*.65,w*.3,4,w*.65,2);outline.lineTo(-w/2,2);
 b.add(new T.ExtrudeGeometry(outline,{depth:d,bevelEnabled:true,bevelThickness:.16,bevelSize:.16,bevelSegments:2,curveSegments:24}),'rind',[x,0,z-d/2]);
 // Raised cut-face trim and a coral acoustic panel on the front of each shell.
 const inset=outline.clone();b.add(new T.ShapeGeometry(inset,24),'flesh',[x,0,z+d/2+.18],[.85,.94,1]);
 b.curve('cream',[[x-w/2,2,z+d/2+.22],[x-w*.36,h*.55,z+d/2+.22],[x,h*.93,z+d/2+.22],[x+w/2,h,z+d/2+.22]],.17);
 for(let k=0;k<5;k++){const yy=3+k*(h-4)/5,xx=x+Math.sin(k*1.3)*w*.17;b.ball('darkWood',[xx,yy,z+d/2+.25],[.14,.3,.07]);}
 for(let k=0;k<5;k++){const zz=z-d/2+k*d/4;b.curve('leafLight',[[x-w*.49,2,zz],[x-w*.36,h*.55,zz],[x,h*.94,zz],[x+w*.49,h,zz]],.08);}
 }
 b.box('stone',[0,.45,0],[23,.9,17]);b.box('darkStone',[0,1,5.8],[20,1,5]);
 for(let i=0;i<6;i++)b.box('stone',[0,.1+i*.17,11-i*.5],[15,.2,.8]);
 // Open colonnade below a long balcony at pilot height.
 b.box('cream',[0,5,7],[22,.4,3.5]);b.box('glass',[0,3,5.55],[20,3.5,.15]);
 for(const x of [-10,-7,-4,0,4,7,10])b.rod('cream',[x,1,7.7],[x,4.8,7.7],.17);
 b.rail([-11,8.7],[11,8.7],5.2);b.rail([-11,5.4],[-11,8.7],5.2);b.rail([11,5.4],[11,8.7],5.2);
 for(const x of [-9,-5,5,9])b.pot(x,5.25,8,1.8);
 for(const x of [-10,10]){b.rod('brass',[x,1,10],[x,4,10],.07);b.ball('lamp',[x,4.2,10],[.3,.4,.3]);}
 const model=b.finish();model.userData.style='three sculpted watermelon roof shells, elevated promenade and open colonnade';return model;
}

export function createBakery(){const b=new Build('Apricot_Bakery');
 b.box('stone',[0,1.2,0],[7,2.4,5]);b.box('plaster',[0,4.8,0],[7,4.8,5]);roof(b,0,7.2,0,7.6,5.7,3.2,'tile');
 for(const x of [-2.8,0,2.8])b.box('wood',[x,4.7,2.6],[.17,5,.2]);for(const y of [2.5,4.7,7])b.box('wood',[0,y,2.6],[7,.18,.2]);
 for(const x of [-1.7,1.7]){b.window(x,.4,2.7,2.1,1.8,'amber');b.window(x,4.9,2.7,1.3,1.6);}
 awning(b,0,4.2,2.6,7,2,'yellow');b.box('wood',[0,1.1,3.8],[6,.3,1]);for(let i=0;i<7;i++)b.ball('cream',[-2.4+i*.8,1.4,3.8],[.33,.2,.25]);
 b.box('darkStone',[2.2,9,-1],[.75,3,.9]);b.box('cream',[2.2,10.5,-1],[1,.2,1.1]);b.rod('wood',[3,6,2.8],[4.5,6,2.8],.1);b.box('wood',[4.2,5.4,2.8],[1.3,.9,.17]);b.ball('cream',[4.2,5.4,2.94],[.45,.2,.08]);return b.finish();}
export function createJuiceBar(){const b=new Build('Citrus_Juice_Bar');
 b.add(new T.CylinderGeometry(3.2,3.5,4.5,24),'cream',[0,2.25,0]);b.add(new T.CylinderGeometry(3.6,3.6,.3,24),'yellow',[0,4.6,0]);b.add(new T.CylinderGeometry(2.6,2.9,3,24),'glass',[0,6.25,0]);b.add(new T.ConeGeometry(3.5,1.8,24),'roof',[0,8.65,0]);
 for(const x of [-2,0,2])b.window(x,.5,3.1,1.4,2.3);b.box('wood',[0,1.3,4],[6,.25,1.3]);for(const x of [-2,0,2]){b.rod('brass',[x,0,5],[x,.9,5],.09);b.add(unit.disk,'coral',[x,1,5],[.4,.15,.4]);b.add(unit.cyl,'amber',[x,1.65,4],[.14,.4,.14]);}
 b.curve('cream',[[.5,8,0],[.5,11,0],[2,11.6,0]],.22);b.pot(-3.5,0,3,1);b.pot(3.5,0,3,1);return b.finish();}
export function createFlowerShop(){const b=new Build('Blossom_Flower_Shop');
 b.box('stone',[0,.6,0],[8,1.2,5]);b.box('plaster',[-1,3,0],[6,4.8,5]);b.box('glass',[2.5,2.7,1],[3,4.2,4]);roof(b,-1,5.4,0,6.6,5.6,1.8,'roof');
 b.box('cream',[2.5,4.8,1],[3.4,.2,4.4]);for(const x of [-3,-1,1,3.7])b.rod('cream',[x,1,3],[x,5,3],.09);awning(b,-1,4,2.7,5.5,2,'coral');
 for(let row=0;row<3;row++)for(let i=0;i<4;i++){const x=-3+i*2,z=3.4+row*.9,y=.3+row*.35;b.pot(x,y,z,1.3);for(let k=0;k<3;k++)b.ball(k%2?'fruitRed':'lemon',[x+(k-1)*.32,y+.95,z],[.17,.17,.17]);}
 b.curve('wood',[[3.5,0,4.8],[3.5,6,4.8],[1,7,4.8],[-1.5,6,4.8],[-1.5,0,4.8]],.12);for(let i=0;i<8;i++){const a=i*Math.PI/7;b.ball('leaf',[1+2.6*Math.cos(a),5.6+1.2*Math.sin(a),4.8],[.5,.4,.25]);}return b.finish();}
export function createClockWorkshop(){const b=new Build('Berry_Clock_Workshop');
 b.box('darkStone',[0,2,0],[5,4,5]);b.box('plaster',[0,7,0],[4.7,6,4.8]);roof(b,0,10,0,5.4,5.3,3,'tile');b.box('wood',[-2.7,2.8,0],[2.5,5.6,4]);roof(b,-2.7,5.6,0,3,4.5,1.7,'roof');
 for(const x of [-1.7,1.7])b.box('wood',[x,7,2.5],[.16,6,.16]);for(const y of [4.3,6.5,9.7])b.box('wood',[0,y,2.5],[4.7,.18,.18]);b.window(0,.5,2.6,2.2,2.5,'amber');
 const face=b.add(unit.disk,'cream',[0,8.2,2.7],[1.2,.12,1.2],[Math.PI/2,0,0]);for(let i=0;i<12;i++){const a=i*Math.PI/6;b.ball('darkWood',[Math.sin(a),8.2+Math.cos(a),2.86],[.06,.06,.04]);}b.rod('darkWood',[0,8.2,2.9],[0,9,2.9],.055);b.rod('darkWood',[0,8.2,2.9],[.6,7.9,2.9],.055);
 b.box('wood',[0,4.8,3.2],[5.8,.25,1.6]);b.rail([-2.9,4],[2.9,4],4.95);b.pot(-2,5,3.5,1);b.pot(2,5,3.5,1);return b.finish();}
export function createMarketLane(){const root=new T.Group();root.name='Market_Lane';const entries=[[createBakery,-11,0,Math.PI/2],[createJuiceBar,11,-3,-Math.PI/2],[createFlowerShop,-11,-18,Math.PI/2],[createClockWorkshop,11,-23,-Math.PI/2],[createFruitMarket,-13,-40,Math.PI/2]];
 for(const [make,x,z,rotation]of entries){const m=make();m.position.set(x,0,z);m.rotation.y=rotation;root.add(m);}
 const b=new Build('Lane_Promenade');b.box('stone',[0,-.3,-17],[34,.5,62]);
 for(const z of [10,-8,-28,-45])for(const x of [-5.5,5.5]){b.rod('brass',[x,0,z],[x,5,z],.06);b.ball('lamp',[x,5.2,z],[.22,.32,.22]);}
 for(const z of [7,-12,-32])for(const x of [-7,7])b.pot(x,0,z,2);
 const scenery=b.finish();root.add(scenery);root.userData.dispose=()=>root.children.forEach(m=>m.userData.dispose());return root;}

export function createPerformancePlaza({race=false}={}){
 const root=new T.Group();root.name='Watermelon_Performance_Plaza';const hall=createWatermelonHall();hall.position.set(race?20:0,0,race?-16:-24);if(race)hall.rotation.y=-Math.PI/2;root.add(hall);
 const b=new Build('Citrus_Fountain_And_Arcade');
 b.add(new T.CylinderGeometry(31,32,.6,64),'stone',[0,-.4,-2]);
 b.add(new T.CylinderGeometry(5.8,6.1,.7,48),'cream',[0,.35,6]);b.add(new T.CylinderGeometry(5.3,5.3,.12,48),'glass',[0,.77,6]);
 b.add(new T.CylinderGeometry(2.2,3,1.4,32),'stone',[0,1.25,6]);b.add(new T.CylinderGeometry(3.1,3.1,.2,48),'yellow',[0,2,6]);
 b.ball('lemon',[0,3.3,6],[1.2,1.6,1.2]);b.ball('leaf',[.6,4.6,6],[1,.17,.4]);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a),z=Math.sin(a);b.curve('glass',[[x*2.5,2.25,6+z*2.5],[x*3.3,3,6+z*3.3],[x*4.6,.9,6+z*4.6]],.045);}
 for(let row=0;row<4;row++){const r=11+row*1.3;for(let k=0;k<16;k++){const a=-.9+k*1.8/15,x=9+Math.cos(a)*r,z=4+Math.sin(a)*r;b.box('stone',[x,.3+row*.35,z],[1.5,.6+row*.7,1.3],[0,-a,0]);b.box('wood',[x,.65+row*.7,z],[1.55,.13,1.35],[0,-a,0]);}}
 for(let k=0;k<9;k++){const a=-1.1+k*.25,r=23,x=-Math.cos(a)*r,z=-2+Math.sin(a)*r;b.rod('cream',[x,0,z],[x,7,z],.22);b.add(unit.disk,'stone',[x,.25,z],[.6,.5,.6]);if(k<8){const aa=a+.25,xx=-Math.cos(aa)*r,zz=-2+Math.sin(aa)*r;b.curve('cream',[[x,5.3,z],[(x+xx)/2,7.6,(z+zz)/2],[xx,5.3,zz]],.18);b.rod('wood',[x,7.7,z],[xx,7.7,zz],.14);}}
 for(const [x,z]of [[-15,15],[-15,-13],[13,16],[12,-12]]){b.pot(x,0,z,2.6);b.rod('brass',[x,0,z+1.5],[x,5,z+1.5],.07);b.ball('lamp',[x,5.2,z+1.5],[.3,.4,.3]);}
 root.add(b.finish());root.userData.dispose=()=>root.children.forEach(m=>m.userData.dispose());return root;
}

export function createSkyGarden(){
 const root=new T.Group();root.name='Kiwi_Sky_Garden';const b=new Build('Sky_Garden_Bridges_And_Terraces');
 const greenhouse=createKiwiConservatory();greenhouse.position.set(-15,4,-5);root.add(greenhouse);
 const hotel=createPeachHotel();hotel.position.set(16,2,-12);hotel.rotation.y=-.65;root.add(hotel);
 for(const [x,z,w,h,d] of [[-15,-5,16,4,17],[16,-12,15,2,18],[-12,16,10,2,10],[12,13,11,3,12]]){
 b.box('stone',[x,h/2,z],[w,h,d]);b.box('roof',[x,h+.15,z],[w-.6,.3,d-.6]);b.rail([x-w/2,z+d/2],[x+w/2,z+d/2],h+.3);
 for(let i=0;i<4;i++){const px=x+(i-1.5)*w/5,pz=z+d*.35;b.pot(px,h+.2,pz,1.35);b.ball(i%2?'leafLight':'leaf',[px,h+1.25,pz-.5],[.75,.85,.7]);}
 }
 // Elevated bridge with a clear opening below for the fly-through.
 b.box('wood',[0,10,-8],[24,.45,2.5]);b.rail([-12,-6.75],[12,-6.75],10.23);b.rail([-12,-9.25],[12,-9.25],10.23);
 for(const x of [-10,10])for(const z of [-9.25,-6.75])b.rod('cream',[x,0,z],[x,10,z],.3);
 for(const z of [-9.2,-6.8])b.curve('brass',[[-10,3.5,z],[-7,7.6,z],[0,9.6,z],[7,7.6,z],[10,3.5,z]],.16);
 b.box('stone',[0,-.36,-2],[48,.55,62]);
 for(const [x,z] of [[-7,10],[7,5],[-7,-18],[7,-23]]){b.add(unit.disk,'cream',[x,.25,z],[1.6,.5,1.6]);b.rod('darkWood',[x,.5,z],[x,3,z],.15);b.ball('leaf',[x,3.2,z],[1.35,1.6,1.35]);b.ball('leafLight',[x+.75,3.5,z],[.85,1,.85]);}
 root.add(b.finish());root.userData.dispose=()=>root.children.forEach(m=>m.userData.dispose());return root;
}

export function createWaterfront(){
 const b=new Build('Citrus_Waterfront');
 for(const [key,color,roughness] of [['canal',0x439da1,.26],['ripple',0x79c6c4,.38],['hull',0x497e71,.58],['peel',0xe29d3b,.5]])b.m[key]=new T.MeshStandardMaterial({color,roughness});
 // The canal remains open above the surface; two quays frame the flight corridor.
 b.box('canal',[0,.05,0],[21,.16,76]);
 for(const side of [-1,1]){
  b.box('stone',[side*19,.6,0],[17,1.2,76]);
  b.box('cream',[side*10.75,1.22,0],[.55,.24,76]);
  b.box('wood',[side*9.4,.63,13],[2.6,.26,16]);
  for(const z of [-30,-19,-7,7,19,30]){
   b.rod('brass',[side*11,1.35,z],[side*11,4.2,z],.07);
   b.ball('lamp',[side*11,4.3,z],[.22,.27,.22]);b.pot(side*12.2,1.35,z+1.5,1.4);
  }
 }
 for(let i=0;i<18;i++){const x=-8+(i*13%17),z=32-i*3.8;b.curve('ripple',[[x-1,.15,z],[x,.15,z+.16],[x+1.1,.15,z]],.023);}
 // Boathouse: long, tapered ship bow and a pitched roof over the dock.
 const hull=new T.Shape();hull.moveTo(-8,-2.7);hull.lineTo(4,-2.7);hull.quadraticCurveTo(7,-2.3,9,0);hull.quadraticCurveTo(7,2.3,4,2.7);hull.lineTo(-8,2.7);hull.closePath();
 b.add(new T.ExtrudeGeometry(hull,{depth:1.45,bevelEnabled:true,bevelThickness:.15,bevelSize:.15,bevelSegments:2}),'hull',[-17,2.65,13],[1,1,1],[Math.PI/2,0,0]);
 b.box('plaster',[-17,4,13],[12,2.7,4.8]);roof(b,-17,5.35,13,12.6,5.5,2.2,'roof');
 for(const x of [-21,-18,-15,-12]){b.window(x,3,15.43,1.2,1.7);b.rod('wood',[x,1.35,16],[x,2.65,16],.11);}
 b.box('wood',[-10.5,2.65,13],[2.8,.22,4.4]);b.rail([-11.2,15.1],[-9.15,15.1],2.78);
 // Outlook café: a low panorama of glazing under a wave shaped canopy.
 b.add(unit.disk,'stone',[17,2,0],[6.9,1.5,6]);b.add(new T.CylinderGeometry(4.8,5.3,3.8,32),'glass',[17,4.6,0]);
 const wave=new T.Shape();wave.moveTo(-6,0);wave.bezierCurveTo(-3,3.2,.4,2.2,6,.55);wave.lineTo(6,.15);wave.bezierCurveTo(.4,1.8,-3,2.8,-6,-.4);wave.closePath();
 b.add(new T.ExtrudeGeometry(wave,{depth:10,bevelEnabled:false,curveSegments:24}),'cream',[17,6.5,-5]);
 for(let i=0;i<10;i++){const a=i*Math.PI/5,x=17+5.05*Math.cos(a),z=5.05*Math.sin(a);b.rod('cream',[x,2.7,z],[x,6.48,z],.075);}
 for(const z of [-3,0,3]){b.add(unit.disk,'wood',[11.4,3.4,z],[.56,.13,.56]);b.rod('brass',[11.4,2.76,z],[11.4,3.4,z],.08);}
 // Citrus lighthouse: tapered white shaft, amber bands and a lantern gallery.
 const lx=-16,lz=-25;
 b.add(new T.CylinderGeometry(2,3.3,14,32),'cream',[lx,8.2,lz]);
 for(const [y,r] of [[4.4,3.05],[8.2,2.68],[12,2.32]])b.add(unit.disk,'peel',[lx,y,lz],[r,1.15,r]);
 b.add(unit.disk,'stone',[lx,15.2,lz],[3,.4,3]);b.add(new T.CylinderGeometry(1.85,1.85,2.65,24),'glass',[lx,16.65,lz]);
 b.ball('lamp',[lx,16.6,lz],[.66,.78,.66]);b.add(new T.ConeGeometry(2.4,1.65,28),'peel',[lx,18.8,lz]);b.ball('leaf',[lx+.35,19.7,lz],[.7,.16,.3]);
 for(let i=0;i<12;i++){const a=i*Math.PI/6,c=a+Math.PI/6;b.rail([lx+2.85*Math.cos(a),lz+2.85*Math.sin(a)],[lx+2.85*Math.cos(c),lz+2.85*Math.sin(c)],15.43);}
 return b.finish();
}

export const signatureShopNames=[
 '딸기 제과점','레몬 주스바','키위 꽃집','복숭아 우체국','블루베리 서점',
 '멜론 아이스크림점','수박 피크닉 상점','포도 자전거 공방','배 도자기점','귤 기념품점'
];
const signatureStyles=[
 ['coral','cream',6.8,'gable'],['yellow','cream',7.8,'curve'],['plaster','roof',7.1,'glasshouse'],
 ['plaster','coral',8.8,'tower'],['blueberry','cream',8.7,'stepped'],['cream','roof',6.2,'dome'],
 ['roof','coral',6.6,'gable'],['blueberry','roof',7.8,'stepped'],['plaster','tile',7.7,'dome'],['yellow','tile',7,'curve']
];
function signatureShop(b,id,w,d,joined=false){
 const [wall,trim,h,kind]=signatureStyles[id],z=d/2,span=joined?w:w-.24;
 b.root.name=signatureShopNames[id];
 b.box('stone',[0,.45,0],[span,.9,d]);b.box(wall,[0,h/2+.2,0],[span,h-.4,d]);
 // Each façade uses a large readable motif above the awning.
 b.box('cream',[0,3.72,z+.12],[span*.84,.72,.18]);
 b.box('darkWood',[0,1.45,z+.13],[.9,2.25,.16]);
 for(const side of [-1,1]){
  b.window(side*span*.26,.95,z+.04,Math.min(1.55,span*.25),1.8,'amber');
  b.window(side*span*.26,4.5,z+.04,Math.min(1.35,span*.24),1.6);
 }
 for(let i=0;i<7;i++)b.box(i%2?'cream':trim,[(i-3)*span*.12,3.1,z+.4],[span*.12,.15,.8],[.23,0,0]);
 b.box(trim,[0,h-.06,0],[span,.26,d+.12]);
 if(kind==='dome'){
  b.add(new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),trim,[0,h,0],[span*.48,1.75,d*.48]);
 }else if(kind==='tower'){
  b.box('coral',[0,h+.75,-.5],[span*.34,1.5,d*.48]);
  b.add(new T.ConeGeometry(span*.25,1.45,4),'tile',[0,h+2.15,-.5],[1,1,1],[0,Math.PI/4,0]);
 }else if(kind==='stepped'){
  for(let k=0;k<3;k++)b.box(k%2?'cream':trim,[0,h+.28+k*.4,z-.12],[span*(.93-k*.23),.4,.29]);
 }else{
  const s=new T.Shape(),r=span/2;s.moveTo(-r,0);
  if(kind==='curve')s.quadraticCurveTo(-r*.4,2.65,r,1);
  else {s.lineTo(0,kind==='glasshouse'?1.8:2);s.lineTo(r,0);}
  s.lineTo(r,0);s.lineTo(-r,0);s.closePath();
  b.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),kind==='glasshouse'?'glass':trim,[0,h,-z]);
  if(kind==='glasshouse')for(const x of [-r*.62,0,r*.62])b.rod('cream',[x,h,z+.01],[x,h+1.75*(1-Math.abs(x/r)),z+.01],.07);
 }
 const sy=3.76,sz=z+.27;
 const disc=(mat,x,y,rx,ry)=>b.ball(mat,[x,y,sz],[rx,ry,.09]);
 if(id===0){disc('fruitRed',0,sy,.36,.26);disc('leaf',0,sy+.24,.2,.07);}
 if(id===1){disc('lemon',0,sy,.35,.26);b.rod('roof',[.16,sy+.12,sz],[.36,sy+.42,sz],.04);}
 if(id===2){disc('leafLight',0,sy,.39,.27);disc('cream',0,sy,.16,.14);for(let k=0;k<6;k++){const a=k*Math.PI/3;disc('darkWood',Math.cos(a)*.23,sy+Math.sin(a)*.16,.03,.035);}}
 if(id===3){b.box('coral',[0,sy,sz],[.7,.4,.1]);b.rod('cream',[-.34,sy+.15,sz+.065],[0,sy-.04,sz+.065],.028);b.rod('cream',[0,sy-.04,sz+.065],[.34,sy+.15,sz+.065],.028);}
 if(id===4){b.box('blueberry',[-.22,sy,sz],[.36,.45,.12],[0,0,-.14]);b.box('glass',[.18,sy,sz],[.34,.43,.12],[0,0,.14]);}
 if(id===5){b.add(new T.ConeGeometry(.19,.38,5),'tile',[0,sy-.13,sz],[1,1,1],[0,0,Math.PI]);disc('leafLight',0,sy+.13,.23,.18);}
 if(id===6){disc('roof',0,sy,.47,.25);b.ball('coral',[0,sy+.03,sz+.065],[.39,.19,.05]);}
 if(id===7){for(const [x,y]of [[-.16,.11],[.16,.11],[0,-.13]])disc('blueberry',x,sy+y,.18,.15);}
 if(id===8){disc('yellow',0,sy-.04,.28,.19);disc('yellow',0,sy+.13,.16,.17);disc('leaf',.1,sy+.29,.14,.06);}
 if(id===9){disc('tile',0,sy,.31,.25);disc('leaf',.14,sy+.23,.16,.065);}
}

export function createStreetFrontage(lots,street){
 const b=new Build('Fruit_Street_Frontage');
 b.m.blueberry=new T.MeshStandardMaterial({name:'blueberry',color:0x6464af,roughness:.76});
 const style=[
 ['cream','tile','coral',2,'gable'],['plaster','roof','yellow',3,'stepped'],
 ['coral','tile','cream',2,'parapet'],['cream','roof','coral',4,'gable'],
 ['plaster','tile','yellow',2,'stepped'],['yellow','roof','cream',3,'parapet'],
 ['cream','tile','roof',3,'stepped'],['plaster','roof','coral',2,'gable']
 ];
 const themed=[
  [['cream','yellow','brass',3,'arch'],['plaster','tile','yellow',2,'arch']],
  [['coral','tile','yellow',2,'gable'],['cream','roof','coral',1,'gable'],['yellow','tile','roof',2,'stepped']],
  [['coral','roof','cream',3,'curve'],['cream','coral','fruitRed',4,'curve']],
  [['plaster','roof','leafLight',3,'greenhouse'],['cream','leaf','roof',2,'stepped']],
  [['plaster','roof','glass',2,'gable'],['yellow','tile','roof',1,'parapet']],
  [['cream','fruitRed','coral',3,'tower'],['coral','roof','cream',2,'curve']]
 ];
 for(const {x,z,side,width,index,signature,depth,joinDepth=0,variant=index,daily} of lots){
  const types=themed[street]??style;
  const [wall,top,accent,floors,kind]=types[index%types.length],d=depth??4.1+(index%3)*.85,h=2.2+floors*2.05+(street===undefined?0:(variant*17%146)*.012);
  const joined=street!==undefined,ww=joined?width:width-.24;
  const row=new Build('Facade',b.m);
  if(joinDepth>0)row.box('stone',[side===1?-ww/2:ww/2,2,d/2+joinDepth/2],[.12,4,joinDepth+.12]);
  if(daily!==undefined){
   dailyArcade(row,daily,ww,d);row.root.position.set(x,0,z);row.root.rotation.y=-side*Math.PI/2;b.root.add(row.root);continue;
  }
  if(signature!==undefined){
   signatureShop(row,signature,width,d,joined);
   row.root.position.set(x,0,z);row.root.rotation.y=-side*Math.PI/2;b.root.add(row.root);continue;
  }
  row.box('stone',[0,.42,0],[ww,.84,d]);row.box(wall,[0,h/2+.35,0],[ww,h-.7,d]);
  const front=d/2;
  for(let f=0;f<floors;f++){
   const y=1+f*2.05;
   row.box('cream',[0,y+1.78,front+.04],[ww,.11,.19]);
   const columns=(variant+f)%5===0?[-1,0,1]:(variant+f)%7===0?[0]:[-1,1];
   for(const k of columns){const px=k*ww*(columns.length===3?.29:.24);
    row.window(px,y,front+.03,Math.min(columns.length===1?2.05:1.48,ww*(columns.length===1?.55:.24)),1.18+((variant+f)%4)*.13,f===0?'amber':'glass');
    if(f===1&&(variant%4===0||k===((variant%3)-1))){const span=Math.min(2.05,ww*.33);row.box('wood',[px,y-.08,front+.39],[span,.16,.7]);row.box('brass',[px,y+.32,front+.7],[span*.89,.07,.07]);}
   }
  }
  if(kind==='arch'){
   for(const x of [-ww*.24,ww*.24])row.arch(x,2.78,front+.16,ww*.38,3.08,'brass',.085);
   row.box(top,[0,h+.23,0],[ww,.43,d+.24]);row.box('cream',[0,h+.61,front],[ww,.36,.28]);
  }else if(kind==='curve'||kind==='greenhouse'){
   const shape=new T.Shape();shape.moveTo(-ww/2,0);shape.quadraticCurveTo(-ww*.08,kind==='curve'?3:2.4,ww/2,.13);shape.closePath();
   row.add(new T.ExtrudeGeometry(shape,{depth:d+.21,bevelEnabled:false,curveSegments:7}),kind==='greenhouse'?'glass':top,[0,h,-d/2]);
   for(const x of [-ww*.28,0,ww*.28])row.rod('cream',[x,h,front+.24],[x,h+1.26,front+.24],.06);
   if(kind==='greenhouse')for(const x of [-ww*.29,ww*.29])row.pot(x,4.1,front+.54,1.2);
  }else if(kind==='tower'){
   row.box(top,[0,h+.3,0],[ww,.58,d+.21]);
   for(const x of [-ww*.29,ww*.29]){row.box(wall,[x,h+1.2,0],[ww*.24,2.05,d*.55]);row.add(new T.ConeGeometry(ww*.16,1.45,6),top,[x,h+2.84,0]);}
  }else if(kind==='gable'){
   const pitch=.32+(variant%7)*.043;
   for(const s of [-1,1])row.box(top,[s*ww/4,h+.55,0],[ww*.56,.23,d+.22],[0,0,-s*pitch]);
   const gable=new T.Shape();gable.moveTo(-ww/2,0);gable.lineTo(0,ww/2*Math.tan(pitch));gable.lineTo(ww/2,0);gable.closePath();
   row.add(new T.ExtrudeGeometry(gable,{depth:d,bevelEnabled:false}),wall,[0,h+.55-ww/4*Math.tan(pitch),-d/2]);
  }else{
   row.box(top,[0,h+.05,0],[ww,.26,d+.24]);
   row.box(wall,[0,h+.37,front],[ww,.64,.24]);
   if(kind==='stepped')for(const k of [-1,0,1])row.box(wall,[k*ww*.2,h+.65+(k===0?.25:0),front],[ww*.22,.5+(k===0?.5:0),.27]);
  }
  row.box('darkWood',[0,1.25,front+.12],[.85,1.92,.14]);
  for(let k=0;k<5;k++)row.box(k%2?'cream':accent,[(k-2)*ww*.19,2.84,front+.46],[ww*.19,.13,.95],[.2,0,0]);
  row.box('darkWood',[0,3.2,front+.14],[ww*.48,.33,.13]);
  row.ball(index%2?'lemon':'fruitRed',[0,3.21,front+.23],[.22,.14,.06]);
  if(variant%3!==1)row.box('cream',[ww*(variant%2?.29:-.24),h+.66,-.6],[.52,.83+(variant%6)*.09,.55]);
  row.root.position.set(x,0,z);row.root.rotation.y=-side*Math.PI/2;
  b.root.add(row.root);
 }
 return b.finish();
}

export const neighborhoodNames=[
 '살구잼 상점','배 포장 공방','체리 음악당','자두 미술관',
 '종자 도서관','허브 찻집','감귤 여객 터미널','수변 시계탑'
];
export function createNeighborhoodBuilding(index){
 const b=new Build(neighborhoodNames[index]);
 const podium=(w,d)=>b.box('stone',[0,.4,0],[w,.8,d]);
 const glazing=(w,y,z,columns=4)=>{for(let i=0;i<columns;i++)b.window((i-(columns-1)/2)*w/columns,y,z,w/columns*.65,1.75);};
 if(index===0){
  podium(10,8);b.box('cream',[0,4.5,0],[9,8,7]);roof(b,0,8.5,0,9.8,7.8,2.1,'tile');
  glazing(8,1,3.55);glazing(8,4.4,3.55,3);awning(b,0,4,3.6,8.8,1.8,'coral');
  b.add(unit.cyl,'amber',[0,11.8,0],[1.2,1.7,1.2]);b.add(unit.disk,'coral',[0,12.7,0],[1.33,.21,1.33]);
 }else if(index===1){
  podium(10,8);b.box('wood',[0,3.25,0],[9,5.7,7]);b.box('plaster',[2,8.8,-.6],[5,5.4,5.5]);roof(b,2,11.5,-.6,5.6,6.1,2,'roof');
  glazing(8,1.2,3.55,3);b.box('wood',[-2.4,6.4,0],[3.8,.25,6.8]);b.rail([-4.25,3.36],[-.6,3.36],6.53);
  for(const x of [-3.5,-2.4,-1.3])b.pot(x,6.6,3.05,1);
 }else if(index===2){
  podium(13,10);b.add(new T.CylinderGeometry(5.3,5.8,8.8,16),'cream',[0,5,0]);
  b.add(new T.SphereGeometry(1,28,12,0,Math.PI*2,0,Math.PI/2),'coral',[0,9.35,0],[5.6,5.1,5.6]);
  for(let k=0;k<10;k++){const a=k*Math.PI/5,x=5.42*Math.cos(a),z=5.42*Math.sin(a);b.rod('brass',[x,.85,z],[x,9.2,z],.12);}
  b.arch(0,.85,5.57,3.2,4.5,'cream',.22);b.box('glass',[0,2.5,5.6],[2.8,3,.12]);
  b.ball('fruitRed',[-.62,14.9,0],[.63,.65,.63]);b.ball('fruitRed',[.62,14.9,0],[.63,.65,.63]);b.curve('leaf',[[0,16.4,0],[-.25,15.5,0],[-.62,15.1,0]],.09);
 }else if(index===3){
  podium(13,9);for(let i=0;i<3;i++){const x=(i-1)*3.65,h=8+i*2.7,z=i*.55;
   b.box(i===2?'coral':'plaster',[x,h/2,z],[3.55,h,6.6]);b.box('roof',[x,h,z],[3.7,.28,6.8]);
   for(let j=0;j<2;j++)b.window(x,1.3+j*3,z+3.34,2,2,'glass');
  }
  b.box('glass',[0,8.25,3.95],[7.15,1.25,.22]);
 }else if(index===4){
  podium(12,9);for(let i=0;i<4;i++){const w=11-i*1.75,z=-i*.45,y=.8+i*2.9;
   b.box('plaster',[0,y+1.45,z],[w,2.9,7.6-i*.7]);const f=z+(7.6-i*.7)/2;glazing(w-.35,y+.35,f+.04,3);
   b.box('roof',[0,y+2.9,z],[w+.3,.24,7.9-i*.7]);for(const x of [-w*.36,w*.36])b.pot(x,y+3.02,f-.28,1.15);
  }
  b.add(new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),'glass',[0,12.55,-1.25],[2.55,2.25,2]);
 }else if(index===5){
  podium(10,9);b.add(new T.CylinderGeometry(3.7,4.6,5.5,8),'wood',[0,3.55,0]);b.add(new T.ConeGeometry(5.2,3.9,8),'roof',[0,8,0]);
  b.add(new T.CylinderGeometry(1.3,1.85,1.8,8),'cream',[0,10.25,0]);b.add(new T.ConeGeometry(1.9,1.7,8),'roof',[0,11.85,0]);
  b.window(0,1.3,4.11,1.8,2.4,'amber');b.add(unit.disk,'wood',[0,1,4.35],[3.9,.25,1.6]);for(const x of [-2.3,2.3])b.pot(x,1.18,4.75,1.35);
 }else if(index===6){
  podium(16,10);b.box('cream',[0,2.6,0],[15,3.8,8.7]);b.box('glass',[0,6.4,0],[14,4,8]);glazing(14,1.2,4.38,5);
  for(const x of [-4.8,0,4.8]){
   b.arch(x,4.2,4.1,4.6,5.4,'cream',.16);b.curve('cream',[[x-2.3,8.4,-4.3],[x,10.1,-4.3],[x+2.3,8.4,-4.3]],.15);
  }
  b.box('wood',[0,4.4,4.9],[14.7,.25,1.7]);b.rail([-7.25,5.72],[7.25,5.72],4.53);
 }else{
  podium(8,7);b.box('cream',[0,7,0],[5.4,12.4,5.4]);b.box('darkStone',[0,13.8,0],[6.4,1.4,6.4]);
  b.box('plaster',[0,16,0],[5.25,3.6,5.25]);b.add(new T.ConeGeometry(4.3,4.4,4),'tile',[0,20,0],[1,1,1],[0,Math.PI/4,0]);
  b.add(unit.disk,'cream',[0,16.1,2.72],[1.55,.2,1.55],[Math.PI/2,0,0]);b.rod('darkWood',[0,16.1,2.88],[0,17.16,2.88],.075);b.rod('darkWood',[0,16.1,2.88],[.7,15.66,2.88],.075);
  for(const y of [1.25,5.1,9])b.window(0,y,2.73,1.65,2,'amber');
 }
 return b.finish();
}

const rooftopNames=['레몬 전망관','베리 유리 공방','복숭아 지붕 정원','포도 천문관','수박 창작소','파인애플 정원탑','라임 계단 주택','살구 문화관','체리 스카이 카페','귤 물류 창고'];
export function createRooftopBuilding(id){
 const b=new Build(rooftopNames[id]),w=8+(id%3)*1.2,d=5.8+(id%2)*1.3,h=[10.6,8.6,11,12.2,10,13,12.8,10.1,11.5,9.9][id];
 const wall=['cream','plaster','coral','cream','roof','yellow','plaster','coral','cream','plaster'][id],edge=d/2;
 b.box('stone',[0,.55,0],[w+1,1.1,d+.6]);
 if(id===0||id===3||id===5||id===8){
  b.add(new T.CylinderGeometry(w*.36,w*.46,h-1,16),wall,[0,(h+1)/2,0],[1,1,d/w]);
  for(let j=0;j<4;j++){const y=2.5+j*(h-3)/4,rr=(w*.46-(w*.1)*(y-1)/(h-1));b.add(unit.disk,'cream',[0,y,0],[rr+.06,.15,(rr+.06)*d/w]);}
  for(let i=0;i<5;i++){const a=(i-2)*.36;for(const y of [3.25,6.05,8.7]){const r=w*(.46-.1*(y-1)/(h-1));b.box('glass',[Math.sin(a)*r,y,Math.cos(a)*r*d/w+.08],[.67,1.4,.17],[0,a,0]);}}
 }else if(id===2||id===6){
  for(let k=0;k<3;k++){const z=-k*.62,wide=w-k*.75,deep=d-k*.75,y=1+k*(h-1)/3,level=(h-1)/3;
   b.box(wall,[0,y+level/2,z],[wide,level,deep]);
   b.box('cream',[0,y+level-.08,z],[wide+.2,.18,deep+.16]);
   for(const x of [-wide*.23,wide*.23])b.window(x,y+.35,z+deep/2+.03,1.18,1.5);
   b.pot(-wide*.28,y+level+.05,z+deep/2-.25,1.15);
  }
 }else{
  b.box(wall,[0,(h+1)/2,0],[w,h-1,d]);
  for(const y of [2,4.6,7.2])for(const x of [-w*.29,0,w*.29])b.window(x,y,edge+.03,1.26,1.55);
  for(const x of [-w*.47,w*.47])b.box('cream',[x,(h+1)/2,edge+.08],[.14,h-1,.22]);
 }
 if(id===0){
  b.add(unit.disk,'yellow',[0,h+.12,0],[w*.5,.3,d*.53]);
  b.ball('lemon',[0,h+1.35,0],[2.1,1.3,1.2]);b.ball('leaf',[1.55,h+2.5,0],[.65,.15,.36]);
 }else if(id===1){
  const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(-w*.27,2.4);s.lineTo(w*.27,2.4);s.lineTo(w/2,0);s.closePath();
  b.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),'glass',[0,h,-edge]);
  for(const x of [-w*.26,0,w*.26])b.rod('cream',[x,h,edge+.03],[x,h+2.4,edge+.03],.08);
 }else if(id===2||id===6){
  b.box('roof',[0,h+.04,-1.2],[w-1.35,.22,d-1.4]);
  for(const x of [-2.3,0,2.3])b.pot(x,h+.14,1.1,1.22);
  if(id===6)b.arch(0,h+.18,.5,4,2.9,'cream',.12);
  else b.ball('coral',[0,h+1.02,-.95],[1.4,.95,1.28]);
 }else if(id===3){
  b.m.grape=new T.MeshStandardMaterial({color:0x7767be,roughness:.52});
  b.add(new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),'grape',[0,h,0],[w*.43,2.5,d*.43]);
  b.rod('cream',[-1.45,h+1.35,.22],[1.25,h+3.3,1.04],.21);b.ball('lamp',[1.29,h+3.3,1.03],[.3,.3,.3]);
 }else if(id===4){
  const s=new T.Shape();s.moveTo(-w/2,0);s.quadraticCurveTo(0,5.3,w/2,0);s.closePath();
  b.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),'coral',[0,h,-edge]);
  for(const x of [-w*.22,0,w*.22])b.ball('darkWood',[x,h+1.24,edge+.02],[.09,.22,.065]);
 }else if(id===5){
  b.add(unit.disk,'yellow',[0,h,0],[w*.45,.3,d*.46]);
  for(let i=0;i<7;i++){const a=i*2*Math.PI/7;b.rod('leaf',[0,h+.2,0],[Math.cos(a)*2,h+2.5,Math.sin(a)*1.6],.21);}
 }else if(id===7||id===9){
  roof(b,0,h,0,w+.33,d+.4,id===7?2.9:1.7,id===7?'tile':'roof');
  if(id===7){b.window(0,h+.12,edge+.22,1.23,1.18,'amber');b.ball('lemon',[0,h+2.75,0],[.29,.37,.29]);}
  else for(const x of [-2,2])b.box('darkStone',[x,h+1.9,-.8],[.65,2.1,.75]);
 }else{
  b.add(unit.disk,'coral',[0,h+.15,0],[w*.5,.45,d*.48]);
  b.ball('fruitRed',[-.68,h+1.15,.3],[.68,.76,.68]);b.ball('fruitRed',[.68,h+1.2,.3],[.68,.76,.68]);b.curve('leaf',[[-.68,h+1.5,.3],[0,h+2.7,.2],[.68,h+1.65,.3]],.1);
 }
 return b.finish();
}

const fusionNames=['레몬 단면 전망관','수박 슬라이스 전시장','키위 단면 온실','파인애플 격자 타워'];
export function createFruitFusionBuilding(id){
 const b=new Build(fusionNames[id]);
 const plinth=(w,d)=>b.box('stone',[0,.48,0],[w,.96,d]);
 if(id===0){
  // The cut fruit is the entire cross section: rind, pith and eight glazed bays.
  plinth(15,8);b.box('cream',[0,2.5,0],[8,4,6]);
  const disk=(mat,r,depth,z)=>b.add(new T.CylinderGeometry(r,r,depth,48),mat,[0,8.45,z],[1,1,1],[Math.PI/2,0,0]);
  disk('yellow',6.6,5.7,0);disk('cream',6.15,.22,2.87);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4+.055,e=(i+1)*Math.PI/4-.055;
   const segment=new T.Shape();segment.moveTo(.78*Math.cos(a),.78*Math.sin(a));segment.lineTo(5.8*Math.cos(a),5.8*Math.sin(a));segment.absarc(0,0,5.8,a,e,false);segment.lineTo(.78*Math.cos(e),.78*Math.sin(e));segment.absarc(0,0,.78,e,a,true);segment.closePath();
   b.add(new T.ShapeGeometry(segment,8),i%2?'amber':'glass',[0,8.45,3.005]);
  }
  b.ball('cream',[0,8.45,3.03],[.8,.8,.16]);
  b.box('wood',[0,2.05,3.75],[7,.25,1.4]);b.rail([-3.5,4.42],[3.5,4.42],2.18);b.window(0,1,3.06,2.4,2.3);
 }else if(id===1){
  // The slice's curved rind holds the display floor; the black seeds are tall windows.
  plinth(19,9);const radius=13.3,half=.65,apex=15.3;
  const sector=(outer,inner)=>{
   const s=new T.Shape(),a=-Math.PI/2-half,e=-Math.PI/2+half;
   s.moveTo(outer*Math.cos(a),outer*Math.sin(a));s.absarc(0,0,outer,a,e,false);
   if(inner){s.lineTo(inner*Math.cos(e),inner*Math.sin(e));s.absarc(0,0,inner,e,a,true);}else s.lineTo(0,0);
   s.closePath();return s;
  };
  const slice=(mat,shape,depth,z)=>b.add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:24}),mat,[0,apex,z]);
  slice('coral',sector(radius,0),6,-3);slice('roof',sector(radius+.58,radius-.37),6.15,-3.05);
  slice('cream',sector(radius-.37,radius-.72),.18,3.01);
  for(const [x,y]of [[-4.5,5.35],[-2.4,6.5],[2.4,6.5],[4.5,5.35],[-1.48,9.1],[1.48,9.1],[0,11.25]]){
   b.ball('darkWood',[x,y,3.08],[.34,.78,.12]);b.ball('glass',[x,y+.03,3.16],[.23,.61,.08]);
  }
  b.box('cream',[0,1.18,3.55],[9,.43,1.9]);b.window(0,1.44,3.09,2.8,2.6);
 }else if(id===2){
  // The oval fruit section forms the greenhouse body; radial ribs carry the glazing.
  plinth(13,8);
  const oval=(mat,rx,ry,depth,z)=>b.add(new T.CylinderGeometry(1,1,depth,40),mat,[0,6.9,z],[rx,1,ry],[Math.PI/2,0,0]);
  oval('wood',5.9,6.2,6.2,0);oval('leafLight',5.55,5.85,.2,3.14);oval('glass',4.95,5.22,.16,3.27);
  for(let i=0;i<14;i++){
   const a=i*Math.PI/7,dx=Math.cos(a),dy=Math.sin(a);
   b.rod('cream',[dx*1.1,6.9+dy*1.15,3.4],[dx*4.87,6.9+dy*5.13,3.4],.065);
   b.ball('darkWood',[dx*3.83,6.9+dy*4.03,3.43],[.095,.21,.063]);
  }
  oval('cream',1.3,1.42,.18,3.41);
  b.box('cream',[0,1.12,3.6],[7.6,.4,2]);b.window(0,1.33,3.49,2.2,2.15);
 }else{
  // A tapered pineapple body with diamond-shaped exterior framing and a leaf crown.
  plinth(12,10);
  const profile=[[3.35,.95],[4.25,2.4],[4.7,5.2],[4.62,9],[4.25,12.2],[3.48,14.1]];
  b.add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),28),'yellow');
  for(let row=0;row<4;row++)for(let i=0;i<8;i++){
   const y=3.3+row*2.72,a=(i+.5*(row%2))*Math.PI/4,r=(row===3?4.4:4.71);
   const px=r*Math.sin(a),pz=r*Math.cos(a);
   const pane=new T.Shape();pane.moveTo(0,1.05);pane.lineTo(.91,0);pane.lineTo(0,-1.05);pane.lineTo(-.91,0);pane.closePath();
   b.add(new T.ShapeGeometry(pane),'glass',[px,y,pz],[1,1,1],[0,a,0]);
   const corners=[[0,1.12],[1,0],[0,-1.12],[-1,0]].map(([x,dy])=>[px+Math.cos(a)*x,y+dy,pz-Math.sin(a)*x]);
   corners.forEach((p,j)=>b.rod('cream',p,corners[(j+1)%4],.085));
  }
  for(let i=0;i<7;i++){const a=i*2*Math.PI/7;b.curve(i%2?'leaf':'leafLight',[[0,13.9,0],[1.18*Math.cos(a),15.1,1.18*Math.sin(a)],[2.2*Math.cos(a),17.1,2.2*Math.sin(a)]],.23);}
  b.box('wood',[0,1.06,4.1],[6,.32,2]);b.window(0,1.24,4.14,2.6,1.95);
 }
 return b.finish();
}

export function createFruitFusionCollection(){
 const group=new T.Group();group.name='Fruit_Fusion_Collection';
 for(const [id,x,z] of [[0,-13,10],[1,13,10],[2,-13,-10],[3,13,-10]]){
  const model=createFruitFusionBuilding(id);model.position.set(x,0,z);group.add(model);
 }
 group.userData.dispose=()=>group.children.forEach(m=>m.userData.dispose());
 return group;
}

const secondFusionNames=['복숭아 곡면 극장','딸기 씨앗 공방','스타프루트 미술관','용과 연구소'];
export function createSecondFruitBuilding(id){
 const b=new Build(secondFusionNames[id]);
 b.m.pink=new T.MeshStandardMaterial({color:0xec6696,roughness:.52});
 b.m.violet=new T.MeshStandardMaterial({color:0x66538c,roughness:.5});
 const form=(shape,mat,depth,z,y=0,bevel=.15)=>b.add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:18}),mat,[0,y,z]);
 const platform=(w,d)=>b.box('stone',[0,.45,0],[w,.9,d]);
 if(id===0){
  platform(15,9);
  const skin=new T.Shape();skin.moveTo(0,1);
  skin.bezierCurveTo(-3.3,1,-7,4.4,-7,8.2);skin.bezierCurveTo(-7,12,-2.9,14,0,11.35);
  skin.bezierCurveTo(2.9,14,7,12,7,8.2);skin.bezierCurveTo(7,4.4,3.3,1,0,1);skin.closePath();
  form(skin,'pink',6.4,-3.2,0,.35);
  b.curve('cream',[[0,2.2,3.58],[.4,5,3.58],[.42,8.7,3.58],[0,11.35,3.58]],.17);
  for(const x of [-4,-2,2,4]){b.arch(x,2.1,3.58,1.65,4.1,'cream',.13);b.box('glass',[x,3.58,3.62],[1.4,2.9,.17]);}
  b.add(unit.disk,'wood',[0,1.25,3.6],[5.5,.35,1.65]);
  b.curve('leaf',[[.25,11.75,0],[1.7,13.5,-.2],[4.2,13.9,-.7]],.24);
 }else if(id===1){
  platform(13,8);
  const berry=new T.Shape();berry.moveTo(0,.95);berry.bezierCurveTo(-2.3,.95,-6.1,5.9,-6.1,8.9);
  berry.bezierCurveTo(-6.1,12.7,6.1,12.7,6.1,8.9);berry.bezierCurveTo(6.1,5.9,2.3,.95,0,.95);berry.closePath();
  form(berry,'fruitRed',5.7,-2.85,0,.26);
  for(const [x,y] of [[-2.4,4.1],[2.4,4.1],[-3.9,7.3],[0,6.6],[3.9,7.3],[-2.5,9.6],[2.5,9.6]]){
   b.ball('cream',[x,y,3.12],[.46,.68,.13]);b.ball('amber',[x,y,3.2],[.29,.48,.1]);
  }
  for(let i=0;i<6;i++){const a=i*Math.PI/3;b.ball(i%2?'leaf':'leafLight',[1.75*Math.cos(a),11.65,1.4*Math.sin(a)],[2.1,.31,.64]);}
  b.window(0,1.05,3.13,1.75,2.45);
 }else if(id===2){
  platform(15,8);
  const star=(outer,inner)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?inner:outer;const p=[Math.cos(a)*r,Math.sin(a)*r];i?s.lineTo(...p):s.moveTo(...p);}s.closePath();return s;};
  form(star(7.2,4.4),'yellow',5.7,-2.85,7.25,.23);
  form(star(6.35,3.86),'cream',.17,3.1,7.25,.045);
  form(star(5.8,3.47),'glass',.12,3.31,7.25,0);
  for(let i=0;i<5;i++){const a=Math.PI/2+i*2*Math.PI/5;b.rod('cream',[0,7.25,3.47],[5.65*Math.cos(a),7.25+5.65*Math.sin(a),3.47],.115);}
  b.box('stone',[0,1.05,0],[6.8,1.2,5.8]);b.box('cream',[0,1.14,3.56],[8.8,.32,1.8]);b.window(0,1.3,3.35,2.15,2.15);
 }else{
  platform(14,9);
  b.add(new T.LatheGeometry([[2.1,1],[4.45,2.6],[5.35,6],[4.65,9.7],[2.4,12.2],[.65,13]].map(p=>new T.Vector2(...p)),32),'pink');
  for(let i=0;i<7;i++){
   const a=i*2*Math.PI/7,px=Math.cos(a),pz=Math.sin(a);
   const fin=new T.Shape();fin.moveTo(0,0);fin.quadraticCurveTo(.95,2.55,2.24,3.82);fin.quadraticCurveTo(2.4,1.44,0,0);fin.closePath();
   b.add(new T.ExtrudeGeometry(fin,{depth:.2,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:1,curveSegments:10}),i%2?'leafLight':'leaf',[px*4.05,7.4,pz*4.05],[1,1,1],[0,-a,0]);
  }
  b.ball('cream',[0,6.4,4.96],[2.9,3.3,.57]);
  b.ball('glass',[0,6.4,5.39],[2.48,2.85,.31]);
  for(const [x,y] of [[-.9,5.45],[.9,5.45],[0,6.42],[-.9,7.41],[.9,7.41]])b.ball('violet',[x,y,5.64],[.16,.29,.075]);
  b.box('wood',[0,1.02,3.45],[5.8,.26,2.1]);b.window(0,1.21,3.47,2,2);
 }
 return b.finish();
}
export function createSecondFruitCollection(){
 const group=new T.Group();group.name='Second_Fruit_Collection';
 for(const [id,x,z] of [[0,-13,10],[1,13,10],[2,-13,-10],[3,13,-10]]){
  const model=createSecondFruitBuilding(id);model.position.set(x,0,z);group.add(model);
 }
 group.userData.dispose=()=>group.children.forEach(model=>model.userData.dispose());return group;
}

const thirdFruitNames=['바나나 곡선 정거장','배 모양 호텔','석류 음악당','무화과 전시관'];
export function createThirdFruitBuilding(id){
 const b=new Build(thirdFruitNames[id]);
 b.m.pomegranate=new T.MeshStandardMaterial({color:0xb32f5c,roughness:.55});
 b.m.fig=new T.MeshStandardMaterial({color:0x755392,roughness:.6});
 const profile=(points,mat)=>b.add(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),32),mat);
 const extrude=(shape,mat,d,y=0)=>b.add(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:.14,bevelSize:.14,bevelSegments:2,curveSegments:18}),mat,[0,y,-d/2]);
 const base=(w,d)=>b.box('stone',[0,.5,0],[w,1,d]);
 if(id===0){
  base(18,7.8);
  // Open concourse sheltered by the rising peel silhouette.
  const peel=new T.Shape();peel.moveTo(-8.6,7.4);peel.bezierCurveTo(-5,1.85,3.5,1.25,8.25,6.1);
  peel.quadraticCurveTo(9.2,7.3,8,7.85);peel.bezierCurveTo(3.55,4.2,-3.15,4.1,-7.35,8.65);peel.closePath();
  extrude(peel,'yellow',5.95);
  for(const x of [-5.85,-2.8,.8,4.25,6.7]){
   const y=3.68+.052*(x+.1)**2;
   b.rod('cream',[x,1,1.9],[x,y,1.9],.2);b.rod('cream',[x,1,-1.9],[x,y,-1.9],.2);
   if(Math.abs(x)<5)b.box('glass',[x,2.05,-2.05],[2.35,2.05,.14]);
  }
  for(let i=0;i<3;i++)b.box('cream',[0,.18+i*.22,4.15-i*.27],[10,.28,.68]);
  b.box('darkWood',[-8.03,8.15,0],[.65,1.05,1.5],[0,0,.46]);
 }else if(id===1){
  base(12,10);
  const shell=[[2.9,.9],[4.3,1.5],[5.25,3.8],[5.4,6],[4.6,8.1],[3.4,10.2],[2.55,12.5],[2.05,14.15],[1.16,15.2],[0,15.5]];
  profile(shell,'leafLight');
  const rings=[[3.3,5.05],[5.65,5.39],[8,4.68],[10.25,3.43],[12.55,2.58]];
  for(const [y,r] of rings){
   b.add(unit.disk,'cream',[0,y,0],[r+.22,.17,r+.22]);
   for(let i=0;i<10;i++){const a=i*Math.PI/5;b.box('glass',[Math.sin(a)*(r-.05),y+.48,Math.cos(a)*(r-.05)],[.91,.72,.17],[0,a,0]);}
  }
  b.rod('wood',[0,15.15,0],[.6,17.1,-.45],.22);b.ball('leaf',[1.3,16.4,-.6],[1.27,.18,.45]);
  b.box('wood',[0,1.13,4.5],[6,.3,2.25]);b.window(0,1.27,4.24,2.1,2.1);
 }else if(id===2){
  base(15,11);
  profile([[3.3,.9],[5.1,1.6],[6.05,3.8],[6.2,6.4],[5.85,8.9],[4.7,10.6],[2.95,11.7],[2.7,12.3]],'pomegranate');
  const crown=new T.Shape();crown.moveTo(-3.4,0);crown.lineTo(-3.85,2.5);crown.lineTo(-1.85,1.35);crown.lineTo(0,3.3);crown.lineTo(1.85,1.35);crown.lineTo(3.85,2.5);crown.lineTo(3.4,0);crown.closePath();
  extrude(crown,'coral',5.6,11.75);
  for(const [x,y,z] of [[-2.4,4.6,5.68],[0,4.6,6.2],[2.4,4.6,5.68],[-1.3,7.05,6.04],[1.3,7.05,6.04],[0,9.12,5.76]]){
   b.ball('cream',[x,y,z],[.69,.98,.21]);b.ball('amber',[x,y,z+.19],[.53,.75,.15]);
  }
  b.box('cream',[0,1.17,5.3],[8,.4,2.8]);b.window(0,1.43,5.72,2.05,2.14);
 }else{
  base(13,9);
  const fig=new T.Shape();fig.moveTo(0,.9);fig.bezierCurveTo(-3.85,.85,-6.5,2.85,-6.15,6.45);
  fig.bezierCurveTo(-5.8,9.5,-1.55,12.45,0,14.85);fig.bezierCurveTo(1.55,12.45,5.8,9.5,6.15,6.45);
  fig.bezierCurveTo(6.5,2.85,3.85,.85,0,.9);fig.closePath();
  extrude(fig,'fig',5.3);
  b.ball('cream',[0,6.35,2.84],[4.85,4.3,.22]);b.ball('coral',[0,6.35,3.02],[4.31,3.76,.19]);
  for(let i=0;i<10;i++){const a=i*Math.PI/5;b.ball('amber',[Math.cos(a)*2.65,6.35+Math.sin(a)*2.5,3.22],[.21,.46,.08]);}
  b.ball('glass',[0,6.35,3.22],[1.45,1.58,.15]);b.window(0,1.05,2.87,2.15,2.3);
  b.rod('leaf',[0,14.4,0],[.5,15.75,-.35],.17);
 }
 return b.finish();
}
export function createThirdFruitCollection(){
 const group=new T.Group();group.name='Third_Fruit_Collection';
 for(const [id,x,z] of [[0,-13,11],[1,13,11],[2,-13,-11],[3,13,-11]]){
  const model=createThirdFruitBuilding(id);model.position.set(x,0,z);group.add(model);
 }
 group.userData.dispose=()=>group.children.forEach(model=>model.userData.dispose());return group;
}

const fourthFruitNames=['자몽 반구 갤러리','포도송이 상점가','코코넛 반쪽 도서관','망고 돛 여객관'];
export function createFourthFruitBuilding(id){
 const b=new Build(fourthFruitNames[id]);
 b.m.ruby=new T.MeshStandardMaterial({color:0xed7f8c,roughness:.53});
 b.m.grape=new T.MeshStandardMaterial({color:0x7960b6,roughness:.51});
 b.m.coconut=new T.MeshStandardMaterial({color:0x885b44,roughness:.85});
 b.m.mango=new T.MeshStandardMaterial({color:0xffad48,roughness:.58});
 const base=(w,d)=>b.box('stone',[0,.5,0],[w,1,d]);
 const solid=(shape,mat,d,x=0,y=0)=>b.add(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:.16,bevelSize:.16,bevelSegments:2,curveSegments:24}),mat,[x,y,-d/2]);
 const cap=new T.SphereGeometry(1,32,18,0,Math.PI*2,0,Math.PI/2);
 if(id===0){
  base(15,10);
  b.add(cap,'mango',[0,1.25,0],[7,9.45,5.15]);
  const fan=new T.Shape();fan.moveTo(-6.4,0);fan.absarc(0,0,6.4,Math.PI,0,true);fan.lineTo(-6.4,0);fan.closePath();
  solid(fan,'cream',1.95,0,1.2).position.z=3.35;
  for(let i=0;i<7;i++){
   const a=i*Math.PI/7+.04,e=(i+1)*Math.PI/7-.04;
   const s=new T.Shape();s.moveTo(.65*Math.cos(a),.65*Math.sin(a));s.lineTo(5.9*Math.cos(a),5.9*Math.sin(a));s.absarc(0,0,5.9,a,e);s.lineTo(.65*Math.cos(e),.65*Math.sin(e));s.absarc(0,0,.65,e,a,true);s.closePath();
   b.add(new T.ShapeGeometry(s,12),i===3?'glass':'ruby',[0,1.25,5.49]);
  }
  b.box('cream',[0,1.09,5.72],[7.5,.22,1.6]);b.window(0,1.19,5.54,1.85,2.45);
 }else if(id===1){
  base(14,10);
  // Connected pods form a hanging bunch, with a visible circulation stem.
  b.rod('roof',[0,1,0],[0,13.3,0],.65);
  for(const [x,y,z,r] of [[0,3,0,2.28],[-2.45,6,0,2.67],[2.45,6,0,2.67],[-3.9,9.05,-.4,2.43],[0,9.25,.3,2.69],[3.9,9.05,-.4,2.43]]){
   b.ball('grape',[x,y,z],[r,r*.85,r*.9]);
   b.ball('cream',[x,y,z+r*.76],[r*.62,r*.48,.44]);
   b.ball('glass',[x,y+.04,z+r*.89],[r*.51,r*.39,.26]);
   b.box('wood',[x,y-r*.52,z+r*.78],[r*1.18,.18,.8]);
  }
  b.curve('leaf',[[0,11.2,0],[.45,12.6,0],[2.8,13.55,-.5]],.24);
  b.ball('leafLight',[2.3,13,-.35],[1.65,.22,.73]);
  b.box('cream',[0,1.1,2.95],[6,.22,2.7]);b.window(0,1.26,2.19,1.45,2);
 }else if(id===2){
  base(15,12);
  // A split shell serves as a raised reading bowl and a sloped canopy.
  b.add(cap,'coconut',[0,5.25,0],[7.05,4.22,5.35],[Math.PI,0,0]);
  b.add(unit.disk,'cream',[0,5.28,0],[7.07,.45,5.37]);
  b.add(unit.disk,'glass',[0,5.58,0],[5.85,.4,4.37]);
  b.add(cap,'coconut',[0,8.2,-.84],[6.72,3.55,5.15],[.28,0,0]);
  for(let i=0;i<9;i++){const x=(i-4)*1.23,z=3.45*Math.sqrt(1-(x/6.55)**2);b.rod('cream',[x,5.48,z],[x,8.05,z],.12);}
  for(let i=0;i<3;i++)b.ball('darkWood',[(i-1)*1.36,10.72,1.53],[.34,.24,.28]);
  for(let i=0;i<7;i++)b.box('stone',[0,1.05+i*.58,5.2-i*.3],[4.2,.19,1.21]);
  b.window(0,1.05,4.19,1.55,2.1);
 }else{
  base(17,9);
  const sail=new T.Shape();sail.moveTo(-6.8,1.05);
  sail.bezierCurveTo(-8.2,3.6,-5.7,9.7,-1.1,12.8);sail.bezierCurveTo(3.15,15.45,7.75,12.8,7.5,8.5);
  sail.bezierCurveTo(7.35,4.5,3.25,1.35,-1.7,.98);sail.quadraticCurveTo(-5.1,.52,-6.8,1.05);sail.closePath();
  solid(sail,'mango',5.75);
  b.curve('coral',[[-6.6,2.45,3.05],[-4.6,7.9,3.05],[-.8,12.65,3.05],[3.35,13.08,3.05],[6.38,10.72,3.05]],.25);
  for(const [x,y,h] of [[-4.3,2,3],[-2.2,2,5.6],[0,2,7.7],[2.2,2,7.1],[4.4,2.45,5.1]])b.window(x,y,3.03,1.55,h);
  b.box('wood',[0,1.14,4],[10.6,.27,2.2]);b.rail([-5.15,5.1],[-2.1,5.1],1.27);b.rail([2.1,5.1],[5.15,5.1],1.27);
 }
 return b.finish();
}
export function createFourthFruitCollection(){
 const group=new T.Group();group.name='Fourth_Fruit_Collection';
 for(const [id,x,z] of [[0,-13,11],[1,13,11],[2,-13,-11],[3,13,-11]]){
  const model=createFourthFruitBuilding(id);model.position.set(x,0,z);group.add(model);
 }
 group.userData.dispose=()=>group.children.forEach(model=>model.userData.dispose());return group;
}

const fifthFruitNames=['리치 향수 공방','패션프루트 방송국','감 단풍 찻집','두리안 오페라홀','람부탄 트램 차고','사과 나선 전망대','체리 쌍둥이 호텔','블랙베리 야시장'];
export function createFifthFruitBuilding(id){
 const b=new Build(fifthFruitNames[id]);
 for(const [name,color] of Object.entries({shell:[0xd85777,0x7752a1,0xec7940,0x89a54b,0xd9476a,0xe94d4a,0xb92c59,0x514086][id],petal:[0xffaba9,0xdbabf3,0xf8a04e,0xb5cf63,0xff7c86,0xffa66c,0xf26684,0x9875cf][id]})){
  b.m[name]=new T.MeshStandardMaterial({color,roughness:.64});
 }
 const base=(w,d)=>b.box('stone',[0,.35,0],[w,.7,d]);
 const contour=(points,material,center,depth)=>{
  const s=new T.Shape();s.moveTo(...points[0]);for(const p of points.slice(1))s.bezierCurveTo(...p);s.closePath();
  b.add(new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:1,curveSegments:10}),material,[center[0],center[1],center[2]-depth/2]);
 };
 if(id===0){
  base(10,7);
  // Lychee skin is cut away to reveal the pale perfume showroom.
  contour([[0,0],[-2.9,-.1,-5,2.3,-4.7,6.7],[-4.4,10.5,4.4,10.5,4.7,6.7],[5,2.3,2.9,-.1,0,0]],'shell',[0,.7,0],5.4);
  b.ball('cream',[0,5.2,2.65],[3.7,4.05,1.02]);
  b.arch(0,.8,3.48,3.1,5.65,'brass',.16);b.window(0,.82,3.53,2.6,4.4);
  for(const side of [-1,1])for(let i=0;i<5;i++)b.ball('petal',[side*(3.27+.18*Math.sin(i)),2.4+i*1.39,2.85],[.34,.4,.14]);
  b.box('wood',[0,8.8,0],[3.05,1.6,3]);b.box('brass',[0,10,0],[3.4,.7,3.3]);
 }else if(id===1){
  base(10,9);
  b.add(new T.CylinderGeometry(3.15,3.85,9.5,10),'shell',[0,5.43,0]);
  for(let i=0;i<3;i++){const y=2.85+i*2.78;b.rod('brass',[-3.35,y,1.4],[3.35,y,1.4],.12);b.window(0,y,3.37,3.2,1.55,'amber');}
  const dish=new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI*.39);
  b.add(dish,'petal',[0,10.6,.55],[4.6,2.3,4.6],[.46,0,-.34]);
  b.ball('amber',[.9,12.57,1.54],[1.22,.49,1.16]);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;b.ball('darkWood',[.9+Math.cos(a)*.91,12.92,1.54+Math.sin(a)*.75],[.21,.14,.15]);}
  b.rod('brass',[.9,12.8,1.54],[1.52,15.15,2.05],.105);b.ball('lamp',[1.52,15.15,2.05],[.21,.21,.21]);
 }else if(id===2){
  base(12,9);
  b.box('plaster',[0,2.4,0],[10.4,3.6,6.8]);b.box('cream',[0,4.23,0],[11,.33,7.5]);
  for(const x of [-3.4,0,3.4])b.window(x,.85,3.43,2.15,2.8);
  // Four swept calyx leaves make a low roof with upswept tips.
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+Math.PI/4;
   b.add(unit.ball,i%2?'shell':'petal',[Math.cos(a)*2.58,4.75,Math.sin(a)*2.48],[4.35,.53,1.94],[0,-a,-.15]);
  }
  b.add(unit.disk,'leaf',[0,5.4,0],[1.37,.35,1.37]);
  b.box('wood',[0,.82,4.05],[9,.22,2.3]);b.pot(-3.75,.91,4.55);b.pot(3.75,.91,4.55);
 }else if(id===3){
  base(13,10);
  const body=new T.SphereGeometry(1,18,12);
  b.add(body,'shell',[0,5.15,0],[5.8,5.08,4.35]);
  const spike=new T.ConeGeometry(1,1,5),up=new T.Vector3(0,1,0);
  for(const [y,count] of [[5.7,9],[7.65,8],[9.2,6]]){
   for(let i=0;i<count;i++){const a=i*Math.PI*2/count;
    if(y<8&&Math.sin(a)>.55)continue;
    const r=Math.sqrt(1-((y-5.15)/5.08)**2),x=5.65*r*Math.cos(a),z=4.26*r*Math.sin(a);
    const m=b.add(spike,'petal',[x,y,z],[.72,1.7,.72]);m.quaternion.setFromUnitVectors(up,new T.Vector3(x/5.65,(y-5.15)/4.4,z/4.26).normalize());
   }
  }
  b.ball('cream',[0,4.44,4.03],[3.85,3.37,.37]);b.ball('darkWood',[0,4.44,4.28],[3.48,3.07,.34]);
  for(const x of [-2,0,2])b.window(x,1,4.58,1.17,4.05,'amber');
  b.box('cream',[0,.76,4.35],[9.3,.23,2.2]);
 }else if(id===4){
  base(12,12);b.box('darkWood',[0,2.63,0],[10.1,4.62,9.4]);
  for(const x of [-2.63,2.63]){
   b.arch(x,.78,4.76,3.65,4.4,'cream',.18);
   b.box('glass',[x,2.19,4.76],[3.05,2.8,.13]);
   for(const dx of [-.62,.62])b.box('brass',[x+dx,.75,5],[.09,.08,2.3]);
  }
  b.add(new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),'shell',[0,4.65,0],[5.5,3.5,5]);
  for(let i=0;i<13;i++){
   const a=i*2.399,r=.3+(i%4)*.16,x=Math.cos(a)*r*5.5,z=Math.sin(a)*r*5;
   const y=4.65+3.5*Math.sqrt(1-r*r);b.curve('petal',[[x,y,z],[x*1.11,y+.9,z*1.14],[x*1.16+.4,y+1.1,z*1.21]],.095);
  }
 }else if(id===5){
  base(10,10);
  b.add(new T.LatheGeometry([[2.8,.69],[3.35,2.3],[3.2,4.6],[2.1,7.1],[2.55,9.8],[2.8,12.1],[2,13.6]].map(p=>new T.Vector2(...p)),24),'shell');
  const ramp=[],rail=[];
  for(let i=0;i<=38;i++){const a=i/38*Math.PI*3.6,y=1.1+i/38*11,r=3.7+.39*Math.sin(a*.57);ramp.push([r*Math.sin(a),y,r*Math.cos(a)]);rail.push([(r+.4)*Math.sin(a),y+.5,(r+.4)*Math.cos(a)]);}
  b.curve('cream',ramp,.38);b.curve('brass',rail,.085);
  b.add(unit.disk,'petal',[0,13.7,0],[3.18,.3,3.18]);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;b.rod('brass',[2.8*Math.sin(a),13.78,2.8*Math.cos(a)],[2.8*Math.sin(a),14.42,2.8*Math.cos(a)],.058);}
  b.add(new T.TorusGeometry(2.8,.064,5,30),'brass',[0,14.42,0],[1,1,1],[Math.PI/2,0,0]);
  b.rod('wood',[0,13.75,0],[.75,16.28,.15],.24);b.ball('leaf',[1.68,15.5,.1],[1.46,.21,.7]);
 }else if(id===6){
  base(14,8);
  for(const [x,y,r] of [[-3.25,5.6,2.9],[3.05,7.65,3.25]]){
   b.add(unit.disk,'plaster',[x,y/2-.28,0],[r*.53,y-1,r*.53]);
   b.ball('shell',[x,y,0],[r,r*1.12,r*.89]);
   for(const dy of [-.94,.82]){b.box('cream',[x,y+dy,2.04],[r*1.52,.23,2]);b.window(x,y+dy+.08,2.65,1.67,1.1);}
   b.curve('leaf',[[x,y+r*.96,0],[x*.86,12.25,0],[.5,14.1,-.3]],.17);
  }
  b.box('cream',[0,5.72,.18],[5.6,.32,1.6]);b.box('glass',[0,6.13,.95],[5.6,.67,.13]);
  b.ball('leafLight',[1.45,13.78,-.15],[1.8,.22,.68]);
 }else{
  base(14,10);
  // Interlocking hexagonal roofs frame a lantern-lit arcade.
  for(const [x,z,h] of [[-4.15,1.3,5.2],[0,-1.45,8.35],[4.15,1.3,6.1]]){
   b.add(new T.CylinderGeometry(2.53,2.53,h,6),'shell',[x,.7+h/2,z]);
   b.add(new T.ConeGeometry(2.83,2.6,6),'petal',[x,h+1.78,z],[1,1,1],[0,.07,0]);
   b.arch(x,.72,z+2.26,2.35,3.88,'cream',.13);b.window(x,.76,z+2.3,1.82,2.68,'amber');
   b.rod('brass',[x,.7+h,z+2.16],[x,.15+h,z+2.55],.065);b.ball('lamp',[x,.02+h,z+2.56],[.22,.28,.22]);
  }
  b.box('wood',[0,.72,3.97],[12.4,.18,1.55]);
 }
 return b.finish();
}
export function createFifthFruitCollection(){
 const group=new T.Group();group.name='Fifth_Fruit_Collection';
 for(let i=0;i<fifthFruitNames.length;i++){
  const model=createFifthFruitBuilding(i);model.position.set((i%4-1.5)*17,0,i<4?10:-10);group.add(model);
 }
 group.userData.dispose=()=>group.children.forEach(model=>model.userData.dispose());return group;
}

// A row of genuinely separate buildings sharing their side walls.
export function createWinterFrontage(lots,ice){
 const b=new Build(ice?'Glacier_Street':'Snowbound_Swiss_Village');
 for(const [name,color,roughness] of [
  ['ice',0x73bfdc,.35],['frost',0xd5f3ff,.48],['deepIce',0x347ba9,.38],['iceLight',0xa0def6,.32],
  ['snow',0xf1f8ff,.79],['cedar',0x85503d,.83],['redRoof',0x874457,.83],
 ])b.m[name]=new T.MeshStandardMaterial({color,roughness});
 const crystal=new T.ConeGeometry(1,1,5);
 for(const {x,z,side,width:w,index,depth:d} of lots){
  const r=new Build('WinterFacade',b.m),h=4.35+((index*7)%5)*.78,f=d/2;
  if(ice){
   r.box('deepIce',[0,.23,0],[w,.46,d]);r.box(index%2?'ice':'iceLight',[0,h/2,0],[w,h,d]);
   if(index%3===0){
    r.arch(0,.3,f+.08,w*.73,h*.82,'frost',.22);r.box('deepIce',[0,1.4,f+.06],[w*.55,2.8,.09]);
    r.box('frost',[0,h+.21,0],[w,.42,d+.18]);
   }else if(index%3===1){
    for(const [k,a] of [[-.26,1.6],[0,3.7],[.29,2.25]])r.add(crystal,k===0?'iceLight':'frost',[w*k,h+a*.32,0],[w*.2,a,d*.28]);
   }else{
    for(let k=0;k<3;k++)r.box(k%2?'ice':'frost',[0,h+k*.59,0],[w*(1-k*.20),.64,d*(1-k*.19)]);
   }
   for(const k of [-.32,.32]){r.box('deepIce',[w*k,h*.7,f+.06],[w*.12,1.38,.09]);r.box('frost',[w*k,h*.7+.75,f+.12],[w*.172,.12,.18]);}
  }else{
   const church=index%11===3,ridge=h+w*.28;
   r.box('stone',[0,.75,0],[w,1.5,d]);r.box(index%3===0?'cream':'cedar',[0,h/2+.73,0],[w,h-1.46,d]);
   const triangle=new T.Shape();triangle.moveTo(-w/2,0);triangle.lineTo(0,w*.28);triangle.lineTo(w/2,0);triangle.closePath();
   r.add(new T.ExtrudeGeometry(triangle,{depth:d,bevelEnabled:false}),church?'cream':'cedar',[0,h,-d/2]);
   for(const side of [-1,1]){
    const angle=-side*Math.atan(.56),roofW=Math.hypot(w/2,w*.28);
    r.box('redRoof',[side*w/4,h+w*.14,0],[roofW,.17,d+.65],[0,0,angle]);
    r.box('snow',[side*w/4,h+w*.14+.17,0],[roofW,.38,d+.65],[0,0,angle]);
   }
   r.ball('snow',[0,ridge+.18,0],[.28,.23,d*.5+.3]);
   for(const y of [1.8,3.75].filter(y=>y+1<h))for(const k of [-.26,.26])r.window(w*k,y,f+.02,w*.21,1.02,'amber');
   if(church){r.box('cream',[0,ridge+1.12,0],[w*.37,3.35,d*.38]);r.add(crystal,'snow',[0,ridge+3.85,0],[w*.26,3,w*.26]);r.ball('redRoof',[0,ridge+1.5,d*.2],[.32,.43,.13]);}
   else{r.box('cedar',[0,3.52,f+.49],[w*.84,.23,1.04]);r.box('snow',[0,3.67,f+.53],[w*.84,.13,.97]);}
   r.ball('snow',[w*.24,.23,f+.22],[w*.23,.42,.85]);
  }
  r.root.position.set(x,0,z);r.root.rotation.y=-side*Math.PI/2;b.root.add(r.root);
 }
 return b.finish();
}

// 2026-11-15, day 1. Same-width replacement lots; front faces +Z.
function dailyArcade(b,type,w,d){
 if(type>=2){dayTwoArcade(b,type,w,d);return;}
 const f=d/2;
 b.box('stone',[0,.2,0],[w,.4,d]);
 b.box('cream',[0,4.6,0],[w,3.6,d]);
 // Open stone arcade, not painted-on door arches.
 for(const x of [-w*.43,0,w*.43])b.box('stone',[x,1.5,0],[.36,3,d]);
 for(const x of [-w*.215,w*.215])b.arch(x,.4,f-.15,w*.37,2.7,'stone',.15);
 for(const x of [-w*.29,0,w*.29])b.window(x,3.5,f,.95,1.75);
 b.box('stone',[0,3.1,f+.2],[w,.2,.55]);
 b.rail([-w*.44,f+.4],[w*.44,f+.4],3.2);
 if(type===0){
  // Lemon wedge ribs span the entire barrel roof.
  for(const z of [-d*.45,0,d*.45]){
   const pts=[];for(let i=0;i<=24;i++){const a=i*Math.PI/24;pts.push([Math.cos(a)*w*.48,6.4+Math.sin(a)*2.1,z]);}
   b.curve('yellow',pts,.18);
  }
  for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/8;
   b.box(i%2?'amber':'lemon',[Math.cos(a)*w*.44,6.4+Math.sin(a)*1.95,0],[w*.19,.18,d],[0,0,Math.PI/2-a]);
  }
  for(let i=1;i<8;i++){const a=i*Math.PI/8;b.rod('cream',[0,6.4,f],[Math.cos(a)*w*.46,6.4+Math.sin(a)*2,f],.075);}
 }else{
  // Citron peel folds form an asymmetric sawtooth reading-room roof.
  for(let i=0;i<3;i++){
   const x=(i-1)*w*.30,y=6.6+i*.45;
   b.box('yellow',[x,y,0],[w*.33,.2,d],[0,0,.27]);
   b.box('glass',[x+w*.14,y-.37,0],[.12,.7,d]);
   b.rod('cream',[x-w*.15,y-.2,f],[x+w*.15,y+.16,f],.09);
  }
  for(const x of [-w*.3,w*.3])b.ball('amber',[x,5.9,f+.08],[.16,.3,.08]);
 }
}
export function createDailyArcade(type){
 const b=new Build(['Lemon_Segment_Ticket_Hall','Citron_Peel_Reading_Room','Lime_Vein_Map_Atelier','Kumquat_Seed_Repair_Hall'][type]);
 dailyArcade(b,type,6.2,5);return b.finish();
}


// Day 2: distinct structural silhouettes, kept inside a connected street lot.
function dayTwoArcade(b,type,w,d){
 const f=d/2;
 b.box('stone',[0,.18,0],[w,.36,d]);
 if(type===2){
  // Lime leaf: a central spine and branching veins carry a butterfly roof.
  for(const x of [-w*.44,0,w*.44])b.box('stone',[x,1.55,-.15],[.35,3.1,d-.3]);
  for(const x of [-w*.22,w*.22])b.arch(x,.35,f-.2,w*.37,2.8,'stone',.17);
  b.box('cream',[0,4.45,-.2],[w,2.7,d-.4]);
  for(const x of [-w*.31,0,w*.31])b.window(x,3.35,f-.35,w*.23,1.9);
  b.box('stone',[0,3.14,f+.15],[w,.22,.7]);b.rail([-w*.45,f+.45],[w*.45,f+.45],3.25);
  for(const side of [-1,1]){
   const shape=new T.Shape();shape.moveTo(0,5.95);shape.lineTo(side*w*.49,7.7);shape.lineTo(side*w*.49,7.45);shape.lineTo(0,5.7);shape.closePath();
   b.add(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),'leafLight',[0,0,-d/2]);
   for(const z of [-d*.43,0,d*.43])b.rod('cream',[0,5.9,z],[side*w*.46,7.6,z],.09);
  }
  b.rod('brass',[0,5.95,-d/2],[0,5.95,d/2],.13);
  // Map display is recessed beneath the arcade.
  b.box('glass',[0,1.55,-d*.35],[w*.6,1.3,.1]);
 }else{
  // Kumquat: a split capsule roof encloses a sunlit seed-shaped service atrium.
  b.box('cream',[0,3.2,-d*.18],[w,6.1,d*.64]);
  for(const x of [-w*.42,w*.42])b.box('stone',[x,1.55,f-.45],[.5,3.1,.9]);
  b.arch(0,.36,f-.05,w*.72,3.1,'stone',.2);
  for(const side of [-1,1]){
   const shape=new T.Shape();shape.moveTo(side*.12,5.6);shape.quadraticCurveTo(side*w*.17,9.0,side*w*.47,6.0);shape.lineTo(side*w*.47,5.6);shape.closePath();
   b.add(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:18}),'yellow',[0,0,-d/2]);
   b.curve('cream',[[side*.13,5.6,f],[side*w*.22,7.5,f],[side*w*.47,6,f]],.13);
   for(const y of [3.65,5.1])b.ball('glass',[side*w*.27,y,f-.03],[w*.12,.55,.12]);
  }
  b.box('glass',[0,6.15,0],[.18,1.05,d*.92]);
  b.box('stone',[0,3.4,f+.12],[w*.8,.22,.65]);b.rail([-w*.38,f+.4],[w*.38,f+.4],3.51);
  b.box('wood',[0,.9,-d*.12],[w*.62,.2,1.2]);
 }
}
