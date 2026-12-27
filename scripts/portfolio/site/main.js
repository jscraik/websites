import {firstVisibleAction,focusControl} from './focus.js';
import {bindLight} from './light-study.js';

import {previewCube} from './cube-preview.js';
import {bindPuzzle} from './puzzle.js';
import {projectMarkup} from './classic.js';
import {work,contact,socials} from './projects-data.js';
import {demoPage,bindDemo,activate} from './projects.js';
import {studyMarkup,bindStudy} from './guide.js';
let createDevice;
import {mountControls,mountInspector,setPick} from './kit-live.tsx';
import {deskMarkup,keyboardFor,applySample} from './board.js';
globalThis.ART=PORTFOLIO_ART;
const get=id=>document.getElementById(id),section=get('stage'),panel=get('panel'),rig=get('rig'),pads=get('pads'),heading=get('panel-type'),body=get('panel-body');
const params=new URLSearchParams(location.search),rm=matchMedia('(prefers-reduced-motion: reduce)');
const reading=get('reading'),viewport=get('viewport');
const depth=document.body.dataset.root;
const toPage=path=>globalThis.STUDY_LINKS?.[path]??depth+path.slice(1)+(location.protocol==='file:'?'index.html':'');
const currentPath=document.body.dataset.path;
// The page chooses the keyboard. Comparison parameters from earlier previews are inert.
const layout=keyboardFor(currentPath);
const {role,subject,initial}=layout;
const projects=role==='Projects',mode=projects?2:0;
const returnLabel=currentPath==='/demos/skillsbar/'?'Back to demo':'Back to study';
let closeProject=null,cleanPanel=null,cleanBoard=null,opener=null,panelTrigger=null;
let device=null,unpacked=params.get('keyboard')==='open',previousScroll=0;
let selection=initial,hover=-1,lift=false,bold=params.get('tone')==='bold',motion=['still','ambient','play'].includes(params.get('motion'))?params.get('motion'):'play';
let keyItems=[],drag=null,delayed=0,touched=false,wheel=0;
const reduced=()=>rm.matches||motion==='still';
const codes=['A','S','D','F','X','','','','[',']','V','','','',''];
const boardKeys=Array.from({length:15},(_,i)=>{
 const key=document.createElement('button');
 key.type='button';key.className='pad';key.dataset.index=i;
 key.dataset.plain=i===12?'Rotary control with press and drag.':i===13?'Directional joystick with press and drag.':'Hit area projected onto a physical key in the grid.';
 pads.append(key);return key;
});
mountControls(get('instrument'));
const inline=reading.querySelector('[data-inline]');
if(inline){
 mountControls(reading);
 const controller=new AbortController();
 activate(inline,work[Number(inline.dataset.inline)],controller.signal);
 const pair=reading.querySelector('.case-results');
 reading.querySelector('.compare-head').addEventListener('click',e=>{
   const key=e.target.closest('button[data-compare]');
   if(!key)return;
   pair.dataset.display=key.dataset.compare;
   Array.from(pair.children).forEach((item,i)=>item.hidden=key.dataset.compare!=='0'&&(+key.dataset.compare)!==(i+1));
 });
}
if(get('action-title'))mountInspector(document.querySelector('.full-demo'));
document.body.classList.add('enhanced');
function remember(url){
 try{history.replaceState(history.state,'',url)}catch(e){if(location.protocol!=='file:')throw e}
}
function appearance(){
 const theme=bold?'dark':'light';
 if(document.documentElement.dataset.theme!==theme){
  document.documentElement.dataset.theme=theme;
  document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.body).backgroundColor;
 }
 document.body.dataset.tone=bold?'bold':'quiet';
 const nextMotion=reduced()?'still':motion;
 if(document.body.dataset.motion!==nextMotion)document.body.dataset.motion=nextMotion;
}
appearance();
bindLight(params.get('beam'),reduced);
const returnKeys=reading.querySelector('.return-keys');
if(returnKeys){
 // Keep the three native links usable while the 3D enhancement loads.
 const enhance=()=>{
  returnKeys.removeEventListener('pointerenter',enhance);
  returnKeys.removeEventListener('focusin',enhance);
  import('./missing.js').then(({bringKeysToLife})=>bringKeysToLife(returnKeys,reduced))
   .catch(()=>get('status').textContent='The 3D preview is unavailable. The links still work.');
 };
 returnKeys.addEventListener('pointerenter',enhance);
 returnKeys.addEventListener('focusin',enhance);
}
const puzzle=reading.querySelector('[data-puzzle]');
if(puzzle)bindPuzzle(puzzle,reduced);
const miniature=reading.querySelector('.gs-mini .gs-voice');
if(miniature)previewCube(miniature,reduced);
function setLink(a){
 const dest=new URL(a.dataset.route?toPage(a.dataset.route):a.getAttribute('href'),location.href);
 if(!globalThis.STUDY_LINKS&&dest.protocol!=='file:')dest.pathname=dest.pathname.replace(/index\.html$/,'');
 for(const key of ['tone','motion','beam']){
   const setting=new URL(location.href).searchParams.get(key);
   if(setting&&(key!=='beam'||setting==='off'))dest.searchParams.set(key,setting);
   else dest.searchParams.delete(key);
 }
 a.href=dest.href;
}
function keepOptions(){
 for(const a of document.querySelectorAll('a[data-internal]'))setLink(a);
}
const button=(text,act,cls='link')=>'<button type="button" data-ui="'+(cls==='go'?'default':'link')+'" data-act="'+act+'">'+text+'</button>';
const link=(url,text,label='')=>'<a class="link" href="'+url+'" rel="noreferrer"'+(label?' aria-label="'+label+'"':'')+'>'+text+'</a>';
const routeLink=(url,text,label='')=>{
 const a=document.createElement('a');
 a.className='link';a.dataset.internal='';a.dataset.route=url;a.href=toPage(url);
 if(label)a.setAttribute('aria-label',label);
 a.textContent=text;
 setLink(a);return a.outerHTML;
};
const number=n=>String(n+1).padStart(2,'0');
function allProjects(){
 return '<div class="listing">'+work.map((w,i)=>'<button data-ui="outline" data-more data-act="project-'+i+'">'+w.name+'</button>').join('')+'</div><div class="links">'+routeLink('/proof/','All work and evidence')+'</div>'
}
function displayKeyboard(){
 document.body.toggleAttribute('data-desk',unpacked);
 document.body.dataset.mode=unpacked?role.toLowerCase():'portfolio';
 const switcher=get('keyboard-switch');
 switcher.setAttribute('aria-expanded',String(unpacked));
 switcher.title=unpacked?'Put keyboard away':projects?'Browse projects with the keyboard':'Control '+work[subject].name+' with the keyboard';
 get('instrument').hidden=section.hidden=!unpacked;
 get('end').hidden=reading.hidden=unpacked;
 const contactLink=get('mast').querySelector('a[href="#contact"]');
 if(contactLink)contactLink.onclick=unpacked?e=>{e.preventDefault();show('contact',0,contactLink)}:null;
 keepOptions();
}
function deskUrl(){
 const url=new URL(location);
 if(unpacked)url.searchParams.set('keyboard','open');
 else url.searchParams.delete('keyboard');
 url.searchParams.delete('keys');
 url.searchParams.delete('subject');
 if(url.href!==location.href)remember(url);
}
function openDesk(){
 if(!device)device=createDevice(rig,boardKeys);
 selection=initial;
 section.innerHTML=projects?projectMarkup(layout,selection,button,routeLink):deskMarkup(layout,selection,button,returnLabel);
 cleanBoard=mountControls(section);
 viewport.scrollTop=0;
 window.scrollTo({top:0,behavior:'instant'});
 updateKeys(true);
 get('status').textContent=role+'. '+(projects?get('hint').textContent:section.querySelector('.board-how').textContent);
 get('fold').focus({preventScroll:true});
}
function closeDesk(){
 if(drag)clearTimeout(drag.timer);
 drag=null;
 device.tilt(0,0);device.aim(0,0);
 device.update({items:keyItems,selected:selection,hovered:-1,label:'Keyboard',pose:0,bold,lift:false,motion:'still',mode});
 cleanBoard?.();cleanBoard=null;
 section.replaceChildren();
 get('status').textContent='';
 const target=opener||get('keyboard-switch');
 target.focus({preventScroll:true});
 window.scrollTo({top:previousScroll,behavior:'instant'});
}
let loading=false;
async function toggleDesk(trigger){
 if(loading)return;
 if(!createDevice){
  loading=true;
  const control=get('keyboard-switch');
  control.setAttribute('aria-busy','true');
  try{
   ({createDevice}=await import('./device.js'));
  }catch{
   get('status').textContent='The keyboard could not load. Use the page links instead.';
   return;
  }finally{
   loading=false;
   control.removeAttribute('aria-busy');
  }
  if(panel.open)return;
 }
 if(!unpacked){opener=trigger||get('keyboard-switch');previousScroll=scrollY}
 unpacked=!unpacked;
 hover=-1;lift=touched=false;wheel=delayed=0;
 deskUrl();
 displayKeyboard();
 if(unpacked)openDesk();else closeDesk();
}
get('keyboard-switch').onclick=e=>toggleDesk(e.currentTarget);
get('fold').onclick=()=>toggleDesk();

