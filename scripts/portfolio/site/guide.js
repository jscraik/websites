import {focusControl} from './focus.js';
import {previewCube} from './cube-preview.js';
import {setPick} from './choice.js';
import { portraitMarkup,bindPortrait } from './portrait.js';
const title='Build with <span class="gs-ai">AI</span>.<br>Know what worked.';
const name='br<span class="gs-ai">AI</span>nwav';
const dimensions={ripple:[2400,1440],letters:[1120,740],cube:[960,908],mark:[96,96],parcel:[960,672],message:[1152,864],tick:[1152,864]};
const media=(item,cls='')=>'<img width="'+dimensions[item][0]+'" height="'+dimensions[item][1]+'" class="'+cls+'" src="'+ART[item]+'" alt="" draggable="false">';
const palette=[['Orange','#FD7B33'],['Blue','#2DA8FF'],['Paper','#FAFAF8'],['Ink','#141414']];
const chapter=['Foundations','In use','Portrait'];
const tag=(n,cls,value,attributes='')=>'<'+n+' class="'+cls+'" '+attributes+'>'+value+'</'+n+'>';
const group=(cls,aria,opts,field,selected)=>'<div class="'+cls+'" data-choice role="group" aria-label="'+aria+'">'+opts.map((v,i)=>'<button type="button" data-'+field+'="'+i+'" aria-pressed="'+(i===selected)+'">'+v+'</button>').join('')+'</div>';
function foundation(mini=false){
 const bar=mini?`<span class="gs-edition">Brand guide</span>`:
 group('gs-faces','Heading style',['Editorial','Technology'],'style',1)+`<button class="gs-night" data-toggle type="button" aria-label="Dark mode" aria-pressed="false" title="Dark mode"></button>`;
 return `<span class="gs-cover">
   <span class="gs-top"><span class="gs-word">${name}</span>${bar}</span>
   <span class="gs-lead">${media('ripple','gs-waves')}<span class="gs-title">${title}</span></span>
  ${matrix(mini)}
 </span>`;
}
function matrix(mini){
 const specimen=mini?'span':'button';
 const strips=palette.map(([label,hex],i)=>tag(specimen,'gs-chip','<span>'+hex+'</span>',`style="--paint:${hex}"`+(mini?'':` data-plain="A colour swatch in the guide grid." data-ink="${i}" aria-label="${label}, ${hex}" aria-pressed="false"`))).join('');
 return `<span class="gs-matrix">
   <span class="gs-reason"><span class="gs-label">Purpose</span><span class="gs-blocks">
   <span>“Start with the job.”</span><span>“Which version passed?”</span>
   ${tag(specimen,'gs-start','Start here',mini?'':'data-plain="Type specimen in the artwork grid." data-go="1" aria-label="Start here. See the guide in use"')}
   </span></span>
   <span class="gs-colours"><span class="gs-label">Colour</span><span class="gs-paints">${strips}</span></span>
   <span class="gs-type"><span class="gs-label">Type</span>${media('letters')}</span>
   ${tag(specimen,'gs-voice','<span class="gs-label">Voice</span>'+media('cube')+'<canvas width="148" height="140" aria-hidden="true"></canvas>',mini?'':'data-plain="Artwork cell for the portrait." data-go="2" aria-label="Voice. Turn the portrait cube"')}
   <span class="gs-icon"><span class="gs-label">Artwork</span>${media('mark')}</span>
 </span>`;
}
function guideThumb(){
 return '<span class="gs gs-mini" aria-hidden="true">'+foundation(true)+'</span>';
}
function applied(){
 return `<div class="gs-applied">
   <div class="gs-box"><span class="gs-label">Positioning</span>${media('parcel')}</div>
   <div class="gs-ai-art"><span class="gs-label">Messaging</span>${media('message')}</div>
   <div class="gs-screen" role="img" aria-label="Digital. An example Skills SDK page reads ‘Check a skill before you run it.’"><span class="gs-label">Digital</span>${ART.digital}</div>
  ${printAndHandover()}
   <div class="gs-art">
     <span class="gs-label">Art direction</span>
     <button data-plain="Choose an illustrated plate in a pair of drawings." data-plate="0" aria-pressed="true">${ART.printRing}<span>01 · Print</span></button>
     <button data-plain="Choose an illustrated plate in a pair of drawings." data-plate="1" aria-pressed="false">${ART.networkRing}<span>02 · Network</span></button>
   </div>
 </div>`;
}
function printAndHandover(){
 return `<div class="gs-print"><span class="gs-label">Print and presentations</span>
     <div class="gs-biz"><span class="gs-back"><span>Build with AI.<br>Know what worked.</span></span><span class="gs-front"><span class="gs-word">${name}</span>Jamie Scott Craik</span></div>
   </div>
   <div class="gs-check" role="group" aria-label="Example handover"><span class="gs-label">Handover</span>
     <div><span>✓ Local checks passed<br>○ Installed build untested<br>→ Compare versions</span>${media('tick')}</div>
 </div>`;
}
function studyMarkup(p,button){
 return `<div class="gs-sample gs">
  ${group('gs-tabs','Brand guide examples',chapter,'page',0)}
  <div class="gs-stage" data-section="0" aria-label="Foundations" role="group">${foundation()}</div>
  <div class="gs-stage" data-section="1" aria-label="The identity in use" role="group" hidden>${applied()}</div>
  <div class="gs-stage" data-section="2" aria-label="Portrait cube" role="group" hidden>${portraitMarkup()}</div>
  <p id="gs-caption" role="status" aria-live="polite" aria-atomic="true"></p>
  </div>
  <div class="gs-notes"><h3>My part</h3><p>${p.part}</p><p>${p.evidence}</p></div>
  <div class="links">${button('See all work','work')}</div>`;
}
const firstHint='Compare the two headline weights or select a colour to see where I use it.';
const printHint='The print uses dots to draw the ring. Choose Network to trace the two copies of a release.';
const inkUses=['Action fills and the AI detail on dark backgrounds.','Diagrams, highlights and links on Ink.',
 'The reading surface in light mode.','Body text on Paper and the background in dark mode.'];

