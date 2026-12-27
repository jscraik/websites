import * as T from 'three';
import {block,capShape,cast,disk,loft,material,mesh,painted,stamp,strip,switchBody} from './key-parts.js';

function casework(deck){
 block(deck,0,0,-.42,3.38,1.37,.23,.28,.072,'#202124',{metal:.48});
 block(deck,0,0,-.28,3.48,1.47,.095,.32,.026,'#fd7b33',{shine:.22});
 block(deck,0,0,-.225,3.5,1.49,.24,.33,.068,'#383a3e',{metal:.63,shine:.5});
 strip(deck,3.385,1.378,.267,.015,'#abafb1',.6,.009);
 block(deck,0,0,-.037,3.29,1.3,.068,.232,.016,'#16181b');
 block(deck,0,0,-.021,3.2,1.21,.075,.204,.018,'#9b9da1',{metal:.18,shine:.36});
 for(const x of [-1.51,1.51])for(const y of [-.49,.49])fastener(deck,x,y);
}

function fastener(deck,x,y){
 disk(deck,x,y,.053,.038,.013,'#42444a',.004,{metal:.55});
 const slot=block(deck,x,y,.066,.051,.011,.003,.005,.001,'#141414');
 slot.rotation.z=Math.sign(x*y)*.82;
}

function legend(number,label){
 return painted(512,512,(g,w,h)=>{
  g.fillStyle='#141414';
  g.textAlign='center';
  g.textBaseline='middle';
  g.font='555 246px Geist, sans-serif';
  g.fillText(number,w*.5,h*.378);
  g.font='560 89px Geist, sans-serif';
  g.fillText(label,w*.5,h*.727);
 });
}

function key(deck,node,index){
 const orange=index===1,x=index-1;
 const {switchParts}=switchBody(deck,x,0,.947,.945);
 const group=new T.Group();
 deck.add(group);
 group.position.set(x,0,.19);
 const shadow=cast(deck,.965,.94,x-.04,-.093,.127,.072,.65,.18);
 const body=material(orange?'#fd7b33':'#e1e7e5',{hi:.153,low:.032,shine:.16});
 const cap=mesh(group,loft(.947,.945,capShape),body,0,0,0);
 stamp(cap,legend(node.dataset.key,node.querySelector('span').textContent));
 block(group,0,0,-.054,.893,.891,.084,.146,.019,orange?'#bf4e15':'#a5a8ac');
 return {group,node,shadow,body,orange,switchParts,height:orange?1:0,velocity:0,held:false,over:false};
}

export function buildRow(nodes){
 const scene=new T.Scene(),deck=new T.Group();
 const camera=new T.OrthographicCamera(-2.06,2.06,2.06/1.5,-2.06/1.5,.1,36);
 camera.position.z=12;
 scene.add(deck);
 deck.rotation.set(-.61,-.09,.105,'ZXY');
 deck.position.y=-.1;
 casework(deck);
 const keys=nodes.map((node,i)=>key(deck,node,i));
 return {scene,camera,keys};
}

export function poseKey(k){
 const lift=Math.max(0,k.height);
 k.group.position.z=.19+k.height*.92;
 k.group.rotation.set(lift*.16,lift*.12,-.16*lift);
 k.switchParts.position.z=-.07+Math.min(0,k.height*.92);
 k.shadow.material.opacity=.69-.44*lift;
 k.shadow.position.y=-.09-lift*.045;
 k.body.uniforms.accent.value=k.held ? .35 : k.over ? .1 : 0;
}

// Keep the hit area fixed from the loose position to the switch underneath.
export function placeLink({group,node,orange},camera){
 const socket=new T.Vector3(group.position.x,0,.34);
 socket.applyMatrix4(group.parent.matrixWorld).project(camera);
 const top=new T.Vector3(0,0,.15).applyMatrix4(group.matrixWorld).project(camera);
 const style=node.style;
 style.setProperty('--key-x',50*(1+socket.x)+'%');
 style.setProperty('--key-y',50*(1-socket.y)+'%');
 if(orange){
  style.setProperty('--raised-x',50*(1+top.x)+'%');
  style.setProperty('--raised-y',50*(1-top.y)+'%');
 }
}
