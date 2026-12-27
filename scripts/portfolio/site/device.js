import * as T from "three";
import {rgb,material,mesh,block,painted,stamp,shadowTexture,loft,capShape,accentShape,strip,cast,disk,switchBody} from './key-parts.js';

const glyphs={
 work:'M4 7H20Q22 7 22 9V19Q22 21 20 21H4Q2 21 2 19V9Q2 7 4 7M8 7V5Q8 3 10 3H14Q16 3 16 5V7M2 12Q12 16 22 12M12 12V16',
 open:'M20 5V14Q20 16 18 16H4M9 10L3 16L9 22',
 reset:'M3 3V9H9M3 9A9.1 9.1 0 1 1 4 17',
 view:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
 mail:'M4 4H20Q22 4 22 6V18Q22 20 20 20H4Q2 20 2 18V6Q2 4 4 4ZM2 6L12 14L22 6',
 tools:'M14 3Q20 1 22 3L17 8L20 11L23 8Q24 17 15 16L8 23Q4 25 3 19L11 12Q9 7 14 3Z',
 back:'M20 12H4M11 5L4 12L11 19',
 next:'M4 12H20M13 5L20 12L13 19'
};

function commandMark(id,wide){
 return painted(wide?768:384,384,(g,w,h)=>{
   g.strokeStyle=g.fillStyle='#141414';g.lineWidth=1.86;g.lineJoin='round';g.lineCap='round';
   if(['A','S','D','F'].includes(id))return markLetter(g,w,h,id);
   const d=wide?93:122;
   g.save();g.translate(wide?w*.225:w/2-d/2,h/2-d/2);g.scale(d/24,d/24);
   g.stroke(new Path2D(glyphs[id]));g.restore();
   if(wide){g.textAlign='left';g.textBaseline='middle';g.font='570 78px Geist,sans-serif';g.fillText('Contact',w*.384,h*.515,w*.398)}
 });
}

function markLetter(g,w,h,id){
 g.textAlign='center';g.textBaseline='middle';g.font='610 121px Mono,monospace';
 g.fillStyle='#141414';g.fillText(id,w/2,h*.508);
 if(id==='F'){g.fillStyle='#141414aa';g.fillRect(w*.41,h*.74,w*.18,h*.024)}
}

function marks(g){
  // The rail marks show the two rows that change function.
  g.fillStyle='#424242';
  for(let side of [-1,1])for(let i=-5;i<=5;i++){
    const d=i%5===0?.088:.043;
    g.fillRect(side*2.162-d/2,-.50+i*.087,d,.017)
  }
  g.fillStyle='#2da8ff';g.fillRect(-2.215,-.509,.115,.028);
  g.fillStyle='#fd7b33';g.fillRect(2.10,-.509,.115,.028);
}

function layerMark(){
 return painted(1600,1600,(g,w,h)=>{
  const s=w/4.76;
  g.save();g.translate(w/2,h/2);g.scale(s,s);
  g.textBaseline='middle';g.textAlign='center';g.fillStyle='#242424';
  g.font='600 .147px Geist,Arial';g.fillText('Jamie Scott Craik',0,2.177,2.75);
  marks(g);
  g.restore();
 })
}

