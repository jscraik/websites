const points=Array.from({length:45},(_,i)=>i);
function paperMark(x,y,fixed){
 if(fixed)return Math.abs(y-(10-Math.abs(x+3)))<2.1&&x>=-9&&x<=10;
 return (Math.abs(x)<=1&&y>=-6&&y<=6)||(x*x+(y-11)**2<=4);
}
function paper(x,y,fixed){
 if(Math.abs(x)>15||Math.abs(y)>20||x-y>26)return -1;
 if(x>=6&&y<=-11)return x-y>=25?6:4;
 if(Math.abs(x)===15||Math.abs(y)===20)return 7;
 if(paperMark(x,y,fixed))return 9;
 return (x+15)/10+(y+20)/26+1;
}
function globe(x,y,connected){
 const r=x*x+y*y;
 if(r>399)return -1;
 if(!connected&&Math.abs(x+y)<2.5)return 9;
 const c=x*x/(1-y*y/400);
 if(Math.abs(c-106)<15||r>345||Math.abs(x)<1||Math.abs(y%9)===0)return 7;
 return (20-x)/8+(y+19)/32;
}
const strokes=[
 'h.1', 'h.1m-.1-3h.1', 'm-2-1h4m-4 3h4', 'm-2 0h4m-2-2v4',
 'm-2 0h4m-2-2v4m-2-4l4 4m0-4l-4 4', 'm-1.5-2.6v5.2m3 0v-5.2m-4 1.3h5m-5 2.6h5',
 'm-2-2h4v4h-4z', 'm-2.5-2.5h5v5h-5z', 'm-3-3h6v6h-6z'
];
function contour(x,y,type,good){
 const z=type==='r'?paper(x,y,good):globe(x,y,good);
 return z===9?8:Math.min(7,Math.floor(z));
}
function raster(type,good){
 const groups=strokes.map(()=>'');
 for(const y of points)for(const x of points){
   const idx=contour(x-22,y-22,type,good);
   if(idx>=0)groups[idx]+=`M${x*10+5} ${y*10+5}${strokes[idx]}`;
 }
 return groups;
}
function terminalArt(type,good){
 const paths=raster(type,good).map((d,i)=>{
   const tone=i===8?'currentColor':'var(--lit)';
   return `<path fill="${i>5?tone:'none'}" stroke="${tone}" opacity="${Math.min(1,.54+i*.075)}" d="${d}"/>`;
 });
 return `<svg class="term-art" viewBox="0 0 450 450" aria-hidden="true" focusable="false">
 <g stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths.join('')}</g></svg>`;
}
export { terminalArt };
