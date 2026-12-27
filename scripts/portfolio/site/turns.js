// World axes in the brand kit's portrait. x points right, y up, z towards the reader.
export const quarter=Math.PI/2;
const mix=[[1,1,quarter],[0,1,-quarter],[2,1,quarter],[1,-1,-quarter]];
export const sequence=[...mix,...mix.slice().reverse().map(([a,b,t])=>[a,b,-t])];
export const byKey={
 ArrowRight:[1,1,quarter],ArrowLeft:[1,1,-quarter],
 ArrowUp:[0,1,-quarter],ArrowDown:[0,1,quarter]
};
const limit=(v,amt)=>Math.max(-amt,Math.min(amt,v));
function world([x,y,z],{yaw,pitch}){
 const a=y*Math.cos(pitch)+z*Math.sin(pitch);
 const b=z*Math.cos(pitch)-y*Math.sin(pitch);
 return [x*Math.cos(yaw)-b*Math.sin(yaw),a,x*Math.sin(yaw)+b*Math.cos(yaw)];
}
// Invert the brand-kit cube.ts camera to pick the visible tile, not a screen third.
// The view is fixed while picking. Only the front, top and right can face the reader.
export function pick(view,u,v,fit=1){
 const eye=world([0,0,12.26],view);
 // The shader scales the lens and vertical offset together. Its horizontal offset stays fixed.
 const lens=5.378*fit;
 const ray=world([(2*u-1.01)/lens,(1-.1*fit-2*v)/(lens*1480/1400),-1],view);
 const hits=eye.map((p,i)=>(1.5-p)/ray[i]);
 const t=Math.max(...hits);
 const point=eye.map((p,i)=>p+t*ray[i]);
 if(point.some(x=>Math.abs(x)>1.501))return null;
 return {face:hits.indexOf(t),point};
}
export function slice(hit,vertical){
 const axis=vertical?(hit.face===0?2:0):(hit.face===1?2:1);
 const layer=limit(Math.round(hit.point[axis]),1)||0;
 return [axis,layer,axis===2?-1:1];
}
export const angle=(dx,extent)=>limit(dx/(extent*.36),quarter);
export function destination(distance,speed,extent){
 const fling=Math.abs(speed)>500&&Math.abs(distance)>8&&Math.sign(distance)===Math.sign(speed);
 return fling||Math.abs(distance)>=extent*.16?Math.sign(distance)*quarter:0;
}
// Critically damped return, seeded with radians per second at release.
export function settle(start,end,speed,seconds){
 const k=32,delta=start-end,velocity=limit(speed,14);
 return limit(end+(delta+(velocity+k*delta)*seconds)*Math.exp(-k*seconds),quarter);
}
export const ease=t=>t*t*(3-2*t);
