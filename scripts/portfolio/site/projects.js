import {guideThumb} from './guide.js';
import {parcelThumb,nameSheet,wireLabel} from './parcel.js';
import {proofThumb,inspector,wireInspector} from './proof.js';
import {cliThumb,consolePanel,wireConsole} from './terminal.js';
const previews={
 parcel:{cover:parcelThumb,example:nameSheet,bind:wireLabel},
 proof:{cover:proofThumb,example:inspector,bind:wireInspector},
 cli:{cover:cliThumb,example:consolePanel,bind:wireConsole},
 cube:{cover:guideThumb}
};
export function example(p){return previews[p.art].example()}
export function activate(el,p,signal){previews[p.art].bind(el,{signal})}
function cover(p){return previews[p.art].cover()}
function projectCard(p,i,link,kit,description){
 const study=p.path?link(p.path,'Case study',p.name+' case study'):'';
 const open=`data-act="project-${i}" aria-haspopup="dialog"`;
 return `<article class="example" id="${p.slug}">
   <button class="work-art art-${p.art}" data-plain="The complete illustration is a project grid cell." type="button" ${open} aria-label="${p.name}. ${p.action}">${previews[p.art].cover()}</button>
   <div class="summary"><h3>${p.name}</h3><p>${description}</p>
    <div class="project-links">${kit.action(i,p.action,'link')}${study}</div>
   </div></article>`;
}
function demoPage(p,link,button,path,returnLabel){
 const follow=p.path===path||path==='/demos/skillsbar/'&&p.art==='proof'
  ? button(returnLabel,'back-to-study')
  : link(p.path,'Case study',p.name+' case study');
 const inspect=p.art==='proof'&&path!=='/demos/skillsbar/'?link('/demos/skillsbar/','Open full demo'):'';

 return `<div class="case-link">${follow}</div>
  <div class="sample sample-${p.art}">${previews[p.art].example()}</div>
  <div class="sample-notes"><h3>My part</h3><p>${p.part}</p><p>${p.evidence}</p></div>
  <div class="links">${inspect}${link('/proof/','All work and evidence')}${button('Other examples','work')}</div>`;
}
function bindDemo(panel,project){
 const title=panel.querySelector('#panel-title'), link=panel.querySelector('.case-link');
 const root=panel.querySelector('.sample'), events=new AbortController();
 panel.setAttribute('data-example',project.art);
 panel.querySelector('.close').before(title,link);
 previews[project.art].bind(root,{signal:events.signal});
 return ()=>{
   events.abort();
   title.remove();
   link.remove();
   panel.removeAttribute('data-example');
 };
}
export { cover, projectCard, demoPage, bindDemo };

export function bindComparison(reading){
 const pair=reading.querySelector('.case-results');
 reading.querySelector('.compare-head').addEventListener('click',e=>{
   const key=e.target.closest('button[data-compare]');
   if(!key)return;
   pair.dataset.display=key.dataset.compare;
   Array.from(pair.children).forEach((item,i)=>item.hidden=key.dataset.compare!=='0'&&(+key.dataset.compare)!==(i+1));
 });
}
