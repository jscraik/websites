import {loadPage,markup,inner,html,q,all} from './content.mjs';
import {work,intro,socials} from './projects-data.js';
import {projectCard,example} from './projects.js';
import {cliThumb} from './terminal.js';
let ui;
const book=(i,label)=>`<div class="kicker"><i></i>${label} <span class="chapter">/ ${String(i).padStart(2,'0')}</span></div>`;
const arrow=t=>ui.arrow(t);
const link=(url,text,label='')=>`<a class="link" href="${url}"${label?' aria-label="'+label+'"':''}>${text} ${arrow('↗')}</a>`;
const action=(i,variant='outline')=>ui.action(i,work[i].action,variant);
const launch=i=>ui.invite(i,i<0?'Try the keyboard':'Use the keyboard');
const num=n=>String(n+1).padStart(2,'0');
function picture({attributes:attrs},kind){
 return `<img class="${kind}" width="${attrs.width}" height="${attrs.height}" src="${attrs.src}" alt="${attrs.alt}" decoding="async"${kind==='face'?' srcset="'+attrs.srcset+'" sizes="'+attrs.sizes+'" fetchpriority="high"':' loading="lazy"'}>`;
}
function opening(data){
 return `<section class="opening" aria-labelledby="main-title"><div class="copy">
    ${book(1,'Software development')}<h1 id="main-title">${intro[0].title}</h1>
    <p>${intro[0].text}</p>
    <div class="links">${ui.go('#selected-work','See my work')}${link('/now/','My background')}</div>
   </div>${picture(q(data,'.home-opening__portrait'),'face')}</section>`;
}
function home(data){
 const army=q(loadPage('about').data,'.about-portrait');
 const projects=work.map((p,i)=>projectCard(p,i,link,ui,p.detail)).join('');
 return opening(data)+`<section id="selected-work" class="selected" data-type="1" aria-labelledby="projects-title">
  <div class="section-heading"><h2 id="projects-title">Selected work</h2>${link('/proof/','See all work')}</div>
  <div class="examples">${projects}</div>
 </section>
 <section class="past" id="before-software">${picture(army,'army')}<div>${book(3,'Before software')}
   <h2>${intro[1].title}</h2><p>${intro[1].text}</p>${link('/now/','My background')}</div></section>`;
}
function faceButton(i,art){
 const p=work[i];
 return `<button data-plain="The project artwork opens its interactive example." type="button" class="reading-visual art-${p.art}" data-act="project-${i}" aria-label="${p.name}. ${p.action}" aria-haspopup="dialog">${art}</button>`;
}
function puzzle(el,i){
 return `<figure class="puzzle" data-puzzle data-state="loading">
 <div class="puzzle-stage reading-visual art-cube">
  <button data-cover data-plain="The still portrait opens the guide when 3D is unavailable." data-act="project-${i}" aria-label="Brand guide. Explore the guide" aria-haspopup="dialog" type="button">${markup(el,'img')}</button>
  <button data-twist hidden type="button" data-plain="The hit area tracks a drag on the individual tiles of the 3D model." aria-label="Turn a layer of Jamie’s portrait cube" aria-describedby="turn-instructions"><canvas width="740" height="700" aria-hidden="true"></canvas></button>
 </div>
 <figcaption hidden><span><span class="turn-prompt">Drag a layer or tap the cube.</span><span class="turn-keys">Pick 1–3, then use the arrows.</span></span>${ui.puzzleControls}
 <span id="turn-instructions" class="sr">Left and right turn the top row. Up and down turn the right column. Choose 1, 2 or 3 first to pick a row from the top or a column from the left. Enter makes the next turn. Home restores the portrait.</span>
 <span class="sr" role="status"></span></figcaption>
 </figure>`;
}
function workResult(el){
 const figure=q(el,'.work-result');
 const output=q(figure,'pre'),caption=q(figure,'figcaption');
 caption.attributes.id='sdk-result-caption';
 delete output.attributes['aria-label'];
 output.attributes['aria-describedby']=caption.attributes.id;
 return html(figure);
}
function projectArt(el,i){
 if(i===2)return puzzle(el,i);
 if(i===0)return workResult(el);
 if(i===3)return `<button data-plain="The illustration is a cell in the project grid." type="button" class="work-art art-cli" data-act="project-3" aria-label="Try the CLI commands" aria-haspopup="dialog">${cliThumb()}</button>`;
 return faceButton(i,markup(el,'img'));
}
function entry(el,i){
 const p=work[i],details=markup(el,'dl');
 const summary=markup(el,'p'),where=q(el,'.work-links');
 const more=where?inner(where):'';
 return `<article class="work-entry" id="${p.slug}">
  <div class="entry-art">${projectArt(el,i)}</div>
  <div class="entry-body">${book(i+1,p.tool)}<h2>${p.name}</h2>${summary}
  ${details}<div class="work-actions">${action(i)}${more}</div></div>
 </article>`;
}
function smallEntry(data){
 const p=work[3],cli=loadPage('cli').data;
 const summary=markup(data,'.home-index p'),where=markup(data,'.home-index a');
 const name=inner(q(data,'.home-index h2'));
 const facts=markup(cli,'.case-opening dl');
 return `<article class="work-entry" id="cli-tools"><div class="entry-art">${projectArt(data,3)}</div>
 <div class="entry-body">${book(4,name)}<h2>${p.name}</h2>${summary}${facts}
 <div class="work-actions">${action(3)}${link(q(data,'.home-index a').attributes.href,'Read the CLI Tools case study')}</div>
 </div></article>`;
}
function workPage(data){
 const items=all(data,'.home-project'),title=inner(q(data,'h1')).replace('check','<em>check</em>');
 const toc=work.map((p,i)=>`<a href="#${p.slug}"><span>${num(i)}</span> ${p.name}</a>`).join('');
 return `<div class="long work-page">
 <header class="work-intro"><div>${book(2,'Selected work')}<h1>${title}</h1></div>${markup(data,'.work-opening p')}</header>
 <nav class="jump-projects" aria-label="Project index">${toc}${launch(-1)}</nav>${items.map(entry).join('')}${smallEntry(data)}</div>`;
}
function about(data){
 const words=q(data,'.case-opening__words'),military=q(data,'.about-portrait');
 const face=q(loadPage('home').data,'.home-opening__portrait');
 const title=inner(q(words,'h1')).replace('Now I build software.','<em>Now I build software.</em>');
 const sections=all(data,'.case-section').filter(section=>section.attributes['aria-labelledby']!=='contact-title').map(section=>{
  if(section.attributes['aria-labelledby']!=='army-title')return html(section);
  return `<section class="case-section army-story" aria-labelledby="army-title">
   <div>${markup(section,'h2')}${picture(military,'about-portrait')}</div>${markup(section,'.case-section__body')}</section>`;
 }).join('');
 return `<article class="long background">
 <header class="bio"><div>${book(1,'About me')}<h1>${title}</h1>${markup(words,'p').replace('Warrant Officer Class 1','Warrant Officer Class One')}
 </div>
 ${picture(face,'face')}
 <div class="bio-details">${markup(words,'dl')}${markup(words,'.page-actions')}</div></header>${sections}</article>`;
}
function caseSections(data,previous,next){
 return all(data,'.case-section').map(s=>{
  const id=s.attributes['aria-labelledby'];
  if(id==='links-title'){
    // The original next destination is in the adjacent study navigation below.
    const nav=all(s,'a').find(a=>a.attributes.href.startsWith('/work/'));
    if(!nav||![previous.path,next.path].includes(nav.attributes.href))throw Error('Review the case links');
    return html(s).replace(html(nav),'');
  }
  if(id!=='fault-title')return html(s);
  const options=['Both','Before','After'].map((t,i)=>`<button type="button" data-compare="${i}" aria-pressed="${!i}">${t}</button>`).join('');
  const picker=`<div class="compare-head" data-interactive><div data-choice aria-label="Show results">${options}</div></div>`;
  return html(s).replace('<div class="case-results">',picker+'<div class="case-results" data-display="0">');
 }).join('');
}

