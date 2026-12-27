import {terminalArt} from './type-art.js';
const target='entity get Q42';
const paperID='2101.00001';
function dryRun(fixed,valid){
 const blocked=fixed&&!valid;
 const note=valid?'The ID fits. With an empty folder, the plan lists one paper to download.':fixed?
 'Four dots can’t identify a paper. Exit code 4 tells a script the trial failed.':
 'Four dots can’t identify a paper. The summary spots the failure, but exit code 0 tells a script it worked.';
 return {
   command:`rsearch download ${valid?paperID:'....'} --dry-run --json`,
   result:valid?'Would download 1, skip 0, fail 0':'Would download 0, skip 0, fail 1',
   status:blocked?'warn':'success',code:blocked?4:0,ok:valid,note
 };
}
function wiki(network,agent){
 const command=`wsearch${network?' --network':''}${agent?' --user-agent "PortfolioProof/1.0"':''} --json ${target}`;
 const allowed=network&&agent;
 const reason=network?'User-Agent is required. Provide --user-agent or WIKI_USER_AGENT.':'Network access is disabled. Re-run with --network.';
 const note=!network?'wSearch needs permission to contact Wikidata. Try adding the network flag.':
   !agent?'Permission is set. Wikidata also needs the name of the tool making the request.':
   'Both conditions are met. A previous Wikidata lookup returned item Q42. This replay uses that saved result.';
 return {command,result:allowed?'wiki.entity.get.v1 · Q42 · item':reason,status:allowed?'success':'error',code:allowed?0:3,ok:allowed,note};
}
function cliThumb(){
 return `<span aria-hidden="true" class="term-ground term-cover">
  <span class="term-cover-prompt"><span>❯</span> rsearch<span class="term-block"></span></span>
  <span class="term-cover-line">download .... --dry-run</span>
  <span class="term-cover-out">exit <strong>4</strong></span>${terminalArt('r',false)}</span>`;
}
function key(id,text,pressed=false){
 return `<button type="button" ${id==='fixed'||id==='old'?'':'data-toggle'} data-option="${id}" aria-pressed="${pressed}">${text}</button>`;
}
function terminalKeys(){
 return `<div class="term-options" data-tool="r">
   <div class="term-pair" data-choice role="group" aria-label="Code version">${key('old','Before the fix',true)}${key('fixed','After the fix')}</div>
   ${key('valid','Valid ID')}
   </div><div class="term-options" data-tool="w" hidden>
    ${key('network','--network')}${key('agent','--user-agent')}
   </div>`;
}
function reserve(tool,read){
 // Stack four fixed samples so longer commands can't move the user's next key.
 const values=[[false,false],[true,false],[false,true],[true,true]];
 const copies=values.map(args=>`<div>${transcript(tool,read(...args))}</div>`);
 return `<div class="term-reserve" aria-hidden="true" data-tool="${tool}" inert>${copies.join('')}</div>`;
}
function consolePanel(){
 return `<section class="term-ground term-box bw-dark" aria-label="Offline replay of two command-line tools">
   <header><div data-choice role="group" aria-label="Choose a tool">
    <button type="button" data-toolkey="r" aria-pressed="true" data-first>rSearch</button>
    <button type="button" data-toolkey="w" aria-pressed="false">wSearch</button>
   </div><span>Offline replay</span></header>
   <div class="term-screen"><div class="term-transcript">
     <div class="term-output" role="status" aria-live="polite" aria-atomic="true"></div>
     ${reserve('r',dryRun)}${reserve('w',wiki)}</div>
    <div class="term-graphic" aria-hidden="true"></div></div>
   <div class="term-tray">${terminalKeys()}</div>
  </section>
  <p class="term-explain">Change the paper ID or switch to wSearch and add the flags. The commands and results are shortened. Nothing goes online.</p>`;
}
function commandLine(command){
 // Only the prewritten, local examples reach this illustration.
 return command.split(' ').map(word=>'<span data-flag>'+word+'</span>').join(' ');
}
function transcript(tool,data){
 return `<div class="term-job">${tool==='r'?'arXiv · Download trial':'Wikidata · Item lookup'}</div>
  <div class="term-command"><span aria-hidden="true">❯</span> ${commandLine(data.command)}<span class="term-block"></span></div>
  <div class="term-response">${data.result}</div>
  <div class="term-return"><span>status <strong>${data.status}</strong></span><span>exit <strong>${data.code}</strong></span></div>
  <p class="term-note">${data.note}</p>`;
}
function repaint(root,s){
 const r=s.tool==='r',output=r?dryRun(s.fixed,s.valid):wiki(s.network,s.agent);
 root.dataset.match=String(output.ok);
 root.querySelectorAll('[data-tool]').forEach(e=>e.hidden=e.dataset.tool!==s.tool);
 root.querySelector('.term-output').innerHTML=transcript(s.tool,output);
 root.querySelector('.term-graphic').innerHTML=terminalArt(s.tool,output.ok);
}
function wireConsole(root,options){
 const s={tool:'r',fixed:false,valid:false,network:false,agent:false};
 root.addEventListener('click',e=>{
   const b=e.target.closest('[data-toolkey],[data-option]');
   if(!b)return;
   const {toolkey,option}=b.dataset;
   if(toolkey)s.tool=toolkey;
   else if(option==='fixed'||option==='old')s.fixed=option==='fixed';
   else s[option]=!s[option];
   repaint(root,s);
 },options);
 repaint(root,s);
}
export { dryRun, wiki, cliThumb, consolePanel, wireConsole };
