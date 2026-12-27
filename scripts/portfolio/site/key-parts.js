import * as T from "three";

// Each profile describes a series of rounded rectangles in the plane of the board.
// Bevels, hollow switch wells and gently dished key faces use the same cross-section.
const profiles=new Map();
const segments=14;
const ringSize=segments*4;

function addSlice(buffers,w,h,point,layer){
 const [z,margin,round,sy=1]=point;
 const W=w/2-margin,H=(h/2-margin)*sy,r=Math.min(round,W,H);
 for(let i=0;i<ringSize;i++){
  const corner=Math.floor(i/segments);
  const angle=Math.PI*.5*(corner+(i%segments)/(segments-1));
  const x=(corner===0||corner===3?1:-1)*(W-r)+r*Math.cos(angle);
  const y=(corner<2?1:-1)*(H-r)+r*Math.sin(angle);
  buffers.vertices.push(x,y,z);
  buffers.uv.push(x/w+.5,y/h+.5);
  if(layer)joinSlices(buffers.tri,layer,i);
 }
}

function joinSlices(tri,layer,i){
 const start=(layer-1)*ringSize;
 const a=start+i,b=start+(i+1)%ringSize;
 tri.push(a,b,b+ringSize,a,b+ringSize,a+ringSize);
}

function loft(w,h,profile){
 const id=JSON.stringify([w,h,profile]);
 if(profiles.has(id))return profiles.get(id);
 const buffers={vertices:[],uv:[],tri:[]};
 profile.forEach((point,i)=>addSlice(buffers,w,h,point,i));
 const geom=closeTop(buffers,profile.at(-1)[0]);
 profiles.set(id,geom);
 return geom;
}

function closeTop({vertices,uv,tri},height){
 const k=vertices.length/3;
 vertices.push(0,0,height);
 uv.push(.5,.5);
 for(let i=0;i<ringSize;i++)tri.push(k-ringSize+i,k-ringSize+(i+1)%ringSize,k);
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geom.setIndex(tri);
 geom.computeVertexNormals();
 return geom;
}
const vSource=`
varying vec3 vN,vP;
varying vec2 vUv;
void main(){
 vN=normalize(normalMatrix*normal);
 vUv=uv;
 vP=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fSource=`