function keyLayout(){
 const selected=projects?work[selection]:work[subject];
 const open=projects?'Open '+selected.name:selected.action;
 const layers=projects?(selected.path?'Read '+selected.name+' case study':'Explore the guide'):returnLabel;
 const row=layout.keys.map((screen,i)=>({name:projects?work[i].key:screen,screen}));
 return [...row,
  {name:'Work',screen:'Browse all work',action:'work'},{name:'Open',screen:open,action:'go'},
  {name:'Reset',screen:'Reset this view',action:'reset'},{name:projects?'Read':'Back',screen:layers,action:'layers'},
  {name:'Previous',screen:'Previous item',action:'prev'},{name:'Next',screen:'Next item',action:'next'},
  {name:'Contact',screen:'Get in touch',action:'contact'},{name:'Settings',screen:'Colour and motion',action:'settings'},
  {name:'Dial',screen:'Dial · '+open,action:'go'},{name:'Stick',screen:'Joystick · Flick in four directions or tap for help',action:'help'},
  {name:'Touch',screen:lift?'Seat the keys':'Lift the keys',action:'lift'}
 ].map((item,i)=>({...item,code:codes[i]}));
}
function labelKey(item,i){
 const b=boardKeys[i],name=item.screen;
 b.setAttribute('aria-label',(item.code?item.code+' · ':'')+name);
 b.title=name;b.textContent=i<4?(item.code+' · '+item.name):i===10?'Contact':item.name;
 if(item.code)b.setAttribute('aria-keyshortcuts',item.code);
 if(i<4)b.setAttribute('aria-pressed',String(i===selection));
 if(i===14)b.setAttribute('aria-pressed',String(lift));
}
function controlHint(){
 if(touched)return 'Press the dial to try it';
 if(subject===0)return 'Try S to remove a letter';
 if(subject===1)return 'Press a letter to inspect a stage';
 return 'Try S to see the fix';
}
function updateKeys(reset=false){
 appearance();
 if(!unpacked||!device)return;
 get('desk-title').textContent=role;
 get('instrument').setAttribute('aria-label',role+' keyboard');
 keyItems=keyLayout();
 keyItems.forEach(labelKey);
 device.update({items:keyItems,pose:projects?1:0,selected:selection,hovered:hover,label:role,bold,lift,motion:reduced()?'still':motion,mode,touched},reset);
 setPick(document.querySelector('[data-lift-control]'),lift);
 rig.classList.toggle('lifted',lift);
 const tip=projects?'Press a letter to open a project':controlHint();
 const on=keyItems[hover];
 for(const option of section.querySelectorAll('[data-item]'))option.toggleAttribute('data-match',Number(option.dataset.item)===hover);
 get('hint').textContent=on?((on.code?on.code+' · ':'')+on.screen):tip;
}
function choose(i){
 touched=true;selection=(i+4)%4;
 setPick(section.querySelector('[data-keys]'),selection);
 for(const block of section.querySelectorAll('[data-description]'))block.hidden=Number(block.dataset.description)!==selection;
 for(const item of section.querySelectorAll('[data-result]')){
  item.inert=Number(item.dataset.result)!==selection;
  if(item.inert)item.setAttribute('aria-hidden','true');else item.removeAttribute('aria-hidden');
 }
 updateKeys();
 const result=section.querySelector('[data-result]:not([inert]),[data-description]:not([hidden])');
 get('status').textContent=(projects?'':layout.keys[selection]+'. ')+(result?.innerText||'');
}
function howTo(){
 const task=projects?'Press A, S, D or F to open a project. Turn the dial to browse, then press it to open the example. The layers key opens the selected case study or the brand guide.':
  'Press A, S, D or F to change the '+work[subject].name+' example. Press the dial to try the selected result in the full example. The layers key takes you back to the page.';
 return '<p>'+task+'</p><h3>On the keyboard</h3><p>Turn the dial or tap the arrows to browse. Hold the dial or tap the spanner for colour and motion. Tap JSC to lift the keys.</p><p>Flick the joystick up for Home, right for Work, down for Contact or left for About. Return it to the centre to cancel. Tap it for help.</p><h3>Shortcuts</h3><p>Use [ and ] to browse. Press Z for Home, X for Work, C for About or V for Contact. R resets the selection. Escape closes the panel or puts the keyboard away.</p><div class="links">'+button('Colour and motion','settings')+'</div>';
}

