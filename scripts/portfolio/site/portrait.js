import {setPick} from './choice.js';
import {fitCube,home,loadCube,releaseCube} from './cube-model.js';
const names=['Tiles','ASCII','Glass','Words','Dots','Lights'];
const materials=[
 'I used a grid of small coloured tiles to draw my portrait.',
 'Letters and punctuation draw the light and shade.',
 'Light catches the edges of the glass as you turn the cube.',
 'The words form the light and dark areas of the portrait.',
 'The dots change size to show light and shade.',
 'Blue and orange lights pick out my face.'
];
const sq=Math.PI/2,turn=sq*4;
const nearest=(yaw,from)=>yaw+turn*Math.round((from-yaw)/turn);
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b);
function portraitMarkup(){
 return `<div class="gs-portrait">
  <div class="gs-sculpture">
    <div class="gs-flat"><img alt="" src="${ART.cube}" draggable="false"></div>
    <canvas width="740" height="700" aria-hidden="true"></canvas>
  </div>
  <div class="gs-sides" data-choice role="group" aria-label="Portrait style">
  ${names.map((s,i)=>`<button data-face="${i}" aria-pressed="${!i}">${s}</button>`).join('')}
  </div>
 </div>`;
}

function sideAfterDrag(n,dx,dy,width){
 if(Math.hypot(dx,dy)<6)return (n+1)%names.length;
 if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>20){
  if(dy>0)return n===5?0:4;
  return n===4?0:5;
 }
 if(Math.abs(dx)<12)return n;
 const origin=n>3?0:n;
 const count=clamp(Math.round(Math.abs(dx)*2/width),1,2);
 return (origin+Math.sign(-dx)*count+4)%4;
}

class Portrait {
 events=new AbortController();
 active=false;
 current=0;
 frame=0;
 pos={...home,twist:.2};

 constructor(root,reduced,note){
  this.canvas=root.querySelector('canvas');
  this.plate=this.canvas.parentNode;
  this.fallback=this.plate.querySelector('.gs-flat');
  this.choices=root.querySelector('[data-choice]');
  this.reduced=reduced;
  this.note=note;
  this.resize=new ResizeObserver(this.fit);
  this.resize.observe(this.canvas);
  this.listen(root,{signal:this.events.signal});
  this.load();
 }

 listen(root,opts){
  root.addEventListener('click',e=>{
   const b=e.target.closest('[data-face]');
   if(b)this.display(Number(b.dataset.face));
  },opts);
  this.canvas.addEventListener('webglcontextlost',this.fail,opts);
  this.canvas.addEventListener('pointerdown',this.grab,opts);
  this.canvas.addEventListener('pointermove',this.move,opts);
  for(const kind of ['pointerup','pointercancel','lostpointercapture'])this.canvas.addEventListener(kind,this.release,opts);
 }

 async load(){
  const {signal}=this.events;
  try{
   const cube=await loadCube(this.canvas,signal);
   if(signal.aborted)return;
   if(!cube)return this.fail();
   this.cube=cube;
   this.plate.classList.add('gs-live');
   if(this.active)this.resume();
  }catch{if(!signal.aborted)this.fail()}
 }

 fail=()=>{
  this.halt();
  this.cube=null;
  this.plate.classList.remove('gs-live');
  if(this.active)this.display(this.current,false);
 };

 halt(){
  if(this.frame)cancelAnimationFrame(this.frame);
  this.frame=0;
 }

 draw(){
  if(this.active&&this.cube)this.cube.draw(this.pos,[1,-1,this.pos.twist]);
 }

 fit=()=>{
  if(!this.active||!this.canvas.clientWidth)return;
  fitCube(this.canvas);
  this.draw();
 };

 updateLabel(n){
  setPick(this.choices,n);
  this.plate.setAttribute('aria-label',names[n]+' portrait of Jamie Scott Craik');
  this.plate.setAttribute('role','img');
  const img=this.fallback.firstElementChild;
  img.src=n===0?ART.cube:ART.sheet;
  img.style.top=(-100*[0,0,3,2,1,4][n])+'%';
  this.fallback.classList.toggle('gs-cropped',n>0);
  this.note((this.cube?'Drag or choose a side. ':'Choose a portrait. ')+materials[n]);
 }

 display(n,move=true){
  this.halt();
  this.current=n;
  this.updateLabel(n);
  const yaw=nearest(n<4?home.yaw-n*sq:-.15,this.pos.yaw);
  const pitch=n===4?1.12:n===5?-.95:home.pitch;
  const end={yaw,pitch,twist:n?0:.2};
  if(move&&!this.reduced()&&this.cube&&this.active)return this.animate(end);
  this.pos=end;
  this.draw();
 }

 animate(end){
  const start={...this.pos},t0=performance.now();
  const duration=clamp(205+Math.hypot(end.yaw-start.yaw,end.pitch-start.pitch)*90,230,455);
  const tick=now=>{
   this.frame=0;
   if(!this.active)return;
   const t=this.reduced()?1:clamp((now-t0)/duration,0,1),s=1-(1-t)**3;
   for(const axis of ['yaw','pitch','twist'])this.pos[axis]=start[axis]+(end[axis]-start[axis])*s;
   this.draw();
   if(t<1)this.frame=requestAnimationFrame(tick);
  };
  this.frame=requestAnimationFrame(tick);
 }

 grab=e=>{
  if(this.hand||!this.cube||!e.isPrimary||e.button!==0)return;
  if(e.isTrusted)this.canvas.setPointerCapture(e.pointerId);
  this.halt();
  this.hand={...this.pos,x:e.clientX,y:e.clientY,id:e.pointerId};
  this.canvas.classList.add('is-held');
 };

 move=e=>{
  const {hand,canvas}=this;
  if(e.pointerId!==hand?.id||this.reduced())return;
  const unit=3.4/Math.max(1,canvas.clientWidth);
  this.pos={yaw:hand.yaw+(e.clientX-hand.x)*unit,pitch:clamp(hand.pitch+(e.clientY-hand.y)*unit,-1.35,1.35),twist:0};
  this.draw();
 };

 release=e=>{
  const {hand,canvas,current}=this;
  if(e.pointerId!==hand?.id)return;
  this.hand=null;
  canvas.classList.remove('is-held');
  if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
  const n=e.type==='pointerup'?sideAfterDrag(current,e.clientX-hand.x,e.clientY-hand.y,canvas.clientWidth):current;
  this.display(n);
 };

 pause(){
  this.active=false;
  this.hand=null;
  this.canvas.classList.remove('is-held');
  this.halt();
 }

 resume(){
  this.active=true;
  this.fit();
  this.display(this.current,false);
 }

 dispose(){
  this.pause();
  this.events.abort();
  this.resize.disconnect();
  if(this.cube)releaseCube(this.canvas);
  this.cube=null;
 }
}

function bindPortrait(root,reduced,note){
 return new Portrait(root,reduced,note);
}
export {portraitMarkup,bindPortrait};
