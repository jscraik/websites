const sampleName='compare-the-checked-copy-with-the-installed-version-of-the-skills';
const limit=64;
function countName(value){
 const letters=Array.from(value);
 const length=letters.length,over=length-limit;
 if(!value.trim())return {length,state:'missing',stamp:'Missing',note:'Enter a skill name.'};
 if(over>0)return {length,state:'long',stamp:'Blocked',note:over===1?'One character too many.':`${over} characters too many.`};
 return {length,state:'pass',stamp:'Passed',note:over===0?'Exactly at the limit.':`${-over} ${over===-1?'character':'characters'} left.`};
}
function measure(length){
 const bars=Array.from({length:65},(_,i)=>{
   const width=1+(sampleName.charCodeAt(i)%4);
   const fill=i>=length?'#dad7cf':i===limit?'#c43808':'#171613';
   return `<rect x="${i*6}" width="${width}" height="100%" fill="${fill}"/>`;
 });
 return `<svg viewBox="0 0 389 24" preserveAspectRatio="none" aria-hidden="true">${bars.join('')}</svg>`;
}
function parcelThumb(){
 return `<span class="parcel-cover" aria-hidden="true">
  <img width="960" height="672" class="box-shot" src="${ART.parcel}" alt="">
  <span class="slip">
    <span class="slip-file">SKILL.md</span>
    <span class="slip-no">65<span>/64</span></span>
    <span class="parcel-stamp">Blocked</span>${measure(65)}
  </span></span>`;
}
function paperLabel(){
 return `<div class="parcel-label">
   <div class="parcel-file"><strong>SKILL.md</strong><span>Sample file</span></div>
   <div data-name-field>${sampleName}</div>
   <div class="parcel-size"><span class="parcel-bars" aria-hidden="true"></span><span><b class="parcel-count">65</b> / 64</span></div>
   <div class="parcel-result" aria-live="polite" role="status" aria-atomic="true">
     <span class="parcel-stamp"></span><span class="parcel-status"></span>
   </div>
   <div class="parcel-actions"><button data-ui="default" data-first type="button">Remove the s</button><button data-ui="ghost" type="button" data-undo>Reset</button></div>
 </div>`;
}
function nameSheet(){
 return `<section class="parcel-stage" aria-label="Try the skill name length check">
   <div class="parcel-copy">
    <img width="960" height="672" class="box-shot" src="${ART.parcel}" alt="">
    <h3><span>One letter too many.</span><span aria-hidden="true">One letter too many.</span></h3>
    <p id="name-help">A skill name can have up to 64 characters. Change the last letter or edit the whole name.</p>
   </div>
   ${paperLabel()}
 </section><p class="parcel-explain">This checks the name length in your browser. It won’t read or run any files.</p>`;
}
function actionLabel(value,outcome){
 if(value===sampleName)return 'Remove the s';
 if(value===sampleName.slice(0,limit))return 'Add the s back';
 if(outcome.state==='long')return 'Trim to 64';
 if(outcome.state==='missing')return 'Try 64 characters';
 return 'Add one letter';
}
function changeName(value){
 const result=countName(value);
 if(result.state==='long')return Array.from(value).slice(0,limit).join('');
 if(result.state==='missing')return sampleName.slice(0,limit);
 return value+'s';
}
function reflectName(find,value,outcome){
 const atLimit=outcome.length===limit;
 const original=value===sampleName;
 const heading=find('.parcel-copy h3 span');
 const initial=heading.closest('[data-inline]')?'Try this name.':'One letter too many.';
 heading.textContent=original?initial:atLimit?'Right at the limit.':'Try another name.';
 find('[data-undo]').textContent=original?'Edit':'Reset';
}
function paintLabel(panel,value){
 const find=q=>panel.querySelector(q), result=countName(value);
 panel.dataset.status=result.state;
 find('textarea').setAttribute('aria-invalid',String(result.state!=='pass'));
 find('.parcel-bars').innerHTML=measure(result.length);
 find('.parcel-count').textContent=result.length;
 find('.parcel-stamp').textContent=result.stamp;
 find('.parcel-status').textContent=result.note;
 find('[data-first]').textContent=actionLabel(value,result);
 reflectName(find,value,result);
}
function wireLabel(panel,options){
 const find=q=>panel.querySelector(q), entry=find('textarea');
 find('.parcel-status').id=entry.id+'-result';
 const update=()=>paintLabel(panel,entry.value);
 const replace=value=>{entry.value=value;entry.scrollTop=0;update()};
 entry.addEventListener('input',update,options);
 find('[data-first]').addEventListener('click',()=>replace(changeName(entry.value)),options);
 find('[data-undo]').addEventListener('click',()=>{
  if(entry.value!==sampleName)return replace(sampleName);
  entry.focus();
  entry.select();
 },options);
 update();
}
export { measure, countName, changeName, sampleName, parcelThumb, nameSheet, wireLabel };
