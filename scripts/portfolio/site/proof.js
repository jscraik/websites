import {focusControl} from './focus.js';
import {stageNames,securityStageStates,securityNextStage,securitySummary,stageSymbol} from '../../../src/lib/skillsbar-demo-fixtures.ts';
const cases={
 security:{title:'Security review',next:securityNextStage,states:securityStageStates,summary:securitySummary},
 identity:{title:'Missing identity',next:0,states:['Review required','Held','Held','Held','Unproven','Unproven','Unproven','Unproven','Unproven'],summary:'1 needs review · 8 awaiting proof'},
 installed:{title:'Installed copy',next:0,states:Array(9).fill('Unproven'),summary:'Installed copy found · 9 stages unproven'}
};
const questions=[
 'Is this the exact copy that was checked?',
 'Are the files, links and details in order?',
 'Is it safe to start testing this skill?',
 'Do the tests say what a good answer looks like?',
 'Did the new version do better in local tests?',
 'Did it hold up in the cloud tests?',
 'Is the package ready to publish?',
 'Does the registry have the checked version?',
 'Does the installed skill actually work?'
];
const numbers=i=>String(i+1).padStart(2,'0');
function evidenceNote(key,index){
 if(key==='installed')return 'The files are here, but there’s no link to a checked copy. None of the nine results can count yet.';
 if(key==='identity')return 'The package has no fingerprint. SkillsProof can’t tell which copy the checks belong to.';
 if(index===0)return 'The fingerprint in the saved check matches this copy of the skill.';
 if(index===1)return 'The file checks passed. The saved result belongs to this copy.';
 if(index===2)return 'The security report is missing or incomplete. Review the sample findings before testing.';
 if(index===3)return 'Test preparation is on hold until someone reviews the security findings.';
 return 'There’s no result for this stage yet. The next check is still Security.';
}
function statusGlyph(state){
 return `<span class="sp-glyph" aria-hidden="true" data-symbol="${state}">${stageSymbol(state)}</span>`;
}
function gateFace(i,state){
 return `<span class="sp-id">${numbers(i)}</span>${statusGlyph(state)}<span class="sp-title">${stageNames[i]}</span>`;
}
function appName(){
 return `<span class="sp-package"><img width="112" height="112" src="${ART.proofIcon}" alt="">
  <span><strong>improve-agent-native</strong><span class="sp-origin">Local</span></span>
 </span>`;
}
function proofThumb(selected=-1){
 const cells=stageNames.map((_,i)=>`<span class="sp-cell" data-selected="${i===selected}" data-next="${i===securityNextStage}">
    ${gateFace(i,securityStageStates[i])}</span>`).join('');
 return `<span aria-hidden="true" class="sp-sky proof-cover">
  <span class="sp-window">${appName()}<span class="sp-cells">${cells}</span></span></span>`;
}
function choices(){
 const choices=Object.entries(cases).map(([id,c])=>
    `<button type="button" data-case="${id}" aria-pressed="${id==='security'}">${c.title}</button>`);
 return `<div class="sp-choices" data-choice role="group" aria-label="Select a sample">${choices.join('')}</div>`;
}
function stages(){
 return stageNames.map((name,i)=>`<button type="button" data-plain="Cell in a three by three evidence grid." class="sp-cell" data-gate="${i}" aria-label="${name}" ${i===2?'data-first':''}></button>`).join('');
}
function overview(){
 return `<div class="sp-overview">
     <div class="sp-cells" role="group" aria-label="Nine checks. Use the arrow keys or select a check.">${stages()}</div>
     <div class="sp-summary"></div>
    </div>
    <div class="sp-reading"><div class="sp-note" role="status" aria-live="polite" aria-atomic="true"></div>
    <button type="button" data-ui="outline" data-next-check class="sp-next">Next check</button></div>`;
}
function inspector(){
 return `<div class="sp-sky">
  <section class="sp-window bw-dark" aria-label="SkillsProof inspector with example data">
   <div class="sp-header">${appName()}<span class="sp-sample">Sample data</span></div>
   ${choices()}
   <div class="sp-content">
    ${overview()}
   </div>
  </section></div>
  <p class="sp-explain">Choose a sample, then inspect any check. The amber outline stays on the next one that needs attention.</p>`;
}
function gateNote(key,index){
 const state=cases[key].states[index], flags=key==='security'&&index===2;
 return `<div class="sp-now">${numbers(index)} / 09　 ${stageNames[index]}</div>
   <h3>${questions[index]}</h3>
   <div class="sp-verdict" data-state="${state}">${statusGlyph(state)} ${state}</div>
   <p>${evidenceNote(key,index)}</p>
   ${flags?'<p class="sp-issues">1 critical · 2 high</p>':''}`;
}
function moveGate(e,index){
 const moves={ArrowRight:1,ArrowLeft:-1,ArrowUp:-3,ArrowDown:3,Home:-9,End:9};
 if(!Object.hasOwn(moves,e.key)||e.ctrlKey||e.altKey||e.metaKey)return;
 e.preventDefault();
 return Math.max(0,Math.min(index+moves[e.key],8));
}
function setGate(button,i,sample,selected){
 const state=sample.states[i],next=sample.next===i;
 button.dataset.next=String(next);
 button.setAttribute('aria-pressed',String(i===selected));
 button.tabIndex=i===selected?0:-1;
 button.setAttribute('aria-label',`${numbers(i)} ${stageNames[i]}, ${state}${next?', next required':''}`);
 if(button.dataset.state===state)return;
 button.dataset.state=state;
 button.innerHTML=gateFace(i,state);
}
function paintInspector(root,key,index){
 const find=s=>root.querySelector(s), sample=cases[key];
 root.querySelectorAll('[data-gate]').forEach((b,i)=>setGate(b,i,sample,index));
 find('.sp-origin').textContent=key==='installed'?'Installed':'Local';
 find('.sp-summary').textContent=sample.summary;
 find('.sp-note').innerHTML=gateNote(key,index);
 const jump=find('[data-next-check]');
 jump.textContent=`Next check · ${stageNames[sample.next]}${index===sample.next?'':' ↗'}`;
 jump.setAttribute('aria-disabled',String(index===sample.next));
 jump.tabIndex=index===sample.next?-1:0;
}
function bindGate(button,index,inspect,focus,options){
 button.addEventListener('click',()=>inspect(index),options);
 button.addEventListener('keydown',e=>{
  const next=moveGate(e,index);
  if(next!==undefined)focus(next);
 },options);
}

function wireInspector(root,options){
 let key='security';
 const inspect=i=>paintInspector(root,key,i);
 const focus=i=>{
   inspect(i);
   focusControl(root.querySelector(`[data-gate="${i}"]`));
 };
 root.querySelectorAll('[data-case]').forEach(b=>b.addEventListener('click',()=>{
   key=b.dataset.case;inspect(cases[key].next);
 },options));
 root.querySelectorAll('[data-gate]').forEach((b,i)=>bindGate(b,i,inspect,focus,options));
 root.querySelector('[data-next-check]').addEventListener('click',()=>focus(cases[key].next),options);
 inspect(cases[key].next);
}
export { cases, evidenceNote, moveGate, proofThumb, inspector, wireInspector };