function panelContent(act,index,guide){
 if(act==='project'){
  const p=work[index];
  const html=guide?studyMarkup(p,button):demoPage(p,routeLink,button,currentPath,returnLabel);
  return ['Selected work  /  '+number(index),p.name,html];
 }
 const name='Jamie Scott Craik';
 if(act==='work')return [name,'Selected work',allProjects()];
 if(act==='about')return [name,'About me','<div class="profile"><div class="portrait"><img width="900" height="900" src="'+ART.portrait+'" alt="Jamie at his desk in a cap and orange glasses"></div><div><p>I’m Jamie Scott Craik. I live in Lincolnshire, United Kingdom. I spent 22 years in the British Army, from Private to Warrant Officer Class One.</p><p>I’m studying software development at University Campus North Lincolnshire. I built Skills SDK to catch faults in AI skills and SkillsProof to see which checks belong to the copy on my Mac.</p></div></div><div class="links">'+routeLink('/now/','Read my full background')+button('Get in touch','contact')+'</div>'];
 if(act==='contact')return [name,'Get in touch','<p>'+contact[0].text+'</p><div class="listing">'+socials.map(c=>link(c.link,c.address)).join('')+'</div>'];
 if(act==='help')return [role,'Try the keys',howTo()];
 return [role,'Colour and motion',settingsMarkup()];
}

