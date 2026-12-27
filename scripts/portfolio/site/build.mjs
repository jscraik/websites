import postcss from 'postcss';
import {build} from 'esbuild';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {routes,read,loadPage} from './content.mjs';
import {contents,footer} from './pages.mjs';
import {loadKit,theme} from './kit-build.mjs';
const kit=await loadKit();

const base=dirname(fileURLToPath(import.meta.url)),root=resolve(base,'../../..');
const out=resolve(root,'dist'),source=path=>readFileSync(resolve(root,path),'utf8');
const put=(path,data)=>{
 const dest=resolve(out,path);if(!dest.startsWith(out+'/'))throw Error(path);
 mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,data);
};
const copy=(path,from=resolve(root,'public',path))=>put(path,readFileSync(from));
const art={
 ripple:'assets/ripple.png',letters:'assets/opening-type.svg',mark:'assets/brainwav-icon-small.svg',
 message:'assets/opening-messaging.png',tick:'assets/opening-handover.png',
 sheet:'assets/portrait-styles-small.webp',tiles:'assets/portrait-tiles.png',
 jsc:'brand/jsc-charcoal.png',paperMark:'brand/jsc-off-white.png',
 parcel:'products/skills-sdk-parcel.webp',proofIcon:'products/skillsbar/icon-112.webp',
 cube:'products/brand-guide.webp',army:'personal/jamie-army.webp',portrait:'personal/jamie-developer.webp'
};
const pieces=source('apps/brand/dist/index.html').match(/<svg [^>]*?class="release-ring"[^>]*>[\s\S]*?<\/svg>/g);
const digital=source('apps/brand/src/components/DigitalTile.astro').match(/<svg [\s\S]*?<\/svg>/)[0];
if(!pieces?.[0].includes('stroke-dasharray')||!pieces[1].includes('ellipse'))throw Error('Build the guide first');
const svg={digital,printRing:pieces[0],networkRing:pieces[1]};
for(const s of Object.values(svg)){
 if(/<script|\son[a-z]+\s*=|<foreignObject|<image|href=|(?:https?:|javascript:)/i.test(s))throw Error('Unexpected SVG content');
}
function copyArt(){
 for(const path of Object.values(art)){
  if(path.startsWith('assets/'))copy(path,resolve(root,'packages/brand-kit',path));else copy(path);
 }
 for(const name of ['cycling-helmet','macro-flower','grumpy-grinch'])copy('personal/'+name+'.webp');
 for(const name of ['favicon-jsc.png','favicon.svg','jamie-profile-640.webp'])copy(name);
 for(const name of ['geist','geist-mono','newsreader'])copy('brand/fonts/'+name+'-variable.woff2');
 const credit=['node_modules/react/LICENSE','node_modules/react-dom/LICENSE','node_modules/lucide-react/LICENSE','node_modules/tailwindcss/LICENSE','node_modules/radix-ui/LICENSE','node_modules/three/LICENSE','public/brand/fonts/Geist-OFL.txt','public/brand/fonts/Newsreader-OFL.txt'].map(source).join('\n');
 put('assets/licences.txt',credit);
}
function head(page){
 const clean=str=>str.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
 const indexing = page.name === 'error' ? '<meta name="robots" content="noindex, nofollow">' :
  `<link rel="canonical" href="https://jscraik.com${page.path}">
  <meta property="og:url" content="https://jscraik.com${page.path}">`;
 return `${indexing}
 <title>${clean(page.title)}</title>
 <meta name="description" content="${clean(page.desc)}">
 <meta name="theme-color" content="#fafaf8">
 <meta property="og:title" content="${clean(page.title)}">
 <meta property="og:description" content="${clean(page.desc)}">
 <meta property="og:image" content="https://jscraik.com/social/jamie-scott-craik.jpg">
 <meta property="og:image:alt" content="Jamie Scott Craik. I find why developer tools fail and prove it.">
 <link rel="icon" href="__ROOT__favicon-jsc.png" sizes="64x64">
 <link rel="icon" type="image/svg+xml" href="__ROOT__favicon.svg">
 <link rel="apple-touch-icon" href="__ROOT__apple-touch-icon.png">
 <link rel="stylesheet" href="__ROOT__assets/kit.css">\n <link rel="stylesheet" href="__ROOT__assets/portfolio.css">`;
}
function publicLinks(html){
 return html.replace(/<a ([^<>]*?)href="(\/[^"]*)"/g,(_,attrs,url)=>{
  if(!Object.values(routes).includes(url))throw Error('Unexpected route '+url);
  return `<a ${attrs}data-route="${url}" data-internal href="${url}"`;
 }).replaceAll('__ROOT__','/');
}
function generate(page){
 const path=page.path.slice(1)+(page.name==='error'?'':'index.html');
 globalThis.ART=Object.fromEntries(Object.entries(art).map(([k,v])=>[k,'/'+v]));
 const content=contents(page,kit);
 const doc=read('page.html').replace('<!--HEAD-->',()=>head(page))
  .replace('<!--HEADER-->',()=>kit.header(page.path)).replace('<!--CONTROLS-->',()=>kit.controls).replace('<!--CLOSE-->',()=>kit.close)
  .replace('<!--READING-->',()=>content).replace('<!--FOOT-->',()=>footer(page,kit))
  .replace('__NAME__',page.name).replace('__PATH__',page.path)
  .replace('<!--INSPECTOR-->',page.name==='demo'?'<script type="module" src="__ROOT__assets/inspector.js"></script>':'');
 put(path,publicLinks(doc));
}
const demo=source('src/pages/demos/skillsbar.astro');
async function bundle(filename,contents,loader,resolveDir){
 const output=await build({stdin:{contents,loader,resolveDir},bundle:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},minify:true,format:'iife',target:['safari16','chrome112'],write:false,legalComments:'inline'});
 put('assets/'+filename,output.outputFiles[0].text);
}
async function scripts(){
 const vars=`const ROOT=document.body.dataset.root;
 globalThis.ART={...Object.fromEntries(Object.entries(${JSON.stringify(art)}).map(([k,v])=>[k,ROOT+v])),...globalThis.INLINE_ART,...${JSON.stringify(svg)}};\n`;
 // Fetch Three.js only when the keyboard or 404 keys need it.
 await build({
  stdin:{contents:vars+read('main.js'),resolveDir:base},
  bundle:true,splitting:true,format:'esm',jsx:'automatic',minify:true,
  target:['safari16','chrome112'],legalComments:'inline',
  outdir:resolve(out,'assets'),entryNames:'portfolio',chunkNames:'[name]-[hash]'
 });
 // Only use the reviewed local demo implementation. No scripts from captured HTML run.
 const text=demo.match(/<script>([\s\S]*?)<\/script>/)?.[1]
   // Radix manages aria-checked for this single-select group.
   .replace(/^.*querySelectorAll<HTMLButtonElement>\("\.scenario"\).*setAttribute\("aria-pressed".*$/m,'')
   .replace(/^.*getElementById\("copy-command"\).*addEventListener.*$/m,'');
 if(!text?.includes('refresh-demo'))throw Error('Check demo entry point');
 await bundle('inspector.js',text,'ts',resolve(root,'src/pages/demos'));
}
function styles(){
 const face=(label,file)=>`@font-face{font-family:${label};font-weight:100 900;font-display:swap;src:url("../brand/fonts/${file}-variable.woff2") format("woff2")}`;
 const fonts=face('Geist','geist')+face('Mono','geist-mono')+face('News','newsreader');
 const sheets=['style','guide','projects','parcel','proof','terminal','reading','board','puzzle','missing'].map(name=>read(name+'.css'));
 const native=demo.match(/\.focus-inspector \{ min-width:[\s\S]*?(?=\.demo-reading h2)/)?.[0].split('\n').filter(rule=>!/(?:\.scenario(?:[ :\[,{]|$)|#copy-command|\.refresh-button)/.test(rule)).join('\n');
 if(!native)throw Error('Inspector styling unavailable');
 const stylesheet=[fonts,'@layer baseStudy {',...sheets,'.full-demo {\n'+native+'\n}', '}',read('compact.css'),read('light-study.css'),read('access.css')].join('\n');
 postcss.parse(stylesheet);
 put('assets/portfolio.css',stylesheet);
}

await theme(put,copy);copyArt();styles();await scripts();
for(const name of Object.keys(routes))generate(loadPage(name));