function makeDial(deck){
 const x=-1.5,y=1.49,g=new T.Group();deck.add(g);g.position.set(x,y,.13);
 disk(deck,x,y,.025,.476,.032,'#282a2b',.014,{metal:.6});
 disk(deck,x,y,.053,.408,.048,'#fd7b33',.01);
 disk(deck,x,y,.08,.148,.25,'#787a7e',.022,{metal:.88});
 cast(deck,.86,.88,x-.066,y-.114,.113,.091,.63,.49);
 disk(g,0,0,0,.438,.10,'#7c7e7f',.025,{metal:.95});
 disk(g,0,0,.075,.462,.353,'#b6b8b6',.033,{shine:.8,metal:.83,grooves:75});
 disk(g,0,0,.398,.445,.069,'#fafaf8',.025,{shine:.46,metal:.05});
 mesh(g,loft(.819,.819,[[0,.01,.399],[.024,0,.409],[.048,.02,.389],[.062,.048,.36],[.053,.102,.305],[.046,.222,.185],[.045,.32,.088]]),material('#f4f4f0',{hi:.053,shine:.43,low:.02}),0,0,.444);
 block(g,0,.262,.493,.05,.218,.022,.019,.007,'#fd7b33',{shine:.1});
 disk(g,0,0,.49,.068,.017,'#c5c6c4',.007,{metal:.82});
 return {g}
}
function makeStick(deck){
 const x=1.50,y=1.48,g=new T.Group();deck.add(g);g.position.set(x,y,.1);
 cast(deck,.94,.92,x-.035,y-.075,.032,.061,.62,.31);
 block(deck,x,y,.03,.953,.95,.059,.244,.024,'#191b1e',{shine:.56,metal:.44});
 disk(deck,x,y,.083,.437,.046,'#737778',.02,{metal:.86});
 disk(deck,x,y,.124,.415,.037,'#141414',.016);
 disk(deck,x,y,.153,.227,.057,'#66676a',.022,{metal:.75});
 disk(g,0,0,.077,.207,.197,'#0c0e10',.027);
 disk(g,0,0,.207,.383,.163,'#161719',.041,{shine:.18,grooves:62});
 const rim=disk(g,0,0,.352,.356,.041,'#2da8ff',.019,{shine:.29});
 mesh(g,loft(.61,.61,[[0,.001,.303],[.038,.002,.3],[.06,.018,.285],[.068,.035,.27],[.052,.09,.215],[.044,.19,.115],[.04,.265,.04]]),material('#141414',{shine:.19,low:.005,hi:.05}),0,0,.368);
 const dot=disk(g,0,0,.404,.129,.023,'#fd7b33',.009,{shine:.26});
 return {g,rim,dot}
}
function makeCase(deck){
 // The graphite surround captures an aluminium plate. Two narrow seams catch the light.
 block(deck,0,0,-.619,5.322,5.322,.225,.617,.101,'#202124',{metal:.53,shine:.42});
 block(deck,0,0,-.472,5.431,5.431,.1,.642,.032,'#fd7b33',{shine:.22});
 const shell=block(deck,0,0,-.407,5.473,5.473,.387,.661,.124,'#34373b',{metal:.72,shine:.48});
 strip(deck,5.305,5.305,.569,-.023,'#919497',.62,.012);
 strip(deck,5.152,5.152,.49,-.016,'#141414',.79,.018);
 block(deck,0,0,-.094,4.978,4.978,.089,.403,.025,'#1b1c1c',{metal:.55,shine:.52});
 const panel=block(deck,0,0,-.068,4.776,4.776,.094,.286,.034,'#b7b8b6',{metal:.26,shine:.13});
 stamp(panel,layerMark());
 strip(deck,4.745,4.745,.259,.019,'#fafaf8',.57,.009);
 return {shell,panel};
}

function makeFasteners(deck){
 for(let s of [-1,1])for(let p of [-1,1]){
   const fastener=block(deck,s*2.109,p*2.107,.025,.174,.064,.011,.031,.004,'#656667',{metal:.69});
   fastener.rotation.z=-s*p*.81;
 }
}

function makeSensor(deck){
 const sensor=new T.Group();deck.add(sensor);sensor.position.set(-1.50,-1.5,.04);
 disk(sensor,0,0,0,.395,.023,'#62656a',.01,{metal:.82});
 disk(sensor,0,0,.017,.375,.015,'#c2c3c2',.005,{metal:.67,shine:.27});
 const spot=disk(sensor,0,0,.025,.347,.043,'#191a1c',.016,{shine:.25,metal:.13});
 return {sensor,spot};
}

function makeLamps(deck){
 const bulbs=[];
 for(let i=0;i<3;i++){
   const x=-.24+i*.24;
   block(deck,x,2.16,.026,.167,.074,.017,.034,.006,'#424242',{metal:.32});
   const led=block(deck,x,2.16,.039,.127,.045,.014,.018,.006,'#efefed',{shine:.18});
   bulbs.push(led);
 }
 return bulbs;
}

