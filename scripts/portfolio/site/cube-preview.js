import {watchPuzzle} from './puzzle-stage.js';

// The whole illustration keeps its single action. The tile is decorative.
export function previewCube(tile,reduced){
 const canvas=tile.querySelector('canvas');
 const target=tile.closest('button');
 const report=state=>{tile.dataset.turn=state};
 function ready(player,signal){
  report('idle');
  target.addEventListener('pointerenter',event=>{
   if(event.pointerType==='mouse'&&tile.dataset.turn==='idle'&&!reduced())player.play();
  },{signal});
 }
 const fail=()=>delete tile.dataset.turn;
 return watchPuzzle(tile,{canvas,reduced,preview:true,report,ready,fail});
}
