function markHeader(link){
 const bar=link.closest('.mast-frame');
 const rect=link.getBoundingClientRect();
 const start=rect.left-bar.getBoundingClientRect().left;
 bar.style.setProperty('--trace-left',start+'px');
 bar.style.setProperty('--trace-width',rect.width+'px');
 return bar;
}

function finishTrace(event){
 if(['trace-rule','trace-edge'].includes(event.animationName))event.target.removeAttribute('data-trace');
}

function showTrace(node,button){
 const target=button?node:markHeader(node);
 target.setAttribute('data-trace',button?'button':'header');
 for(const anim of target.getAnimations({subtree:true})){
  if(anim.animationName==='trace-rule'||anim.animationName==='trace-edge')anim.currentTime=0;
 }
}

function invite(node,play){
 node.addEventListener('pointerenter',event=>{
  if(event.pointerType==='mouse'&&matchMedia('(hover:hover) and (pointer:fine)').matches)play(node);
 });
 node.addEventListener('focus',()=>{if(node.matches(':focus-visible'))play(node)});
 node.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.pointerType==='touch')play(node)});
}

function connect(targets,button,reduced,preview){
 let seen=false;
 const play=node=>{
  if(reduced()||document.hidden)return;
  seen=true;
  showTrace(node,button);
 };
 for(const node of targets)invite(node,play);
 if(!preview)return;
 const example=targets.find(a=>a.hasAttribute('aria-current'))||targets[0];
 if(!example)return;
 document.fonts.ready.then(()=>setTimeout(()=>{
  if(!seen&&example.getClientRects().length)play(example);
 },650));
}

export function bindLight(option,reduced){
 if(option==='off')return;
 document.addEventListener('animationend',finishTrace);
 document.addEventListener('animationcancel',finishTrace);
 // The comparison links demonstrate one effect on arrival. Normal visits wait for input.
 const links=[...document.querySelectorAll('#mast nav a')];
 const action=document.querySelector('.opening .links a[data-variant="default"],.bio .page-actions a[data-variant="default"][href^="mailto:"]');
 connect(links,false,reduced,option==='header');
 if(action&&CSS.supports('mask-composite','exclude'))connect([action],true,reduced,option==='button');
}