function capMaterial(frosted,wide){
 const color=frosted?'#b0c6dd':wide?'#fd7b33':'#e1e7e5';
 return material(color,{hi:frosted?.178:.153,low:.032,grooves:wide?-1:0,shine:frosted?.44:.12,clear:frosted?1:0});
}

// Six frosted keycaps show the lamp and stem. The opaque keys carry symbols.
const positions=[[-1.5,.5],[-.5,.5],[.5,.5],[1.5,.5],[-1.5,-.5,'work'],[-.5,-.5,'open'],[.5,-.5,'reset'],[1.5,-.5,'view'],[-.5,1.5],[.5,1.5],[0,-1.5,'mail'],[1.5,-1.5,'tools']];
function makeKey(deck,x,y,icon,i){
  const frosted=!icon,wide=i===10,w=wide?1.947:.947,h=.945,g=new T.Group();deck.add(g);g.position.set(x,y,.185);
  const {switchParts,well,post}=switchBody(deck,x,y,w,h,wide);
  cast(deck,w+.025,h+.013,x-.126,y-.186,.105,.093,.52,.227);
  const shadow=cast(deck,w,h,x-.052,y-.123,.127,.077,.79,.162);
  const cap=mesh(g,loft(w,h,frosted?accentShape:capShape),capMaterial(frosted,wide),0,0,0);
  const legend=icon||['A','S','D','F','','','','','back','next'][i];
  stamp(cap,commandMark(legend,wide));
  const base=block(g,0,0,-.044,w-.044,h-.044,.071,.153,.012,frosted?'#a4a4a4':wide?'#a74f1e':'#bfc1c1',{shine:.21});
  const shadowGlow=mesh(deck,new T.PlaneGeometry(1.88,1.83),new T.MeshBasicMaterial({map:shadowTexture(),transparent:true,depthWrite:false,opacity:.33,blending:T.AdditiveBlending}),x,y,.152);
 return {g,switchParts,legend,wide,cap,well,post,shadow,shadowGlow,base,w,h,frosted,row:1.5-y};
}

function buildRig(scene){
 const deck=new T.Group();scene.add(deck);
 const ground=mesh(scene,new T.PlaneGeometry(7.05,1.9),new T.MeshBasicMaterial({map:shadowTexture(),transparent:true,depthWrite:false,opacity:.35}),-.12,-2.7,-4.5);
 const {shell,panel}=makeCase(deck);
 makeFasteners(deck);
 const dial=makeDial(deck),stick=makeStick(deck);
 cast(deck,.815,.876,-1.663,1.243,.033,.101,.54,.47);
 const {sensor,spot}=makeSensor(deck);
 const bulbs=makeLamps(deck);
 const keys=positions.map(([x,y,icon],i)=>makeKey(deck,x,y,icon,i));
 return {deck,keys,ground,panel,shell,dial,stick,sensor,spot,bulbs};
}

const quiet=['#7ecaff','#7ecaff','#7ecaff','#7ecaff','#fafaf8','#fafaf8','#fafaf8','#fafaf8','#ffb893','#ffb893','#fd7b33','#fafaf8'];
const vivid=['#47b3ff','#47b3ff','#47b3ff','#47b3ff','#fafaf8','#fafaf8','#fafaf8','#fafaf8','#ff9954','#ff9954','#fd7b33','#fafaf8'];
const hues=[...quiet,...vivid].map(rgb);
const idle=rgb('#36383b'),soft=rgb('#202124'),on=rgb('#fd7b33'),blue=rgb('#2da8ff'),off=rgb('#797a7a');

function placeRound(el,diameter,cx,cy){
 const left=cx-diameter/2,top=cy-diameter/2;
 el.style.cssText='left:'+left+'px;top:'+top+'px;width:'+diameter+'px;height:'+diameter+'px;clip-path:circle(50%)';
}