function settingsMarkup(){
 const choices=(kind,labels,val)=>'<div data-choice aria-label="' + (kind==='tone'?'Colour':'Motion') + '" class="settings-choices">'+labels.map(([key,s])=>'<button data-setting="'+kind+'" data-value="'+key+'" aria-pressed="'+(val===key)+'">'+s+'</button>').join('')+'</div>';
 return '<h3>Colour</h3>'+choices('tone',[['quiet','Restrained'],['bold','Bold']],bold?'bold':'quiet')+'<h3>Motion</h3>'+choices('motion',[['still','Still'],['ambient','Ambient'],['play','Interactive']],motion)+'<p id="mode-note"></p><div class="links">'+button('Back to the keyboard','close','go')+button('How it works','help')+'</div>';
}

function unmountPanel(){
 closeProject?.();closeProject=null;
 cleanPanel?.();cleanPanel=null;
 panel.removeAttribute('data-example');
 panel.removeAttribute('data-guide');
 panel.removeAttribute('data-profile');
 panel.removeAttribute('aria-labelledby');
 body.replaceChildren();
}

function prefixEntry(){
 // The live example and keyboard comparison can both be mounted.
 const field=body.querySelector('[data-name-field]');
 if(field&&inline){
  field.dataset.prefix='keyboard';
  body.querySelector('#name-help').id='keyboard-name-help';
 }
}

function buildPanel(act,index,guide){
 const [category,title,content]=panelContent(act,index,guide);
 heading.textContent=category;
 panel.toggleAttribute('data-guide',guide);
 panel.toggleAttribute('data-profile',act==='about');
 panel.setAttribute('aria-labelledby','panel-title');
 body.innerHTML='<h2 id="panel-title">'+title+'</h2>'+content;
 prefixEntry();
 cleanPanel=mountControls(body);
 if(act==='project')closeProject=guide?bindStudy(panel,reduced):bindDemo(panel,work[index]);
 if(act==='settings')settingsNote();
}

function useInline(){
 if(panel.open){panelTrigger=null;panel.close()}
 inline.scrollIntoView({block:'center'});
 focusControl(inline.querySelector('[data-first]'));
}

function initialPanelFocus(guide){
 if(guide)return panel.querySelector('[data-page="0"]');
 return firstVisibleAction(panel,panel.querySelector('[data-first]'));
}