uniform vec3 tint;
uniform float metal,shine,led,opacity,clear,accent,grooves,low,hi,stamp;
uniform sampler2D art;
varying vec3 vN,vP;varying vec2 vUv;
float noise(vec2 p){return fract(sin(dot(p.xy,vec2(19.132,72.673)))*43758.5453);}
void main(){
 vec3 n=normalize(vN);vec3 V=vec3(0.,0.,1.);
 vec3 key=normalize(vec3(-0.49,0.83,0.55)),fill=normalize(vec3(0.57,0.36,0.84));
 vec3 reflected=reflect(-V,n);
 float k=max(0.,dot(n,key)),f=max(0.,dot(n,fill)),ndv=max(0.,dot(n,V));
 float rim=pow(1.-ndv,3.);
 float relh=smoothstep(low,hi,vP.z);
 vec3 light=vec3(.55,.56,.61)+vec3(.53,.51,.48)*k+vec3(.13,.14,.17)*f;
 vec3 c=tint*light*(.56+.44*relh);
 float soft=pow(max(0.,dot(n,normalize(key+V))),17.);
 float gloss=pow(max(0.,dot(n,normalize(key+V))),75.);
 float strip=(1.-smoothstep(.0,.135,abs(reflected.x+.55)))*smoothstep(-.5,.7,reflected.y);
 float bounce=(1.-smoothstep(.0,.24,abs(reflected.x-.72)))*smoothstep(-.95,.4,reflected.y);
 float band=(1.-smoothstep(.08,.19,abs(reflected.y-.65)));
 c+=vec3(.89,.94,1.)*(.09*soft+.14*gloss+.13*strip+.16*bounce+.23*rim)*shine;
 if(metal>.0){
  float chrome=(.24+(.5+.5*reflected.x)*.32+smoothstep(-.15,.15,reflected.y)*.23+band*.28+strip*.34+bounce*.65+rim*.42+.15*gloss);
  vec3 metalTone=tint*chrome+vec3(.97,.97,1.)*rim*.32;
  c=mix(c,metalTone,metal);
 }
 if(grooves>.1){
  float a=atan(vP.x,vP.y);float rib=sin(grooves*a);
  c*=mix(.78+.22*rib,.99+.018*sin(length(vP.xy)*375.),smoothstep(hi-.04,hi,vP.z));
 }
 if(clear>0.0){
  vec2 q=abs(vUv-.5);
  float d=max(q.x,q.y);
  float fillet=.25-length(max(q-.25,0.))-min(max(q.x-.25,q.y-.25),0.);
  float frame=smoothstep(.255,.443,d);
  float r=length(q*vec2(.94,1.01));
  float stem=1.-smoothstep(.134,.221,r);
  float cross=1.-smoothstep(.025,.046,min(q.x,q.y));
  cross*=1.-smoothstep(.084,.122,max(q.x,q.y));
  float mold=exp(-pow(abs(fillet-.087)*25.,2.))*.085+exp(-pow(abs(fillet-.183)*28.,2.))*.042;
  vec3 resin=vec3(.59,.59,.59)*(.82+.19*relh);
  resin+=.021*frame+.028*smoothstep(.29,.402,d)+.43*mold;
  resin=mix(resin,vec3(.459,.472,.54)+cross*.014,stem*.42);
  resin+=.035*soft+.08*rim+.065*bounce+.054*strip+.03*band+.046*n.y;
  resin-=.059*(1.-smoothstep(.10,.42,q.y));
  float glow=clamp(led*.92+accent*.36,0.,1.);
  vec3 lamp=mix(resin,vec3(.95,.957,.97),.54)+tint*(.53+frame*.186+relh*.115)-vec3(.255);
  lamp=mix(lamp,vec3(.293,.33,.492)+cross*.045+.22*tint,stem*.22);
  c=mix(resin,lamp,glow);
 }
 if(stamp>.5&&hi>.13&&clear<.5&&tint.g>.75){
  vec2 q=vUv-.5;float w=grooves<-.5?2.:1.;
  float dish=length(vec2(max(abs(q.x)*w-(w-1.)*.486,0.),q.y));
  float d=1.-smoothstep(.31,.364,dish);
  float edge=1.-smoothstep(.315,.478,max(abs(q.x)*w-(w-1.)*.5,abs(q.y)));
  vec3 porcelain=vec3(.968,.969,.945)+.098*(n.z-.62)+n.y*.054;
  porcelain-=d*(.041+.052*(q.y+.375));
  c=mix(c,porcelain,.84*edge);
 }
 if(clear<.5)c+=tint*(led+.12*accent);
 if(tint.r>.92&&tint.g<.56&&clear<.5){c=mix(c,tint*(.57+.455*relh)+vec3(gloss*.092+.018*rim),.76);}
 c+=tint*.19*accent*max(0.,1.-relh);
 c+=(noise(gl_FragCoord.xy)-.5)*(.024+.036*min(1.,clear));
 if(stamp>0.){
  vec4 ink=texture2D(art,vUv);
  c=mix(c,ink.rgb,ink.a*smoothstep(hi-.055,hi-.016,vP.z));
 }
 gl_FragColor=vec4(c,opacity);
}`;
function rgb(hex){return new T.Vector3(...[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255))}
function material(color,p={}){
 const opts={metal:0,shine:1,led:0,opacity:1,clear:0,accent:0,grooves:0,low:0,hi:.3,stamp:0,art:null,...p,tint:rgb(color)};
 return new T.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(opts).map(([k,v])=>[k,{value:v}])),vertexShader:vSource,fragmentShader:fSource,transparent:opts.opacity<1,depthWrite:opts.opacity===1});
}
function mesh(parent,geo,mat,x,y,z){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
}
function block(parent,x,y,z,w,h,d,r,b,c,p={}){
 const profile=[[0,b,r-b/2],[b*.24,b*.3,r-.2*b],[b,0,r],[d-b,0,r],[d-.32*b,.25*b,r-.14*b],[d-.06*b,.67*b,r-b*.54],[d,b*1.2,r-b]];
 return mesh(parent,loft(w,h,profile),material(c,{hi:d,...p}),x,y,z);
}
function painted(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const x=canvas.getContext('2d');draw(x,w,h);
 const tx=new T.CanvasTexture(canvas);tx.anisotropy=4;tx.minFilter=T.LinearMipmapLinearFilter;return tx;
}
function stamp(mesh,tx){
 const u=mesh.material.uniforms;u.stamp.value=1;u.art.value?.dispose();u.art.value=tx;
}
function shadowTexture(){
 return painted(384,384,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w*.5,h*.5,4,w*.5,h*.5,w*.5);
  g.addColorStop(0,'#14161eaa');g.addColorStop(.52,'#12131b68');g.addColorStop(.9,'#14162009');g.addColorStop(1,'#10121d00');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 });
}
function plateShadow(parent,w,h,z,blur,r,opacity){
 const tx=painted(512,512,(ctx,x,y)=>{
   const b=blur*512;
   ctx.fillStyle='#080913';ctx.shadowColor='#050716';ctx.shadowBlur=b;ctx.beginPath();
   ctx.roundRect(2*b,2*b,x-4*b,y-4*b,r*512);ctx.fill();
   ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,.30)';ctx.fill();
 });
 return mesh(parent,new T.PlaneGeometry(w/(1-4*blur),h/(1-4*blur)),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,opacity}),0,0,z)
}
const capShape=[[0,.025,.158],[.013,.006,.17],[.039,0,.174],[.119,.005,.175],[.179,.012,.172],[.193,.017,.171],[.205,.034,.165],[.209,.052,.158],[.208,.093,.267],[.205,.129,.332],[.186,.16,.305],[.164,.214,.254],[.153,.317,.15],[.15,.397,.065]];
const accentShape=[[0,.027,.134],[.032,.005,.157],[.089,.003,.162],[.151,.012,.168],[.183,.029,.165],[.196,.053,.152],[.2,.081,.15],[.196,.12,.155],[.191,.168,.157],[.185,.205,.163],[.174,.29,.13]];

function strip(parent,w,d,r,z,colour,opacity=.88,th=.015){
 const segments=13,points=[];
 for(let q=0;q<4;q++)for(let i=0;i<=segments;i++){
   const a=Math.PI*.5*(q+i/segments);
   points.push(new T.Vector3((q===0||q===3?1:-1)*(w/2-r)+r*Math.cos(a),(q<2?1:-1)*(d/2-r)+r*Math.sin(a),z));
 }
 const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points,true),156,th,6,true),new T.MeshBasicMaterial({color:colour,transparent:true,opacity,depthWrite:false}));parent.add(m);return m
}
function cast(parent,w,h,x,y,z,blur=.04,opacity=.5,r=.14){
 const o=plateShadow(parent,w,h,z,blur,r,opacity);o.position.set(x,y,z);return o
}
function disk(parent,x,y,z,r,d,col,b=.014,opt={}){
 return block(parent,x,y,z,r*2,r*2,d,r,Math.min(b,d*.44),col,opt)
}

function switchBody(deck,x,y,w,h,wide=false){
 block(deck,x,y,.026,w-.057,h-.052,.054,.153,.025,'#454649',{metal:.26,shine:.24});
 const well=block(deck,x,y,.069,w-.123,h-.123,.052,.141,.021,'#c3c4c4',{metal:.04,shine:.34});
 const switchParts=new T.Group();deck.add(switchParts);switchParts.position.z=-.07;
 block(switchParts,x,y,.101,.633,.633,.108,.085,.032,'#84878b',{shine:.36});
 block(switchParts,x,y,.176,.476,.476,.119,.062,.025,'#e6e6df',{metal:.11,shine:.43});
 const post=block(switchParts,x,y,.265,.223,.097,.095,.02,.011,'#2da8ff',{shine:.3});
 block(switchParts,x,y,.267,.097,.223,.095,.019,.01,'#2da8ff',{shine:.3});
 if(wide){for(let j of [-.7,.7])disk(deck,x+j,y,.13,.095,.123,'#49494d',.016)}
 return {switchParts,well,post};
}

export {rgb,material,mesh,block,painted,stamp,shadowTexture,loft,capShape,accentShape,strip,cast,disk,switchBody};
