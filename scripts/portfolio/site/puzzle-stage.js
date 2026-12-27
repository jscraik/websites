import {fitCube,home,loadCube,releaseCube} from './cube-model.js';
import {makePlayer} from './puzzle-player.js';

function watchPage(stage,change,signal){
 const dialog=document.getElementById('panel');
 const mode=new MutationObserver(change);
 mode.observe(dialog,{attributeFilter:['open','hidden'],subtree:true});
 mode.observe(document.body,{attributeFilter:['data-motion']});
 mode.observe(document.getElementById('reading'),{attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',change,{signal});
 signal.addEventListener('abort',()=>mode.disconnect());
 return ()=>!document.hidden&&dialog.open===dialog.contains(stage)&&!stage.closest('[hidden]');
}

// A hidden tab, the keyboard or a covering dialog should cost no frames.
function watchVisibility(stage,threshold,change,signal){
 let visible=false;
 const update=()=>change(visible&&onPage());
 const onPage=watchPage(stage,update,signal);
 const seen=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting&&entry.intersectionRatio>=threshold;
  update();
 },{threshold:[0,threshold]});
 seen.observe(stage);
 signal.addEventListener('abort',()=>seen.disconnect());
}

function attachCanvas(canvas,player,signal){
 const size=new ResizeObserver(()=>{fitCube(canvas);player.draw()});
 size.observe(canvas);
 signal.addEventListener('abort',()=>{
  size.disconnect();
  player.stopTurn();
  releaseCube(canvas);
 });
}

async function loadPlayer(options,signal){
 const {canvas,reduced,report}=options;
 const cube=await loadCube(canvas,signal);
 if(signal.aborted||!cube)return null;
 const player=makePlayer(cube,home,reduced,report,()=>fitCube(canvas));
 attachCanvas(canvas,player,signal);
 options.ready(player,signal);
 return player;
}

class PuzzleSession {
 constructor(options,signal,fallback){
  Object.assign(this,{options,signal,fallback});
 }

 async start(){
  this.loading=true;
  try{
   this.player=await loadPlayer(this.options,this.signal);
   if(this.signal.aborted)return;
   if(!this.player)return this.fallback();
   this.sync(this.visible);
  }catch{
   if(!this.signal.aborted)this.fallback();
  }
 }

 sync=shown=>{
  const {player,options}=this;
  this.visible=shown;
  if(!player){
   if(shown&&!this.loading&&(!options.preview||!options.reduced()))this.start();
   return;
  }
  options.beforeShow?.(shown);
  player.quiet();
  player.show(shown);
 };
}

export function watchPuzzle(stage,options){
 const events=new AbortController(),{signal}=events;
 const fallback=()=>{events.abort();options.fail()};
 const {sync}=new PuzzleSession(options,signal,fallback);
 options.canvas.addEventListener('webglcontextlost',fallback,{signal});
 watchVisibility(stage,options.preview ? .55 : .32,sync,signal);
 return ()=>events.abort();
}
