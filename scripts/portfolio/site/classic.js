import {work} from './projects-data.js';
import {keymap} from './board.js';

function projectDetails(p,i,start,button,route){
 const open=button(p.action+' ↗','project-'+i,'go');
 const read=p.path?route(p.path,'Case study ↗',p.name+' case study'):route('/proof/','See all work ↗');
 return `<div data-description="${i}"${i===start?'':' hidden'}>
    <h1>${p.name}<em>.</em></h1><p>${p.detail}</p>
    <div class="links">${open}${read}</div>
  </div>`;
}
export function projectMarkup(layout,start,button,route){
 const details=work.map((p,i)=>projectDetails(p,i,start,button,route)).join('');
 return `<section class="step" data-role="projects" aria-label="Selected work">
  <div class="story">
   <div class="kicker"><i></i>Selected work <span class="chapter">/ 02</span></div>
   <div class="description">${details}</div>
   ${keymap(layout.keys,start,'Projects')}
  </div>
 </section>`;
}