function show(act,index=0,from=document.activeElement){
 if(act.startsWith('project-')){index=Number(act.slice(8));act='project'}
 if(act==='project'&&!unpacked&&Number(inline?.dataset.inline)===index)return useInline();
 if(!panel.open)panelTrigger=from;
 unmountPanel();
 const guide=act==='project'&&work[index].art==='cube';
 buildPanel(act,index,guide);
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
 initialPanelFocus(guide).focus({preventScroll:true});
}
function settingsNote(){
 let note=get('mode-note');if(note)note.textContent=rm.matches?'Your system asks for reduced motion, so the keyboard stays still. The keys and dial still work.':({still:'No movement. Every key still works.',ambient:'The board moves gently on its own. Choose Still to stop it.',play:'The keyboard responds as you move over a key or press it.'})[motion];
}
function settings(b){
 const {setting,value}=b.dataset;if(setting==='tone')bold=value==='bold';else motion=value;
 const url=new URL(location);url.searchParams.set(setting,value);remember(url);settingsNote();updateKeys();keepOptions()
}
function rotate(d){device.turn(d*Math.PI/5);choose(selection+d)}

function goTo(path,hash=''){
 const link=document.createElement('a');
 link.href=toPage(path);link.dataset.route=path;setLink(link);
 if(hash)link.hash=hash;
 location.href=link.href;
}
function openChoice(from){
 if(projects)return show('project',selection,from);
 show('project',subject,from);
 applySample(panel,subject,selection);
 if(work[subject].art==='proof')focusControl(panel.querySelector('[data-gate][aria-pressed=true]'));
}
function goHome(){
 if(currentPath!=='/')return goTo('/');
 if(panel.open)panel.close();
 if(unpacked)toggleDesk();
 window.scrollTo({top:0,behavior:'instant'});
}
function backToPage(){
 if(panel.open){panelTrigger=null;panel.close()}
 if(unpacked)toggleDesk();
}
function layers(from){
 if(!projects)return backToPage();
 const page=work[selection].path;
 if(page)goTo(page);else openChoice(from);
}
const actions={
 lift:()=>get('explode').click(),reset:()=>{choose(initial);touched=false;updateKeys(true)},
 start:goHome,close:()=>panel.close(),'back-to-study':backToPage,
 prev:()=>rotate(-1),next:()=>rotate(1),go:openChoice,layers
};
function act(a,from){
 if(Object.hasOwn(actions,a))actions[a](from);else show(a,0,from);
}
function press(i,from){
 if(i>=4)return act(keyItems[i].action,from);
 choose(i);
 if(projects)openChoice(from);
}
function pulse(i){device.touch(i,true);setTimeout(()=>device.touch(i,false),135)}
function peek(i){if(hover===i)return;hover=i;updateKeys()}
function directInput(e){
 if(panel.open||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||e.target.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return false;
 return true;
}
function shortcut(e){
 const letter=e.key.toUpperCase();
 const other={Z:'start',C:'about',R:'reset'};
 if(Object.hasOwn(other,letter))return ()=>act(other[letter]);
 if(e.key==='Escape')return ()=>toggleDesk();
 const direct=e.key==='Enter'&&!['A','BUTTON','SUMMARY'].includes(e.target.tagName);
 const index=direct?5:codes.indexOf(letter);
 if(!letter||index<0)return;
 return ()=>{peek(-1);pulse(index);press(index)};
}
document.addEventListener('keydown',e=>{
 if(!unpacked||!directInput(e))return;
 const action=shortcut(e);
 if(!action)return;
 e.preventDefault();
 e.stopImmediatePropagation();
 if(!e.repeat)action();
});
function endGesture(e){
 if(!drag||e.pointerId!==drag.id)return;
 const d=drag;drag=null;
 if(d.timer)clearTimeout(d.timer);
 if(d.moved||d.long){delayed=performance.now()+260;hover=-1;updateKeys()}
 if(d.index===13){
  device.tilt(0,0);
  if(e.type==='pointerup'&&d.moved&&d.direction){peek(-1);act(d.direction,boardKeys[13])}
 }
}
function tiltStick(x,y){
 const distance=Math.hypot(x,y),scale=Math.max(distance,25);
 device.tilt(x/scale,y/scale);
 if(distance<13){
  if(drag.moved){drag.direction='';get('hint').textContent='Release to cancel'}
  return;
 }
 drag.moved=true;
 drag.direction=Math.abs(x)>Math.abs(y)?(x<0?'about':'work'):(y>0?'start':'contact');
 get('hint').textContent='Release for '+({about:'About',work:'Work',start:'Home',contact:'Contact'})[drag.direction];
}
function turnDial(x,y,e){
 if(Math.hypot(x,y)>6){clearTimeout(drag.timer);drag.moved=true}
 if(Math.abs(x+y)<20)return;
 drag.x=e.clientX;drag.y=e.clientY;
 rotate(Math.sign(x+y));
 get('hint').textContent='Press for '+(keyItems[selection].screen||keyItems[selection].name);
}
rig.addEventListener('pointermove',e=>{
 if(drag&&e.pointerId===drag.id){
  if(drag.long)return;
  const x=e.clientX-drag.x,y=drag.y-e.clientY;
  if(drag.index===13)tiltStick(x,y);else turnDial(x,y,e);
  return;
 }
 if(e.pointerType!=='mouse')return;
 const r=rig.getBoundingClientRect();
 device.aim(Math.min(1,Math.max(-1,2*(e.clientX-r.left)/r.width-1)),2*(e.clientY-r.top)/r.height-1);
});
rig.addEventListener('pointerleave',()=>{if(!drag){peek(-1);device.aim(0,0)}});
for(const [i,b] of boardKeys.entries()){
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))peek(i)});
 b.addEventListener('blur',()=>{if(hover===i)peek(-1)});
 b.addEventListener('pointerenter',e=>{if(!drag&&e.pointerType==='mouse')peek(i)});
 b.addEventListener('pointerleave',()=>{if(!drag&&hover===i)peek(-1)});
 b.addEventListener('pointerdown',e=>{
   if(e.button!==0||drag)return;delayed=0;
   device.touch(i,true);
   if(i===12||i===13){
     if(e.isTrusted&&b.setPointerCapture)b.setPointerCapture(e.pointerId);
     drag={id:e.pointerId,index:i,x:e.clientX,y:e.clientY,moved:false,long:false};
     if(i===12)drag.timer=setTimeout(()=>{if(drag&&!drag.moved){drag.long=true;device.touch(12,false);show('settings',0,b)}},620);
   }
 });
 b.addEventListener('click',e=>{
   if((i===12||i===13)&&performance.now()<delayed&&e.detail)return;
   peek(-1);pulse(i);press(i,b);
 });
}
boardKeys[12].addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||!e.deltaY)return;
 e.preventDefault();wheel+=e.deltaY;
 if(Math.abs(wheel)>=32){rotate(Math.sign(wheel));wheel=0}
},{passive:false});
for(const name of ['pointercancel','pointerup','blur'])window.addEventListener(name,e=>{
 if(name==='blur'&&drag){clearTimeout(drag.timer);device.tilt(0,0);drag=null}
 if(device){endGesture(e);for(let i=0;i<boardKeys.length;i++)device.touch(i,false)}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-board')){toggleDesk(b);return}
 if(b.dataset.act){act(b.dataset.act,b);return}
 if(b.dataset.setting)settings(b);
 if(b.hasAttribute('data-item')){const i=Number(b.dataset.item);peek(-1);pulse(i);press(i,b)}
});
get('explode').addEventListener('click',()=>{lift=!lift;updateKeys();get('status').textContent=lift?'Keycaps lifted. The switches are visible.':'Keycaps back in place.'});
panel.querySelector('.close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};
panel.addEventListener('close',()=>{
 if(panel.open)return;
 unmountPanel();
 if(panelTrigger?.isConnected)panelTrigger.focus({preventScroll:true});
 panelTrigger=null;
 peek(-1);
 updateKeys();
});
rm.addEventListener('change',()=>{settingsNote();updateKeys()});

function showLinkedProject(item,id){
 const entry=item.classList.contains('work-entry');
 const trigger=item.querySelector(entry?'.work-actions [data-act]':'.work-art');
 (entry?item:trigger)?.scrollIntoView({block:entry?'start':'center',behavior:'instant'});
 if(!trigger||panel.open||params.get('project')!==id)return;
 trigger.focus({preventScroll:true});
 trigger.click();
 params.delete('project');
 const url=new URL(location);
 url.searchParams.delete('project');
 remember(url);
}
function workLink(){
 if(unpacked)return;
 const id=location.hash.slice(1)||params.get('project');
 const item=id&&document.getElementById(id);
 if(!item)return;
 if(work.some(p=>p.slug===id))return showLinkedProject(item,id);
 const center=id==='before-software'&&innerWidth>740;
 item.scrollIntoView({block:center?'center':'start',behavior:'instant'});
}
window.addEventListener('hashchange',workLink);

const startOpen=unpacked;
unpacked=false;
displayKeyboard();
if(startOpen)toggleDesk();
else deskUrl();
if(!startOpen && (location.hash||params.has('project')))requestAnimationFrame(()=>document.fonts.ready.then(workLink));
