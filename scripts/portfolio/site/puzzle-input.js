import {angle,byKey,destination,pick,slice} from './turns.js';
function selectedMove(layer,key){
 const [axis,initial,amount]=byKey[key];
 if(!layer)return [axis,initial,amount];
 return [axis,axis===1?2-layer:layer-2,amount];
}

function ignoresPuzzle(e){
 return e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey;
}

class PuzzleInput {
 constructor(button,view,game){
  Object.assign(this,{button,view,game});
  this.canvas=button.querySelector('canvas');
  this.cancel();
 }

 cancel=()=>{
  this.hand=null;
  this.suppress=false;
  this.layer=0;
 };

 begin=(e)=>{
  if(e.button!==0||!e.isPrimary||this.hand)return;
  this.suppress=false;
  const r=this.canvas.getBoundingClientRect();
  const hit=pick(this.view,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,this.game.fit);
  if(!hit)return;
  if(e.isTrusted)this.button.setPointerCapture(e.pointerId);
  this.hand={hit,id:e.pointerId,x:e.clientX,y:e.clientY,width:r.width,t:e.timeStamp,dist:0,velocity:0};
  this.game.take();
 };

 velocity=(delta,time)=>{
  const ms=time-this.hand.t;
  if(ms>0&&delta!==this.hand.dist){
   this.hand.velocity=(delta-this.hand.dist)*1000/Math.max(ms,8);
   this.hand.t=time;
  }
  this.hand.dist=delta;
 };

 move=(e)=>{
  if(this.hand?.id!==e.pointerId)return;
  const x=e.clientX-this.hand.x,y=e.clientY-this.hand.y;
  if(!this.hand.part){
   if(Math.hypot(x,y)<6)return;
   this.hand.vertical=Math.abs(y)>Math.abs(x);
   this.hand.part=slice(this.hand.hit,this.hand.vertical);
  }
  const [axis,layer,sign]=this.hand.part;
  this.velocity(sign*(this.hand.vertical?y:x),e.timeStamp);
  this.game.follow([axis,layer,angle(this.hand.dist,this.hand.width)]);
 };

 finish=(e)=>{
  if(this.hand?.id!==e.pointerId)return;
  const cancelled=e.type!=='pointerup';
  if(!cancelled)this.move(e);
  const h=this.hand;this.hand=null;
  if(this.button.hasPointerCapture(e.pointerId))this.button.releasePointerCapture(e.pointerId);
  this.suppress=cancelled||!!h.part;
  if(!h.part)return;
  const speed=cancelled||e.timeStamp-h.t>90?0:h.velocity;
  const end=cancelled?0:destination(h.dist,speed,h.width);
  this.game.place([h.part[0],h.part[1],end],speed/(.36*h.width));
 };

 press=(e)=>{
  if(!this.suppress||e.detail===0)this.game.tap();
  this.suppress=false;
 };

 keys=(e)=>{
  if(this.hand||ignoresPuzzle(e))return;
  if(/^[123]$/.test(e.key)){
   this.layer=Number(e.key);
   this.button.closest('figure').querySelector('[role=status]').textContent='Layer '+this.layer+' selected. Use an arrow to turn.';
   return;
  }
  if(!Object.hasOwn(byKey,e.key)&&e.key!=='Home')return;
  e.preventDefault();
  if(e.repeat)return;
  if(e.key==='Home'){this.layer=0;this.game.reset();return}
  this.game.step(selectedMove(this.layer,e.key));
 };
}

export function wirePuzzle(button,view,game,signal){
 const {begin,move,finish,press,keys,cancel}=new PuzzleInput(button,view,game);
 const opts={signal};
 button.addEventListener('pointerdown',begin,opts);
 button.addEventListener('pointermove',move,opts);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,finish,opts);
 button.addEventListener('click',press,opts);
 button.addEventListener('keydown',keys,opts);
 return cancel;
}
