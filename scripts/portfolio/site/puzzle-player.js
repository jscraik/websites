import {quarter,sequence,ease,settle} from './turns.js';

function describe([axis,layer,end]){
 if(!end)return 'Turn cancelled.';
 const position=[['Left','Middle','Right'],['Bottom','Middle','Top'],['Back','Middle','Front']][axis][layer+1];
 return position+' '+['column','row','face'][axis]+' turned a quarter turn.';
}

// One clock per cube. A turn is either a preview drag or a committed quarter turn.
class TurnPlayer {
 moving=null;
 queue=[];
 turn=null;
 frame=0;
 now=0;
 index=0;
 visible=false;
 paused=false;
 first=true;
 auto=false;
 gripped=false;

 constructor(cube,view,reduced,report,paint){
  Object.assign(this,{cube,view,reduced,report,paint});
 }

 draw(){
  if(this.visible)this.fit=this.cube.draw(this.view,this.turn||undefined);
 }

 get state(){
  if(this.gripped)return 'dragging';
  if(this.paused)return 'paused';
  if(!this.moving)return 'idle';
  return this.auto?'playing':'turning';
 }

 tell(notice=''){
  this.report(this.state,this.cube.solved,notice);
 }

 halt(){
  cancelAnimationFrame(this.frame);
  this.frame=this.now=0;
 }

 wake(){
  if(this.visible&&this.moving&&!this.paused&&!this.frame)this.frame=requestAnimationFrame(this.tick);
 }

 start(goal,start=0,speed=null){
  const [axis,layer,end]=goal;
  const duration=this.auto?300:speed===null?260:235;
  this.moving={goal,start,speed,end,duration,elapsed:0};
  this.turn=[axis,layer,start];
  this.tell();
  this.wake();
 }

 stopTurn(){
  const {moving,turn,auto}=this;
  if(moving&&!auto&&moving.goal[2])this.cube.finish(moving.goal);
  else if(turn&&(!moving||auto)&&Math.abs(turn[2])>=quarter/2)this.cube.finish(turn);
  this.turn=this.moving=null;
  this.auto=this.paused=this.gripped=false;
  this.queue=[];
  this.halt();
 }

 complete(){
  const {goal}=this.moving;
  if(goal[2])this.cube.finish(goal);
  this.moving=this.turn=null;
  if(this.queue.length)return this.start(this.queue.shift());
  this.auto=false;
  this.tell(this.cube.solved?'Portrait restored.':describe(goal));
 }

 tick=time=>{
  this.frame=0;
  const m=this.moving;
  if(!this.visible||!m||this.paused)return;
  m.elapsed+=this.now?Math.min(48,time-this.now):0;
  this.now=time;
  const t=Math.min(1,m.elapsed/m.duration);
  this.turn[2]=m.speed===null?m.start+(m.end-m.start)*ease(t):settle(m.start,m.end,m.speed,m.elapsed/1000);
  if(t===1)this.complete();
  this.draw();
  this.wake();
 };

 show(visible){
  this.visible=visible;
  if(!visible){
   if(this.gripped){this.turn=null;this.gripped=false;this.tell()}
   this.halt();
   return;
  }
  this.paint();
  this.draw();
  if(this.first&&!this.reduced())this.play();
  this.first=false;
  this.wake();
 }

 play(){
  if(this.reduced())return;
  if(this.auto){
   this.paused=!this.paused;
   if(this.paused)this.halt();else this.wake();
   return this.tell(this.paused?'Paused.':'Playing.');
  }
  this.stopTurn();
  this.index=0;
  this.cube.solve();
  this.auto=true;
  this.queue=sequence.slice();
  this.start(this.queue.shift());
  this.draw();
 }

 reset(){
  this.stopTurn();
  this.index=0;
  this.cube.solve();
  this.draw();
  this.tell('Portrait restored.');
 }

 quiet(){
  if(!this.reduced())return;
  if(this.auto)return this.reset();
  if(this.moving){this.halt();this.complete()}
  this.draw();
  this.tell();
 }

 step(move,start=0,speed=null){
  this.stopTurn();
  this.first=false;
  if(!this.reduced())return this.start(move,start,speed);
  if(move[2])this.cube.finish(move);
  this.draw();
  this.tell(this.cube.solved?'Portrait restored.':describe(move));
 }

 take(){
  this.stopTurn();
  this.first=false;
  this.draw();
  this.tell();
 }

 follow(move){
  this.gripped=true;
  this.turn=move;
  if(!this.reduced())this.draw();
  this.tell();
 }

 place(goal,speed){
  const start=this.turn?.[2]||0;
  this.turn=null;
  this.step(goal,start,speed);
 }

 tap(){
  this.step(sequence[this.index++%sequence.length]);
 }
}

export function makePlayer(cube,view,reduced,report,paint){
 return new TurnPlayer(cube,view,reduced,report,paint);
}
