import {home} from './cube-model.js';
import {watchPuzzle} from './puzzle-stage.js';
import {wirePuzzle} from './puzzle-input.js';

function renderState(root,reduced){
 const play=root.querySelector('[data-replay]'),label=root.querySelector('[role=status]');
 return (state,solved,notice)=>{
  const running=state==='playing';
  const title=running?'Pause turns':state==='paused'?'Resume turns':'Replay cube turns';
  if(root.dataset.state!==state){
   root.dataset.state=state;
   play.setAttribute('aria-label',title);play.title=title;
  }
  root.dataset.solved=String(solved);
  play.hidden=reduced();
  if(notice)label.textContent=notice;
 };
}

function controlsFor(root,reduced){
 const button=root.querySelector('[data-twist]');
 const replay=root.querySelector('[data-replay]');
 const fallback=root.querySelector('[data-cover]');
 const controls=root.querySelector('figcaption');
 fallback.querySelector('img').draggable=false;
 const display=live=>{
  controls.hidden=button.hidden=!live;
  fallback.hidden=live;
  if(!live)root.dataset.state='still';
 };
 return {button,replay,display,report:renderState(root,reduced)};
}

export function bindPuzzle(root,reduced){
 const {button,replay,report,display}=controlsFor(root,reduced);
 const reset=root.querySelector('[data-restore]');
 let cancelHand;
 const beforeShow=shown=>{if(!shown)cancelHand();replay.hidden=reduced()};
 const ready=(player,signal)=>{
  cancelHand=wirePuzzle(button,home,player,signal);
  reset.addEventListener('click',()=>{cancelHand();player.reset()},{signal});
  replay.addEventListener('click',()=>{cancelHand();player.play()},{signal});
  display(true);
 };
 const canvas=button.querySelector('canvas');
 return watchPuzzle(root.querySelector('.puzzle-stage'),{canvas,reduced,report,ready,fail:()=>display(false),beforeShow});
}
