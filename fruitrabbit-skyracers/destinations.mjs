const streets=globalThis.FruitStreets;
const $=id=>document.getElementById(id);
let index=0,progress=0,playing=true,elapsed=0,last=0;
function select(i){
 index=Math.max(0,Math.min(streets.length-1,i));progress=0;elapsed=0;last=0;
 const s=streets[index];$('title').textContent=(index+1)+'. '+s.name;$('detail').textContent=s.detail;
 $('position').value=0;$('percent').textContent='0%';
 document.querySelectorAll('[data-destination]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.destination)===index));
 history.replaceState(null,'','#'+(index+1));
}
streets.forEach((s,i)=>{const button=document.createElement('button');button.textContent=String(i+1);button.dataset.destination=i;button.setAttribute('aria-label',(i+1)+'번 '+s.name+' 미리보기');button.onclick=()=>select(i);$('numbers').append(button);});
function toggle(){playing=!playing;$('play').textContent=playing?'자동 둘러보기 멈춤':'자동 둘러보기 재생';$('play').setAttribute('aria-pressed',playing);}
$('play').onclick=toggle;$('position').oninput=()=>{progress=Number($('position').value)/1000;};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(/^[1-8]$/.test(e.key))select(Number(e.key)-1);});
select(Number(location.hash.slice(1))-1||0);
try{
 await import('./scene3d.mjs');
 if(!window.Sky3D)throw Error('WebGL unavailable');
 $('renderStatus').textContent='실제 경주 배경 미리보기 · 1~8번 선택';
 function frame(time){
  requestAnimationFrame(frame);const dt=last?Math.min(.05,(time-last)/1000):0;last=time;if(document.hidden)return;
  const s=streets[index];elapsed+=dt;
  if(playing)progress=(progress+dt/40)%1;
  const z=s.start+progress*(s.end-s.start);
  const path=z=>(Math.sin(z/440)*.65+Math.sin(z/910)*.4)*(s.theme===0?.7:.72);
  window.Sky3D?.render({z,x:0,t:elapsed,steer:0,boosting:false,bots:[{z:z+40,x:-.55},{z:z+68,x:.55}],nextGate:z+100,end:s.end,hit:0},s.theme,3,path,z=>Math.sin(z/720)*.24);
  $('position').value=Math.round(progress*1000);$('percent').textContent=Math.round(progress*100)+'%';
 }
 requestAnimationFrame(frame);
}catch(error){$('failure').hidden=false;$('renderStatus').textContent='3D 표시 불가';console.error(error);}
