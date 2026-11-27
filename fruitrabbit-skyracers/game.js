'use strict';
const $=id=>document.getElementById(id), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const FRUITS=[
 {name:'수박',color:'#4d9b64',inner:'#ed7f84',skill:'수박 범퍼 돌진',skillDesc:'충돌 감속 면역 · 상대 강하게 튕겨내기 (3.5초)',dur:3.5},
 {name:'딸기',color:'#dd758b',inner:'#f2a9b8',skill:'베리 대시',skillDesc:'가속',dur:3},
 {name:'레몬',color:'#e0b844',inner:'#f7e47d',skill:'레몬 스파크 부스트',skillDesc:'초강력 전광석화 가속 +45 (3.2초)',dur:3.2},
 {name:'키위',color:'#84ab4f',inner:'#c3d77e',skill:'키위 자석 링',skillDesc:'주변 링 자동 흡입 · 추가 에너지 (4.5초)',dur:4.5}
];
const CAGES=[
 {name:'기본 금속',hex:0xa6a18c,css:'#a6a18c',unlock:0},
 {name:'민트',hex:0x5fe3c0,css:'#5fe3c0',unlock:300},
 {name:'골드',hex:0xf7c948,css:'#f7c948',unlock:600},
 {name:'보라',hex:0xb278ff,css:'#b278ff',unlock:900},
 {name:'핑크',hex:0xff7eb6,css:'#ff7eb6',unlock:1200}
];
const STREETS=globalThis.FruitStreets;
const COURSES=[{name:'과일왕국 시티',icon:'✿',unlock:0,length:6000,curves:.7,sky:'#b5ddd9',ground:'#c3d4a8',desc:'과일 거리 6곳'},{name:'네온 수변도시',icon:'⌂',unlock:0,length:5600,curves:1,sky:'#e3d9c8',ground:'#bdcbbb',desc:'유리 타워 · 수변 · 테스트 공개'},{name:'알프스 과일마을',icon:'△',unlock:0,length:5800,curves:1.3,sky:'#bedde7',ground:'#b7cdbf',desc:'설산 · 산장 · 자유 비행'},...STREETS.slice(6).map(s=>({name:s.name,icon:'❄',unlock:0,length:s.end,curves:.72,sky:'#c5e7ff',ground:'#e5f3ff',desc:s.detail}))];
let saved={points:0,best:{},stars:{},ghosts:{},pilot:0,cage:0,course:0,setup:0,street:0,openStreet:0},storageOK=true;
try{const raw=JSON.parse(localStorage.getItem('fruitSky.v1')||'null');if(raw){saved.points=Math.max(0,Number(raw.points)||0);saved.best=raw.best&&typeof raw.best==='object'?raw.best:{};saved.stars=raw.stars&&typeof raw.stars==='object'?raw.stars:{};saved.ghosts=raw.ghosts&&typeof raw.ghosts==='object'?raw.ghosts:{};saved.pilot=clamp(Number(raw.pilot)||0,0,3)|0;saved.cage=clamp(Number(raw.cage)||0,0,CAGES.length-1)|0;saved.openStreet=clamp(Number(raw.openStreet)||0,0,7)|0;saved.street=clamp(Number(raw.street)||0,0,saved.openStreet)|0;saved.course=clamp(Number(raw.course)||0,0,4)|0;if(saved.course>=3&&STREETS[saved.street].theme!==saved.course)saved.course=0;saved.setup=clamp(Number(raw.setup)||0,0,2)|0;}}catch(e){storageOK=false;}
if(saved.pilot===1)saved.pilot=0;
if(saved.points<COURSES[saved.course].unlock)saved.course=0;if(saved.points<[0,500,900][saved.setup])saved.setup=0;if(saved.points<CAGES[saved.cage].unlock)saved.cage=0;
function persist(){try{localStorage.setItem('fruitSky.v1',JSON.stringify(saved));}catch(e){storageOK=false;$('storageNote').textContent='이 브라우저에서 저장이 제한되어 현재 세션에만 유지됩니다.';}}
function menu(){ $('points').textContent=saved.points.toLocaleString();
 $('pilots').replaceChildren(...[0,2,3].map(i=>{const f=FRUITS[i];const b=document.createElement('button');b.className='choice'+(i===saved.pilot?' selected':'');b.innerHTML='<span class="fruit-dot" style="background:'+f.color+'"></span>'+f.name;b.setAttribute('aria-pressed',i===saved.pilot);b.onclick=()=>{saved.pilot=i;persist();menu();};return b;}));
 if($('pilotSkill'))$('pilotSkill').textContent='고유 스킬 · '+FRUITS[saved.pilot].skill+' — '+FRUITS[saved.pilot].skillDesc;
 if($('cages'))$('cages').replaceChildren(...CAGES.map((c,i)=>{const b=document.createElement('button');b.disabled=saved.points<c.unlock;b.className='choice'+(i===saved.cage?' selected':'');b.innerHTML='<span class="fruit-dot" style="background:'+c.css+'"></span>'+c.name+(b.disabled?' · '+c.unlock+'점':'');b.setAttribute('aria-pressed',i===saved.cage);b.onclick=()=>{saved.cage=i;persist();menu();};return b;}));
 $('setups').replaceChildren(...['편안한 비행','가벼운 가속','단단한 보호구'].map((name,i)=>{const unlock=[0,500,900][i],b=document.createElement('button');b.disabled=saved.points<unlock;b.className='choice'+(saved.setup===i?' selected':'');b.textContent=name+(b.disabled?' · '+unlock+'점':'');b.setAttribute('aria-pressed',saved.setup===i);b.title=['기본 균형 세팅','가속 +5%, 충돌 감속 증가','충돌 감속 감소, 속도 -3%'][i];b.onclick=()=>{saved.setup=i;persist();menu();};return b;}));
 $('streetList').replaceChildren(...STREETS.map((s,i)=>{
  const b=document.createElement('button');b.disabled=i>saved.openStreet;b.className='place'+(i===saved.street&&saved.course===s.theme?' selected':'');
  const st=saved.stars['s'+i]||0,starHtml=st?'<span class="star-badge">'+'★'.repeat(st)+'☆'.repeat(3-st)+'</span>':'';
  b.innerHTML=starHtml+'<strong>'+String(i+1).padStart(2,'0')+' · '+s.name+'</strong><small>'+(b.disabled?'이전 거리 완주 후 열림':s.detail)+'</small>';
  b.setAttribute('aria-pressed',i===saved.street&&saved.course===s.theme);
  b.onclick=()=>{saved.street=i;saved.course=s.theme;persist();menu();};
  const wrap=document.createElement('div');wrap.className='destination-card';
  const preview=document.createElement('a');preview.href='destinations.html#'+(i+1);preview.className='destination-preview';preview.textContent=(i+1)+'번 거리 보기';preview.setAttribute('aria-label',s.name+' 3D 미리보기');
  wrap.replaceChildren(b,preview);return wrap;
 }));
 $('places').replaceChildren(...[1,2].map(i=>{const c=COURSES[i],b=document.createElement('button');b.disabled=saved.points<c.unlock;b.className='place'+(saved.course===i?' selected':'');b.innerHTML='<span class="place-icon">'+c.icon+'</span><strong>'+c.name+'</strong><small>'+(b.disabled?c.unlock+'점에 열려요':c.desc)+'</small>';b.setAttribute('aria-pressed',saved.course===i);b.onclick=()=>{saved.course=i;persist();menu();};return b;}));
 if(!storageOK)$('storageNote').textContent='저장이 제한되어 현재 세션에만 점수가 유지됩니다.';
}
const FC=window.FlightControls;
const canvas=$('scene'),ctx=canvas.getContext('2d');let W=1,H=1,DPR=1,active=false,paused=false,race=null,last=0,touch={left:false,right:false,up:false,down:false,accelerate:false,brake:false,boost:false,skill:false,roll:false},keys={};
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(devicePixelRatio||1,2);canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);}
window.addEventListener('resize',resize);
function path(z){return (Math.sin(z/440)*.65+Math.sin(z/910)*.4)*COURSES[saved.course].curves;}
function altitude(z){return Math.sin(z/720)*.24;}
function buildHazards(origin,end){
 const list=[];
 for(let z=origin+290;z<end-140;z+=310){
  const n=Math.round(z/310),side=n%2===0?1:-1;
  const gx=Math.sin(z/500)*.48;
  const x=clamp(gx+side*(.56+(n%3)*.12),-.92,.92);
  const y=((n*3)%5-2)*.38;
  list.push({z,x,y,hit:false,near:false,kind:n%3});
 }
 return list;
}
function sampleGhost(samples,t){
 if(!samples||samples.length<2)return null;
 for(let i=1;i<samples.length;i++){
  if(samples[i][0]>=t){
   const a=samples[i-1],b=samples[i],u=clamp((t-a[0])/Math.max(.001,b[0]-a[0]),0,1);
   return {z:a[1]+(b[1]-a[1])*u,x:a[2]+(b[2]-a[2])*u,y:a[3]+(b[3]-a[3])*u};
  }
 }
 const lastS=samples[samples.length-1];
 return {z:lastS[1],x:lastS[2],y:lastS[3]};
}
function start(){if(active)return;const stage=STREETS[saved.street],street=saved.course===stage.theme?saved.street:-1;
 const origin=street<0?0:stage.start,end=street<0?COURSES[saved.course].length:stage.end;
 const ghostKey=(street<0?'free-'+saved.course:'street-'+street)+'-'+saved.setup;
 FC.initAudio();FC.effect('count');enterFullscreen();try{screen.orientation?.lock?.('portrait').catch(()=>{});}catch{}
 race={z:origin,origin,end,street,x:0,y:0,vy:0,v:0,t:0,battery:100,count:3,gates:0,combo:0,maxCombo:0,comboBonus:0,gateAt:-10,bumps:0,nearMisses:0,nearMissAt:-10,impact:null,knockVx:0,knockSpin:0,skillTime:0,rollTime:0,rollDir:1,slipstream:false,cageColor:CAGES[saved.cage].hex,hazards:buildHazards(origin,end),ghostData:saved.ghosts[ghostKey]||null,ghostPos:null,samples:[[0,origin,0,0]],nextSample:.25,missed:0,nextGate:origin+95,hit:0,notice:0,boosting:false,boostLock:false,steer:0,climb:0,throttle:0,lastDir:0,lastThrottle:0,finished:false,bots:[{z:origin+22,x:-.65,y:0,base:59,knockVx:0,spin:0,hit:0,fruit:[0,2,3][([0,2,3].indexOf(saved.pilot)+1)%3]},{z:origin+42,x:.62,y:0,base:60.5,knockVx:0,spin:0,hit:0,fruit:[0,2,3][([0,2,3].indexOf(saved.pilot)+2)%3]}]};
 active=true;paused=false;keys={};clearTouch();$('home').hidden=true;$('game').hidden=false;$('results').hidden=true;$('pauseModal').hidden=true;document.body.classList.add('playing');$('courseName').textContent=street<0?COURSES[saved.course].name:stage.name;$('lap').textContent=street<0?'자유 비행':(street+1)+' / '+STREETS.length+' 거리';$('countdown').textContent='3';resize();last=performance.now();requestAnimationFrame(frame);}
