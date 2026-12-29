#version 300 es
precision highp float;
uniform vec2 pixels;
uniform vec2 size;
uniform float theta;
out vec4 fragment;
const float TAU=6.28318530718;
float hash(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*f*(f*(f*6.-15.)+10.);
  return 2.*mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y)-1.;
}
float sat(float p){return clamp(p,0.,1.);}
float bell(float v){return exp(-v*v);}
float curve(float k){return smoothstep(0.,1.,k);}
float mobile() { return 1.-smoothstep(.66,1.28,size.x/size.y); }

uniform int shape;
uniform int surface;
uniform vec3 stops[6];

vec3 srgb(vec3 lab) {
  vec3 t = lab.x + vec3(.3963377774,-.1055613458,-.0894841775)*lab.y
                 + vec3(.2158037573,-.0638541728,-1.2914855480)*lab.z;
  t = t*t*t;
  vec3 linear = clamp(vec3(dot(t,vec3(4.07674166,-3.30771159,.23096993)),
                      dot(t,vec3(-1.26843800,2.6097574,-.3413194)),
                      dot(t,vec3(-.00419609,-.70341861,1.7076147))),0.,1.);
  return mix(12.92*linear, 1.055*pow(linear,vec3(1./2.4))-.055,step(vec3(.0031308),linear));
}

vec3 paint(float k){
  float t=sat(k)*5.;
  int i=min(4,int(t));
  return mix(stops[i],stops[i+1],t-float(i));
}

// Each of the four fields returns a position on the same six-stop ramp.
float ribbon(vec2 p){
  float m=mobile();
  float mid=.647+.113*sin(5.1*p.x-theta+.94)+.055*sin(9.6*p.x-theta+.22);
  mid+=m*(.035+.115*(p.x-.45));
  float band=.464+.089*cos(theta-4.*p.x+2.4)+.051*m;
  return (p.y-mid)/band+.5;
}
float lamp(vec2 p){
  float m=mobile();
  vec2 centre=mix(vec2(.83,.929),vec2(.82,.845),m)+.085*vec2(cos(theta),.63*sin(theta));
  vec2 d=p-centre;
  d.y+=.28*d.x+.16*d.x*d.x;
  float rad=length(d*mix(vec2(1.04,1.50),vec2(.74,1.37),m));
  return .812*(1.-smoothstep(0.,1.05,rad));
}

vec2 point(vec2 p,vec2 centre,float index){
  vec2 v=p-centre;
  float f=1./(.012+dot(v,v));
  return vec2(f*index,f);
}
float mesh(vec2 p){
  vec2 a=vec2(cos(theta),sin(theta))*.104;
  vec2 weighted=point(p,vec2(.02,.12),0.)+point(p,vec2(.84,.26)-a,.19)
    +point(p,vec2(.12,.84)+a,.37)+point(p,vec2(.62,.63)+a.yx,.63)
    +point(p,vec2(1.02,.92)-a.yx,.829)+point(p,vec2(.45,.03),.01);
  return weighted.x/weighted.y;
}
float field(vec2 p){
  if(shape==3)return ribbon(p);
  if(shape==2)return mesh(p);
  if(shape==1)return lamp(p);
  float direction=mix(.61*p.x+.72*p.y,.20*p.x+.99*p.y,mobile());
  return (direction-.34-.084*cos(theta))/.74;
}
float cover(vec2 p){
  float m=mobile();
  float slope=p.y+(.22-.16*m)*p.x+.23*smoothstep(.54,.91,p.x)*(1.-m);
  return smoothstep(.282,.595,slope);
}

