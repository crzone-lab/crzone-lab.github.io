'use strict';
window.FlightControls=(()=>{
 const el=id=>document.getElementById(id),limit=(v,a,b)=>Math.max(a,Math.min(b,v));
 const defaults={mode:'buttons',layout:'normal',buttonSize:1,steerSensitivity:1,tiltSensitivity:1,speedSensitivity:1,deadzone:1,invertSteer:false,invertSpeed:false,soundEnabled:true,volume:.5,hapticsEnabled:true,bindings:{left:'ArrowLeft',right:'ArrowRight',up:'KeyW',down:'KeyS',accelerate:'ArrowUp',brake:'ArrowDown',boost:'Space',skill:'KeyE',roll:'KeyQ'}};
 let cfg={...defaults,bindings:{...defaults.bindings}},stored=true;
 try{const raw=JSON.parse(localStorage.getItem('fruitSky.controls.v2')||'null');if(raw){for(const k of ['invertSteer','invertSpeed','soundEnabled','hapticsEnabled'])if(typeof raw[k]==='boolean')cfg[k]=raw[k];for(const [k,min,max]of [['buttonSize',.85,1.15],['steerSensitivity',.6,1.5],['tiltSensitivity',.5,2],['speedSensitivity',.5,2],['deadzone',.5,2],['volume',0,1]])if(Number.isFinite(raw[k]))cfg[k]=limit(raw[k],min,max);if(raw.layout==='swapped')cfg.layout='swapped';if(['buttons','hybrid','tilt'].includes(raw.mode))cfg.mode=raw.mode;if(raw.bindings){const merged={...defaults.bindings,...raw.bindings};const codes=Object.values(merged);if(codes.length===Object.keys(defaults.bindings).length&&new Set(codes).size===codes.length&&codes.every(validKey))cfg.bindings=merged;}}}catch{stored=false;}
 function validKey(code){return typeof code==='string'&&/^(Key[A-Z]|Digit[0-9]|Arrow(Left|Right|Up|Down)|Space|ShiftLeft|ShiftRight)$/.test(code);}
 let audio=null,master=null,voiceNodes=new Set(),soundTimes={},motorOsc=null,motorGain=null,bgmTimer=null,bgmStep=0,bgmCourse=-1;
 function save(){try{localStorage.setItem('fruitSky.controls.v2',JSON.stringify(cfg));}catch{stored=false;}el('settingsSaveStatus').textContent=stored?'설정은 이 브라우저에 저장됩니다.':'저장이 제한되어 이번 방문 중에만 설정이 유지됩니다.';}
 function initAudio(){if(!cfg.soundEnabled)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC){el('keyStatus').textContent='이 브라우저에서는 효과음을 지원하지 않습니다.';return;}if(!audio){audio=new AC();master=audio.createGain();master.connect(audio.destination);}master.gain.setValueAtTime(cfg.volume*.22,audio.currentTime);if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{audio=null;}}
 function tone(freq,end,start,duration,type='sine',gain=1){if(!audio||audio.state!=='running'||!cfg.soundEnabled)return;const osc=audio.createOscillator(),env=audio.createGain(),t=audio.currentTime+start;osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(Math.max(.0001,gain),t+.012);env.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(env);env.connect(master);voiceNodes.add(osc);osc.onended=()=>{voiceNodes.delete(osc);osc.disconnect();env.disconnect();};osc.start(t);osc.stop(t+duration+.02);}
 const patterns={tap:[8],count:[12],go:[25,40,40],boost:[18,20,30],collision:[55,25,40],gate:[12,30,12],skill:[20,30,45],nearmiss:[10,20,10],roll:[15,15],finish:[40,50,40,50,80],accelerate:[8],brake:[10]};
 function vibrate(pattern){if(!cfg.hapticsEnabled||typeof navigator.vibrate!=='function')return false;try{return navigator.vibrate(pattern)!==false;}catch{return false;}}
 function effect(name,level=1){const now=performance.now();if(now-(soundTimes[name]??-Infinity)<({turn:350,boost:800,collision:350,nearmiss:400,roll:350,skill:600,tap:80}[name]||80))return;soundTimes[name]=now;if(patterns[name])vibrate(patterns[name]);if(!cfg.soundEnabled)return;
  if(name==='count')tone(500,500,0,.11,'sine',.5);
  else if(name==='go'){tone(660,880,0,.16);tone(880,1320,.14,.22);}
  else if(name==='gate'){const pitch=1+Math.min(level-1,6)*.08;tone(660*pitch,740*pitch,0,.12);tone(990*pitch,1120*pitch,.09,.18);}
  else if(name==='collision'){tone(165,48,0,.22,'sawtooth',1.15);tone(280,95,.02,.15,'triangle',.8);tone(1680,720,.01,.11,'square',.32);tone(2400,980,.05,.09,'sine',.25);}
  else if(name==='boost')tone(170,1050,0,.38,'triangle',.6);
  else if(name==='skill'){[523,659,784,1047,1318].forEach((n,i)=>tone(n,n*1.04,i*.055,.22,'triangle',.48));}
  else if(name==='nearmiss'){tone(820,1380,0,.14,'sine',.42);tone(1240,1660,.07,.12,'triangle',.3);}
  else if(name==='roll'){tone(320,760,0,.16,'sine',.35);tone(760,420,.12,.16,'sine',.25);}
  else if(name==='finish')[523,659,784,1047].forEach((n,i)=>tone(n,n,i*.14,.25,'sine',.65));
  else if(name==='brake')tone(280,100,0,.18,'triangle',.3);
  else if(name==='accelerate')tone(200,430,0,.17,'sine',.25);
  else if(name==='turn')tone(350,440,0,.08,'sine',.12);
  else tone(600,700,0,.06,'sine',.2);
 }
 function engine(speed,boosting,active){
  if(!active||!cfg.soundEnabled||!audio||audio.state!=='running'){if(motorGain)motorGain.gain.setTargetAtTime(.0001,audio?.currentTime||0,.08);return;}
  if(!motorOsc){try{motorOsc=audio.createOscillator();const flt=audio.createBiquadFilter();motorGain=audio.createGain();motorOsc.type='triangle';flt.type='lowpass';flt.frequency.value=320;motorGain.gain.value=.0001;motorOsc.connect(flt);flt.connect(motorGain);motorGain.connect(master);motorOsc.start();}catch{motorOsc=null;return;}}
  const t=audio.currentTime,freq=88+Math.max(0,speed)*1.65+(boosting?55:0);
  motorOsc.frequency.setTargetAtTime(freq,t,.09);
  motorGain.gain.setTargetAtTime(boosting?.16:.09,t,.1);
 }
 const bgmScales=[[523,587,659,784,880,1047,880,784],[440,523,659,784,659,587,523,440],[494,587,740,880,988,880,740,587],[587,659,880,988,1175,988,880,659],[523,659,784,988,1047,988,784,659]];
 function bgm(course,active){
  if(!active||!cfg.soundEnabled||typeof setInterval!=='function'){if(bgmTimer&&typeof clearInterval==='function'){clearInterval(bgmTimer);bgmTimer=null;}bgmCourse=-1;return;}
  if(bgmTimer&&bgmCourse===course)return;
  if(bgmTimer&&typeof clearInterval==='function')clearInterval(bgmTimer);
  bgmCourse=course;bgmStep=0;
  const scale=bgmScales[course%bgmScales.length];
  bgmTimer=setInterval(()=>{
   if(!audio||audio.state!=='running'||!cfg.soundEnabled)return;
   const note=scale[bgmStep%scale.length];
   const bass=scale[0]*(bgmStep%8<4?.5:.375);
   tone(note,note,0,.18,'sine',.13);
   if(bgmStep%2===0)tone(bass,bass,0,.28,'triangle',.11);
   bgmStep++;
  },235);
 }
 function silence(){if(bgmTimer&&typeof clearInterval==='function'){clearInterval(bgmTimer);bgmTimer=null;}bgmCourse=-1;if(motorGain&&audio)try{motorGain.gain.setTargetAtTime(.0001,audio.currentTime,.04);}catch{}for(const o of voiceNodes){try{o.stop();}catch{}}voiceNodes.clear();if(!navigator.userActivation||navigator.userActivation.hasBeenActive)try{navigator.vibrate?.(0);}catch{}}
 let enabled=false,raw=null,neutral=null,smoothed={steer:0,throttle:0},lastSensor=-Infinity,waitTimer=null,permissionGeneration=0,pending=false;
 function angle(){return Number(window.screen?.orientation?.angle??window.orientation??0)||0;}
 function axes(beta,gamma,a=angle()){const r=a*Math.PI/180;return {x:gamma*Math.cos(r)+beta*Math.sin(r),y:beta*Math.cos(r)-gamma*Math.sin(r)};}
 function delta(v,n){return ((v-n+540)%360)-180;}
 function normalize(v,sensitivity=cfg.tiltSensitivity){const d=Math.abs(v);if(d<=cfg.deadzone)return 0;const full=Math.max(cfg.deadzone+.5,6/sensitivity);return Math.sign(v)*Math.pow(limit((d-cfg.deadzone)/(full-cfg.deadzone),0,1),.8);}
 function updatePreview(){el('tiltDot').style.transform=`translate(${smoothed.steer*27}px,${-smoothed.throttle*27}px)`;el('tiltReadout').textContent=!enabled?'센서 연결 대기':!neutral?'중립 보정이 필요해요':`방향 ${Math.round(smoothed.steer*100)}% · 속도 ${Math.round(smoothed.throttle*100)}%`;}
 function calibrate(){if(!enabled||!raw||performance.now()-lastSensor>1500){el('sensorStatus').textContent='센서 값이 아직 없어요. 휴대폰 기본 브라우저에서 다시 시도해 주세요.';return false;}neutral={...raw};smoothed={steer:0,throttle:0};el('sensorStatus').textContent='중립 보정 완료! 이 자세에서 좌우·앞뒤로 살짝 기울여 보세요.';updatePreview();effect('tap');return true;}
 function orientation(e){
  if(!enabled||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
  const now=performance.now(),elapsed=now-lastSensor;raw=axes(e.beta,e.gamma);lastSensor=now;
  if(!neutral)calibrate();
  if(elapsed>1000)smoothed={steer:0,throttle:0};
  const steering=normalize(delta(raw.x,neutral.x))*(cfg.invertSteer?-1:1);
  const throttle=-normalize(delta(raw.y,neutral.y),cfg.speedSensitivity)*(cfg.invertSpeed?-1:1);
  const blend=1-Math.exp(-Math.min(Math.max(elapsed,1),50)/55);
  smoothed.steer+=(steering-smoothed.steer)*blend;smoothed.throttle+=(throttle-smoothed.throttle)*blend;updatePreview();
 }
 function stopTilt(){permissionGeneration++;pending=false;enabled=false;neutral=null;raw=null;smoothed={steer:0,throttle:0};clearTimeout(waitTimer);window.removeEventListener('deviceorientation',orientation);}
 async function mode(next){initAudio();if(next==='buttons'){stopTilt();cfg.mode='buttons';save();render();el('sensorStatus').textContent='화면 버튼으로 조작합니다.';return;}
  if(enabled&&neutral){cfg.mode=next;save();render();return;}
  stopTilt();const attempt=permissionGeneration;pending=true;el('sensorStatus').textContent='휴대폰을 편하게 잡고 센서 사용을 허용해 주세요.';
  try{const DOE=window.DeviceOrientationEvent;if(!window.isSecureContext||!DOE)throw Error('unsupported');if(typeof DOE.requestPermission==='function'){const answer=await DOE.requestPermission();if(answer!=='granted')throw Error('denied');}if(attempt!==permissionGeneration)return;
   enabled=true;pending=false;cfg.mode=next;neutral=null;raw=null;window.addEventListener('deviceorientation',orientation);save();render();el('sensorStatus').textContent='센서 연결 중… 처음 잡은 자세를 중립으로 맞춥니다.';waitTimer=setTimeout(()=>{if(enabled&&!neutral){stopTilt();cfg.mode='buttons';save();render();el('sensorStatus').textContent='센서 신호가 없어 버튼 조작으로 돌아왔어요. Safari 또는 Chrome에서 링크를 직접 열어 다시 시도해 주세요.';}},3500);
  }catch(e){if(attempt!==permissionGeneration)return;stopTilt();cfg.mode='buttons';save();render();el('sensorStatus').textContent=e.message==='denied'?'센서 권한이 허용되지 않았어요. 버튼으로 계속 조작할 수 있습니다.':'이 브라우저에서 기울기 조작을 사용할 수 없어요. 버튼으로 계속 조작할 수 있습니다.';}
 }
 function input(){if(!enabled||!neutral||cfg.mode==='buttons'||performance.now()-lastSensor>1000)return {steer:0,throttle:0};return {steer:smoothed.steer,throttle:cfg.mode==='tilt'?smoothed.throttle:0};}
 function rotated(){if(!enabled)return;neutral=null;raw=null;smoothed={steer:0,throttle:0};el('sensorStatus').textContent='화면 방향이 바뀌었어요. 설정에서 중립 자세를 다시 확인해 주세요.';}
 window.addEventListener('orientationchange',rotated);window.screen?.orientation?.addEventListener('change',rotated);
 function labelKey(k){return {ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'Space',ShiftLeft:'왼쪽 Shift',ShiftRight:'오른쪽 Shift'}[k]||k.replace(/^Key|^Digit/,'');}
 const names={left:'왼쪽',right:'오른쪽',up:'상승',down:'하강',accelerate:'가속',brake:'감속',boost:'부스트',skill:'과일 스킬',roll:'배럴롤'};let binding=null;
 function bindings(){el('keyBindings').replaceChildren(...Object.keys(names).map(k=>{const b=document.createElement('button');b.innerHTML=`<span>${names[k]}</span><kbd>${binding===k?'키 입력…':labelKey(cfg.bindings[k])}</kbd>`;b.onclick=()=>{binding=k;bindings();el('keyStatus').textContent=names[k]+'에 사용할 키를 눌러 주세요.';};return b;}));}
 function onKey(e){if(!binding)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();binding=null;bindings();el('keyStatus').textContent='키 변경을 취소했어요.';return;}e.preventDefault();e.stopImmediatePropagation();if(!validKey(e.code)){el('keyStatus').textContent='문자·숫자·방향키·Space·Shift 중에서 선택해 주세요.';return;}if(Object.keys(cfg.bindings).some(k=>k!==binding&&cfg.bindings[k]===e.code)){el('keyStatus').textContent='이미 다른 동작에서 사용 중인 키입니다.';return;}cfg.bindings[binding]=e.code;binding=null;save();bindings();el('keyStatus').textContent='키를 저장했어요.';}
 document.addEventListener('keydown',onKey,true);
 function render(){const modes={modeButtons:'buttons',modeHybrid:'hybrid',modeTilt:'tilt'};for(const [id,v] of Object.entries(modes)){el(id).classList.toggle('selected',cfg.mode===v);el(id).setAttribute('aria-pressed',String(cfg.mode===v));}
 el('tiltPanel').hidden=cfg.mode==='buttons';for(const k of ['buttonSize','steerSensitivity','tiltSensitivity','speedSensitivity','deadzone','volume']){el(k).value=cfg[k];el(k+'Value').textContent=k==='deadzone'?cfg[k]+'°':k==='volume'||k==='buttonSize'?Math.round(cfg[k]*100)+'%':cfg[k].toFixed(1)+'×';}for(const k of ['invertSteer','invertSpeed','soundEnabled','hapticsEnabled'])el(k).checked=cfg[k];el('layout').value=cfg.layout;
 el('controlDeck').classList.toggle('swapped',cfg.layout==='swapped');el('controlDeck').style.setProperty('--control-scale',cfg.buttonSize);
 const hv=typeof navigator.vibrate==='function';el('hapticsEnabled').disabled=!hv;el('testHaptics').disabled=!hv;el('hapticStatus').textContent=hv?'지원 기기에서 짧게 울립니다. 기기 설정에 따라 제한될 수 있어요.':'이 브라우저는 진동을 지원하지 않습니다. 효과음과 화면 반응은 사용할 수 있어요.';
 el('controlStatus').textContent=(cfg.mode==='buttons'?'버튼 조작':enabled?'기울기 조작 · 버튼 우선':'기울기 연결 필요 · 버튼 사용 가능')+' · 자동 전진 · 높이 보조';bindings();}
 let open=false,returnFocus=null;
 function show(){returnFocus=document.activeElement;open=true;el('settingsModal').hidden=false;render();if(cfg.mode!=='buttons'&&!enabled)el('sensorStatus').textContent='이 방문에서 기울기 모드를 한 번 눌러 센서를 연결해 주세요.';el('closeSettings').focus();}
 function hide(){open=false;binding=null;save();el('settingsModal').hidden=true;returnFocus?.focus();}
 el('modeButtons').onclick=()=>mode('buttons');el('modeHybrid').onclick=()=>mode('hybrid');el('modeTilt').onclick=()=>mode('tilt');el('calibrate').onclick=calibrate;el('quickCalibrate').onclick=()=>{const ok=calibrate();el('controlStatus').textContent=ok?'중립 재설정 완료 · 작은 기울기로 조종하세요':'설정에서 기울기 조작을 먼저 켜 주세요';};
 for(const k of ['buttonSize','steerSensitivity','tiltSensitivity','speedSensitivity','deadzone','volume'])el(k).addEventListener('input',()=>{cfg[k]=Number(el(k).value);if(master)master.gain.setValueAtTime(cfg.soundEnabled?cfg.volume*.22:0,audio.currentTime);save();render();});
 for(const k of ['invertSteer','invertSpeed','soundEnabled','hapticsEnabled'])el(k).addEventListener('change',()=>{cfg[k]=el(k).checked;if(k==='soundEnabled'){if(cfg[k])initAudio();else silence();}if(k==='hapticsEnabled'&&!cfg[k])try{navigator.vibrate?.(0);}catch{}save();render();});
 el('layout').addEventListener('change',()=>{cfg.layout=el('layout').value;save();render();});
 el('testSound').onclick=()=>{if(!cfg.soundEnabled){el('keyStatus').textContent='효과음을 켜고 다시 눌러 주세요.';return;}initAudio();effect('gate');};
 el('testHaptics').onclick=()=>{if(!cfg.hapticsEnabled){el('hapticStatus').textContent='진동을 켠 뒤 확인해 주세요.';return;}el('hapticStatus').textContent=vibrate([35,35,35])?'진동을 요청했어요. 느껴지지 않으면 기기·브라우저에서 제한된 상태입니다.':'진동이 차단되어 있어요. 기기·브라우저 설정을 확인해 주세요.';};
 // Keep keyboard focus within settings without trapping native permission dialogs.
 document.addEventListener('keydown',e=>{if(!open||binding)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();el('closeSettings').click();}else if(e.key==='Tab'){const focusable=[...el('settingsModal').querySelectorAll('button,input,select,summary')].filter(n=>!n.disabled&&n.getClientRects().length);const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}},true);
 window.addEventListener('blur',silence);document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();});
 render();
 return {cfg,initAudio,effect,engine,bgm,silence,input,show,hide,mode,calibrate,axes,normalize,isOpen:()=>open,isBinding:()=>!!binding,enabled:()=>enabled};
})();