const pointers=new Map();
function clearTouch(){pointers.clear();Object.keys(touch).forEach(k=>{touch[k]=false;$(k).classList.remove('held');});}
function pause(){if(!active||race.finished)return;FC.silence();paused=true;keys={};clearTouch();$('pauseModal').hidden=false;$('resume').focus();}
function resume(){FC.initAudio();paused=false;$('pauseModal').hidden=true;last=performance.now();}
function home(){FC.silence();active=false;paused=false;keys={};clearTouch();$('game').hidden=true;$('results').hidden=true;$('pauseModal').hidden=true;$('home').hidden=false;document.body.classList.remove('playing');menu();$('start').focus();}
function notice(s){$('notice').textContent=s;race.notice=1.65;}
function format(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');}
function place(){return 1+race.bots.filter(b=>b.z>race.z).length;}
function finish(){if(race.finished)return;race.finished=true;active=false;FC.silence();FC.effect('finish');clearTouch();const rank=place(),reward=300+race.gates*10+race.bumps*20+(race.comboBonus||0)+(4-rank)*25,old=saved.points;const key=(race.street<0?'free-'+saved.course:'street-'+race.street)+'-'+saved.setup;const prev=Number(saved.best[key])||Infinity;const isBest=race.t<prev;saved.best[key]=Math.min(prev,race.t);if(isBest&&race.samples.length>=2){race.samples.push([+race.t.toFixed(2),Math.round(race.z),+race.x.toFixed(2),+race.y.toFixed(2)]);saved.ghosts[key]=race.samples.slice(0,140);}const stars=rank===1?3:(race.maxCombo>=3||(race.bumps+race.nearMisses)>=2)?2:1;if(race.street>=0)saved.stars['s'+race.street]=Math.max(saved.stars['s'+race.street]||0,stars);saved.points+=reward;const next=race.street>=0&&race.street<STREETS.length-1?race.street+1:-1;const opened=next>saved.openStreet;if(opened)saved.openStreet=next;persist();$('nextStreet').hidden=next<0;$('nextStreet').textContent=next<0?'':'다음 거리 · '+STREETS[next].name+' ↗';if($('resultStars'))$('resultStars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);$('resultTitle').textContent=rank===1?'첫 번째로 도착했어요!':'멋진 비행이었어요!';$('resultDetail').textContent=rank+'위 · 게이트 '+race.gates+'개'+(race.maxCombo>=2?' ('+race.maxCombo+'콤보)':'')+' · 불꽃 범퍼 '+race.bumps+'회'+(race.nearMisses?' · 아슬아슬 '+race.nearMisses+'회':'')+' · '+(race.street<0?COURSES[saved.course].name:STREETS[race.street].name);$('resultTime').textContent=format(race.t);$('reward').textContent='+'+reward;const unlocked=opened?[STREETS[next].name]:[];COURSES.forEach(c=>{if(c.unlock>old&&c.unlock<=saved.points)unlocked.push(c.name);});CAGES.forEach(c=>{if(c.unlock>old&&c.unlock<=saved.points)unlocked.push(c.name+' 보호망');});if(old<500&&saved.points>=500)unlocked.push('가벼운 가속 세팅');if(old<900&&saved.points>=900)unlocked.push('단단한 보호구 세팅');$('unlocks').textContent=unlocked.length?'새로 열렸어요! '+unlocked.join(' · '):'여행 점수 '+saved.points+'점 — 다음 여행도 함께해요.';$('best').textContent=isBest?'이 코스·세팅의 개인 최고 기록이에요! (고스트 저장됨)':'개인 최고 '+format(prev);$('results').hidden=false;$('again').focus();}
function pressed(action){return !!(touch[action]||keys[FC.cfg.bindings[action]]);}
function controls(){const tilt=FC.input(),buttons=pressed('left')||pressed('right'),pedals=pressed('accelerate')||pressed('brake');return {steer:buttons?(pressed('right')?1:0)-(pressed('left')?1:0):tilt.steer,climb:(pressed('up')?1:0)-(pressed('down')?1:0),throttle:pedals?(pressed('accelerate')?1:0)-(pressed('brake')?1:0):tilt.throttle};}
function triggerSkill(){if(!active||paused||!race||race.count>0||race.skillTime>0||race.battery<35)return;race.battery=clamp(race.battery-35,0,100);race.skillTime=FRUITS[saved.pilot].dur;FC.effect('skill');notice('★ '+FRUITS[saved.pilot].skill+' 발동!');}
function triggerRoll(dir){if(!active||paused||!race||race.count>0||race.rollTime>0)return;const d=dir||(race.steer<0?-1:1);race.rollTime=.46;race.rollDir=d;race.knockVx+=d*1.35;FC.effect('roll');notice('↻ 360° 배럴롤!');}
// Order mirrors the shared model: left front, left rear, right front, right rear.
const rotorCenters=[[-1.35,-.9],[-1.35,.9],[1.35,-.9],[1.35,.9]].map(([x,z])=>[x*.77,z*.77]);
function bumperContact(a,b){
 const dx=(b.x-a.x)*6+(path(b.z)-path(a.z))*11,dz=(a.z-b.z)*.08,dy=(altitude(b.z)-altitude(a.z))*8+((b.y||0)-(a.y||0))*2.3;
 if(Math.abs(dx)>3||Math.abs(dz)>2.3||Math.abs(dy)>1.8)return null;
 let closest=.88**2,contact=null;
 rotorCenters.forEach(([ax,az],own)=>rotorCenters.forEach(([bx,bz],other)=>{
  const d=(dx+bx-ax)**2+(dz+bz-az)**2+dy**2;
  if(d<closest){closest=d;contact={own,other};}
 }));
 return contact;
}
function step(dt){if(race.count>0){const before=Math.ceil(race.count);race.count-=dt;$('countdown').textContent=race.count>0?Math.ceil(race.count):'';if(race.count<=0){FC.effect('go');notice('좌우·상하 이동 · ★ 스킬 · ↻ 배럴롤 · 슝 부스트');}else if(Math.ceil(race.count)!==before)FC.effect('count');return;}
 race.t+=dt;race.hit=Math.max(0,race.hit-dt);race.notice=Math.max(0,race.notice-dt);
 race.skillTime=Math.max(0,race.skillTime-dt);race.rollTime=Math.max(0,race.rollTime-dt);
 const axes=controls(),dir=axes.steer;race.steer=dir;race.climb=axes.climb;race.throttle=axes.throttle;
 if(pressed('skill'))triggerSkill();
 if(pressed('roll'))triggerRoll(dir);
 if(Math.abs(dir)>.3&&Math.sign(dir)!==race.lastDir){FC.effect('turn');race.lastDir=Math.sign(dir);}if(Math.abs(dir)<.15)race.lastDir=0;
 const pedal=Math.abs(axes.throttle)>.3?Math.sign(axes.throttle):0;if(pedal&&pedal!==race.lastThrottle)FC.effect(pedal>0?'accelerate':'brake');race.lastThrottle=pedal;
 race.x+=dir*1.25*FC.cfg.steerSensitivity*dt+race.knockVx*dt;
 race.knockVx*=Math.exp(-dt*7.5);race.knockSpin*=Math.exp(-dt*6.2);
 // True 3D Up/Down altitude flight with gentle soft return when hands-off
 race.vy+=((axes.climb*1.9)-race.vy)*Math.min(1,dt*7.5);
 race.y=clamp(race.y+race.vy*dt,-1.1,1.5);
 if(Math.abs(axes.climb)<.05)race.y*=Math.exp(-dt*.42);
 if(!pressed('boost'))race.boostLock=false;
 if(race.battery<=2)race.boostLock=true;
 const boost=pressed('boost')&&!race.boostLock&&race.battery>2&&axes.throttle>-.3;
 if(boost&&!race.boosting)FC.effect('boost');race.boosting=boost;
 race.battery=clamp(race.battery+(boost?-27:9)*dt,0,100);
 const lemonBoost=saved.pilot===2&&race.skillTime>0?44:0;
 const slipBoost=race.slipstream?12:0;
 const base=[60,63,58.2][saved.setup],target=base+axes.throttle*(axes.throttle>0?36:30)+(boost?36:0)+lemonBoost+slipBoost;
 race.v+=(target-race.v)*Math.min(1,dt*(axes.throttle>0||boost?3.6:2.2));
 if(Math.abs(race.x)>1.12){race.x=clamp(race.x,-1.12,1.12);if(!race.hit){race.v*=.65;race.hit=.7;FC.effect('collision');notice('통! 다시 날아가요');}}
 race.z+=race.v*dt;
 FC.engine?.(race.v,boost||lemonBoost>0,true);
 FC.bgm?.(saved.course,true);
 // Ghost sampling & playback
 if(race.t>=race.nextSample){race.samples.push([+race.t.toFixed(2),Math.round(race.z),+race.x.toFixed(2),+race.y.toFixed(2)]);race.nextSample+=.25;}
 race.ghostPos=sampleGhost(race.ghostData,race.t);
 // Rival bots + Slipstream + Spectacular Bumper Clash
 let inSlip=false;
 race.bots.forEach((b,i)=>{
  const rubber=clamp((race.z-b.z)*.032,-3.5,4.2);
  b.z+=(b.base+rubber+Math.sin(race.t*.8+i)*3.2)*dt;
  // Flanking lanes so bots race alongside you without unfairly blocking ring centers
  const flank=i===0?-.46:.46;
  const nearPlayer=Math.abs(b.z-race.z)<62&&Math.abs(race.nextGate-race.z)<105;
  const yieldPush=nearPlayer?(b.x>=race.x?.32:-.32):0;
  const targetX=clamp(Math.sin((b.z+80)/500)*.34+flank+Math.sin(b.z/410+i*2.3)*.22+yieldPush,-.94,.94);
  b.x=clamp(b.x+(targetX-b.x)*Math.min(1,dt*2.2)+(b.knockVx||0)*dt,-.98,.98);
  b.y=Math.sin(b.z/420+i*1.7)*.55;
  b.knockVx=(b.knockVx||0)*Math.exp(-dt*7);b.spin=(b.spin||0)*Math.exp(-dt*5.5);b.hit=Math.max(0,(b.hit||0)-dt);
  if(b.z-race.z>18&&b.z-race.z<92&&Math.abs(b.x-race.x)<.42)inSlip=true;
  const contact=!race.hit&&bumperContact(race,b);
  if(!contact)return;
  const push=race.x>=b.x?1:-1;
  const shield=saved.pilot===0&&race.skillTime>0;
  race.x=clamp(race.x+push*(shield?.10:.18),-1.12,1.12);
  race.knockVx=push*(shield?.6:2.1);race.knockSpin=push*(shield?.35:1.0);
  if(!shield)race.v*=[.74,.66,.86][saved.setup];
  b.x=clamp(b.x-push*(shield?.52:.34),-.98,.98);b.knockVx=-push*(shield?5.2:3.4);b.z-=shield?18:13;b.spin=-push*(shield?2.4:1.6);b.hit=.8;
  race.hit=1.7;race.bumps++;race.impact={...contact,bot:i,until:race.t+.55,at:race.t,push};
  FC.effect('collision');notice(shield?'★ 수박 범퍼 돌진! 상대 격파! +20점':'쾅! 불꽃 범퍼! +20점');
 });
 if(inSlip&&!race.slipstream&&race.notice<=0)notice('슬립스트림 가속!');
 race.slipstream=inSlip;
 // Aerial Hazards + Near-Miss bonus
 for(const h of race.hazards){
  const dz=Math.abs(h.z-race.z);
  if(dz>28)continue;
  const dx=Math.abs(h.x-race.x),dy=Math.abs(h.y-race.y);
  const dist=Math.hypot(dx,dy*.75);
  if(!h.hit&&dz<13&&dist<.32){
   h.hit=true;
   const immune=race.rollTime>0||(saved.pilot===0&&race.skillTime>0);
   if(immune){FC.effect('nearmiss');race.battery=clamp(race.battery+12,0,100);notice('멋진 돌파! +12 에너지');}
   else if(!race.hit){race.v*=.72;race.knockVx=(race.x>=h.x?1:-1)*2.4;race.knockSpin=(race.x>=h.x?1:-1)*.9;race.hit=.85;FC.effect('collision');notice('앗! 공중 장애물 충돌!');}
  }else if(!h.hit&&!h.near&&h.z<race.z&&dz<24&&dist<.88){
   h.near=true;race.nearMisses++;race.nearMissAt=race.t;race.battery=clamp(race.battery+18,0,100);
   FC.effect('nearmiss');notice('아슬아슬 회피! +18 에너지');
  }
 }
 // Gate capture (Kiwi skill widens magnet capture radius!)
 const kiwiMagnet=saved.pilot===3&&race.skillTime>0;
 while(race.nextGate<=Math.min(race.z,race.end)){const gIdx=Math.abs(Math.round(race.nextGate/220)),gateX=Math.sin(race.nextGate/500)*.48+Math.sin(gIdx*2.15)*.28;const tol=kiwiMagnet?1.5:.76;if(Math.abs(race.x-gateX)<tol){race.gates++;race.combo++;race.maxCombo=Math.max(race.maxCombo,race.combo);race.gateAt=race.t;const extra=race.combo>=2?Math.min(race.combo*5,25):0;race.comboBonus+=extra;const charge=15+(race.combo>=3?5:0)+(kiwiMagnet?8:0);FC.effect('gate',race.combo);race.battery=clamp(race.battery+charge,0,100);notice(kiwiMagnet?'★ 키위 자석 링! 에너지 +'+charge:race.combo>=2?'게이트 '+race.combo+' 콤보! 에너지 +'+charge:'게이트 통과! 에너지 +15');}else{race.combo=0;race.missed++;notice('괜찮아요! 다음 링을 향해요');}race.nextGate+=220;}
 if(race.z>=race.end)finish();
}
function poly(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();}
function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,Math.PI*2);ctx.fill();}
function project(z,x=0,y=0){const d=z-race.z+180,s=380/d;return {x:W/2+(x+path(z)-path(race.z)-race.x*.65)*W*.31*s,y:H*.34+(1.25+y+altitude(race.z)-altitude(z))*H*.23*s,s};}
function scenery(z,side,n){const p=project(z,side*1.8,1.05),s=p.s*Math.min(W/1000,1.35),bw=74*s,bh=(85+(n%4)*28)*s; if(p.x<-350||p.x>W+350)return;
 if(saved.course===2){poly([[p.x-bw*1.6,p.y],[p.x,p.y-bh*1.8],[p.x+bw*1.5,p.y]],n%2?'#7ca89b':'#8fb8a6');poly([[p.x-bw*.38,p.y-bh*1.35],[p.x,p.y-bh*1.8],[p.x+bw*.4,p.y-bh*1.32],[p.x+bw*.1,p.y-bh*1.45]],'#f5f4e9');return;}
 const palette=saved.course===1?['#d8b9a2','#c9b99f','#a5bbaa','#e0c8aa']:['#e8baaa','#c2d6ad','#f2d6a2','#b4c9b5'];
 ctx.fillStyle=palette[n%4];ctx.fillRect(p.x-bw/2,p.y-bh,bw,bh);poly([[p.x+bw/2,p.y-bh],[p.x+bw*.72,p.y-bh+12*s],[p.x+bw*.72,p.y],[p.x+bw/2,p.y]],'#809889');
 if(saved.course===1){poly([[p.x-bw*.7,p.y-bh],[p.x,p.y-bh-25*s],[p.x+bw*.7,p.y-bh]],'#50736b');ctx.fillStyle='#4c6a5c';ctx.fillRect(p.x-bw*.23,p.y-35*s,bw*.46,35*s);}else{poly([[p.x-bw*.65,p.y-bh],[p.x,p.y-bh-30*s],[p.x+bw*.65,p.y-bh]],n%2?'#d49c92':'#739e83');ctx.fillStyle='#fff5df';ctx.fillRect(p.x-bw*.3,p.y-bh+18*s,bw*.6,19*s);if(s>.4){ctx.fillStyle='#568168';ctx.font=Math.max(8,10*s)+'px sans-serif';ctx.textAlign='center';ctx.fillText(n%2?'JUICE':'FRUIT',p.x,p.y-bh+31*s);}}
 for(let r=0;r<2;r++){ctx.fillStyle='#f9efd6';ctx.fillRect(p.x-bw*.3,p.y-bh+45*s+r*24*s,12*s,15*s);ctx.fillRect(p.x+bw*.1,p.y-bh+45*s+r*24*s,12*s,15*s);}
 const tx=p.x+side*bw*.85;ctx.fillStyle='#8c9577';ctx.fillRect(tx-4*s,p.y-45*s,8*s,45*s);ellipse(tx,p.y-57*s,23*s,30*s,'#7ca47e');ellipse(tx-8*s,p.y-64*s,17*s,20*s,'#a1bd83');
}
const cityVistas=[[245,0,'rind'],[880,-1.7,'market'],[1100,1.95,'market'],[1260,-1.9,'market'],[1720,1.7,'pond'],[2310,-1.75,'clock'],[3140,1.8,'peach'],[4040,-1.95,'berry'],[5220,1.75,'plaza']];
function cityVista(z,side,kind){
 const p=project(z,side,.95),s=p.s*Math.min(W/1000,H/630,1.35);
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(s,s);
 const rect=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
 const oval=(c,x,y,w,h)=>ellipse(x,y,w,h,c);
 if(kind==='rind'){
  ctx.beginPath();ctx.moveTo(-165,0);ctx.bezierCurveTo(-165,-270,165,-270,165,0);
  for(const [c,w] of [['#397457',36],['#a1c578',27],['#e8766c',17]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
  for(let i=0;i<7;i++){const a=.4+i*.39;oval('#334449',160*Math.cos(a),-200*Math.sin(a),2.8,5);}
 }else if(kind==='market'){
  const h=side>0?84:62;
  rect('#d6a474',-68,-h,136,h);rect('#755b55',-42,-h+18,84,h-18);
  for(let i=0;i<8;i++)poly([[-73+i*18,-h-13],[-55+i*18,-h-13],[-59+i*19,-h+9],[-78+i*19,-h+9]],i%2?'#fff1ca':'#eebd45');
  oval('#f5ce49',side*43,-h-37,23,20);oval('#54845b',side*44,-h-56,12,4);
 }else if(kind==='pond'){
  oval('#85bdbe',0,-1,100,16);oval('#abd4ca',8,-2,72,9);
  for(let i=0;i<3;i++){oval('#9abf78',i*37-42,-6,18,5);oval('#62966e',i*37-42,-26,10,20);}
 }else if(kind==='clock'){
  rect('#bf925f',-25,-131,50,131);rect('#f4e2b4',-34,-60,68,6);oval('#946b45',0,-137,46,47);oval('#94b75c',0,-137,38,39);oval('#dbe69c',0,-137,13,13);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;oval('#354e45',Math.cos(a)*29,-137+Math.sin(a)*29,1.7,2.6);}
  rect('#344847',-2,-161,4,24);rect('#344847',0,-139,17,4);
 }else if(kind==='peach'){
  for(let i=2;i>=0;i--){const x=i*29-30,y=-49-i*23;oval('#f1a286',x,y,45,32);rect('#c58971',x-45,y+5,90,-y-5);oval('#fff0ce',x,y+5,31,15);oval('#a06c66',x,y+6,26,10);}
 }else if(kind==='berry'){
  for(let i=0;i<5;i++)rect(i%2?'#f5bea4':'#ce8a81',-62+i*7,-5-i*6,124-i*14,7);
  oval('#d75665',0,-73,48,51);oval('#729e5f',0,-121,27,9);
  for(let i=0;i<9;i++)oval('#ffe2ab',i%3*22-22,-90+Math.floor(i/3)*18,2.5,4);
 }else{
  rect('#f4dfb5',-67,-38,134,38);rect('#d6716c',-72,-41,144,5);
  for(let i=0;i<3;i++)oval(['#ec7971','#edc956','#8fb36e'][i],i*37-37,-52,11,11);
 }
 ctx.restore();
}
function streetFacade(z,side,spec){
 const n=Math.round((z-spec.start)/82),lo=spec.start+n*82,hi=Math.min(spec.end,lo+82);
 if(lo<race.z-105||hi<=lo)return;
 const offset=side*(1.53+spec.style*.025);
 const a=project(lo,offset,.92),b=project(hi,offset,.92);
 const scale=Math.min(W/950,H/615,1.28),height=(65+(n*13+side*7+38)%37)*scale*(spec.style===1?.8:1);
 const A=[a.x,a.y-height*a.s],B=[b.x,b.y-height*b.s],mid=(t,p=0)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-p];
 const palette=[['#f7dfa2','#e7b34c','#fff4c9'],['#e6aa8b','#b57258','#fff0ca'],['#e98380','#447e63','#f3c6b0'],['#a8c9a0','#598b78','#d9f1da'],['#e5cfaf','#4d939c','#ffdf95'],['#ed9cab','#a34169','#ffedb4'],['#98d2ed','#527cba','#d7f4ff'],['#aa7660','#855669','#f3f9ff']][spec.style];
 poly([[a.x,a.y],[b.x,b.y],B,A],palette[0]);
 const top=height*Math.min(a.s,b.s)*.37;
 if(spec.style===0||spec.style===4){
  poly([A,B,mid(1,top*.21),mid(0,top*.21)],palette[1]);
 }else if(spec.style===5&&n%2===0){
  for(const t of [.23,.75])poly([mid(t-.19),mid(t,top),mid(t+.19)],palette[1]);
 }else if(spec.style===2||spec.style===3){
  poly([A,mid(.16,top*.58),mid(.42,top),mid(.75,top*.8),B],palette[1]);
 }else{
  poly([A,mid(.53,top*(spec.style===6?1.52:1)),B],spec.style>=6?palette[2]:palette[1]);
 }
 for(const t of [.25,.7]){
  const [x,y]=mid(t);const w=Math.max(1,Math.abs(a.x-b.x)*.13),h=height*(a.s+b.s)*.5;
  ellipse(x,y+h*.43,w,h*.095,palette[2]);
 }
}
function sphere(x,y,r,color,t){ellipse(x,y+r*.8,r*.9,r*.2,'#254b3822');ctx.strokeStyle='#829b92';ctx.lineWidth=Math.max(1,r*.045);for(const a of [.28,.7,1]){ctx.beginPath();ctx.ellipse(x,y,r*a,r,0,0,Math.PI*2);ctx.stroke();}ctx.beginPath();ctx.ellipse(x,y,r,r*.36,0,0,Math.PI*2);ctx.stroke();ctx.save();ctx.translate(x,y);ctx.scale(1,.32);ctx.rotate(t*30);ellipse(0,0,r*.82,r*.14,color);ellipse(0,0,r*.14,r*.82,color);ctx.restore();ellipse(x,y,3,3,'#3e5a4e');ctx.strokeStyle=color;ctx.lineWidth=Math.max(2,r*.13);ctx.beginPath();ctx.ellipse(x,y+2,r,r*.34,0,0,Math.PI*2);ctx.stroke();}
function drone(x,y,size,fruit,tilt=0,boost=false){const f=FRUITS[fruit];ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(size,size);if(boost){for(const xx of [-25,25]){poly([[xx-9,20],[xx,65+Math.sin(race.t*40)*10],[xx+9,20]],'#fff2ac');poly([[xx-4,20],[xx,47],[xx+4,20]],'#f6cb60');}}
 ctx.strokeStyle=f.color;ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(-57,-10);ctx.lineTo(57,30);ctx.moveTo(57,-10);ctx.lineTo(-57,30);ctx.stroke();sphere(-57,-10,22,f.color,race.t);sphere(57,-10,22,f.color,race.t);ellipse(0,18,41,24,f.color);ellipse(0,7,29,19,'#e4e9d3');ellipse(0,0,20,22,'#fffaf0');ellipse(0,-26,31,27,'#fffaf0');
 // Temporary rear silhouette for controls testing, not approved character art.
 for(const side of [-1,1]){ctx.save();ctx.translate(side*15,-55);ctx.rotate(side*.12);ellipse(0,0,12,24,'#fffaf0');ellipse(0,-1,8,18,f.inner);if(fruit===2){ctx.strokeStyle='#fff6bd';ctx.lineWidth=1.5;for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*7,Math.sin(a)*16);ctx.stroke();}}else{for(let i=0;i<5;i++){const a=i*2.4;ellipse(Math.sin(a)*4,Math.cos(a)*11,1.2,2,fruit===1?'#f8e3a0':'#44634a');}}ctx.restore();}
 ellipse(0,17,9,8,'#fffefa');sphere(-57,30,25,f.color,race.t);sphere(57,30,25,f.color,race.t);ctx.restore();}