function mark(root,attr,n){
 const buttons=root.querySelectorAll('button[data-'+attr+']');
 const group=buttons[0]?.closest('[data-choice]');
 if(group)setPick(group,n);
 else buttons.forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset[attr]===n)));
}

function focusNeighbour(e,items,current){
 const step=e.key==='ArrowRight'?1:-1;
 const index=(items.indexOf(current)+step+items.length)%items.length;
 const next=items[e.key==='Home'?0:e.key==='End'?items.length-1:index];
 focusControl(next);
 next.click();
}

// The kit handles its own toggle groups. Only the illustrated controls need this.
function moveAcross(e){
 if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 const b=e.target.closest('button');
 if(!b||b.closest('[data-choice]'))return;
 const family=['ink','plate'].find(n=>b.dataset[n]!=null);
 if(!family)return;
 e.preventDefault();
 focusNeighbour(e,[...e.currentTarget.querySelectorAll('button[data-'+family+']')],b);
}

class Guide {
 notes=[firstHint,printHint];
 current=0;

 constructor(panel,reduced){
  this.panel=panel;
  this.reduced=reduced;
  this.cover=panel.querySelector('.gs-cover');
  this.note(firstHint);
 }

 note=text=>{
  this.panel.querySelector('#gs-caption').textContent=text;
  this.notes[this.current]=text;
 };

 move(n,returnToTab=false){
  this.current=n;
  mark(this.panel,'page',n);
  this.panel.querySelectorAll('[data-section]').forEach(el=>el.hidden=+el.dataset.section!==n);
  if(n===2){
   this.portrait??=bindPortrait(this.panel.querySelector('[data-section="2"]'),this.reduced,this.note);
   this.portrait.resume();
  }else{
   this.portrait?.pause();
   this.note(this.notes[n]);
  }
  if(returnToTab)this.panel.querySelector('[data-page="'+n+'"]').focus({preventScroll:true});
  this.panel.scrollTop=0;
 }

 style(n){
  const light=n===0;
  this.cover.classList.toggle('gs-editorial',light);
  mark(this.panel,'style',n);
  this.note(light?'Editorial uses Newsreader at 400. It’s the same size and wording as Technology.':
   'Technology sets the headline in Newsreader at 650. Editorial uses the same face at 400.');
 }

 theme(b){
  const dark=this.cover.classList.toggle('gs-dark');
  setPick(b.parentElement,dark);
  this.note(dark?'Dark mode uses Paper for the headline. The orange letters brighten against Ink.':
   'Light mode uses Ink on Paper. The orange letters deepen so you can read them against the page.');
 }

 ink(n){
  mark(this.panel,'ink',n);
  this.cover.querySelector('.gs-colours .gs-label').textContent='Colour · '+palette[n][0];
  this.note(palette[n].join('  ')+' · '+inkUses[n]);
 }

 plate(n){
  mark(this.panel,'plate',n);
  this.note(n?'In this example the solid line follows the local checks. The dashed line follows the installed copy, which still needs a test.':printHint);
 }

 click=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const {page,go,style,ink,plate}=b.dataset;
  if(page!=null)this.move(+page);
  if(go!=null)this.move(+go,true);
  if(style!=null)this.style(+style);
  if(b.classList.contains('gs-night'))this.theme(b);
  if(ink!=null)this.ink(+ink);
  if(plate!=null)this.plate(+plate);
 };
}

function bindStudy(panel,reduced){
 const get=s=>panel.querySelector(s);
 const h=get('#panel-title'),tabs=get('.gs-tabs');
 tabs.classList.add('gs');
 get('#panel-heading .close').before(h,tabs);
 const event=new AbortController(),opts={signal:event.signal};
 const guide=new Guide(panel,reduced);
 const stopPreview=previewCube(get('.gs-voice'),reduced);
 panel.addEventListener('click',guide.click,opts);
 panel.addEventListener('keydown',moveAcross,opts);
 return ()=>{event.abort();stopPreview();guide.portrait?.dispose();h.remove();tabs.remove()};
}
export {guideThumb,studyMarkup,bindStudy};