function placeKey(el,points,box){
 const {left,top,bw,bh}=box;
 const tw=Math.max(44,bw),th=Math.max(44,bh);
 const poly=points.map(([x,y])=>((x-left)*tw/bw).toFixed(1)+'px '+((y-top)*th/bh).toFixed(1)+'px').join(',');
 el.style.cssText='left:'+(left+(bw-tw)/2)+'px;top:'+(top+(bh-th)/2)+'px;width:'+tw+'px;height:'+th+'px;clip-path:polygon('+poly+')';
}

// Project the physical key face into the accessible DOM control layer.
function place(device,index,obj,z,ww,hh){
 const {buttons,camera,w,h,v}=device;
 const el=buttons[index],points=[];
 for(const [u,t] of [[-1,1],[1,1],[1,-1],[-1,-1]]){
   v.set(ww*.49*u,hh*.49*t,z).applyMatrix4(obj.matrixWorld).project(camera);
   points.push([(v.x+1)*w/2,(1-v.y)*h/2]);
 }
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),left=Math.min(...xs),top=Math.min(...ys),bw=Math.max(...xs)-left,bh=Math.max(...ys)-top;
 if(index<12)return placeKey(el,points,{left,top,bw,bh});
 // Keep the dial's touch area stationary when its knurled knob rotates.
 const diameter=Math.max(44,ww*w/(camera.right-camera.left)*1.12);
 placeRound(el,diameter,left+bw/2,top+bh/2);
}

function projectKeys(device){
 const {keys,dial,stick,sensor}=device.rig;
 keys.forEach(({g,w,h,frosted},i)=>place(device,i,g,frosted?.19:.16,w,h));
 place(device,12,dial.g,.48,.926,.926);
 place(device,13,stick.g,.39,.86,.86);
 place(device,14,sensor,.066,.684,.684);
}

function boardAngles({lift,pose}){
 if(lift)return {yaw:.105,pitch:-.783};
 return {yaw:[0,-.132,.121][pose]??0,pitch:[-.372,-.26,-.474][pose]??-.372};
}

function poseBoard(state,frame){
 const {x,y,opts}=state;
 const {ease,ambient,interactive,t}=frame;
 const dragX=interactive?x:0,dragY=interactive?y:0;
 const side=state.w<356?.31:.91;
 const {yaw,pitch}=boardAngles(opts);
 const wave=ambient?Math.sin(t*.78):0;
 state.az=ease(state.az,side*(yaw+dragX*.07+.036*wave),9.3);
 state.pitch=ease(state.pitch,pitch+dragY*.112+.048*wave,8.75);
 state.roll=ease(state.roll,dragX*.174+(ambient?.081*Math.cos(t*.78):0),8.8);
 state.lift=ease(state.lift,opts.lift?1:0,7.2);
 state.angle=ease(state.angle,state.dest,18);
}

function moveDeck(state,frame){
 poseBoard(state,frame);
 const {pitch,roll,az,lift,opts}=state;
 const {deck,ground}=state.rig;
 deck.rotation.set(pitch,roll,az,'XYZ');
 deck.position.set(0,.034-lift*.365+(frame.ambient?.041*Math.sin(frame.t*.85):0),0);
 deck.scale.setScalar((1-.076*lift)*(state.w<356?.985:1));
 ground.position.y=-2.63+.25*lift;
 ground.material.opacity=opts.bold?.59:.28;
}

function lightPanel(state,{ambient,t}){
 const {opts,activeKeys}=state;
 const {bulbs,shell,spot,stick}=state.rig;
 bulbs.forEach((b,i)=>{
  const u=b.material.uniforms;
  u.tint.value=i===opts.mode?(opts.bold?blue:on):off;
  u.led.value=i===opts.mode?.225:0;
 });
 tintShell(shell,opts,activeKeys.size>0||ambient);
 spot.material.uniforms.led.value=opts.hovered===14||opts.lift?.58:0;
 stick.rim.material.uniforms.led.value=opts.hovered===13?.46:ambient?.11+.1*Math.sin(t*1.66):0;
 stick.dot.material.uniforms.led.value=activeKeys.has(13)?.36:0;
}

