import {makeCube,home} from '../../../packages/brand-kit/cube.ts';

export {home};

async function photo(src){
 const img=new Image();
 img.src=src;
 await img.decode();
 return img;
}

export async function loadCube(canvas,signal){
 const [tiles,sheet]=await Promise.all([photo(ART.tiles),photo(ART.sheet)]);
 if(signal.aborted)return null;
 const ink=getComputedStyle(canvas).getPropertyValue('--bw-ink').trim();
 return makeCube(canvas,tiles,sheet,ink);
}

export function fitCube(canvas){
 const scale=Math.min(2,devicePixelRatio||1);
 if(!canvas.clientWidth)return;
 const w=Math.round(canvas.clientWidth*scale),h=Math.round(canvas.clientHeight*scale);
 if(w!==canvas.width||h!==canvas.height){
  canvas.width=w;
  canvas.height=h;
 }
}

export function releaseCube(canvas){
 canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
}