function draw(){if(window.Sky3D){$('scene3d').hidden=false;$('scene').hidden=true;window.Sky3D.render(race,saved.course,saved.pilot,path,altitude);drawHUD();return;}const c=COURSES[saved.course];const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,c.sky);grad.addColorStop(.65,'#edf1db');grad.addColorStop(1,c.ground);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 ellipse(W*.82,H*.17,32,32,'#ffefd0');for(let i=0;i<7;i++){const x=((i*W/5-race.z*.02)%(W+200)+W+200)%(W+200)-100;ellipse(x,H*(.12+(i%3)*.045),60,12,'#ffffff66');}
 for(let i=0;i<8;i++){const x=i*W/6-80;poly([[x-130,H*.42],[x+20,H*.2+(i%3)*H*.04],[x+170,H*.42]],saved.course>=3?'#b4cbe2':saved.course===2?'#91b8af':'#a9cbb0');}
 const stepZ=45,startZ=Math.floor(race.z/stepZ)*stepZ;for(let z=startZ+1700;z>=startZ;z-=stepZ){const a=project(z,-1.36,1.12),b=project(z,1.36,1.12),cc=project(z+stepZ,1.36,1.12),d=project(z+stepZ,-1.36,1.12);poly([[a.x,a.y],[b.x,b.y],[cc.x,cc.y],[d.x,d.y]],Math.floor(z/stepZ)%2?'#dbe4c977':'#f3f1d677');for(const side of [-1,1]){const p=project(z,side*1.33,.85);ellipse(p.x,p.y,Math.max(1,3*p.s),Math.max(1,3*p.s),'#f8f8e4');}}
 const objects=[];if(saved.course===0){for(const [z,side,kind] of cityVistas)if(z>race.z-105&&z<race.z+1700)objects.push({z,side,kind,type:'city'});}else if(saved.course<3)for(let z=Math.floor(race.z/95)*95;z<race.z+1700;z+=95)objects.push({z,type:'scene',n:Math.floor(z/95)});
 if(race.street>=0)for(const spec of STREETS.filter(s=>s.theme===saved.course)){
  const first=Math.max(0,Math.ceil((race.z-103-spec.start)/82));
  for(let n=first;spec.start+n*82<Math.min(spec.end,race.z+1700);n++)objects.push({z:spec.start+n*82,type:'frontage',spec});
 }
 for(let z=race.nextGate;z<race.z+1500&&z<=race.end;z+=220)objects.push({z,type:'gate'});race.bots.forEach(b=>{if(b.z-race.z>-90&&b.z-race.z<1300)objects.push({z:b.z,type:'bot',bot:b});});
 objects.sort((a,b)=>b.z-a.z);objects.forEach(o=>{if(o.type==='frontage'){streetFacade(o.z,-1,o.spec);streetFacade(o.z,1,o.spec);}else if(o.type==='city'){cityVista(o.z,o.side,o.kind);}else if(o.type==='scene'){scenery(o.z,-1,o.n);scenery(o.z,1,o.n+1);}else if(o.type==='gate'){const p=project(o.z,Math.sin(o.z/500)*.48,0),rx=W*.31*p.s*.62,ry=H*.16*p.s;ctx.strokeStyle='#ffffffb0';ctx.lineWidth=12*p.s;ctx.beginPath();ctx.ellipse(p.x,p.y,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#eac265';ctx.lineWidth=6*p.s;ctx.stroke();if(o.z===race.nextGate){ctx.fillStyle='#386b50';ctx.font='bold '+Math.max(9,12*p.s)+'px sans-serif';ctx.textAlign='center';ctx.fillText('CHARGE',p.x,p.y-ry-8);}}else{const p=project(o.z,o.bot.x,0);drone(p.x,p.y,.5*p.s*Math.min(W/1000,1.25),o.bot.fruit,Math.sin(race.t+o.bot.fruit)*.05);}});
 const player=project(race.z,race.x,0);const sz=clamp(Math.min(W/950,H/620),.52,1.1);const tilt=race.steer*.10;drone(player.x,Math.min(H*.70,player.y)+Math.sin(race.t*4)*3,sz,saved.pilot,tilt,race.boosting);
 if(race.impact?.until>race.t){const i=race.impact.own;ctx.save();ctx.translate(player.x,Math.min(H*.70,player.y)+Math.sin(race.t*4)*3);ctx.rotate(tilt);ctx.scale(sz,sz);ctx.strokeStyle='#fff39a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(i<2?-57:57,i%2?30:-10,27,0,Math.PI*2);ctx.stroke();ctx.restore();}
 if(race.boosting){ctx.strokeStyle='#ffffff70';ctx.lineWidth=2;for(let i=0;i<12;i++){const x=(i*.217%1)*W,y=(i*.391%1)*H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(x-W/2)*.1,y+20);ctx.stroke();}}
 drawHUD();}
function drawHUD(){const progress=clamp((race.z-race.origin)/(race.end-race.origin),0,1)*100;$('rank').innerHTML=place()+' <em>/ '+(race.bots.length+1)+'</em>';$('timer').textContent=format(race.t);$('progress').style.width=progress+'%';$('energy').style.width=race.battery+'%';$('speed').textContent=Math.round(race.v*1.4)+' km/h'+(race.slipstream?' · 💨':'');$('gateCount').textContent='게이트 '+race.gates+'개'+(race.combo>=2?' · '+race.combo+'콤보!':'')+' · 범퍼 '+race.bumps+(race.nearMisses?' · 회피 '+race.nearMisses:'')+' · '+Math.round(progress)+'%';$('notice').style.opacity=race.notice>0?'1':'0';const sb=$('skill');if(sb){const ready=race.battery>=35&&race.skillTime<=0;sb.disabled=!ready&&race.skillTime<=0;sb.classList.toggle('ready',ready);}}
function frame(now){if(!active)return;const dt=Math.min((now-last)/1000,.05);last=now;if(!paused){step(dt);draw();}if(active)requestAnimationFrame(frame);}
for(const id of ['left','right','up','down','accelerate','brake','boost','skill','roll']){const b=$(id);if(!b)continue;b.addEventListener('pointerdown',e=>{e.preventDefault();if(!active||paused)return;FC.initAudio();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,id);touch[id]=true;b.classList.add('held');if(id==='skill')triggerSkill();if(id==='roll')triggerRoll();});for(const evt of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(evt,e=>{pointers.delete(e.pointerId);touch[id]=[...pointers.values()].includes(id);b.classList.toggle('held',touch[id]);});}
window.addEventListener('keydown',e=>{if(!active||FC.isOpen())return;if(e.code==='Escape'){e.preventDefault();paused?resume():pause();return;}if(!paused&&Object.values(FC.cfg.bindings).includes(e.code)){e.preventDefault();keys[e.code]=true;}});window.addEventListener('keyup',e=>keys[e.code]=false);window.addEventListener('blur',()=>{if(active&&!FC.isOpen())pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)pause();});
let resumeAfterSettings=false;
function openSettings(){resumeAfterSettings=active&&!paused;if(active){paused=true;keys={};clearTouch();FC.silence();}FC.show();}
function closeSettings(){FC.hide();keys={};clearTouch();if(resumeAfterSettings&&active)resume();resumeAfterSettings=false;}
function enterFullscreen(){try{const el=document.documentElement;if(!document.fullscreenElement&&!document.webkitFullscreenElement){const req=el.requestFullscreen||el.webkitRequestFullscreen;if(req)Promise.resolve(req.call(el)).catch(()=>{});}window.scrollTo?.(0,1);}catch{}}
function toggleFullscreen(){try{if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen)?.call(document);}else enterFullscreen();}catch{}}
if($('fullBtn'))$('fullBtn').onclick=toggleFullscreen;
$('openSettings').onclick=openSettings;$('gameSettings').onclick=openSettings;$('closeSettings').onclick=closeSettings;$('doneSettings').onclick=closeSettings;
$('start').onclick=start;$('pause').onclick=pause;$('resume').onclick=resume;$('quit').onclick=home;$('return').onclick=home;$('again').onclick=start;menu();

$('nextStreet').onclick=()=>{const next=race?.street+1;if(!race?.finished||next<=0||next>saved.openStreet||next>=STREETS.length)return;saved.street=next;saved.course=STREETS[next].theme;persist();start();};
