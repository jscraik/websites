// Move to a requested control without scrolling the page behind its dialog.
export function focusControl(control){
 if(!control)return;
 control.focus({preventScroll:true});
 control.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
}

// Leave the introduction in view when a short screen cannot fit the first action.
export function firstVisibleAction(dialog,action){
 const close=dialog.querySelector('.close');
 if(!action)return close;
 const target=action.getBoundingClientRect();
 const room=dialog.getBoundingClientRect();
 const ring=6;
 return target.bottom+ring<=room.bottom&&target.top-ring>=room.top?action:close;
}
