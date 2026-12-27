import * as T from 'three';
import {buildRow,placeLink,poseKey} from './missing-model.js';

// The fitted height of a key is zero. A loose key is one travel unit above it.
function moveKey(key,dt,reduced){
 const raised=key.orange ? 1 : 0;
 const target=key.held ? -.105 : key.over ? (key.orange ? .08 : .12) : raised;
 const speed=key.held ? 52 : 25;
 const distance=key.height-target;
 const travel=key.velocity+speed*distance;
 const drag=Math.exp(-speed*dt);
 key.height=target+(distance+travel*dt)*drag;
 key.velocity=(key.velocity-speed*travel*dt)*drag;
 if(reduced){key.height=raised;key.velocity=0}
 if(key.orange)key.node.toggleAttribute('data-raised',key.height>.5);
 poseKey(key);
 return Math.abs(target-key.height)>.001||Math.abs(key.velocity)>.005;
}

function focusKey(key){
 if(!key.node.matches(':focus-visible'))return;
 key.over=true;
 key.height=key.orange ? .08 : .12;
 key.velocity=0;
}

function listen(key,wake,signal){
 const on=(kind,fn)=>key.node.addEventListener(kind,event=>{fn(event);wake()},{signal});
 const release=()=>{key.held=false};
 const clear=()=>{key.held=key.over=false};
 on('pointerenter',e=>{key.over=e.pointerType==='mouse'&&matchMedia('(hover:hover) and (pointer:fine)').matches});
 on('pointerdown',e=>{key.held=e.isPrimary&&e.button===0});
 on('pointerup',release);
 on('pointercancel',clear);
 on('pointerleave',clear);
 on('blur',clear);
 on('focus',()=>focusKey(key));
}

function drawLoop(row,renderer,reduced){
 let last=0,frame=0;
 const wake=()=>{if(!frame&&!document.hidden)frame=requestAnimationFrame(tick)};
 function tick(time){
  frame=0;
  const dt=Math.max(.001,Math.min(.032,(time-last)/1000));
  last=time;
  const still=reduced();
  const moving=row.keys.map(key=>moveKey(key,dt,still));
  renderer.render(row.scene,row.camera);
  if(!still&&moving.some(Boolean))wake();
 }
 const stop=()=>{cancelAnimationFrame(frame);frame=0};
 return {wake,stop};
}

function measure(row,renderer,host){
 const w=host.clientWidth;
 if(!w)return;
 renderer.setPixelRatio(Math.min(2.5,devicePixelRatio||1));
 renderer.setSize(w,host.clientHeight,false);
 row.keys.forEach(poseKey);
 renderer.render(row.scene,row.camera);
 if(!host.hasAttribute('data-live'))for(const key of row.keys)placeLink(key,row.camera);
 host.dataset.live='';
}

function watchRow(row,renderer,host,reduced){
 const events=new AbortController(),{signal}=events;
 const {wake,stop}=drawLoop(row,renderer,reduced);
 const observer=new ResizeObserver(()=>measure(row,renderer,host));
 const onMode=new MutationObserver(wake);
 onMode.observe(document.body,{attributeFilter:['data-motion']});
 for(const key of row.keys)listen(key,wake,signal);
 document.addEventListener('visibilitychange',wake,{signal});
 renderer.domElement.addEventListener('webglcontextlost',()=>{
  events.abort();observer.disconnect();onMode.disconnect();stop();
  delete host.dataset.live;
 },{signal});
 observer.observe(host);
}

export async function bringKeysToLife(host,reduced){
 if(matchMedia('(forced-colors:active)').matches)return;
 const canvas=host.querySelector('canvas');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!gl)return;
 try{
  await document.fonts.load('550 46px Geist');
  const row=buildRow([...host.querySelectorAll('a')]);
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  measure(row,renderer,host);
  watchRow(row,renderer,host,reduced);
 }catch{
  gl.getExtension('WEBGL_lose_context')?.loseContext();
 }
}