function tintShell(shell,opts,lit){
 const shellColor=shell.material.uniforms.tint.value;
 shellColor.copy(opts.bold?soft:idle);
 if(!opts.bold&&!lit&&!opts.touched&&opts.hovered<0)return;
 const selection=opts.hovered>=0&&opts.hovered<4?opts.hovered:opts.selected;
 shellColor.lerp(hues[selection+12],opts.bold?.16:.038);
}

function lightCap(key,i,frame,held,over,opts){
 const {ambient,t,ease}=frame;
 const {shadowGlow,cap}=key;
 const u=cap.material.uniforms;
 const wave=ambient?(.5+.5*Math.sin(t*1.5-i*1.03))**3:0;
 const normal=opts.selected===i?.93:opts.bold?.27:0;
 const brightness=held?1:over?.89:Math.max(normal,wave*.89);
 u.tint.value=hues[i+(opts.bold?12:0)];
 u.led.value=ease(u.led.value,brightness,held?42:11.5);
 u.accent.value=over?.15:0;
 shadowGlow.material.color.set((opts.bold?vivid:quiet)[i]);
 shadowGlow.material.opacity=.55*u.led.value;
}

function moveCap(state,key,i,frame){
 const {g,switchParts,row,cap,shadow,shadowGlow,frosted}=key;
 const {lift,activeKeys,opts}=state;
 const held=activeKeys.has(i),over=opts.hovered===i;
 const float=lift*(.91+(3-row)*.115);
 const z=.189+float+(held?-.114:(over&&frame.interactive)?.034:0);
 g.position.z=frame.ease(g.position.z,z,held?55:24);
 switchParts.position.z=-.073+Math.min(0,g.position.z-.189);
 shadow.material.opacity=(.73-.32*lift)*(held?1.18:1);
 shadow.position.y=(1.5-row)-.11-.16*lift;
 if(frosted)return lightCap(key,i,frame,held,over,opts);
 shadowGlow.material.opacity=0;
 cap.material.uniforms.led.value=over?.018:0;
 cap.material.uniforms.accent.value=held?.19:0;
}

function moveControls(state,{ease}){
 const {keys,dial,stick}=state.rig;
 const rise=Math.max(0,keys[8].g.position.z-.189,keys[9].g.position.z-.189);
 dial.g.rotation.z=-state.angle;
 dial.g.position.z=.131+rise*1.12-(state.activeKeys.has(12)?.062:0);
 state.sx=ease(state.sx,state.dx,23);
 state.sy=ease(state.sy,state.dy,23);
 const {sx,sy}=state;
 stick.g.rotation.set(-sy*.26,sx*.26,0);
 stick.g.position.set(1.5+sx*.094,1.48+sy*.094,.102+rise*1.11-(state.activeKeys.has(13)?.05:0));
}

class Keyboard {
 scene=new T.Scene();
 camera=new T.OrthographicCamera(-3.6,3.6,3.6,-3.6,.1,35);
 v=new T.Vector3();
 activeKeys=new Set();
 opts={};
 frame=0;
 hold=0;
 last=0;
 lift=0;
 sx=0;
 sy=0;
 dx=0;
 dy=0;
 visible=!document.hidden;
 lost=false;

 constructor(host,buttons,renderer){
  this.host=host;
  this.buttons=buttons;
  this.renderer=renderer;
  this.camera.position.set(0,0,14);
  this.rig=buildRig(this.scene);
  this.resetPose();
  this.watch();
  this.size();
  this.markSensor();
  document.fonts.ready.then(()=>this.stampKeys());
 }

 watch(){
  const panel=document.getElementById('panel');
  new ResizeObserver(this.size).observe(this.host);
  new MutationObserver(this.visibility).observe(panel,{attributeFilter:['open']});
  document.addEventListener('visibilitychange',this.visibility);
  this.renderer.domElement.addEventListener('webglcontextlost',()=>this.useFallback(true));
  this.renderer.domElement.addEventListener('webglcontextrestored',()=>this.useFallback(false));
 }

