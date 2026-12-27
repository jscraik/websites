import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {firstVisibleAction,focusControl} from './focus.js';
import {sampleName,countName,changeName} from './parcel.js';
import {cases,evidenceNote,moveGate} from './proof.js';
import {stageNames,securityNextStage,securityStageStates} from '../../../src/lib/skillsbar-demo-fixtures.ts';
import {dryRun,wiki} from './terminal.js';
import {terminalArt} from './type-art.js';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const site=name=>read('../../../'+name);
const sdk=site('src/components/work/SkillsSdk.astro');
const proof=site('src/pages/demos/skillsbar.astro');
const cli=site('src/components/work/CliTools.astro');
test('Skills SDK · the case study’s exact boundary',()=>{
 assert.match(sdk,/skill name has 65 characters; the portable limit is 64/);
 assert.equal(sampleName.length,65);
 assert.equal(countName(sampleName).state,'long');
 const trimmed=changeName(sampleName);
 assert.equal(trimmed.length,64);
 assert.equal(countName(trimmed).state,'pass');
 assert.equal(changeName(trimmed),sampleName);
});
test('Skills SDK · whitespace and Unicode names',()=>{
 for(const v of ['','  ','\n'])assert.equal(countName(v).state,'missing');
 for(const n of [1,63,64,65,256]){
  const value='🥝'.repeat(n);
  assert.equal(countName(value).length,n);
  assert.equal(countName(value).state,n>64?'long':'pass');
  assert.equal(countName(changeName(value)).length,n>64?64:n+1);
 }
});
test('SkillsProof · three fixed samples, nine stages and a separate next check',()=>{
 assert.equal(stageNames.length,9);
 assert.deepEqual(cases.security.states,securityStageStates);
 assert.equal(cases.security.next,securityNextStage);
 assert.ok(proof.includes(JSON.stringify(cases.identity.states).replaceAll('","','", "')));
 assert.match(proof,/Array<string>\(9\).fill\("Unproven"\)/);
 for(const [k,sample] of Object.entries(cases)){
  assert.equal(sample.states.length,9);
  assert.equal(sample.next,k==='security'?2:0);
  const before=JSON.stringify(sample);
  for(let i=0;i<9;i++)assert.ok(evidenceNote(k,i).trim().length>10);
  assert.equal(JSON.stringify(sample),before);
 }
});
test('SkillsProof · the same keyboard moves as the browser inspector',()=>{
 for(const [key,from,to] of [['ArrowDown',1,4],['ArrowUp',3,0],['ArrowRight',2,3],['ArrowLeft',0,0],['End',1,8],['Home',6,0],['ArrowDown',8,8]]){
  let prevented=false;
  assert.equal(moveGate({key,preventDefault(){prevented=true}},from),to);
  assert.ok(prevented);
 }
 assert.equal(moveGate({key:'Escape'}),undefined);
 assert.equal(moveGate({key:'ArrowRight',metaKey:true}),undefined);
});
test('rSearch · a failed trial keeps the same summary but the exit code changes',()=>{
 const old=dryRun(false,false),fixed=dryRun(true,false);
 assert.equal(old.result,fixed.result);
 assert.ok(cli.includes(old.result));
 assert.equal(old.command,fixed.command);
 assert.deepEqual([old.status,old.code,fixed.status,fixed.code],['success',0,'warn',4]);
 for(const {code,status} of [old,fixed]){
   assert.ok(cli.includes(`exit code ${code}`));
   assert.ok(cli.includes(`"status": "${status}"`));
 }
 for(const version of [true,false])assert.equal(dryRun(version,true).code,0);
});
test('wSearch · model both requirements independently and keep Q42 offline',()=>{
 assert.ok(cli.includes('Network access is disabled.'));
 assert.ok(site('docs/goals/career-aligned-portfolio/runtime-recovery.md').includes('wiki.entity.get.v1'));
 for(const network of [false,true])for(const agent of [false,true]){
   const response=wiki(network,agent);
   assert.equal(response.ok,network&&agent);
   assert.equal(response.code,network&&agent?0:3);
   assert.match(response.command,/entity get Q42/);
   if(!network)assert.match(response.result,/Network access is disabled/);
   if(network&&!agent)assert.match(response.result,/User-Agent is required/);
   if(response.ok)assert.match(response.result,/wiki.entity.get.v1 .* Q42/);
 }
});
test('CLI artwork · file, corrected ID, globe and offline globe are distinct vector drawings',()=>{
 const forms=['r','w'].flatMap(tool=>[terminalArt(tool,true),terminalArt(tool,false)]);
 assert.equal(new Set(forms).size,4);
 for(const svg of forms){
  assert.match(svg,/viewBox="0 0 450 450"/);
  assert.doesNotMatch(svg,/NaN|Infinity|undefined|<image|<script|<text/);
 }
});
test('Public portfolio · static pages, direct study routes and optional keyboard',()=>{
 const output=site('dist/index.html');
 assert.ok(output.includes("connect-src 'none'"));
 assert.ok(output.includes("form-action 'none'"));
 assert.doesNotMatch(output,/\/Users\/|\/var\/folders\/|BROWSER_WS|ws:\/\//i);
 for(const s of ['parcel-label','sp-cells','term-output','gs-matrix','keyboard-switch','gs-portrait','Lift keys'])assert.ok((output+site('dist/assets/portfolio.js')).includes(s),s);
 for(const name of ['skills-sdk','skillsbar','cli-proof-series']){
  assert.ok(output.includes(`/work/${name}/`));
  assert.ok(site(`src/content/work/${name}.md`).includes('publicationState: "published"'));
 }
 for(const mod of ['terminal','type-art','proof','parcel','projects'])assert.doesNotMatch(read(mod+'.js'),/fetch\(|XMLHttpRequest|WebSocket|localStorage|document\.cookie|clipboard|innerHTML\s*=\s*(?:value|entry)/);
});

test('Home and About · keep the whole height of the original Army portrait',()=>{
 const style=read('style.css');
 assert.match(style,/\.army,\.about-portrait\{[^}]*block-size:auto;aspect-ratio:7\/10;object-fit:cover;object-position:left center/);
 for(const file of ['dist/index.html','dist/now/index.html']){
   assert.ok(site(file).replace('about-portrait','army').includes('class="army" width="608" height="760"'),file);
 }
});

test('The first dialog action must fit with its whole focus ring',()=>{
 const area=(top,bottom)=>({getBoundingClientRect:()=>({top,bottom})});
 const close={name:'Close'},dialog={...area(24,350),querySelector:()=>close};
 const visible=area(300,344);
 assert.equal(firstVisibleAction(dialog,visible),visible);
 assert.equal(firstVisibleAction(dialog,area(301,345)),close);
 assert.equal(firstVisibleAction(dialog,area(10,54)),close);
 assert.equal(firstVisibleAction(dialog,null),close);
});

test('Choosing a check reveals that control with the nearest scroll',()=>{
 const steps=[];
 const action={
  focus:args=>steps.push(['focus',args]),
  scrollIntoView:args=>steps.push(['reveal',args])
 };
 focusControl(action);
 assert.deepEqual(steps,[
  ['focus',{preventScroll:true}],
  ['reveal',{block:'nearest',inline:'nearest',behavior:'instant'}]
 ]);
});
