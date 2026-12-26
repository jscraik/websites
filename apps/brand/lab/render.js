// render(canvas, config, colours) is a pure function: the same config, seed included, draws the same cover.
// All randomness comes from the seed. Colours come from the design tokens.
function rng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Order the marks by how much ink each really has in Geist Mono.
function ramp(marks){const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d",{willReadFrequently:true});
  return [...marks].map(m=>{x.clearRect(0,0,64,64);x.font="600 48px GM";x.textBaseline="middle";x.textAlign="center";x.fillText(m,32,32);const d=x.getImageData(0,0,64,64).data;let s=0;for(let i=3;i<d.length;i+=4)s+=d[i];return[m,s]}).sort((a,b)=>a[1]-b[1]).map(v=>v[0])}
const clamp=v=>Math.max(0,Math.min(1,v));
export function render(cv,cfg,C,attempt=0){const W=1600,H=900;cv.width=W;cv.height=H;const x=cv.getContext("2d");const R=rng(cfg.seed);
  const dark=cfg.ground==="ink",bg=dark?C.ink:C.paper,fg=dark?C.paper:C.ink,main=dark?C.blue:C.ink;
  x.fillStyle=bg;x.fillRect(0,0,W,H);
  const cw=cfg.cell*.6,ch=cfg.cell,M=ramp(".:-=+*#%@");const cols=Math.ceil(W/cw),rows=Math.ceil(H/ch);
  // A fine buffer, four by six samples to a character, with depth so near hides far.
  const SX=4,SY=6,BW=cols*SX,BH=rows*SY,Z=new Float32Array(BW*BH).fill(-1e9),L=new Float32Array(BW*BH),K=new Uint8Array(BW*BH),sx=cw/SX,sy=ch/SY;
  const dot=(px,py,z,l,k,r=1)=>{const i=Math.round(px/sx),j=Math.round(py/sy);for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const u=i+di,v=j+dj;if(u<0||v<0||u>=BW||v>=BH)continue;const n=v*BW+u;if(z>Z[n]){Z[n]=z;L[n]=l;K[n]=k}}};
  const lv=(()=>{const v=[-.45,-.62,.64],n=Math.hypot(...v);return v.map(c=>c/n)})();
  const lit=(nx,ny,nz)=>{const d=Math.max(0,nx*lv[0]+ny*lv[1]+nz*lv[2]);return .14+.74*d+.22*Math.pow(d,12)};
  const cx=W*cfg.cx,cy=H*cfg.cy,phase=R()*6.28,p2=R()*6.28,swayX=R()-.5,swayZ=R()-.5;
  const ball=(x0,y0,z0,r)=>{for(let a=0;a<Math.PI;a+=.008)for(let b=0;b<Math.PI*2;b+=.008/Math.max(.25,Math.sin(a))){const nx=Math.sin(a)*Math.cos(b),ny=Math.sin(a)*Math.sin(b),nz=Math.cos(a);if(nz<0)continue;dot(x0+r*nx,y0+r*ny,z0+r*nz,.45+.6*lit(nx,ny,nz),1,0)}};
  if(cfg.mode==="ring"){const Rr=cfg.size*H,rr=Rr*cfg.tube,tx=cfg.tiltX+swayX*.45,tz=cfg.tiltZ+swayZ*1.4;
    const rot=(x,y,z)=>{const y1=y*Math.cos(tx)-z*Math.sin(tx),z1=y*Math.sin(tx)+z*Math.cos(tx);return[x*Math.cos(tz)-y1*Math.sin(tz),x*Math.sin(tz)+y1*Math.cos(tz),z1]};
    for(let u=0;u<6.2832;u+=.004)for(let v=0;v<6.2832;v+=.012){const rib=1+cfg.rib*Math.sin(u*cfg.ribs+phase);const n=rot(Math.cos(u)*Math.cos(v),Math.sin(u)*Math.cos(v),Math.sin(v));
      const q=rot((Rr+rr*rib*Math.cos(v))*Math.cos(u),(Rr+rr*rib*Math.cos(v))*Math.sin(u),rr*rib*Math.sin(v));const f=1600/(1600-q[2]);if(n[2]<-.1)continue;dot(cx+q[0]*f,cy+q[1]*f,q[2],lit(...n),0,0)}
    if(cfg.core>0)ball(cx,cy,0,Rr*cfg.core)}
  if(cfg.mode==="wave"){ // A few traces, like a brain-wave readout. Each swells in the same place.
    let best=[0,1e9];for(let i=0;i<cfg.lines;i++){const base=H*(cfg.top+i*cfg.gap),ph=phase+i*.9,q=p2+i*1.7,th=ch*(.75+i*.3);
      const at=px=>{const u=px/W,env=Math.exp(-Math.pow((u-cfg.ox)/cfg.spread,2));return base-H*cfg.size*(.5+i*.17)*env*Math.sin(u*cfg.freq*6.28+ph+swayX*2)-H*.012*Math.sin(u*31+q)};
      for(let px=0;px<W;px+=1){const y=at(px),slope=(at(px+2)-at(px-2))/4,half=th*Math.sqrt(1+slope*slope*.35),u=px/W,env=Math.exp(-Math.pow((u-cfg.ox)/cfg.spread,2));
        for(let d=-half;d<=half;d+=sy){const edge=1-Math.abs(d)/half;dot(px,y+d,i,clamp(.12+edge*(.45+i*.13)+env*.22),0,0)}
        if(i===cfg.lines-1&&y<best[1])best=[px,y]}}
    ball(best[0],best[1]-H*cfg.core*1.5,10,H*cfg.core)}
  const cells=[];
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){let n=0,s=0,o=0;for(let j=0;j<SY;j++)for(let i=0;i<SX;i++){const k=(row*SY+j)*BW+col*SX+i;if(L[k]>0){n++;s+=L[k];if(K[k])o++}}
    if(!n)continue;let v=(s/n)*Math.min(1,n/(SX*SY*.7));if(v<.07)continue;
    // Light means heavy marks on Ink; on Paper the shadows are the heavy ones.
    if(!dark)v=o>n/2?n/(SX*SY):Math.min(1,(n/(SX*SY))*(1.06-(s/n)*.92));
    const i=Math.min(M.length-1,Math.floor(clamp(Math.pow(v,cfg.gamma))*M.length));cells.push([col,row,M[i],o>n/2])}
  // The fixed frame: the same on every cover. That is what makes it a series.
  const lines=cfg.title.split("\n"),base=H-96,advance=96;x.font="400 92px NR";
  const tw=Math.max(...lines.map(l=>x.measureText(l).width)),titleTop=base-(lines.length-1)*advance-80;
  const label=[["br",fg],["AI",C.orange],["nwav",fg],[`  /  ${cfg.tag}`,fg]];x.font="500 30px GS";const lw=label.reduce((s,[v])=>s+x.measureText(v).width,0);

  // The words are never boxed out of the shape. The whole shape moves clear of them, or gets a little smaller.
  const sum=Array.from({length:rows+1},()=>new Int32Array(cols+1)),on=new Uint8Array(cols*rows);for(const[c,r]of cells)on[r*cols+c]=1;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)sum[r+1][c+1]=on[r*cols+c]+sum[r][c+1]+sum[r+1][c]-sum[r][c];
  const count=(c0,r0,c1,r1)=>{c0=Math.max(0,c0);r0=Math.max(0,r0);c1=Math.min(cols,c1);r1=Math.min(rows,r1);return c1>c0&&r1>r0?sum[r1][c1]-sum[r0][c1]-sum[r1][c0]+sum[r0][c0]:0};
  const boxes=[[96,titleTop,96+tw,base+24],[96,84,96+lw,120]].map(([l,u,r,d])=>[Math.floor((l-40)/cw),Math.floor((u-32)/ch),Math.ceil((r+40)/cw),Math.ceil((d+32)/ch)]);
  const clear=(dx,dy)=>boxes.every(([c0,r0,c1,r1])=>!count(c0-dx,r0-dy,c1-dx,r1-dy));
  // The wave crosses the whole width, so it may only move up or down.
  const across=cfg.mode==="wave"?0:Math.round(cols*.3),updown=Math.round(rows*.3);let move=null,best=1e9;
  for(let dx=0;dx<=across;dx++)for(let dy=-updown;dy<=updown;dy++){const cost=dx+Math.abs(dy)*1.2;if(cost>=best||!clear(dx,dy))continue;
    if(count(-dx,-dy,cols-dx,rows-dy)<cells.length*.82)continue;move=[dx,dy];best=cost}
  if(!move&&attempt<12)return render(cv,{...cfg,size:cfg.size*.93},C,attempt+1);
  const[dx,dy]=move??[0,0];
  x.textAlign="center";x.textBaseline="middle";x.font=`600 ${cfg.cell}px GM`;
  for(const[c,r,mark,hot]of cells){if(boxes.some(([c0,r0,c1,r1])=>c+dx>=c0&&c+dx<c1&&r+dy>=r0&&r+dy<r1))continue;x.fillStyle=hot?C.orange:main;x.fillText(mark,(c+dx)*cw+cw/2,(r+dy)*ch+ch/2)}
  x.textAlign="left";x.textBaseline="alphabetic";
  x.font="400 92px NR";x.fillStyle=fg;lines.forEach((l,i)=>x.fillText(l,96,base-(lines.length-1-i)*advance));
  x.font="500 30px GS";let lx=96;for(const[s,col]of label){x.fillStyle=col;x.fillText(s,lx,112);lx+=x.measureText(s).width}
  // How it had to adjust, so a test can tell a clean fit from a forced one.
  return{fitted:!!move,moved:[dx,dy],shrunk:attempt};
}