function caseExample(data,index,p){
 const original=index===3?markup(data,'.case-opening__result'):markup(data,'.case-opening img');
 const display=`<div class="sample sample-${p.art}" data-interactive data-inline="${index}"><h2 class="sr">${p.action}</h2>${example(p)}</div>`;
 const still=index===3?`<div class="recorded-answer">${original}</div>`:
  `<div class="static-sample reading-visual art-${p.art}">${original}</div>`;
 return {still,display};
}

function caseIntro(name,index,info,position,example){
 const kicker={sdk:'One letter over.',proof:'The wrong copy.',cli:'A false success.'}[name];
 const back=`<a class="link back" href="/proof/">${arrow('←')} All work</a>`;
 const controls=`<div class="work-actions">${ui.go('#fault-title','See the fix')}${launch(index)}</div>`;
 const extra=index===1?link('/demos/skillsbar/','Open the full SkillsProof demo'):'';
 return `${back}<header class="case-top"><div>${book(position+1,'Case study')}<h1>${inner(q(info,'h1'))}<br><em>${kicker}</em></h1>${markup(info,'p')}${controls}${extra}</div>${example}</header>`;
}

function study(data,name){
 const index={sdk:0,proof:1,cli:3}[name],info=q(data,'.case-opening__words'),p=work[index];
 const order=[0,1,3],position=order.indexOf(index);
 const next=work[order[(position+1)%order.length]],previous=work[order[(position+order.length-1)%order.length]];
 const sections=caseSections(data,previous,next);
 const {still,display}=caseExample(data,index,p);
 const example=`<div class="case-test">${display}${index===3?'':still}</div>`;
 return `<article class="long case-body">
  ${caseIntro(name,index,info,position,example)}
  <div class="study-summary">${markup(info,'dl')}</div>
  ${sections.replace('</section>',(index===3?still:'')+'</section>')}
  ${ui.rule}
  <nav class="turn-page" aria-label="Case studies"><a class="link" href="${previous.path}" rel="prev">${arrow('←')} ${previous.name}</a><a class="link" href="${next.path}" rel="next">Next · ${next.name} ${arrow('→')}</a></nav>
 </article>`;
}
function inspector(data){
 const main=inner(data).replace(/<button [^>]*id="refresh-demo".*?<\/button>/, ui.refresh)
  .replace(/<button [^>]*id="copy-command".*?<\/button>/,'<div id="copy-command" data-copy></div>')
  .replaceAll('class="stage"','data-plain="A cell in the nine-stage evidence grid." class="stage"')
  .replace('class="focus-inspector"','class="focus-inspector bw-dark"')
  .replace('<details class="fixture-note"', '<h2 class="sr">How this example works</h2><details class="fixture-note"')
  .replace('Every step. Every fault. One glance.', 'Every step. Every fault. <em>One glance.</em>');
 return `<div class="long full-demo">${main}</div>`;
}
function missing(){
 const keys=[['4','Work','/proof/'],['0','Home','/'],['4','About','/now/']];
 const caps=keys.map(([digit,label,url])=>
  `<a href="${url}" data-key="${digit}"><b aria-hidden="true">${digit}</b><span>${label}</span></a>`);
 return `<section class="long missing" aria-labelledby="not-found-title">
  <div><div class="kicker"><i></i>Page not found <span class="chapter">/ 404</span></div>
  <h1 id="not-found-title">That page <em>isn’t here.</em></h1>
  <p>The link may be out of date. These three keys still work.</p>
  <div class="links">${ui.go('/proof/','See my work')}${link('/','Back home')}</div></div>
  <nav class="return-keys" aria-label="404 shortcuts">
   <canvas aria-hidden="true"></canvas>${caps.join('')}
  </nav>
 </section>`;
}

export function contents(page,kit){
 ui=kit;
 const templates={home,about,work:workPage,sdk:study,proof:study,cli:study,demo:inspector,error:missing};
 return templates[page.name](page.data,page.name).replace(/<a class="main-button" href="([^"]+)">([^<]+)<\/a>/g,(_,href,t)=>ui.go(href,t));
}
export function footer(page,kit){
 const about=loadPage('about').data;
 const text=page.name==='about'?markup(q(about,'#contact-title').parent,'p'):page.name==='home'?'<p>I’m studying software development and building Skills SDK. I’m looking for a full-time role from June 2027.</p>':'<p>'+socials[0].text+'</p>';
 const social=socials.map(s=>({href:s.link,label:s.name==='Email'&&page.name==='about'?s.address:s.name}));
 const identity=page.name==='demo'?'<span>Software development · Career switcher · independent builder</span>':'';
 return `<div class="endpaper" id="contact" tabindex="-1">
 <div class="reach"><section aria-labelledby="contact-title">
  <h2 id="contact-title">Get in <em>touch.</em></h2>${text}${identity}
 </section>
 ${kit.footer(social)}</div></div>`;
}
