import {readFileSync} from 'node:fs';
import {parse,renderSync as html} from 'ultrahtml';
import {querySelector as q,querySelectorAll as all} from 'ultrahtml/selector';

export const routes={home:'/',work:'/proof/',about:'/now/',sdk:'/work/skills-sdk/',proof:'/work/skillsbar/',cli:'/work/cli-proof-series/',demo:'/demos/skillsbar/',error:'/404.html'};
export const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
// Read all Astro outputs first. Several views use the About page for contact details.
const documents = new Map(Object.entries(routes).map(([name, path]) => {
 const file = path.slice(1) + (name === 'error' ? '' : 'index.html');
 return [name, read('../../../dist/' + file)];
}));
const names=new Set('article header section img ul li ol a p strong dd dt dl div figure figcaption span small aside button details summary legend fieldset noscript h1 h2 h3 code pre'.split(' '));
const attrs=new Set('class id width height alt href src srcset sizes fetchpriority loading decoding hidden data-cutout aria-labelledby aria-label aria-hidden aria-live aria-pressed role tabindex type data-next data-scenario data-status'.split(' '));
function assertLink(href){
 if(Object.values(routes).includes(href)||href==='mailto:jscraik@brainwav.io')return;
 if(!/^https:\/\/(?:github\.com\/jscraik|www\.linkedin\.com\/in\/jscraik|x\.com\/jscraik)(?:\/[\w./-]*)?$/.test(href))throw Error('Unexpected destination');
}
function clean(node){
 if(node.type===2)return;
 if(node.name==='script'||node.name==='canvas')return false;
 if(!names.has(node.name))throw Error('Unexpected element '+node.name);
 for(const attr of Object.keys(node.attributes)){
  if(!attrs.has(attr))delete node.attributes[attr];
 }
 if(node.name==='a')assertLink(node.attributes.href);
 if(node.name==='img'&&!/^\/(?:personal|products)\/[\w/-]+\.webp$/.test(node.attributes.src))throw Error('Unexpected image');
 node.children=node.children.filter(c=>clean(c)!==false);
}
export function loadPage(name){
 const raw=documents.get(name);
 const data=parse(raw.match(/<main\b[^>]*>([\s\S]+?)<\/main>/)[1]);
 data.children=data.children.filter(c=>clean(c)!==false);
 const title=raw.match(/<title>(.*?)<\/title>/)[1];
 const desc=raw.match(/<meta name="description" content="([^"]+)"/)[1];
 return {name,path:routes[name],data,title,desc};
}
export const markup=(data,s)=>html(q(data,s));
export const inner=node=>node.children.map(html).join('');
export {q,all,html};
