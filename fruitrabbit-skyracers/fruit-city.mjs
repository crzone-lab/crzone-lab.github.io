// Sculpted landmarks follow the race route in world space. Dimensions are in scene units.
export function sculptFruitCity(add,path){
 const cream=0xffe8b7, green=0x367352, dark=0x263e40, coral=0xed665e, brass=0xd99c43;
 const center=z=>path(z)*11;
 const at=(z,dx=0)=>[center(z)+dx,-z*.08];
 const box=(c,x,y,z,w,h,d,r=0)=>add('box',c,[x,y,z],[w,h,d],r);
 const ball=(c,x,y,z,w,h,d)=>add('ball',c,[x,y,z],[w,h,d]);
 const ring=(c,x,y,z,w,h,r=0)=>add('ring',c,[x,y,z],[w,h,2],r);
 const roof=(c,x,y,z,w,h,d)=>add('cone',c,[x,y,z],[w,h,d]);
 // 01: The watermelon gate frames the flight lane; its green rind is built in layers.
 const [gx,gz]=at(245);
 ring(green,gx,5,gz,13,11);ring(0x8ec36a,gx,5,gz+1.1,12.4,10.4);ring(coral,gx,5,gz+1.6,11.8,9.9);
 for(let k=0;k<7;k++){
  const a=.36+k*.403;
  add('ball',dark,[gx+11.8*Math.cos(a),5+9.9*Math.sin(a),gz+1.86],[.18,.38,.14],a-Math.PI/2);
 }
 for(const side of [-1,1]){
  const x=gx+side*16;
  box(cream,x,4,gz,4.7,8,5);box(green,x,7.9,gz,5.4,.6,5.7);
  roof(0x458d59,x,9.2,gz,2.7,2.7,2.8);
  box(dark,x,5.3,gz+2.54,1.05,2,.13);
 }
 // 02: Street market: staggered terraces, striped awnings and lemon lanterns.
 for(const [z,side,depth,level] of [[880,-1,4,3],[990,1,7,4.4],[1110,-1,5,5.8],[1260,1,5,3],[1370,-1,7,4.8]]){
  const [x,Z]=at(z,side*(14+depth/2));
  box(0xe0a568,x,level/2,Z,depth,level,8);
  box(cream,x,level,Z,depth+.6,.35,8.4);
  for(let i=0;i<8;i++)box(i%2?cream:0xf2bd38,x-side*(depth/2-.25),level+2,Z-3.5+i,2.5,.2,.97,side*.22);
  for(const end of [-1,1]){
   const a=x-side*(depth/2+.8), b=Z+end*3.5;
   box(brass,a,level+1,b,.11,2,.11);ball(0xf9d351,a,level+1.5,b,.38,.48,.38);
  }
 }
 const [lx,lz]=at(1205,24);
 ball(0xeeb632,lx,5.5,lz,6,5,7);ball(0xffd45d,lx,9,lz,5,3.6,6);
 box(cream,lx,4.4,lz+6.5,6,.45,1.7);ball(green,lx,12.4,lz,3.5,.44,1.25);
 // 03: Open garden gives the eye a rest before the tall clock tower.
 const [px,pz]=at(1720,0);
 box(0x77b9ba,px,-.03,pz,62,.15,44);
 for(const [dx,dz,w] of [[-16,12,8],[13,-7,6],[-20,-13,10],[21,15,7]]){
  ball(0x94b778,px+dx,.08,pz+dz,w,.55,w*.65);
  ball(green,px+dx,2.8,pz+dz,1.35,2.7,1.4);ball(0xafc967,px+dx+2,1.1,pz+dz,1,.95,1);
 }
 const [kx,kz]=at(2310,-14);
 box(0xbd8b54,kx,7.2,kz,6,14.4,6);box(cream,kx,7,kz,7,.45,7);box(cream,kx,12.5,kz,7,.45,7);
 ball(0x8b6039,kx,15.7,kz,5.9,5.9,3.8);
 ball(0x8bb94e,kx,15.7,kz+3,4.9,4.9,1.15);
 ball(0xdce6a0,kx,15.7,kz+3.94,1.8,1.8,.32);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;
  add('ball',dark,[kx+3.7*Math.cos(a),15.7+3.7*Math.sin(a),kz+3.73],[.12,.31,.08],a-Math.PI/2);
 }
 box(dark,kx,16.65,kz+4.3,.19,1.9,.14);box(dark,kx+.66,15.32,kz+4.3,1.55,.21,.14,-.5);
 roof(green,kx,22,kz,2.7,3.3,2.6);ball(brass,kx,23.9,kz,.4,.4,.4);
 // 04: Cascading peach conservatory, with a stepped profile and exposed ribs.
 const [hx,hz]=at(3140,19);
 for(const [dx,dz,w,h] of [[4,8,5,6],[0,0,6,8],[3,-10,7,12]]){
  box(0xbd785d,hx+dx,h*.3,hz+dz,w*2,h*.6,8);
  ball(0xf3a588,hx+dx,h*.61,hz+dz,w,h*.44,4.4);
  ring(cream,hx+dx,h*.61,hz+dz+4,w*.61,h*.29);
  box(0x664b57,hx+dx,h*.54,hz+dz+4.1,w*.72,h*.3,.15);
 }
 // 05: Strawberry amphitheatre and a low finish plaza.
 const [sx,sz]=at(4040,-23);
 for(let i=0;i<5;i++)box(i%2?0xfac8a7:0xd7847f,sx,.6+i*.54,sz-i*1.2,19-i*1.6,.55,4.7);
 ball(0xc64553,sx,7.4,sz-5,6.2,6.6,5.4);ball(0xe7676a,sx,8.8,sz-3.9,6.5,5.1,4.7);
 for(let j=0;j<9;j++){const a=j%3-1,y=6.6+Math.floor(j/3)*1.9;ball(cream,sx+a*2.7,y,sz+.35-Math.abs(a)*.34,.17,.32,.16);}
 ball(green,sx,13.3,sz-5,3,.65,2.8);
 const [fx,fz]=at(5220);
 for(const side of [-1,1]){
  box(cream,fx+side*13,2.6,fz,4,5.2,10);
  box(coral,fx+side*13,5.28,fz,4.7,.35,10.7);
  for(let i=0;i<3;i++)ball([coral,0xffc65b,0x8bbc6b][i],fx+side*13,6.3,fz+3-i*3,1,.9,1);
 }
 // Sparse distant skyline: varied heights, setbacks and roof types frame the landmarks.
 for(let i=0;i<24;i++){
  const z=120+i*224, side=i%2?1:-1,[x,Z]=at(z,side*(34+i*17%19));
  const w=4+i*3%7,h=4+i*7%12,d=6+i*5%7,c=[0xd9b492,0xb0caa3,0xe8bb9e,0xb4c9c0][Math.floor(i/2)%4];
  box(c,x,h*.5,Z,w,h,d);
  if(i%3===0)roof(0x7f9c88,x,h+1,Z,w*.6,2.4,d*.6);
  if(i%3===1)box(cream,x-w*.18,h+.7,Z,w*.65,1.4,d*.7);
  if(i%3===2)ball(0xc9a482,x,h,Z,w*.55,1.75,d*.55);
  for(let f=0;f<Math.floor(h/2.7);f++)box(0xf7e0b5,x,2+f*2.5,Z+d*.5,w*.66,.45,.12);
 }
}
