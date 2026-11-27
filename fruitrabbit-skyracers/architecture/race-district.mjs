import '../street-plan.js';
import * as T from '../vendor/three.module.min.js';
import {createMarketLane,createPerformancePlaza,createSkyGarden,createWaterfront,createStreetFrontage,createNeighborhoodBuilding,createRooftopBuilding,createFruitFusionBuilding,createSecondFruitBuilding,createThirdFruitBuilding,createFourthFruitBuilding,createFifthFruitBuilding} from './buildings.mjs';
import {createCorridorGround} from './corridor-ground.mjs';

const COURSE_END=6000;
const zones=[
 ['시장 골목',1120,2.5,1,1.05,-17,createMarketLane],
 ['수박 공연장 광장',2320,1.42,.88,1.05,-2,()=>createPerformancePlaza({race:true})],
 ['공중 정원',3580,1.8,1.15,1.15,-2,createSkyGarden],
 ['감귤 수변 거리',4800,1.3,1,1.1,0,createWaterfront]
];
// Coordinated arcade colors for the race. The architecture review retains its original palette.
const raceColors={cream:0xffefd0,plaster:0xffddb2,coral:0xf77167,yellow:0xffc93b,roof:0x368c82,tile:0xe67953,glass:0x4caeb9,leaf:0x429854,leafLight:0x80bf51,fruitRed:0xea4d5f};
export function createRaceDistrict(path){
 const root=new T.Group();root.name='Authored_Fruit_Race_District';
 for(const [label,station,sx,sy,sz,localCenter,make] of zones){
  const model=make();
  model.scale.set(sx,sy,sz);
  model.position.set(path(station)*11,0,-station*.08-localCenter*sz);
  // Keep the citrus ornament below the racing line, even at the edge of the plaza.
  if(label==='수박 공연장 광장')model.position.y=-.75;
  model.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(model);
  model.userData.label=label;
  model.userData.trackRange=[-bounds.max.z/.08,-bounds.min.z/.08];
  root.add(model);
 }
 const landmarks=[...root.children];
 const neighborhoods=new T.Group();neighborhoods.name='District_Skyline';root.add(neighborhoods);
 landmarks.forEach((zone,index)=>{
  const bounds=new T.Box3().setFromObject(zone),[start,end]=zone.userData.trackRange;
  for(const [offset,side] of [[0,-1],[1,1]]){
   const building=createNeighborhoodBuilding(index*2+offset);
   building.rotation.y=-side*Math.PI*.42;
   building.updateMatrixWorld(true);
   const footprint=new T.Box3().setFromObject(building);
   const x=side<0?bounds.min.x-footprint.max.x-1.8:bounds.max.x-footprint.min.x+1.8;
   const station=start+(end-start)*(side<0?.27:.66);
   building.position.set(x,0,-station*.08);
   building.userData.trackRange=[station+(-footprint.max.z/.08),station+(-footprint.min.z/.08)];
   neighborhoods.add(building);
  }
 });
 const frontage=new T.Group();frontage.name='Continuous_Street_Frontage';root.add(frontage);
 const rows=[];let start=0;
 for(const [i,end] of [...landmarks.map(m=>m.userData.trackRange[0]),COURSE_END].entries()){
  if(end-start>36){
   const length=(end-start)*.08;
   const lots=[];
   for(const side of [-1,1]){
    const count=Math.max(1,Math.round(length/(side<0?7.4:6.7)));
    const widths=Array.from({length:count},(_,i)=>1+((i*3+(side===1?2:0)+rows.length)%5-2)*.095);
    const sum=widths.reduce((a,b)=>a+b,0);let cursor=start;
    for(const [lotIndex,weight] of widths.entries()){
     const width=length*weight/sum,finish=cursor+width/.08,z=(cursor+finish)/2;
     let edge=-Infinity;
     for(let t=cursor;t<=finish+1;t+=1)edge=Math.max(edge,side*path(t)*11);
     const index=lots.length+rows.length*3+(side===1?1:0),depth=4.1+(index%3)*.85;
     lots.push({side,index,width,z:-z*.08,x:side*(edge+9.75+depth/2),range:[cursor,finish],signature:lotIndex===Math.floor((count-1)/2)?rows.length*2+(side===1?1:0):undefined});
     cursor=finish;
    }
   }
   const block=createStreetFrontage(lots,globalThis.FruitStreets.findLast(s=>s.theme===0&&s.start<=(start+end)/2).style);block.userData.trackRange=[start,end];frontage.add(block);
   rows.push({start,end,lots});
  }
  start=landmarks[i]?.userData.trackRange[1]??COURSE_END;
 }
 const rooftopRow=new T.Group();rooftopRow.name='Rooftop_Second_Row';root.add(rooftopRow);
 rows.forEach(({start,end,lots},i)=>{
  for(const side of [-1,1]){
   const model=createRooftopBuilding(i*2+(side===1?1:0));
   model.rotation.y=-side*Math.PI*.45;
   model.updateMatrixWorld(true);
   const initial=new T.Box3().setFromObject(model),available=(end-start)*.08-1.5;
   model.scale.z=Math.min(1,available/(initial.max.z-initial.min.z));
   // Keep the whole building inside the section even where the flight route bends.
   model.updateMatrixWorld(true);
   let bounds=new T.Box3().setFromObject(model);
   const actualDepth=bounds.max.z-bounds.min.z;
   if(actualDepth>available){model.scale.multiplyScalar(available/actualDepth);model.updateMatrixWorld(true);bounds=new T.Box3().setFromObject(model);}
   const farthest=Math.max(...lots.filter(l=>l.side===side).map(l=>side*l.x+3.15));
   const station=start+(end-start)*(side===-1?.43:.57);
   const z=T.MathUtils.clamp(-station*.08,-end*.08-bounds.min.z+.7,-start*.08-bounds.max.z-.7);
   model.position.set(side<0?-farthest-bounds.max.x-1:farthest-bounds.min.x+1,0,z);
   model.userData.trackRange=[-(z+bounds.max.z)/.08,-(z+bounds.min.z)/.08];
   rooftopRow.add(model);
  }
 });
 const fusion=new T.Group();fusion.name='Fruit_Fusion_Architecture';root.add(fusion);
 landmarks.forEach((zone,index)=>{
  const side=index%2===0?1:-1,model=createFruitFusionBuilding(index);
  model.rotation.y=-side*Math.PI*.29;model.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(model),zoneBounds=new T.Box3().setFromObject(zone);
  const [start,end]=zone.userData.trackRange,station=start+(end-start)*(side>0?.23:.75);
  const x=side>0?zoneBounds.max.x-bounds.min.x+1.4:zoneBounds.min.x-bounds.max.x-1.4;
  model.position.set(x,0,-station*.08);
  model.userData.trackRange=[station-bounds.max.z/.08,station-bounds.min.z/.08];
  fusion.add(model);
 });
 landmarks.forEach((zone,index)=>{
  const side=index%2===0?-1:1,model=createSecondFruitBuilding(index);
  model.rotation.y=-side*Math.PI*.28;model.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(model),zoneBounds=new T.Box3().setFromObject(zone);
  const [start,end]=zone.userData.trackRange,station=start+(end-start)*(side>0?.21:.77);
  const x=side>0?zoneBounds.max.x-bounds.min.x+1.4:zoneBounds.min.x-bounds.max.x-1.4;
  model.position.set(x,0,-station*.08);
  model.userData.trackRange=[station-bounds.max.z/.08,station-bounds.min.z/.08];fusion.add(model);
 });
 const occupied=[...landmarks,...frontage.children,...neighborhoods.children,...rooftopRow.children,...fusion.children].map(model=>new T.Box3().setFromObject(model));
 landmarks.forEach((zone,index)=>{
  const side=index%2===0?1:-1,model=createThirdFruitBuilding(index);
  model.rotation.y=-side*Math.PI*.29;model.updateMatrixWorld(true);
  const footprint=new T.Box3().setFromObject(model),zoneBounds=new T.Box3().setFromObject(zone);
  const [start,end]=zone.userData.trackRange,station=start+(end-start)*.5,z=-station*.08;
  let x=side>0?zoneBounds.max.x-footprint.min.x+1.4:zoneBounds.min.x-footprint.max.x-1.4;
  const candidate=new T.Box3(),shift=new T.Vector3();
  for(;;){
   candidate.copy(footprint).translate(shift.set(x,0,z));
   const overlap=occupied.filter(box=>box.intersectsBox(candidate));
   if(!overlap.length)break;
   x=side>0?Math.max(...overlap.map(box=>box.max.x))-footprint.min.x+1.4:Math.min(...overlap.map(box=>box.min.x))-footprint.max.x-1.4;
  }
  model.position.set(x,0,z);model.userData.trackRange=[station-footprint.max.z/.08,station-footprint.min.z/.08];
  occupied.push(candidate);fusion.add(model);
 });
 landmarks.forEach((zone,index)=>{
  const model=createFourthFruitBuilding(index);
  const zoneBounds=new T.Box3().setFromObject(zone),[start,end]=zone.userData.trackRange;
  let best=null;
  for(const side of [-1,1]){
   model.rotation.y=-side*Math.PI*.27;model.updateMatrixWorld(true);
   const footprint=new T.Box3().setFromObject(model);
   for(const t of [.16,.38,.62,.84]){
    const station=start+(end-start)*t,z=-station*.08;
    let x=side>0?zoneBounds.max.x-footprint.min.x+1.5:zoneBounds.min.x-footprint.max.x-1.5;
    const box=new T.Box3(),shift=new T.Vector3();
    for(;;){
     box.copy(footprint).translate(shift.set(x,0,z));
     const overlap=occupied.filter(other=>other.intersectsBox(box));
     if(!overlap.length)break;
     x=side>0?Math.max(...overlap.map(other=>other.max.x))-footprint.min.x+1.5:Math.min(...overlap.map(other=>other.min.x))-footprint.max.x-1.5;
    }
    const distance=Math.abs(x-path(station)*11);
    if(!best||distance<best.distance)best={x,z,side,box,distance};
   }
  }
  model.rotation.y=-best.side*Math.PI*.27;model.position.set(best.x,0,best.z);
  model.userData.trackRange=[-best.box.max.z/.08,-best.box.min.z/.08];
  occupied.push(best.box);fusion.add(model);
 });
 // A distinct building on each side of every landmark district. Select an open
 // lot near the approach rather than stacking the additions behind one facade.
 landmarks.forEach((zone,index)=>{
  const zoneBounds=new T.Box3().setFromObject(zone),[start,end]=zone.userData.trackRange;
  for(const side of [-1,1]){
   const model=createFifthFruitBuilding(index*2+(side===1?1:0));
   model.rotation.y=-side*Math.PI*.30;model.updateMatrixWorld(true);
   const footprint=new T.Box3().setFromObject(model);
   let best=null;
   for(const t of side<0?[.18,.38,.58,.78]:[.68,.48,.28,.84]){
    const station=start+(end-start)*t,z=-station*.08;
    const lo=station-footprint.max.z/.08,hi=station-footprint.min.z/.08;
    if(lo<start||hi>end)continue;
    const shift=new T.Vector3(),box=new T.Box3();
    let edge=-Infinity;
    for(let u=lo;u<=hi+1;u+=1)edge=Math.max(edge,side*path(u)*11);
    let x=side>0?Math.max(zoneBounds.max.x,edge+9.5)-footprint.min.x+1.3:
                  Math.min(zoneBounds.min.x,-edge-9.5)-footprint.max.x-1.3;
    for(;;){
     box.copy(footprint).translate(shift.set(x,0,z));
     const overlaps=occupied.filter(other=>other.intersectsBox(box));
     if(!overlaps.length)break;
     x=side>0?Math.max(...overlaps.map(other=>other.max.x))-footprint.min.x+1.3:
              Math.min(...overlaps.map(other=>other.min.x))-footprint.max.x-1.3;
    }
    const score=Math.abs(x-path(station)*11)+Math.abs(t-(side<0?.26:.68))*10;
    if(!best||score<best.score)best={x,z,box,score,lo,hi};
   }
   if(!best){model.userData.dispose();throw new Error('No lot available for '+model.name);}
   model.position.set(best.x,0,best.z);model.userData.trackRange=[best.lo,best.hi];model.userData.districtIndex=index;
   occupied.push(best.box);fusion.add(model);
  }
 });
 let frontageSerial=0;
 const streets=new T.Group();streets.name='Six_Continuous_Streets';root.add(streets);
 // Preserve the original landmark complexes and signature shops. New terraces
 // join those districts visually and stay outside their existing architecture.
 for(const spec of globalThis.FruitStreets.slice(0,6)){
  const cuts=[spec.start,...landmarks.flatMap(m=>m.userData.trackRange).filter(z=>z>spec.start+.01&&z<spec.end-.01),spec.end];
  for(const [i,start] of cuts.slice(0,-1).entries()){
   const end=cuts[i+1],count=Math.max(1,Math.round((end-start)*.08/6.2));
   const lots=[];
   for(const side of [-1,1]){
    const zone=landmarks.find(m=>{const [a,b]=m.userData.trackRange;return (start+end)/2>=a&&(start+end)/2<=b;});
    const zoneBox=zone?new T.Box3().setFromObject(zone):null;
    for(let j=0;j<count;j++){
     const a=T.MathUtils.lerp(start,end,j/count),b=T.MathUtils.lerp(start,end,(j+1)/count),z=-(a+b)*.04;
     const width=(b-a)*.08,depth=5+(j%3)*.32;
     let edge=-Infinity;
     for(let u=a;u<=b+1;u++)edge=Math.max(edge,side*path(u)*11);
     if(zone){
      edge=Math.max(edge+10.8,side>0?zoneBox.max.x+.36:-zoneBox.min.x+.36);
     }else edge+=10.65;
     // The original connected rows already fill the space between landmarks.
     // Use a second layer in those sections and retain their specialty shops.
     if(!zone)edge+=5.65;
     let front=edge;
     const conflicts=occupied.filter(box=>box.min.z < -a*.08+.22&&box.max.z > -b*.08-.22
      && (!zone || !box.equals(zoneBox)));
     for(let attempt=0;attempt<=conflicts.length;attempt++){
      const overlap=conflicts.filter(box=>{
       const near=side>0?box.min.x:-box.max.x,far=side>0?box.max.x:-box.min.x;
       return near<front+depth+.2&&far>front-1.25;
      });
      if(!overlap.length)break;
      front=Math.max(...overlap.map(box=>side>0?box.max.x:-box.min.x))+1.35;
     }
     const previous=lots.at(-1);
     lots.push({x:side*(front+depth/2),z,side,width,depth,index:j+spec.style*5+(side>0?1:0),
      daily:spec.style===0&&i===0&&j<2?(j*2+(side<0?0:1)):undefined,range:[a,b],front,variant:frontageSerial++,joinDepth:previous?.side===side?Math.max(0,front-previous.front-previous.depth+.15):0});
    }
   }
   const block=createStreetFrontage(lots,spec.style);
   block.userData.trackRange=[start,end];block.userData.street=spec.name;block.userData.lots=lots;streets.add(block);
  }
 }
 const painted=new Set();
 root.traverse(o=>{if(o.isMesh&&!painted.has(o.material)&&Object.hasOwn(raceColors,o.material.name)){
  o.material.color.setHex(raceColors[o.material.name]);painted.add(o.material);
 }});
 const corridor=createCorridorGround(path,0,COURSE_END);
 root.add(corridor);
 root.userData.frontage=rows;
 root.userData.update=(z,t=0)=>{for(const model of [...landmarks,...frontage.children,...neighborhoods.children,...rooftopRow.children,...fusion.children,...streets.children]){
  const [start,end]=model.userData.trackRange;
  model.visible=(start-z)*.08<130&&(end-z)*.08>-28;
 }corridor.userData.update(z,t);};
 root.userData.dispose=()=>{[...landmarks,...frontage.children,...neighborhoods.children,...rooftopRow.children,...fusion.children,...streets.children].forEach(model=>model.userData.dispose());corridor.userData.dispose();};
 return root;
}
