import {work} from './projects-data.js';
import {sampleName,countName,measure} from './parcel.js';
import {proofThumb,cases,evidenceNote} from './proof.js';
import {stageNames,stageSymbol} from '../../../src/lib/skillsbar-demo-fixtures.ts';
import {dryRun,wiki} from './terminal.js';
import {terminalArt} from './type-art.js';

export const caps=['A','S','D','F'];
const lengthSamples=[65,64,63,0],gates=[0,1,2,8];
const layouts={
 parcel:{heading:'Check the name.',tip:'Try S to take the name from 65 characters to 64.',keys:['65 letters','64 letters','63 letters','Blank']},
 proof:{heading:'Inspect a result.',tip:'Choose a stage. The next check stays on Security.',keys:['Identity','Validation','Security','Runtime']},
 cli:{heading:'Replay a command.',tip:'Press S to compare the exit codes for a failed download.',keys:['Before','After','Valid ID','Q42']}
};
export function keyboardFor(path){
 const project=work.find(p=>p.path && p.path===path)||(path==='/demos/skillsbar/'?work.find(p=>p.art==='proof'):undefined);
 if(!project)return {role:'Projects',subject:-1,initial:0,keys:work.map(p=>p.name)};
 const {keys}=layouts[project.art];
 return {role:'Control',subject:work.indexOf(project),initial:project.art==='proof'?2:0,keys};
}
export function sample(id,n){
 if(id===0)return sampleName.slice(0,lengthSamples[n]);
 if(id===1)return gates[n];
 if(id===3)return n===3?wiki(true,true):dryRun(n>0,n===2);
 throw Error('No case study for this project');
}
function nameResult(data){
 const label=countName(data);
  return `<div class="name-result" data-status="${label.state}">
    <div class="label-tags"><b>SKILL.md</b><span>Name length</span></div>
    <code>${data||' '}</code>${measure(data.length)}
    <div class="label-result"><b>${label.length}<small> / 64</small></b><strong>${label.stamp}</strong></div>
   </div><p>${label.note} This checks the length alone.</p>`;
}
function checkResult(data){
  const state=cases.security.states[data];
  return `<div class="window-result">
   <div class="sp-sky proof-cover" aria-hidden="true">${proofThumb(data).replace('class="sp-sky proof-cover"','class="evidence-image"')}</div>
   <div><span>Sample · ${String(data+1).padStart(2,'0')} / 09</span><h2>${stageNames[data]}</h2>
   <strong data-state="${state}">${stageSymbol(state)} ${state}</strong></div></div><p>${evidenceNote('security',data)}</p>`;
}
function commandResult(data,n){
 return `<div class="command-result"><div><span>Offline replay</span><code>❯ ${data.command}</code>
   <span class="command-output">${data.result}</span><strong>${data.status} · exit ${data.code}</strong></div><div aria-hidden="true">${terminalArt(n===3?'w':'r',data.ok)}</div></div>
   <p>${data.note}</p>`;
}

const outcomes={parcel:nameResult,proof:checkResult,cli:commandResult};
function result(id,n){
 return outcomes[work[id].art](sample(id,n),n);
}
function display(id,active){
 // The largest answer reserves the space so the keys stay put.
 return Array.from({length:4},(_,i)=>`<div data-result="${i}"${i===active?'':' inert aria-hidden="true"'}>${result(id,i)}</div>`).join('');
}
export function keymap(keys,active,description){
 const buttons=keys.map((key,i)=>`<button type="button" data-item="${i}" data-code="${caps[i]}" aria-pressed="${i===active}">${key}</button>`);
 return `<div class="choices keymap" data-choice data-keys aria-label="${description}">${buttons.join('')}</div>`;
}
export function deskMarkup({subject:id,keys},n,button,returnLabel){
 const p=work[id],content=layouts[p.art];
 return `<section class="board-paper" data-role="control" data-sub="${id}">
 <div class="kicker"><i></i>${p.name}</div>
 <h1>${content.heading}</h1><p class="board-how">${content.tip}</p>
 <div class="board-display">${display(id,n)}</div>
 ${keymap(keys,n,p.name+' controls')}
 <div class="board-next">${button(p.action,'go','go')}${button(returnLabel,'back-to-study')}</div>
 </section>`;
}
export function applySample(host,id,n){
 if(id===0){
  const field=host.querySelector('textarea');
  field.value=sample(0,n);
  field.dispatchEvent(new Event('input',{bubbles:true}));
 }else if(id===1){
  host.querySelector('[data-gate="'+sample(1,n)+'"]').click();
 }else if(n===3){
  host.querySelector('[data-toolkey="w"]').click();
  for(const key of ['network','agent'])host.querySelector('[data-option="'+key+'"]').click();
 }else{
  if(n>0)host.querySelector('[data-option="fixed"]').click();
  if(n===2)host.querySelector('[data-option="valid"]').click();
 }
}
