import {test} from 'node:test';
import assert from 'node:assert/strict';
import {angle,byKey,quarter,destination,pick,sequence,settle,slice} from './turns.js';
import {makePlayer} from './puzzle-player.js';
import {home} from '../../../packages/brand-kit/cube.ts';

function project(x,y,z,fit=1){
 const a=x*Math.cos(home.yaw)+z*Math.sin(home.yaw);
 const b=-x*Math.sin(home.yaw)+z*Math.cos(home.yaw);
 const h=y*Math.cos(home.pitch)-b*Math.sin(home.pitch);
 const w=12.26-y*Math.sin(home.pitch)-b*Math.cos(home.pitch);
 return [(1.01+a*5.378*fit/w)/2,(1-.1*fit-h*5.378*fit*1480/1400/w)/2];
}
test('Each of the 27 visible squares turns the row and column under the finger',()=>{
 for(const x of [-1,0,1])for(const y of [-1,0,1]){
  const front=pick(home,...project(x,y,1.5));
  assert.deepEqual(slice(front,false),[1,y,1]);
  assert.deepEqual(slice(front,true),[0,x,1]);
  const side=pick(home,...project(1.5,y,x));
  assert.deepEqual(slice(side,false),[1,y,1]);
  assert.deepEqual(slice(side,true),[2,x,-1]);
  const top=pick(home,...project(x,1.5,y));
  assert.deepEqual(slice(top,false),[2,y,-1]);
  assert.deepEqual(slice(top,true),[0,x,1]);
 }
 assert.equal(pick(home,0,.99),null);
});
test('A press during a fitted turn uses the camera from the last visible frame',()=>{
 let fit=.82;
 const player=makePlayer({draw:()=>fit},home,()=>false,()=>{},()=>{});
 player.visible=true;
 player.draw();
 const pos=project(.53,.53,1.5,fit);
 fit=1;
 const hit=pick(home,...pos,player.fit);
 assert.deepEqual(slice(hit,true),[0,1,1]);
 assert.deepEqual(slice(hit,false),[1,1,1]);
 player.draw();
 assert.equal(player.fit,1);
});
test('A slow nudge springs back. A deliberate drag or short flick locks onto a quarter turn',()=>{
 assert.equal(angle(36,100),1);
 assert.equal(angle(-1200,100),-quarter);
 assert.equal(destination(-23,-200,200),0);
 assert.equal(destination(-23,-550,200),-quarter);
 assert.equal(destination(-23,570,200),0);
 assert.equal(destination(40,0,200),quarter);
 assert.ok(Math.abs(settle(.7,quarter,5,.23)-quarter)<.01);
 assert.ok(Math.abs(settle(.12,0,0,.23))<.005);
});
function mockClock(){
 let frame=0,time=0;
 const jobs=new Map();
 globalThis.requestAnimationFrame=cb=>{jobs.set(++frame,cb);return frame};
 globalThis.cancelAnimationFrame=id=>jobs.delete(id);
 function tick(n=1){
  for(let i=0;i<n;i++){
   time+=25;
   const batch=Array.from(jobs.values());jobs.clear();batch.forEach(f=>f(time));
  }
 }
 return {jobs,tick};
}
function mock(){
 const {jobs,tick}=mockClock();
 const moves=[],frames=[],reports=[];
 let calm=false;
 const cube={
  finish(m){moves.push(m)},solve(){moves.length=0},
  get solved(){return !moves.length},
  draw(view,move){frames.push(move?.slice())}
 };
 const game=makePlayer(cube,home,()=>calm,(...args)=>reports.push(args),()=>{});
 return {game,tick,moves,frames,reports,jobs,reduce(){calm=true;game.quiet()}};
}
test('A visible cube turns actual layers and reverses the moves, then stops',()=>{
 const {game,tick,moves,frames,jobs}=mock();
 game.show(true);tick(127);
 assert.deepEqual(moves,sequence);
 for(let i=0;i<4;i++){
  const [x,y,d]=moves[i];assert.deepEqual(moves.at(-1-i),[x,y,-d]);
 }
 assert.ok(frames.some(m=>m&&Math.abs(m[2])>.2&&Math.abs(m[2])<1.2));
 game.show(false);game.show(true);tick(5);assert.equal(moves.length,8);
 assert.equal(jobs.size,0);
});
test('Pause and hiding the page freeze a part-turn. Resuming completes it',()=>{
 const {game,tick,moves,frames}=mock();
 game.show(true);tick(9);game.play();
 const last=frames.length;
 tick(30);assert.equal(frames.length,last);assert.equal(moves.length,0);
 game.play();tick(3);game.show(false);const count=frames.length;
 tick(28);assert.equal(frames.length,count);
 game.show(true);tick(150);assert.deepEqual(moves,sequence);
});
test('Picking up the cube interrupts playback. A cancelled drag commits no turn',()=>{
 const {game,tick,frames,moves}=mock();
 game.show(true);tick(2);game.take();
 game.follow([0,-1,.84]);assert.deepEqual(frames.at(-1),[0,-1,.84]);
 game.place([0,-1,0],0);tick(24);assert.equal(moves.length,0);
 game.follow([1,1,.83]);game.place([1,1,quarter],6);tick(16);
 assert.deepEqual(moves,[[1,1,quarter]]);
 game.reset();assert.equal(moves.length,0);
});
test('Rapid presses each count once and a reset never replays an old turn',()=>{
 const {game,tick,moves}=mock();
 game.show(true);game.reset();game.tap();game.tap();game.step(byKey.ArrowDown);tick(21);
 assert.deepEqual(moves,[...sequence.slice(0,2),byKey.ArrowDown]);
 game.tap();game.reset();tick(50);assert.deepEqual(moves,[]);
});
test('Still mode stops autoplay, keeps direct changes and schedules no frames',()=>{
 const next=mock();next.game.show(true);next.tick(18);next.reduce();
 assert.deepEqual(next.moves,[]);next.game.play();next.game.tap();next.tick(2);
 assert.deepEqual(next.moves,[sequence[0]]);
 assert.equal(next.jobs.size,0);
});

test('The small preview sleeps behind a dialog and restarts only on request',()=>{
 const {game,tick,jobs,frames,moves}=mock();
 game.show(true);tick(3);game.show(false);
 const count=frames.length;
 tick(12);
 assert.equal(frames.length,count);
 assert.equal(jobs.size,0);
 game.show(true);tick(140);game.show(false);game.show(true);
 assert.deepEqual(moves,sequence);
 assert.equal(jobs.size,0);
 game.play();tick(130);
 assert.deepEqual(moves,sequence);
 assert.equal(jobs.size,0);
});