 useFallback(lost){
  this.lost=lost;
  this.host.classList.toggle('flat',lost);
  if(lost)this.buttons.forEach(b=>b.removeAttribute('style'));
  else this.size();
 }

 visibility=()=>{
  this.visible=!document.hidden&&!document.getElementById('panel').open;
  if(this.visible)this.requestDraw(450);
  else{cancelAnimationFrame(this.frame);this.frame=0}
 };

 markSensor(){
  const img=new Image();
  img.addEventListener('load',()=>{
   stamp(this.rig.spot,painted(512,512,ctx=>ctx.drawImage(img,16,16,480,480)));
   this.requestDraw(480);
  },{once:true});
  img.src=ART.paperMark;
 }

 stampKeys(){
  stamp(this.rig.panel,layerMark());
  this.rig.keys.forEach(({cap,legend,wide})=>stamp(cap,commandMark(legend,wide)));
  this.requestDraw(450);
 }

 resetPose(){
  this.az=this.roll=this.x=this.y=this.dest=this.angle=0;
  this.pitch=-.365;
 }

 size=()=>{
  const {host,renderer,camera}=this;
  const w=this.w=host.clientWidth,h=this.h=host.clientHeight;
  if(!w||!h||this.lost)return;
  renderer.setPixelRatio(Math.min(devicePixelRatio*1.15,2.2,1480/w));
  renderer.setSize(w,h,false);
  const field=Math.max(w<356?6.06:6.41,(w<356?5.75:6.03)*w/h);
  camera.left=-field*.5;camera.right=field*.5;
  camera.top=field*h/w*.5;camera.bottom=-camera.top;
  camera.updateProjectionMatrix();
  this.requestDraw(450);
 };

 requestDraw(ms=0){
  this.hold=Math.max(this.hold,performance.now()+ms);
  if(this.frame||this.lost||!this.visible||this.host.closest('[hidden]'))return;
  this.frame=requestAnimationFrame(this.render);
 }

 timing(ms){
  const dt=Math.min(.09,Math.max(.001,(ms-this.last)*.001||.033));
  this.last=ms;
  const {motion}=this.opts;
  const still=motion==='still';
  const ease=(a,b,d)=>still?b:a+(b-a)*(1-Math.exp(-dt*d));
  return {ease,still,ambient:motion==='ambient',interactive:motion==='play',t:ms*.001};
 }

 render=ms=>{
  this.frame=0;
  if(!this.opts.items||!this.w||!this.h||!this.visible||this.lost)return;
  const frame=this.timing(ms);
  moveDeck(this,frame);
  lightPanel(this,frame);
  this.rig.keys.forEach((key,i)=>moveCap(this,key,i,frame));
  moveControls(this,frame);
  this.renderer.render(this.scene,this.camera);
  projectKeys(this);
  if(frame.ambient||(!frame.still&&ms<this.hold))this.requestDraw();
 };

 update(data,reset=false){
  if(reset)this.resetPose();
  const k=data.items[data.hovered]||data.items[data.selected];
  this.host.dataset.display=k.screen||k.name;
  this.opts=data;
  this.requestDraw(940);
 }

 touch(i,pressed){
  if(pressed)this.activeKeys.add(i);else this.activeKeys.delete(i);
  this.requestDraw(610);
 }

 aim(x,y){
  this.x=x;this.y=y;
  if(this.opts.motion==='play')this.requestDraw(560);
 }

 turn(delta){
  this.dest+=delta;
  this.requestDraw(660);
 }

 tilt(x,y){
  this.dx=x;this.dy=y;
  this.requestDraw(610);
 }
}

export function createDevice(host,buttons){
 const canvas=host.querySelector('canvas');
 let renderer;
 try{
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 }catch{
  host.classList.add('flat');
  const update=v=>{host.dataset.display=v.items[v.selected].name};
  const idle=()=>{};
  return {update,touch:idle,aim:idle,turn:idle,tilt:idle};
 }
 return new Keyboard(host,buttons,renderer);
}
