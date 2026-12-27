import {build} from 'esbuild';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve,dirname,basename} from 'node:path';
import {compile} from '@tailwindcss/node';
import {Scanner} from '@tailwindcss/oxide';
import {readFileSync,readdirSync,mkdtempSync,rmSync,rmdirSync} from 'node:fs';
const dir=dirname(fileURLToPath(import.meta.url));
const ui=resolve(dir,'../../../packages/brand-kit/ui');
 // Read the workspace's TSX directly. Resolve Astro's SVG ?url imports for static HTML.
 const plugin={name:'kit',setup(b){
  b.onResolve({filter:/^@brainwav\/brand-kit\/ui\//},args=>({path:resolve(ui,basename(args.path)+'.tsx')}));
  b.onResolve({filter:/\.svg\?url$/},args=>({path:basename(args.path).slice(0,-4),namespace:'marks'}));
  b.onLoad({filter:/./,namespace:'marks'},args=>({contents:JSON.stringify('/assets/'+args.path),loader:'json'}));
 }};
export async function loadKit(){
 const temp=mkdtempSync(resolve(dir,'.render-')),outfile=resolve(temp,'server.mjs');
 try{
  await build({entryPoints:[resolve(dir,'kit-server.tsx')],bundle:true,jsx:'automatic',format:'esm',platform:'node',packages:'external',plugins:[plugin],outfile});
  return await import(pathToFileURL(outfile).href);
 } finally {
  rmSync(outfile,{force:true});
  rmdirSync(temp);
 }
}
export async function theme(put,copy){
 const {build}=await compile(readFileSync(resolve(ui,'theme.css'),'utf8'),{base:ui,onDependency:()=>{}});
 const scan=new Scanner({sources:[{base:ui,negated:false,pattern:'*.tsx'},{base:dir,negated:false,pattern:'kit-*.tsx'}]});
 const css=build(scan.scan()).replaceAll('url(assets/','url(');
 for(const file of readdirSync(resolve(ui,'../assets'))){
  if(/^(?:geist(?:-mono)?|newsreader)-(?:core|extended)\.woff2$|^name-jamie(?:-narrow)?\.svg$/.test(file))copy('assets/'+file,resolve(ui,'../assets',file));
 }
 put('assets/kit.css','@layer baseStudy, theme, base, components, utilities;\n'+css);
}