// Sample the field at the centre of each fixed cell. Changing time never moves the screen.
float bayer2(ivec2 p) {
  int x=p.x&1,y=p.y&1;
  return float(((x^y)<<1)+y);
}
float bayer8(ivec2 p) {
  return (16.*bayer2(p)+4.*bayer2(p>>1)+bayer2(p>>2)+.5)/64.;
}
vec3 blocks(vec2 p){
  float cell=surface==2?4.5:min(size.x,size.y)/16.;
  vec2 grid=floor(p*size/cell);
  vec2 centre=(grid+.5)*cell/size;
  float k=sat(field(centre))*cover(centre);
  if(surface==3)return paint(k);
  float channel=5.*k;
  int i=int(floor(channel)+step(bayer8(ivec2(grid)),fract(channel)));
  return stops[min(i,5)];
}
vec3 dots(vec2 p){
  mat2 rot=mat2(.8660254,.5,-.5,.8660254);
  vec2 xy=rot*(p*size)/15.;
  vec2 cell=floor(xy)+.5;
  vec2 centre=transpose(rot)*cell*15./size;
  float k=sat(field(centre))*5.;
  float r=.724*curve(fract(k));
  float aa=max(.018,fwidth(length(xy-cell))*.59);
  float dotInk=smoothstep(.0,.085,r)*(1.-smoothstep(r-aa,r+aa,length(xy-cell)));
  return paint((floor(k)+dotInk)/5.);
}
vec3 glass(vec2 p){
  float ribs=max(2.,floor(size.x/45.+.5));
  float rib=fract(p.x*ribs);
  vec2 q=p;
  q.x+=(1.68*(rib-.5)+.52*(p.y-.5))/ribs;
  q.y+=.27*(rib-.5)+.033*sin(3.14159*rib);
  float k=field(q);
  vec3 glow=paint(curve(k));
  float light=bell(rib/.027)+.4*bell(rib/.080);
  float shadow=.19*smoothstep(.52,1.,rib);
  float edge=smoothstep(-.15,.10,k)*(1.-smoothstep(.96,1.32,k));
  glow.x=mix(glow.x,glow.x*(1.-shadow)+.105*light+.028*cos(2.5*rib),edge);
  return glow;
}
vec3 fibres(float k){
  float period=10./(size.y*(shape==3?.46:1.02));
  float d=abs(fract(k/period)-.5);
  float band=.025+.13*sin(sat(k)*TAU*.5);
  float aa=max(fwidth(d)*.6,.025);
  return mix(stops[0],paint(k),1.-smoothstep(band-aa,band+aa,d));
}
float cloud(vec2 q){
  return .66*noise(q)+.28*noise(q*2.1+8.)+.115*noise(q*4.46+14.)+.048*noise(q*9.6);
}
vec3 smoke(vec2 p){
  vec2 q=3.*p*size/size.y;
  float n=cloud(q);
  float dy=(cloud(q+vec2(0.,.018))-n)/.018;
  float wisps=noise(vec2(12.,24.)*q+4.*n);
  float k=field(p+vec2(0.,clamp(.182*n+.009*wisps,-.20,.20)));
  float density=bell((k-.535)/.53)*smoothstep(-.34,.26,k);
  vec3 dye=paint(.021+.867*sat(k+.008*wisps));
  float shade=.5+.5*tanh(.93*dy);
  dye.x+=.12*(shade-.5)+.012*wisps;
  dye.yz*=1.+.18*(1.-shade);
  return mix(stops[0],dye,sat(density*1.14));
}
float chromeRamp(float k){
  float t=fract(k);
  if(t<.305)return .036*t/.305;
  if(t<.52)return mix(.036,.404,curve((t-.305)/.215));
  bool whiteCentre=stops[3].x>stops[4].x;
  if(whiteCentre){
    if(t<.685)return mix(.404,.58,pow((t-.52)/.165,3.));
    if(t<.709)return mix(.58,.79,(t-.685)/.024);
    return mix(.79,1.,curve((t-.709)/.291));
  }
  if(t<.715)return mix(.404,.615,curve((t-.52)/.195));
  if(t<.793)return mix(.615,.81,pow((t-.715)/.078,1.9));
  if(t<.835)return mix(.81,.938,(t-.793)/.042);
  return mix(.938,1.,curve((t-.835)/.165));
}
vec3 chrome(vec2 p,float k){
  vec2 q=p*size/size.y*3.;
  vec2 warp=vec2(noise(q+1.1),noise(q+4.35));
  float bend=2.85*noise(q*.96+.72*warp+1.83);
  bend+=.16*noise(q*1.63+warp);
  float mask=smoothstep(-.27,.14,k)*(1.-smoothstep(.85,1.26,k));
  float cycle=k*4.+bend;
  cycle+=.099*sin(7.3*cycle+2.8*warp.y);
  vec3 metal=paint(chromeRamp(cycle));
  float rim=stops[3].x>stops[4].x?.686:.794;
  float sheen=.12*bell((fract(cycle)-.174)/.095)+.26*bell((fract(cycle)-rim)/.034);
  metal.x+=sheen;
  metal.yz*=1.-2.1*sheen;
  return mix(stops[0],metal,mask);
}
float heightAt(vec2 p, float t){
  vec2 flow=vec2(.32*cos(t),.31*sin(t));
  float warp=noise(p*vec2(2.2,1.4)+flow+1.1);
  float wide=TAU*(p.y*1.25-p.x*.61+.244*warp)-t;
  float small=TAU*(p.y*2.26+p.x*1.02-.16*warp)+t;
  return .61*sin(wide)+.31*sin(small)+.095*sin(p.y*16.-p.x*6.5+3.*warp);
}

vec3 satin(vec2 p,float k){
  vec2 q=vec2(p.x,k);
  float h=heightAt(q,theta);
  float slope=(heightAt(q+vec2(0.,.0025),theta)-h)/.0025;
  float rim=smoothstep(-.055,.26,k)*(1.-smoothstep(.72,1.13,k));
  vec3 dye=paint(k+.084*h);
  float face=smoothstep(-4.5,4.5,slope);
  float shine=.26*bell((slope-3.4)/3.6)*smoothstep(-.21,.68,h);
  dye.x=max(.173,dye.x+.195*(face-.51)+shine);
  dye.yz*=1.-.95*shine;
  vec3 coating=mix(stops[0],dye,rim);
  coating.x+=.043*bell((k-.5)/.73)*(.5+.5*face);
  return coating;
}
vec3 finish(vec2 p,float k){
  if(surface==4)return dots(p);
  if(surface==5)return glass(p);
  if(surface==6)return fibres(k);
  if(surface==7)return smoke(p);
  if(surface==8)return chrome(p,k);
  if(surface==9)return satin(p,k);
  float seed=hash(floor(gl_FragCoord.xy/1.18));
  float spread=surface==1?.072:.0017;
  float scatter=smoothstep(.015,.34,k)*(1.-.74*smoothstep(.69,.825,k));
  return paint(k+spread*(seed-.5)*scatter);
}
void main(){
  vec2 p=gl_FragCoord.xy/pixels;
  p.y=1.-p.y;
  vec3 c;
  if(surface==2||surface==3)c=blocks(p);
  else c=mix(stops[0],finish(p,field(p)),cover(p));
  fragment=vec4(srgb(c),1.);
}
